/**
 * DBM Reborn project gate + pack sync
 * State: Idle → WaitUiIdle → Classify → (Done | QuietMark | Prompt*) → BackgroundSync
 * Never touches disk while DBM Compiling_Actions / blockUI is active.
 */
(function () {
  "use strict";

  const fs = require("fs");
  const fsp = fs.promises;
  const path = require("path");
  const crypto = require("crypto");
  const { dialog } = require("@electron/remote");

  const BATCH = 18;
  const IDLE_POLL_MS = 200;
  const IDLE_STABLE_MS = 400;
  const IDLE_TIMEOUT_MS = 8000;
  const DEFAULT_VERSION = "4.0.0-reborn.1";

  let packVersion = null;
  let strings = null;
  let manifestCache = null;
  let lastHandledPath = null;
  let sessionBusy = false;
  let watchTimer = null;

  function editorHtmlDir() {
    if (window.DBM && DBM.mainLoc) {
      return path.join(DBM.mainLoc, "resources", "app", "html");
    }
    if (typeof __dirname === "string" && __dirname) return __dirname;
    return path.join(
      "C:\\Program Files (x86)\\Steam\\steamapps\\common\\Discord Bot Maker",
      "resources",
      "app",
      "html",
    );
  }

  function packRoot() {
    const candidates = [];
    if (window.DBM && DBM.mainLoc) candidates.push(DBM.mainLoc);
    try {
      if (typeof __dirname === "string" && __dirname) {
        candidates.push(path.resolve(__dirname, "..", "..", ".."));
      }
    } catch (e) {}
    candidates.push(path.resolve(editorHtmlDir(), "..", "..", ".."));
    candidates.push(
      "C:\\Program Files (x86)\\Steam\\steamapps\\common\\Discord Bot Maker",
    );
    const seen = {};
    const project = projectPath();
    for (let i = 0; i < candidates.length; i++) {
      const root = candidates[i];
      if (!root || seen[root]) continue;
      seen[root] = true;
      if (project && path.resolve(root) === path.resolve(project)) continue;
      const actionsDir = path.join(root, "actions");
      if (fs.existsSync(actionsDir)) {
        try {
          if (fs.readdirSync(actionsDir).some((f) => f.endsWith(".js"))) {
            return root;
          }
        } catch (e) {}
      }
    }
    return null;
  }

  function projectPath() {
    return (window.DBM && DBM._currentProject) || null;
  }

  function markPath(root) {
    return path.join(root, "data", "reborn.json");
  }

  function settingsPath(root) {
    return path.join(root, "data", "settings.json");
  }

  function readJsonSafe(file) {
    try {
      return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (e) {
      return null;
    }
  }

  function loadMeta() {
    if (!packVersion) {
      const v = readJsonSafe(path.join(editorHtmlDir(), "reborn-version.json"));
      packVersion = (v && v.version) || DEFAULT_VERSION;
    }
    if (!strings) {
      const dir =
        window.DBM && DBM.mainLoc
          ? path.join(DBM.mainLoc, "translations")
          : path.join(packRoot() || "", "translations");
      strings =
        readJsonSafe(path.join(dir, "English.json")) ||
        readJsonSafe(path.join(dir, "Templates", "English.json")) ||
        {};
    }
  }

  function t(english, replacements) {
    loadMeta();
    let out = strings[english] || english;
    if (replacements && replacements.length) {
      for (let i = 0; i < replacements.length; i++) {
        out = out.split("%" + (i + 1)).join(String(replacements[i]));
      }
    }
    return out;
  }

  function cmpVer(a, b) {
    const parse = (v) =>
      String(v || "0")
        .replace(/[^0-9.]+/g, ".")
        .split(".")
        .filter(Boolean)
        .map((n) => parseInt(n, 10) || 0);
    const pa = parse(a);
    const pb = parse(b);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
      const x = pa[i] || 0;
      const y = pb[i] || 0;
      if (x < y) return -1;
      if (x > y) return 1;
    }
    return 0;
  }

  function readMark(root) {
    const m = readJsonSafe(markPath(root));
    if (m && m.migrated && m.version) return m;
    return null;
  }

  function writeMarkSync(root, extra) {
    loadMeta();
    const data = Object.assign(
      {
        migrated: true,
        version: packVersion,
        at: new Date().toISOString(),
      },
      extra || {},
    );
    fs.mkdirSync(path.dirname(markPath(root)), { recursive: true });
    fs.writeFileSync(markPath(root), JSON.stringify(data, null, 2) + "\n", "utf8");
    return data;
  }

  function commandCount(root) {
    const cmds = readJsonSafe(path.join(root, "data", "commands.json"));
    return Array.isArray(cmds) ? cmds.filter((c) => c && c.name).length : 0;
  }

  // --- UI idle gate -------------------------------------------------------

  function isLoadOverlayVisible() {
    try {
      const panel = document.getElementById("Compiling_Actions");
      if (panel) {
        const st = window.getComputedStyle(panel);
        if (st.display !== "none" && st.visibility !== "hidden") return true;
      }
      const bar = document.getElementById("actioncompilebar");
      if (bar) {
        const st = window.getComputedStyle(bar);
        if (st.display !== "none" && st.visibility !== "hidden") return true;
      }
      if (window.jQuery) {
        const $ = window.jQuery;
        if ($(".blockUI").filter(":visible").length > 0) return true;
      }
    } catch (e) {}
    return false;
  }

  function waitUiIdle() {
    return new Promise((resolve) => {
      const start = Date.now();
      let stableSince = null;

      const tick = () => {
        const loading = isLoadOverlayVisible();
        if (!loading) {
          if (stableSince == null) stableSince = Date.now();
          if (Date.now() - stableSince >= IDLE_STABLE_MS) {
            resolve(true);
            return;
          }
        } else {
          stableSince = null;
        }
        if (Date.now() - start >= IDLE_TIMEOUT_MS) {
          resolve(false);
          return;
        }
        setTimeout(tick, IDLE_POLL_MS);
      };
      tick();
    });
  }

  // --- Classify -----------------------------------------------------------

  function classify(root) {
    loadMeta();
    const mark = readMark(root);
    const cmds = commandCount(root);

    if (mark && cmpVer(mark.version, packVersion) >= 0) {
      return { kind: "OK", mark };
    }
    if (cmds === 0) {
      return { kind: "NewBlank", mark };
    }
    if (!mark) {
      return { kind: "Legacy", mark: null };
    }
    if (cmpVer(mark.version, packVersion) < 0) {
      return { kind: "Upgrade", mark };
    }
    return { kind: "OK", mark };
  }

  // --- Manifest + async sync ----------------------------------------------

  function loadManifest() {
    if (manifestCache) return manifestCache;
    const fromHtml = readJsonSafe(
      path.join(editorHtmlDir(), "reborn-manifest.json"),
    );
    if (fromHtml && Array.isArray(fromHtml.files)) {
      manifestCache = fromHtml;
      return manifestCache;
    }
    // Fallback: scan pack dirs live
    const root = packRoot();
    if (!root) return { version: packVersion, files: [] };
    const files = [];
    ["actions", "events", "extensions"].forEach((folder) => {
      const dir = path.join(root, folder);
      if (!fs.existsSync(dir)) return;
      fs.readdirSync(dir).forEach((name) => {
        if (!name.endsWith(".js") || name === "crash_bot_test.js") return;
        const full = path.join(dir, name);
        let st;
        try {
          st = fs.statSync(full);
        } catch (e) {
          return;
        }
        files.push({
          path: folder + "/" + name,
          size: st.size,
        });
      });
    });
    manifestCache = { version: packVersion, files };
    return manifestCache;
  }

  function fileSha1Sync(file) {
    return crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex");
  }

  function needsCopy(src, dest, entry) {
    if (!fs.existsSync(dest)) return true;
    try {
      const st = fs.statSync(dest);
      if (entry && entry.size != null && st.size !== entry.size) return true;
      if (entry && entry.sha1) {
        return fileSha1Sync(dest) !== entry.sha1;
      }
      // size match and no sha — treat as ok (fast path)
      if (entry && entry.size != null && st.size === entry.size) return false;
      return fileSha1Sync(src) !== fileSha1Sync(dest);
    } catch (e) {
      return true;
    }
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async function syncPackAsync(root, opts) {
    opts = opts || {};
    loadMeta();
    const steam = packRoot();
    if (!steam) {
      throw new Error(
        "Reborn pack not found. Re-run the DBM Reborn installer.",
      );
    }
    const manifest = loadManifest();
    const files = manifest.files || [];
    let updated = 0;
    let skipped = 0;

    for (let i = 0; i < files.length; i += BATCH) {
      const slice = files.slice(i, i + BATCH);
      for (let j = 0; j < slice.length; j++) {
        const entry = slice[j];
        const rel = entry.path.replace(/\//g, path.sep);
        const src = path.join(steam, rel);
        const dest = path.join(root, rel);
        if (!fs.existsSync(src)) continue;
        if (!needsCopy(src, dest, entry)) {
          skipped++;
          continue;
        }
        await fsp.mkdir(path.dirname(dest), { recursive: true });
        await fsp.copyFile(src, dest);
        updated++;
      }
      await sleep(0);
    }

    // Runtime templates
    const tpl = path.join(editorHtmlDir(), "templates");
    const runtime = ["bot.js", "bot_audio.js", "shard.js"];
    for (let i = 0; i < runtime.length; i++) {
      const name = runtime[i];
      const src = path.join(tpl, name);
      if (!fs.existsSync(src)) continue;
      const dest = path.join(root, name);
      if (!needsCopy(src, dest, null)) {
        skipped++;
        continue;
      }
      if (opts.preserveCustom && fs.existsSync(dest)) {
        skipped++;
        continue;
      }
      await fsp.copyFile(src, dest);
      updated++;
    }

    // Remove vanilla leftovers not shipped in Reborn pack (audio, old embeds, …)
    const cleanup = await removePackExtras(root, manifest, opts);
    updated += cleanup.removed;

    writeMarkSync(root, {
      syncedAt: new Date().toISOString(),
      packFiles: files.length,
      lastSyncUpdated: updated,
      removedObsolete: cleanup.removed,
    });

    // Light deps patch — never rewrite whole settings blindly
    try {
      patchDiscordJsDep(root);
    } catch (e) {}

    return {
      updated,
      skipped,
      removed: cleanup.removed,
      packRoot: steam,
      packFiles: files.length,
    };
  }

  const MUSIC_BOT_KEEP = [
    "actions/clear_queue.js",
    "actions/control_audio.js",
    "actions/join_voice_channel.js",
    "actions/leave_voice_channel.js",
    "actions/play_file.js",
    "actions/play_url.js",
    "actions/play_youtube.js",
    "actions/set_audio_volume.js",
    "actions/shuffle_queue.js",
    "actions/skip_queue.js",
    "actions/check_is_bot_in_voice_channel.js",
  ];

  function findPackExtras(root, manifest) {
    const allowed = new Set(
      (manifest.files || []).map((e) => String(e.path).replace(/\\/g, "/")),
    );
    const extras = [];
    ["actions", "events", "extensions"].forEach((folder) => {
      const dir = path.join(root, folder);
      if (!fs.existsSync(dir)) return;
      fs.readdirSync(dir).forEach((name) => {
        if (!name.endsWith(".js") || name === "crash_bot_test.js") return;
        const rel = folder + "/" + name;
        if (!allowed.has(rel)) extras.push(rel);
      });
    });
    return extras.sort();
  }

  async function removePackExtras(root, manifest, opts) {
    opts = opts || {};
    const extras = findPackExtras(root, manifest);
    if (!extras.length) return { removed: 0, kept: [] };

    let musicBot = false;
    try {
      const pkg = readJsonSafe(path.join(root, "package.json"));
      musicBot = !!(pkg && pkg["is-music-bot"] === true);
    } catch (e) {}

    const toRemove = musicBot
      ? extras.filter((p) => MUSIC_BOT_KEEP.indexOf(p) < 0)
      : extras;

    if (!toRemove.length) return { removed: 0, kept: extras };

    // Default: remove obsolete pack files without a second confirm
    // (Convert already consented; Tools Sync uses same path)
    if (opts.skipObsoleteCleanup) return { removed: 0, kept: extras };

    let removed = 0;
    for (let i = 0; i < toRemove.length; i++) {
      const rel = toRemove[i];
      try {
        await fsp.unlink(path.join(root, rel.replace(/\//g, path.sep)));
        removed++;
      } catch (e) {}
    }
    return { removed, kept: musicBot ? MUSIC_BOT_KEEP : [] };
  }

  function patchDiscordJsDep(root) {
    const pkgFile = path.join(root, "package.json");
    let pkg = readJsonSafe(pkgFile);
    if (!pkg) return;
    if (!pkg.dependencies) pkg.dependencies = {};
    const cur = pkg.dependencies["discord.js"];
    const m = cur && String(cur).match(/(\d+)/);
    if (!m || parseInt(m[1], 10) < 14) {
      pkg.dependencies["discord.js"] = "^14.25.1";
      fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + "\n", "utf8");
    }
    const settings = readJsonSafe(settingsPath(root));
    if (!settings) return;
    if (!settings.modules || typeof settings.modules !== "object") {
      settings.modules = {};
    }
    if (!Object.prototype.hasOwnProperty.call(settings.modules, "discord.js")) {
      settings.modules["discord.js"] = ["", false];
      fs.writeFileSync(settingsPath(root), JSON.stringify(settings), "utf8");
    }
  }

  // --- Dialogs ------------------------------------------------------------

  async function promptConvert(kind) {
    loadMeta();
    const TITLE =
      kind === "Upgrade"
        ? "Update DBM Reborn Pack"
        : "Obsolete Project — DBM Reborn";
    const BODY =
      kind === "Upgrade"
        ? "A newer DBM Reborn pack is available for this project.\n\nConvert/update to sync actions, events and extensions?\n\nA backup is strongly recommended.\n\nDBM Reborn and its authors accept NO LIABILITY for data loss or broken bots."
        : "This project has not been converted for DBM Reborn.\n\nIt must be converted to work correctly with this editor and its mods.\n\nA backup is strongly recommended before converting.\n\nDBM Reborn and its authors accept NO LIABILITY for data loss, broken commands/events, overwritten custom mods, or a non-working bot. Conversion is at your own risk.";

    const buttons = [t("Convert…"), t("Open anyway"), t("Cancel")];
    let choice;
    try {
      if (dialog.showMessageBox) {
        const res = await dialog.showMessageBox({
          type: "warning",
          title: t(TITLE),
          message: t(BODY),
          buttons,
          defaultId: 0,
          cancelId: 2,
          noLink: true,
        });
        choice = typeof res === "object" ? res.response : res;
      } else {
        choice = dialog.showMessageBoxSync({
          type: "warning",
          title: t(TITLE),
          message: t(BODY),
          buttons,
          defaultId: 0,
          cancelId: 2,
          noLink: true,
        });
      }
    } catch (e) {
      choice = dialog.showMessageBoxSync({
        type: "warning",
        title: t(TITLE),
        message: t(BODY),
        buttons,
        defaultId: 0,
        cancelId: 2,
        noLink: true,
      });
    }
    return choice; // 0 convert, 1 open anyway, 2 cancel
  }

  async function maybeBackup(root) {
    const TITLE = "Obsolete Project — DBM Reborn";
    let doBackup = true;
    try {
      const res = await dialog.showMessageBox({
        type: "question",
        title: t(TITLE),
        message: t("Create a backup before converting? (strongly recommended)"),
        buttons: [t("Yes"), t("No")],
        defaultId: 0,
        cancelId: 0,
        noLink: true,
      });
      doBackup = (typeof res === "object" ? res.response : res) === 0;
    } catch (e) {
      doBackup =
        dialog.showMessageBoxSync({
          type: "question",
          title: t(TITLE),
          message: t(
            "Create a backup before converting? (strongly recommended)",
          ),
          buttons: [t("Yes"), t("No")],
          defaultId: 0,
          cancelId: 0,
        }) === 0;
    }
    if (!doBackup) return null;
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const dest = path.join(root, "backups", "reborn-migrate-" + stamp);
    const copyRecursive = async (src, dst) => {
      await fsp.mkdir(dst, { recursive: true });
      const entries = await fsp.readdir(src);
      for (const name of entries) {
        const s = path.join(src, name);
        const d = path.join(dst, name);
        const st = await fsp.stat(s);
        if (st.isDirectory()) await copyRecursive(s, d);
        else await fsp.copyFile(s, d);
      }
    };
    const dataSrc = path.join(root, "data");
    if (fs.existsSync(dataSrc)) await copyRecursive(dataSrc, path.join(dest, "data"));
    for (const folder of ["actions", "events", "extensions"]) {
      const src = path.join(root, folder);
      if (fs.existsSync(src)) await copyRecursive(src, path.join(dest, folder));
    }
    return dest;
  }

  async function showSyncDone(stats) {
    loadMeta();
    const removed = stats.removed || 0;
    const body = t(
      "Project converted to DBM Reborn %1.\n\nUpdated: %2 file(s)\nSkipped: %3\nObsolete removed: %4\n\nReload or keep working. Run npm install in the project folder if dependencies changed.\nCommands that used removed actions must be updated.",
      [packVersion, stats.updated, stats.skipped, removed],
    );
    try {
      await dialog.showMessageBox({
        type: "info",
        title: t("Conversion complete"),
        message: body,
        buttons: [t("OK")],
      });
    } catch (e) {
      dialog.showMessageBoxSync({
        type: "info",
        title: t("Conversion complete"),
        message: body,
        buttons: [t("OK")],
      });
    }
  }

  // --- Main flow ----------------------------------------------------------

  async function handleProject(root) {
    if (!root || sessionBusy) return;
    if (root === lastHandledPath) return;
    sessionBusy = true;
    try {
      await waitUiIdle();
      if (projectPath() !== root) return;

      const state = classify(root);

      if (state.kind === "OK") {
        lastHandledPath = root;
        // Optional light background sync if manifest says missing files
        setTimeout(() => {
          if (projectPath() !== root) return;
          quietRepairIfNeeded(root).catch(() => {});
        }, 500);
        return;
      }

      if (state.kind === "NewBlank") {
        try {
          writeMarkSync(root, { from: "template" });
        } catch (e) {}
        lastHandledPath = root;
        setTimeout(() => {
          if (projectPath() !== root) return;
          quietRepairIfNeeded(root).catch(() => {});
        }, 800);
        return;
      }

      // Legacy or Upgrade — prompt only after idle
      const choice = await promptConvert(state.kind);
      if (projectPath() !== root) return;

      if (choice === 2) {
        try {
          DBM._currentProject = null;
        } catch (e) {}
        lastHandledPath = null;
        return;
      }
      if (choice === 1) {
        lastHandledPath = root;
        return;
      }

      try {
        await maybeBackup(root);
        const stats = await syncPackAsync(root, { preserveCustom: false });
        lastHandledPath = root;
        await showSyncDone(stats);
      } catch (err) {
        try {
          await dialog.showMessageBox({
            type: "error",
            title: t("Conversion failed"),
            message: t("Could not convert this project:\n%1", [
              err && err.message ? err.message : String(err),
            ]),
            buttons: [t("OK")],
          });
        } catch (e2) {
          dialog.showMessageBoxSync({
            type: "error",
            title: t("Conversion failed"),
            message: String(err && err.message ? err.message : err),
            buttons: [t("OK")],
          });
        }
      }
    } finally {
      sessionBusy = false;
    }
  }

  async function quietRepairIfNeeded(root) {
    const steam = packRoot();
    if (!steam) return;
    const manifest = loadManifest();
    const files = manifest.files || [];
    if (!files.length) return;
    let missing = 0;
    for (let i = 0; i < files.length; i++) {
      const dest = path.join(root, files[i].path.replace(/\//g, path.sep));
      if (!fs.existsSync(dest)) {
        missing++;
        if (missing > 3) break;
      }
    }
    // Also check giveaways sentinel
    const gw = path.join(steam, "extensions", "giveaways_engine.js");
    const gwDest = path.join(root, "extensions", "giveaways_engine.js");
    if (fs.existsSync(gw) && !fs.existsSync(gwDest)) missing += 10;
    if (missing === 0) {
      try {
        patchDiscordJsDep(root);
      } catch (e) {}
      return;
    }
    await syncPackAsync(root, { preserveCustom: false });
  }

  function scheduleHandle(root) {
    if (!root) return;
    // Allow re-handle when switching projects
    if (root !== lastHandledPath) {
      handleProject(root).catch(() => {});
    }
  }

  function wrapOpenProject() {
    if (!window.DBM || typeof DBM.openProject !== "function") return false;
    if (DBM.openProject.__rebornWrapped) return true;
    const orig = DBM.openProject.bind(DBM);
    DBM.openProject = function () {
      lastHandledPath = null;
      const ret = orig.apply(DBM, arguments);
      setTimeout(() => scheduleHandle(projectPath()), 300);
      return ret;
    };
    DBM.openProject.__rebornWrapped = true;
    return true;
  }

  function wrapCreateProject() {
    if (!window.DBM) return false;
    let wrapped = false;
    ["createProject", "createNewProject"].forEach((name) => {
      if (typeof DBM[name] !== "function" || DBM[name].__rebornWrapped) return;
      const orig = DBM[name].bind(DBM);
      DBM[name] = function () {
        lastHandledPath = null;
        const ret = orig.apply(DBM, arguments);
        let tries = 0;
        const tick = () => {
          const p = projectPath();
          if (!p) {
            if (++tries < 25) setTimeout(tick, 400);
            return;
          }
          scheduleHandle(p);
        };
        setTimeout(tick, 600);
        return ret;
      };
      DBM[name].__rebornWrapped = true;
      wrapped = true;
    });
    return wrapped;
  }

  function boot() {
    loadMeta();
    wrapOpenProject();
    wrapCreateProject();
    // Soft watch: only when path changes, no aggressive re-entry
    watchTimer = setInterval(() => {
      wrapOpenProject();
      wrapCreateProject();
      const p = projectPath();
      if (p && p !== lastHandledPath && !sessionBusy) {
        scheduleHandle(p);
      }
    }, 2500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.DBMRebornMigrate = {
    classify,
    syncPackAsync,
    askConvert: async function () {
      const root = projectPath();
      if (!root) return;
      lastHandledPath = null;
      await handleProject(root);
    },
    syncNow: async function () {
      const root = projectPath();
      if (!root) throw new Error("No project open");
      await waitUiIdle();
      return syncPackAsync(root, { preserveCustom: false });
    },
    version: function () {
      loadMeta();
      return packVersion;
    },
    waitUiIdle,
  };
})();
