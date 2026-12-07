(async () => {
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Info
  // DBM.mainLoc / npmLoc / actLocs / evtLocs / extLocs / _currentProject
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  const fs = require("fs");
  const path = require("path");
  const https = require("https");
  const os = require("os");
  const { execFile } = require("child_process");
  const { shell } = require("electron");
  const { dialog } = require("@electron/remote");

  const REPO = { user: "ItzT0kyooFR", name: "DBM-Reborn" };

  const url = {
    folder: {
      actions: `https://github.com/${REPO.user}/${REPO.name}/tree/main/bot/actions`,
      events: `https://github.com/${REPO.user}/${REPO.name}/tree/main/bot/events`,
      extensions: `https://github.com/${REPO.user}/${REPO.name}/tree/main/bot/extensions`,
      html: `https://github.com/${REPO.user}/${REPO.name}/tree/main/dbm/resources/app/html`,
      themes: `https://github.com/${REPO.user}/${REPO.name}/tree/main/dbm/themes`,
      translations: `https://github.com/${REPO.user}/${REPO.name}/tree/main/dbm/translations`,
      nodejs: `https://github.com/${REPO.user}/${REPO.name}/tree/main/dbm/resources/app/nodejs`,
    },
    file: {
      bot: `https://github.com/${REPO.user}/${REPO.name}/blob/main/bot/bot.js`,
      shard: `https://github.com/${REPO.user}/${REPO.name}/blob/main/bot/shard.js`,
      audio: `https://github.com/${REPO.user}/${REPO.name}/blob/main/bot/bot_audio.js`,
      permissions: `https://github.com/${REPO.user}/${REPO.name}/blob/main/dbm/config/Permissions.json`,
    },
    footer: {
      github: `https://github.com/${REPO.user}/${REPO.name}`,
      discord: "https://discord.gg/WFrGFGwK5J",
      guns: "https://guns.lol",
      thanks: "https://github.com/shadoow051/DBM-v14",
    },
  };

  console.clear();

  window.DBM.desiredVersions = DBM.desiredVersions = {
    "discord.js": "^14.25.1",
    jimp: "latest",
  };

  window.DBM.desiredMusicVersions = DBM.desiredMusicVersions = {
    "@discordjs/voice": "latest",
    "@discordjs/opus": "latest",
    "@snazzah/davey": "latest",
    opusscript: "latest",
    "ffmpeg-static": "latest",
    youtubei: "latest",
  };

  DBM.nodeLoc = path.dirname(DBM.npmLoc);

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Helpers
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  function readJsonSafe(file) {
    try {
      return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (e) {
      return null;
    }
  }

  function localVersion() {
    const candidates = [
      path.join(__dirname, "..", "reborn-version.json"),
      path.join(DBM.mainLoc || "", "resources", "app", "html", "reborn-version.json"),
    ];
    for (const c of candidates) {
      const v = readJsonSafe(c);
      if (v && v.version) return v.version;
    }
    return "unknown";
  }

  function httpsGetJson(apiUrl) {
    return new Promise((resolve, reject) => {
      https
        .get(
          apiUrl,
          { headers: { "User-Agent": "DBM-Reborn-Tools", Accept: "application/vnd.github+json" } },
          (res) => {
            let body = "";
            res.on("data", (c) => (body += c));
            res.on("end", () => {
              if (res.statusCode === 403 || res.statusCode === 429) {
                return reject(
                  new Error(
                    `GitHub rate limit (HTTP ${res.statusCode}). Upload Release ZIPs or retry later.`,
                  ),
                );
              }
              if (res.statusCode !== 200) {
                return reject(new Error(`HTTP ${res.statusCode}: ${apiUrl}`));
              }
              try {
                resolve(JSON.parse(body));
              } catch (e) {
                reject(e);
              }
            });
          },
        )
        .on("error", reject);
    });
  }

  function downloadFileFromUrl(fileUrl, localPath) {
    return new Promise((resolve, reject) => {
      let u = fileUrl;
      if (u.includes("/blob/")) {
        u = u
          .replace("github.com", "raw.githubusercontent.com")
          .replace("/blob/", "/");
      }
      fs.mkdirSync(path.dirname(localPath), { recursive: true });
      const file = fs.createWriteStream(localPath);
      const get = (target, redirects) => {
        https
          .get(target, { headers: { "User-Agent": "DBM-Reborn-Tools" } }, (res) => {
            if (
              [301, 302, 307, 308].includes(res.statusCode) &&
              res.headers.location &&
              redirects < 5
            ) {
              file.close();
              return get(res.headers.location, redirects + 1);
            }
            if (res.statusCode !== 200) {
              file.close();
              fs.unlink(localPath, () => {});
              return reject(new Error(`HTTP ${res.statusCode}`));
            }
            res.pipe(file);
            file.on("finish", () => file.close(resolve));
          })
          .on("error", (err) => {
            fs.unlink(localPath, () => reject(err));
          });
      };
      get(u, 0);
    });
  }

  async function downloadFilesFromFolderUrl(folderUrl, localPath) {
    if (!folderUrl.includes("/tree/")) throw new Error("Unknown Link URL!");
    const match = folderUrl.match(
      /github\.com\/([^\/]+)\/([^\/]+)\/tree\/([^\/]+)\/(.+)/,
    );
    if (!match) throw new Error("Unknown Link URL!");
    const [, user, repo, branch, folderPath] = match;
    const apiUrl = `https://api.github.com/repos/${user}/${repo}/contents/${folderPath}?ref=${branch}`;
    const items = await httpsGetJson(apiUrl);
    if (!Array.isArray(items)) throw new Error("Unexpected GitHub Contents response");
    fs.mkdirSync(localPath, { recursive: true });
    for (const item of items) {
      const localItemPath = path.join(localPath, item.name);
      if (item.type === "file") {
        await downloadFileFromUrl(item.download_url, localItemPath);
      } else if (item.type === "dir") {
        await downloadFilesFromFolderUrl(
          `https://github.com/${user}/${repo}/tree/${branch}/${item.path}`,
          localItemPath,
        );
      }
    }
  }

  function copyDirRecursive(src, dest) {
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      const s = path.join(src, entry.name);
      const d = path.join(dest, entry.name);
      if (entry.isDirectory()) copyDirRecursive(s, d);
      else fs.copyFileSync(s, d);
    }
  }

  function mergeDir(src, dest) {
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      const s = path.join(src, entry.name);
      const d = path.join(dest, entry.name);
      if (entry.isDirectory()) mergeDir(s, d);
      else {
        fs.mkdirSync(path.dirname(d), { recursive: true });
        fs.copyFileSync(s, d);
      }
    }
  }

  function removeDirRecursive(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir)) {
      const full = path.join(dir, entry);
      if (fs.lstatSync(full).isDirectory()) removeDirRecursive(full);
      else fs.unlinkSync(full);
    }
    fs.rmdirSync(dir);
  }

  function extractZip(zipPath, destDir) {
    return new Promise((resolve, reject) => {
      fs.mkdirSync(destDir, { recursive: true });
      const ps = [
        "-NoProfile",
        "-Command",
        `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${destDir.replace(/'/g, "''")}' -Force`,
      ];
      execFile("powershell.exe", ps, { windowsHide: true }, (err, _stdout, stderr) => {
        if (err) reject(new Error(stderr || err.message));
        else resolve();
      });
    });
  }

  function projectRoot() {
    if (DBM._currentProject) return DBM._currentProject;
    if (DBM.extLocs) return path.join(DBM.extLocs, "..");
    return null;
  }

  function requireProject() {
    const root = projectRoot();
    if (!root) throw new Error("Open a project first.");
    return root;
  }

  async function fetchLatestRelease() {
    return httpsGetJson(
      `https://api.github.com/repos/${REPO.user}/${REPO.name}/releases/latest`,
    );
  }

  function findAsset(release, kind) {
    // kind: 'bot' | 'dbm'
    if (!release || !Array.isArray(release.assets)) return null;
    const re = new RegExp(`DBM-Reborn-${kind}-.+\\.zip$`, "i");
    return release.assets.find((a) => re.test(a.name)) || null;
  }

  async function downloadReleaseZip(asset) {
    const tmp = path.join(
      os.tmpdir(),
      `dbm-reborn-${asset.name}-${Date.now()}`,
    );
    fs.mkdirSync(tmp, { recursive: true });
    const zipPath = path.join(tmp, asset.name);
    const urlDl = asset.browser_download_url;
    await downloadFileFromUrl(urlDl, zipPath);
    const extractTo = path.join(tmp, "extract");
    await extractZip(zipPath, extractTo);
    // If zip has a single root folder, use it
    const kids = fs.readdirSync(extractTo);
    let root = extractTo;
    if (kids.length === 1 && fs.statSync(path.join(extractTo, kids[0])).isDirectory()) {
      root = path.join(extractTo, kids[0]);
    }
    return { tmp, root, zipPath };
  }

  function cleanupTmp(tmp) {
    try {
      removeDirRecursive(tmp);
    } catch (e) {}
  }

  async function tryReleaseBotPack() {
    try {
      const release = await fetchLatestRelease();
      const asset = findAsset(release, "bot");
      if (!asset) return null;
      const pack = await downloadReleaseZip(asset);
      return { release, pack, mode: "release" };
    } catch (e) {
      return { error: e, mode: "fallback" };
    }
  }

  async function tryReleaseDbmPack() {
    try {
      const release = await fetchLatestRelease();
      const asset = findAsset(release, "dbm");
      if (!asset) return null;
      const pack = await downloadReleaseZip(asset);
      return { release, pack, mode: "release" };
    } catch (e) {
      return { error: e, mode: "fallback" };
    }
  }

  function backupBeforeBotUpdate(root) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const dest = path.join(root, "backups", "reborn-update-" + stamp);
    ["actions", "events", "extensions"].forEach((f) => {
      const s = path.join(root, f);
      if (fs.existsSync(s)) copyDirRecursive(s, path.join(dest, f));
    });
    ["bot.js", "shard.js", "bot_audio.js"].forEach((f) => {
      const s = path.join(root, f);
      if (fs.existsSync(s)) {
        fs.mkdirSync(dest, { recursive: true });
        fs.copyFileSync(s, path.join(dest, f));
      }
    });
    return dest;
  }

  async function updateFromBotZip(packRoot, parts) {
    // packRoot contains actions/, events/, extensions/, bot.js, shard.js, bot_audio.js
    const root = requireProject();
    if (parts.actions) mergeDir(path.join(packRoot, "actions"), path.join(root, "actions"));
    if (parts.events) mergeDir(path.join(packRoot, "events"), path.join(root, "events"));
    if (parts.extensions)
      mergeDir(path.join(packRoot, "extensions"), path.join(root, "extensions"));
    if (parts.bot) {
      const src = path.join(packRoot, "bot.js");
      if (fs.existsSync(src)) fs.copyFileSync(src, path.join(root, "bot.js"));
      const audio = path.join(packRoot, "bot_audio.js");
      if (fs.existsSync(audio))
        fs.copyFileSync(audio, path.join(root, "bot_audio.js"));
    }
    if (parts.shard) {
      const src = path.join(packRoot, "shard.js");
      if (fs.existsSync(src)) fs.copyFileSync(src, path.join(root, "shard.js"));
    }
  }

  async function updateFromDbmZip(packRoot, parts) {
    const main = DBM.mainLoc;
    if (!main) throw new Error("DBM.mainLoc missing");
    if (parts.html)
      mergeDir(
        path.join(packRoot, "resources", "app", "html"),
        path.join(main, "resources", "app", "html"),
      );
    if (parts.themes) mergeDir(path.join(packRoot, "themes"), path.join(main, "themes"));
    if (parts.translations)
      mergeDir(path.join(packRoot, "translations"), path.join(main, "translations"));
    if (parts.permissions) {
      const src = path.join(packRoot, "config", "Permissions.json");
      if (fs.existsSync(src)) {
        fs.mkdirSync(path.join(main, "config"), { recursive: true });
        fs.copyFileSync(src, path.join(main, "config", "Permissions.json"));
      }
    }
    if (parts.logo) {
      const src = path.join(
        packRoot,
        "resources",
        "app",
        "style",
        "img",
        "DBM_Reborn_Logo.png",
      );
      if (fs.existsSync(src)) {
        const dest = path.join(main, "resources", "app", "style", "img");
        fs.mkdirSync(dest, { recursive: true });
        fs.copyFileSync(src, path.join(dest, "DBM_Reborn_Logo.png"));
      }
    }
  }

  function info(msg) {
    dialog.showMessageBox({
      type: "info",
      title: "DBM Reborn Update",
      message: msg,
      buttons: ["OK"],
    });
  }

  function errBox(msg) {
    dialog.showMessageBox({
      type: "error",
      title: "DBM Reborn Update",
      message: msg,
      buttons: ["OK"],
    });
  }

  function setUpdateStatus(text) {
    const el = document.getElementById("toolsUpdateStatus");
    if (el) el.textContent = text;
  }

  async function refreshVersionUi() {
    const local = localVersion();
    setUpdateStatus(`Installed: ${local} — checking GitHub…`);
    try {
      const rel = await fetchLatestRelease();
      const tag = (rel.tag_name || "").replace(/^v/, "");
      const bot = findAsset(rel, "bot");
      const dbm = findAsset(rel, "dbm");
      const bits = [];
      bits.push(`Installed: ${local}`);
      bits.push(`Latest Release: ${tag || rel.tag_name || "?"}`);
      bits.push(bot ? `bot zip: ${bot.name}` : "bot zip: missing");
      bits.push(dbm ? `dbm zip: ${dbm.name}` : "dbm zip: missing");
      if (!bot && !dbm) bits.push("(will use Contents API fallback)");
      setUpdateStatus(bits.join(" · "));
    } catch (e) {
      setUpdateStatus(
        `Installed: ${local} — no Release yet (fallback API). ${e.message}`,
      );
    }
  }

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Update Download
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  {
    document.addEventListener("DOMContentLoaded", () => {
      refreshVersionUi();
      const syncBtn = document.getElementById("syncRebornPack");
      if (syncBtn) {
        syncBtn.addEventListener("click", async () => {
          if (!DBM._currentProject) {
            dialog.showMessageBoxSync({
              type: "warning",
              title: "Sync Reborn Pack",
              message: "Open a project first.",
              buttons: ["OK"],
            });
            return;
          }
          const ok = dialog.showMessageBoxSync({
            type: "question",
            title: "Sync Reborn Pack",
            message:
              "Copy the installed Reborn pack (actions/events/extensions/bot.js) into this project?",
            detail: "Custom mods with the same filenames may be overwritten.",
            buttons: ["Cancel", "Sync"],
            defaultId: 0,
            cancelId: 0,
          });
          if (ok !== 1) return;
          const html = syncBtn.innerHTML;
          syncBtn.disabled = true;
          syncBtn.innerHTML = '<i class="spinner loading icon"></i>Syncing...';
          try {
            if (!window.DBMRebornMigrate || !DBMRebornMigrate.syncNow) {
              throw new Error("DBMRebornMigrate not loaded");
            }
            const stats = await DBMRebornMigrate.syncNow();
            dialog.showMessageBoxSync({
              type: "info",
              title: "Sync Reborn Pack",
              message: `Updated: ${stats.updated} · Skipped: ${stats.skipped}`,
              buttons: ["OK"],
            });
          } catch (e) {
            dialog.showMessageBoxSync({
              type: "error",
              title: "Sync Reborn Pack",
              message: e && e.message ? e.message : String(e),
              buttons: ["OK"],
            });
          } finally {
            syncBtn.disabled = false;
            syncBtn.innerHTML = html;
          }
        });
      }
      const button = document.getElementById("downloadUpdate");
      if (!button) return;
      button.addEventListener("click", async () => {
        const updateType = parseInt(
          document.getElementById("updateTypeToDownload").value,
          10,
        );
        const confirmed = dialog.showMessageBoxSync({
          type: "warning",
          title: "DBM Reborn Update",
          message:
            "This replaces files of the selected type with official DBM Reborn versions (Release ZIP if available, else GitHub Contents API).",
          detail:
            "Custom mods may be overwritten. A backup of actions/events/extensions/bot.js is created for BOT updates when a project is open.\n\nNo liability for lost customizations.",
          buttons: ["Cancel", "Update"],
          defaultId: 0,
          cancelId: 0,
        });
        if (confirmed !== 1) return;

        const originalButtonHTML = button.innerHTML;
        button.disabled = true;
        button.innerHTML = '<i class="spinner loading icon"></i>Updating...';

        let used = "api";
        try {
          const isBot =
            updateType >= 0 && updateType <= 5;
          const isDbm = updateType >= 6 && updateType <= 11;

          if (isBot) {
            const root = requireProject();
            backupBeforeBotUpdate(root);

            const relTry = await tryReleaseBotPack();
            if (relTry && relTry.pack) {
              used = "release";
              const parts = {
                actions: updateType === 0 || updateType === 1,
                events: updateType === 0 || updateType === 2,
                extensions: updateType === 0 || updateType === 3,
                bot: updateType === 0 || updateType === 4,
                shard: updateType === 0 || updateType === 5,
              };
              await updateFromBotZip(relTry.pack.root, parts);
              cleanupTmp(relTry.pack.tmp);
              info(
                `Updated via Release ZIP (${relTry.release.tag_name}).\nMode: BOT type ${updateType}`,
              );
            } else {
              // fallback Contents API
              if (updateType === 0 || updateType === 1)
                await downloadFilesFromFolderUrl(url.folder.actions, DBM.actLocs);
              if (updateType === 0 || updateType === 2)
                await downloadFilesFromFolderUrl(url.folder.events, DBM.evtLocs);
              if (updateType === 0 || updateType === 3)
                await downloadFilesFromFolderUrl(
                  url.folder.extensions,
                  DBM.extLocs,
                );
              if (updateType === 0 || updateType === 4) {
                await downloadFileFromUrl(
                  url.file.bot,
                  path.join(root, "bot.js"),
                );
                try {
                  await downloadFileFromUrl(
                    url.file.audio,
                    path.join(root, "bot_audio.js"),
                  );
                } catch (e) {}
              }
              if (updateType === 0 || updateType === 5) {
                await downloadFileFromUrl(
                  url.file.shard,
                  path.join(root, "shard.js"),
                );
              }
              const why =
                relTry && relTry.error
                  ? relTry.error.message
                  : "No bot-*.zip asset on latest Release";
              info(
                `Updated via Contents API fallback.\n(${why})\nMode: BOT type ${updateType}`,
              );
            }
          } else if (isDbm) {
            const relTry = await tryReleaseDbmPack();
            if (relTry && relTry.pack && updateType !== 11) {
              used = "release";
              const parts = {
                html: updateType === 6 || updateType === 7,
                permissions: updateType === 6 || updateType === 8,
                themes: updateType === 6 || updateType === 9,
                translations: updateType === 6 || updateType === 10,
                logo: updateType === 6 || updateType === 7,
              };
              await updateFromDbmZip(relTry.pack.root, parts);
              cleanupTmp(relTry.pack.tmp);
              info(
                `Updated via Release ZIP (${relTry.release.tag_name}).\nMode: DBM type ${updateType}\nRestart DBM if HTML/themes changed.`,
              );
            } else {
              if (updateType === 6 || updateType === 7) {
                await downloadFilesFromFolderUrl(
                  url.folder.html,
                  path.join(DBM.mainLoc, "resources", "app", "html"),
                );
              }
              if (updateType === 6 || updateType === 8) {
                await downloadFileFromUrl(
                  url.file.permissions,
                  path.join(DBM.mainLoc, "config", "Permissions.json"),
                );
              }
              if (updateType === 6 || updateType === 9) {
                await downloadFilesFromFolderUrl(
                  url.folder.themes,
                  path.join(DBM.mainLoc, "themes"),
                );
              }
              if (updateType === 6 || updateType === 10) {
                await downloadFilesFromFolderUrl(
                  url.folder.translations,
                  path.join(DBM.mainLoc, "translations"),
                );
              }
              if (updateType === 11) {
                await downloadFilesFromFolderUrl(
                  url.folder.nodejs,
                  DBM.nodeLoc,
                );
              }
              info(
                `Updated via Contents API fallback.\nMode: DBM type ${updateType}`,
              );
            }
          }
          refreshVersionUi();
        } catch (e) {
          errBox((e && e.message) || String(e));
        } finally {
          button.disabled = false;
          button.innerHTML = originalButtonHTML;
        }
      });
    });
  }

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Create/Restore/Delete Backup
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  function restoreSelectedBackup(backupName) {
    try {
      const projectPath = DBM._currentProject;
      const backupsPath = path.join(projectPath, "backups");
      const backupDataPath = path.join(backupsPath, backupName, "data");
      const currentDataPath = path.join(projectPath, "data");
      if (!fs.existsSync(backupDataPath)) {
        dialog.showMessageBox({
          type: "error",
          title: "Discord Bot Maker - Backup",
          message: "The selected backup is invalid!",
          buttons: ["OK"],
        });
        return;
      }
      if (fs.existsSync(currentDataPath)) removeDirRecursive(currentDataPath);
      copyDirRecursive(backupDataPath, currentDataPath);
      $("#restoreBackupModal").modal("hide");
      dialog.showMessageBox({
        type: "info",
        title: "Discord Bot Maker - Backup",
        message: "Backup successfully restored!",
        buttons: ["OK"],
      });
    } catch (err) {
      dialog.showMessageBox({
        type: "error",
        title: "Discord Bot Maker - Backup",
        message: "Backup restore error:\n" + err.message,
        buttons: ["OK"],
      });
    }
  }

  {
    document.addEventListener("DOMContentLoaded", () => {
      const createBackupBtn = document.getElementById("createBackup");
      const restoreBackupBtn = document.getElementById("restoreBackup");
      const deleteBackupBtn = document.getElementById("deleteBackup");
      if (createBackupBtn) {
        createBackupBtn.addEventListener("click", () => {
          try {
            const projectPath = DBM._currentProject;
            if (!projectPath) throw new Error("No current project loaded");
            const dataFolderPath = path.join(projectPath, "data");
            if (!fs.existsSync(dataFolderPath))
              throw new Error("Data folder does not exist");
            const now = new Date();
            const pad = (n) => n.toString().padStart(2, "0");
            const timestamp = `${pad(now.getHours())}_${pad(
              now.getMinutes(),
            )}_${pad(now.getSeconds())}-${pad(now.getDate())}-${pad(
              now.getMonth() + 1,
            )}-${now.getFullYear()}`;
            const backupRoot = path.join(projectPath, "backups", timestamp);
            const backupDataPath = path.join(backupRoot, "data");
            fs.mkdirSync(backupDataPath, { recursive: true });
            copyDirRecursive(dataFolderPath, backupDataPath);
            dialog.showMessageBox({
              type: "info",
              title: "Discord Bot Maker - Backup",
              message: `Backup "${timestamp}" created successfully!`,
              buttons: ["OK"],
            });
          } catch (err) {
            dialog.showMessageBox({
              type: "error",
              title: "Discord Bot Maker - Backup",
              message: "Backup error:\n" + err.message,
              buttons: ["OK"],
            });
          }
        });
      }
      if (restoreBackupBtn) {
        restoreBackupBtn.addEventListener("click", () => {
          try {
            const projectPath = DBM._currentProject;
            const backupsPath = path.join(projectPath, "backups");
            const select = document.getElementById("backupSelect");
            select.innerHTML = "";
            if (!fs.existsSync(backupsPath)) {
              dialog.showMessageBox({
                type: "warning",
                title: "Discord Bot Maker - Backup",
                message: `No backups found!`,
                buttons: ["OK"],
              });
              return;
            }
            const backups = fs
              .readdirSync(backupsPath)
              .filter((name) =>
                fs.existsSync(path.join(backupsPath, name, "data")),
              );
            if (!backups.length) {
              dialog.showMessageBox({
                type: "warning",
                title: "Discord Bot Maker - Backup",
                message: `No backups found!`,
                buttons: ["OK"],
              });
              return;
            }
            for (const backup of backups) {
              const option = document.createElement("option");
              option.value = backup;
              option.textContent = backup;
              select.appendChild(option);
            }
            $("#backupSelect").dropdown();
            $("#restoreBackupModal")
              .modal({
                closable: true,
                onApprove: () => {
                  restoreSelectedBackup(select.value);
                  return false;
                },
              })
              .modal("show");
          } catch (err) {
            dialog.showMessageBox({
              type: "error",
              title: "Discord Bot Maker - Backup",
              message: err.message,
              buttons: ["OK"],
            });
          }
        });
        if (deleteBackupBtn) {
          deleteBackupBtn.addEventListener("click", () => {
            try {
              const projectPath = DBM._currentProject;
              const backupsPath = path.join(projectPath, "backups");
              const select = document.getElementById("deleteBackupSelect");
              select.innerHTML = "";
              if (fs.existsSync(backupsPath)) {
                const backups = fs
                  .readdirSync(backupsPath)
                  .filter((name) =>
                    fs.existsSync(path.join(backupsPath, name, "data")),
                  );
                if (!backups.length) {
                  dialog.showMessageBox({
                    type: "warning",
                    title: "Discord Bot Maker - Backup",
                    message: `No backups found!`,
                    buttons: ["OK"],
                  });
                  return;
                }
                for (const backup of backups) {
                  const option = document.createElement("option");
                  option.value = backup;
                  option.textContent = backup;
                  select.appendChild(option);
                }
              }
              $("#deleteBackupModal")
                .modal({
                  closable: true,
                  onVisible: function () {
                    $("#deleteBackupSelect").dropdown({
                      on: "click",
                      allowAdditions: false,
                    });
                  },
                  onApprove: function () {
                    const selected = select.value;
                    if (!selected) return false;
                    const backupToDelete = path.join(backupsPath, selected);
                    try {
                      fs.rmSync(backupToDelete, {
                        recursive: true,
                        force: true,
                      });
                      dialog.showMessageBox({
                        type: "info",
                        title: "Discord Bot Maker - Backup",
                        message: `Backup "${selected}" deleted successfully!`,
                        buttons: ["OK"],
                      });
                      const optionToRemove = select.querySelector(
                        `option[value="${selected}"]`,
                      );
                      if (optionToRemove) optionToRemove.remove();
                      $("#deleteBackupSelect").dropdown("refresh");
                    } catch (err) {
                      dialog.showMessageBox({
                        type: "error",
                        title: "Discord Bot Maker - Backup",
                        message: "Backup error:\n" + err.message,
                        buttons: ["OK"],
                      });
                    }
                    return false;
                  },
                })
                .modal("show");
            } catch (err) {}
          });
        }
      }
    });
  }

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Footer
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  {
    document.addEventListener("DOMContentLoaded", () => {
      const githubBtn = document.getElementById("githubButton");
      const discordBtn = document.getElementById("discordButton");
      const gunsBtn = document.getElementById("gunsButton");
      const thanksLink = document.getElementById("thanksDbmv14Link");
      if (githubBtn)
        githubBtn.addEventListener("click", () =>
          shell.openExternal(url.footer.github),
        );
      if (discordBtn)
        discordBtn.addEventListener("click", () =>
          shell.openExternal(url.footer.discord),
        );
      if (gunsBtn)
        gunsBtn.addEventListener("click", () =>
          shell.openExternal(url.footer.guns),
        );
      if (thanksLink)
        thanksLink.addEventListener("click", (e) => {
          e.preventDefault();
          shell.openExternal(url.footer.thanks);
        });
    });
  }
})();
