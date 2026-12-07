(function () {
  function $(id) {
    return document.getElementById(id);
  }

  function projectName() {
    try {
      const p = window.DBM && DBM._currentProject;
      if (!p) return "";
      const path = require("path");
      return path.basename(p);
    } catch (e) {
      return "";
    }
  }

  function updateStatus() {
    const projectChip = $("rebornProjectChip");
    const botChip = $("rebornBotChip");
    const name = projectName();
    if (projectChip) {
      const text = projectChip.querySelector(".reborn-chip-text");
      if (name) {
        projectChip.classList.add("ok");
        if (text) text.textContent = name;
      } else {
        projectChip.classList.remove("ok");
        if (text) text.textContent = "No project";
      }
    }
    if (botChip) {
      const running = document
        .getElementById("completeContainer")
        ?.classList.contains("running");
      const text = botChip.querySelector(".reborn-chip-text");
      botChip.classList.toggle("run", !!running);
      botChip.classList.toggle("ok", !!running);
      if (text) text.textContent = running ? "Bot running" : "Bot stopped";
    }
    document.title = name
      ? `Discord Bot Maker (DBM-Reborn) — ${name}`
      : "Discord Bot Maker (DBM-Reborn)";
  }

  function filterList(listId, query, emptyId, createFn, emptyLabel) {
    const list = $(listId);
    const empty = $(emptyId);
    if (!list) return;
    const q = (query || "").trim().toLowerCase();
    list.querySelectorAll(".reborn-folder-group").forEach((g) => {
      while (g.firstChild) list.insertBefore(g.firstChild, g);
      g.remove();
    });
    const buttons = [...list.querySelectorAll("button")].filter(
      (b) => !b.classList.contains("actionListHole"),
    );
    let visible = 0;
    buttons.forEach((btn) => {
      const match = !q || (btn.textContent || "").toLowerCase().includes(q);
      if (!match) {
        btn.dataset.rebornSearchHide = "1";
        btn.style.display = "none";
      } else if (btn.dataset.rebornSearchHide === "1") {
        delete btn.dataset.rebornSearchHide;
        btn.style.removeProperty("display");
      }
      // else: do not touch display — DBM folder collapse uses display:none
      if (match && btn.style.display !== "none") visible += 1;
    });
    const countId =
      listId === "myactions"
        ? "commandsCount"
        : listId === "emyactions"
          ? "eventsCount"
          : null;
    if (countId) {
      const c = $(countId);
      if (c) c.textContent = String(visible);
    }
    if (empty) {
      const noItems = visible === 0;
      empty.classList.toggle("visible", noItems);
      if (noItems) {
        empty.innerHTML = q
          ? `No results for “${q.replace(/[<>]/g, "")}”.`
          : `${emptyLabel} — <span class="linkish">Create</span>`;
        const link = empty.querySelector(".linkish");
        if (link && createFn) link.onclick = createFn;
      } else {
        empty.innerHTML = "";
      }
    }
  }

  function wireSearch(inputId, listId, emptyId, createFn, emptyLabel) {
    const input = $(inputId);
    const list = $(listId);
    let timer = null;
    const run = () => {
      filterList(listId, input && input.value, emptyId, createFn, emptyLabel);
    };
    if (input) input.addEventListener("input", run);
    if (list) {
      const obs = new MutationObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(run, 50);
      });
      obs.observe(list, { childList: true });
    }
    run();
    setInterval(run, 2000);
  }

  function copyToken() {
    const el = $("settings-token");
    if (!el) return;
    const val = el.value || "";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val);
    } else {
      el.type = "text";
      el.select();
      document.execCommand("copy");
    }
  }

  function fetchLastUpdate() {
    const el = $("toolsLastUpdate");
    if (!el) return;
    fetch(
      "https://api.github.com/repos/ItzT0kyooFR/DBM-Reborn/commits?per_page=1",
    )
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((rows) => {
        const date =
          rows && rows[0] && rows[0].commit && rows[0].commit.committer
            ? rows[0].commit.committer.date
            : null;
        if (!date) {
          el.textContent = "GitHub: no commit date yet.";
          return;
        }
        el.textContent =
          "Last GitHub update: " +
          new Date(date).toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
          });
      })
      .catch(() => {
        el.textContent = "GitHub: could not fetch last update.";
      });
  }

  const FOLDER_SWATCHES = [
    "#f3d9a0",
    "#99b3ff",
    "#43b581",
    "#faa61a",
    "#f04747",
    "#e91e63",
    "#9b59b6",
    "#00bcd4",
    "#ffffff",
    "#b9bbbe",
  ];

  const FOLDER_ICONS = [
    "folder",
    "folder open",
    "star",
    "fire",
    "bolt",
    "heart",
    "cog",
    "code",
    "bookmark",
    "tags",
    "inbox",
    "archive",
    "bullhorn",
    "shield",
    "trophy",
    "magic",
  ];

  function folderChecked(id) {
    const el = $(id);
    if (!el) return false;
    if (typeof el.checked === "boolean") return el.checked;
    const input = el.querySelector && el.querySelector('input[type="checkbox"]');
    if (input) return !!input.checked;
    const host = document.querySelector(`dbm-checkbox[inputId="${id}"]`);
    if (host) {
      const inner = host.querySelector('input[type="checkbox"]');
      if (inner) return !!inner.checked;
      if (host.hasAttribute("checked") || host.classList.contains("checked"))
        return true;
    }
    return false;
  }

  function setFolderCheckbox(id, on) {
    const host = document.querySelector(`dbm-checkbox[inputId="${id}"]`);
    const input =
      $(id) ||
      (host && host.querySelector('input[type="checkbox"]')) ||
      document.querySelector(`#${id}`);
    if (input && "checked" in input) {
      if (!!input.checked === !!on) return;
      input.checked = !!on;
      input.dispatchEvent(new Event("change", { bubbles: true }));
      return;
    }
    if (host && typeof host.click === "function") {
      const cur = folderChecked(id);
      if (cur !== !!on) host.click();
    }
  }

  function rebornFoldersPath() {
    try {
      const path = require("path");
      const root = DBM && DBM._currentProject;
      if (!root) return null;
      return path.join(root, "data", "reborn-folders.json");
    } catch (e) {
      return null;
    }
  }

  function loadFolderMeta() {
    try {
      const fs = require("fs");
      const p = rebornFoldersPath();
      if (!p || !fs.existsSync(p)) return { commands: {}, events: {} };
      const data = JSON.parse(fs.readFileSync(p, "utf8"));
      return {
        commands: data.commands || {},
        events: data.events || {},
      };
    } catch (e) {
      return { commands: {}, events: {} };
    }
  }

  function saveFolderMeta(meta) {
    try {
      const fs = require("fs");
      const path = require("path");
      const p = rebornFoldersPath();
      if (!p) return;
      const dir = path.dirname(p);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(p, JSON.stringify(meta, null, 2), "utf8");
    } catch (e) {}
  }

  function folderButtonName(btn) {
    const clone = btn.cloneNode(true);
    clone.querySelectorAll("svg, i, .reborn-type-badge").forEach((n) => n.remove());
    return (clone.textContent || "").replace(/\s+/g, " ").trim();
  }

  function parseCssColor(str) {
    if (!str) return null;
    const s = String(str).trim();
    if (!s || s === "null" || s === "inherit" || s === "transparent") return null;
    const hex = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (hex) {
      let h = hex[1];
      if (h.length === 3)
        h = h
          .split("")
          .map((c) => c + c)
          .join("");
      return {
        r: parseInt(h.slice(0, 2), 16),
        g: parseInt(h.slice(2, 4), 16),
        b: parseInt(h.slice(4, 6), 16),
        css: "#" + h,
      };
    }
    const rgb = s.match(
      /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i,
    );
    if (rgb) {
      const r = Math.round(+rgb[1]);
      const g = Math.round(+rgb[2]);
      const b = Math.round(+rgb[3]);
      return {
        r,
        g,
        b,
        css:
          "#" +
          [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join(""),
      };
    }
    return { r: 243, g: 217, b: 160, css: s };
  }

  function rgbaOf(color, a) {
    const p = parseCssColor(color);
    if (!p) return null;
    return "rgba(" + p.r + ", " + p.g + ", " + p.b + ", " + a + ")";
  }

  function paintFolderIcon(btn, accent) {
    const c = accent || "#f3d9a0";
    btn.querySelectorAll("svg").forEach((svg) => {
      svg.style.setProperty("fill", c, "important");
      svg.style.setProperty("color", c, "important");
      svg.setAttribute("fill", c);
      svg.querySelectorAll("*").forEach((node) => {
        if (node.hasAttribute("fill") && node.getAttribute("fill") !== "none") {
          node.setAttribute("fill", c);
        }
        node.style.setProperty("fill", c, "important");
        if (node.hasAttribute("stroke") && node.getAttribute("stroke") !== "none") {
          node.setAttribute("stroke", c);
          node.style.setProperty("stroke", c, "important");
        }
      });
    });
    btn.querySelectorAll("i.icon").forEach((icon) => {
      icon.style.setProperty("color", c, "important");
    });
  }

  function readBtnAccent(btn) {
    if (!btn) return "";
    if (btn.style && btn.style.color) return btn.style.color;
    const st = btn.getAttribute("style") || "";
    const m = st.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
    if (m) return m[1].trim();
    const span = btn.querySelector("font, span[style*='color'], .animatedpadding");
    if (span) {
      if (span.style && span.style.color) return span.style.color;
      const sm = (span.getAttribute("style") || "").match(
        /(?:^|;)\s*color\s*:\s*([^;]+)/i,
      );
      if (sm) return sm[1].trim();
    }
    return "";
  }

  function isCmdEvtFolderBtn(btn) {
    if (!btn) return false;
    const id = btn.id ? String(btn.id) : "";
    // Hard truth from DBM: folders are commandfolder-* / eventfolder-*
    if (id.startsWith("commandfolder-") || id.startsWith("eventfolder-"))
      return true;
    // Hard truth: commands/events are never folders
    if (id.startsWith("command-") || id.startsWith("event-")) return false;
    const onclick = btn.getAttribute("onclick") || "";
    if (/onFolderClick/.test(onclick)) return true;
    // Last resort: folder icon + generic, but not a command id
    const icon = btn.querySelector("i.icon");
    if (
      icon &&
      /\bfolder\b/i.test(icon.className || "") &&
      btn.classList.contains("generic")
    ) {
      return true;
    }
    return false;
  }

  function nestPaddingPx(btn) {
    let max = 0;
    if (!btn || !btn.querySelectorAll) return 0;
    btn.querySelectorAll('span[style*="padding-left"]').forEach((s) => {
      const v = parseFloat(s.style.paddingLeft);
      if (!isNaN(v) && v > max) max = v;
    });
    if (max > 0) return max;
    const ap = btn.querySelector(".animatedpadding");
    if (ap) {
      const w = ap.offsetWidth || 0;
      if (w > max) max = w;
    }
    return max;
  }

  function syncFolderListColors() {
    const allChildRules = [];
    let childSeq = 0;

    const flushChildStyles = () => {
      let tag = document.getElementById("reborn-child-colors");
      if (!allChildRules.length) {
        if (tag) tag.remove();
        return;
      }
      if (!tag) {
        tag = document.createElement("style");
        tag.id = "reborn-child-colors";
        document.head.appendChild(tag);
      }
      tag.textContent = allChildRules.join("\n");
    };

    [
      ["myactions", false],
      ["emyactions", true],
    ].forEach(([listId, isEvent]) => {
      const list = $(listId);
      if (!list) return;
      const p = isEvent ? "e" : "";
      const panelName = ($(p + "folderName") && $(p + "folderName").value) || "";
      const panelColor =
        ($(p + "folderColor") && $(p + "folderColor").value) || "";
      const panelCustom = folderChecked(p + "customFolderColor");

      const buttons = [
        ...list.querySelectorAll("button.cmdevtbutton, button[id^='command'], button[id^='event']"),
      ].filter((b, i, arr) => {
        if (b.classList.contains("actionListHole")) return false;
        return arr.indexOf(b) === i;
      });

      const clearChild = (btn) => {
        if (!btn) return;
        btn.classList.remove("reborn-folder-child");
        btn.removeAttribute("data-reborn-child");
        btn.removeAttribute("data-reborn-child-id");
        btn.classList.remove("reborn-folder-box");
        btn.removeAttribute("data-reborn-accent");
        [
          "--folder-child-bg",
          "--folder-child-border",
          "--folder-child-fg",
          "--folder-accent",
          "--folder-accent-bg",
          "--folder-accent-border",
          "background",
          "background-color",
          "border",
          "border-color",
          "box-shadow",
          "color",
        ].forEach((p) => btn.style.removeProperty(p));
        btn.querySelectorAll("span, font, svg, svg *, i.icon, ._dbm_colChange").forEach((n) => {
          try {
            n.style.removeProperty("color");
            n.style.removeProperty("fill");
            n.style.removeProperty("stroke");
          } catch (e) {}
        });
      };

      const paintChild = (btn, accent) => {
        // Soft tint only — never the thick folder outline
        const bg = rgbaOf(accent, 0.12) || "rgba(153, 179, 255, 0.12)";
        const bd = rgbaOf(accent, 0.28) || "rgba(153, 179, 255, 0.28)";
        const id = "rfc" + childSeq++;
        btn.classList.add("reborn-folder-child");
        btn.setAttribute("data-reborn-child", accent);
        btn.setAttribute("data-reborn-child-id", id);
        btn.removeAttribute("data-reborn-accent");
        btn.classList.remove("reborn-folder-box");
        btn.style.setProperty("--folder-child-bg", bg);
        btn.style.setProperty("--folder-child-border", bd);
        btn.style.setProperty("--folder-child-fg", accent);
        btn.style.setProperty("background", bg, "important");
        btn.style.setProperty("background-color", bg, "important");
        btn.style.setProperty("border-color", bd, "important");
        btn.style.setProperty("box-shadow", "none", "important");
        btn.style.setProperty("color", accent, "important");
        const roots = "#myactions,#emyactions";
        const sel = `${roots} button[data-reborn-child-id="${id}"]`;
        allChildRules.push(
          `${sel},${sel}.odd,${sel}.even,${sel}.selected,${sel}.active,${sel}:hover,${sel}.generic,${sel}.listed,${sel}.cmdevtbutton{background:${bg} !important;background-color:${bg} !important;background-image:none !important;border:1px solid ${bd} !important;border-color:${bd} !important;box-shadow:none !important;color:${accent} !important;}`,
        );
        allChildRules.push(
          `${sel} svg,${sel} svg *,${sel} i.icon,${sel} span,${sel} font,${sel} ._dbm_colChange{fill:${accent} !important;stroke:${accent} !important;color:${accent} !important;opacity:1 !important;}`,
        );
        btn.querySelectorAll("span, font, ._dbm_colChange, svg, svg *, i.icon").forEach((n) => {
          try {
            n.style.setProperty("color", accent, "important");
            n.style.setProperty("fill", accent, "important");
            n.style.setProperty("stroke", accent, "important");
          } catch (e) {}
        });
        paintFolderIcon(btn, accent);
      };

      const resolveFolderAccent = (btn) => {
        const name = folderButtonName(btn);
        let accent =
          readBtnAccent(btn) || btn.getAttribute("data-reborn-accent") || "";
        if (
          panelCustom &&
          panelColor &&
          name &&
          panelName &&
          name.toLowerCase() === panelName.toLowerCase()
        ) {
          accent = panelColor;
        }
        // reborn-folders.json meta
        try {
          const meta = loadFolderMeta();
          const key = isEvent ? "events" : "commands";
          const saved = name && meta[key] && meta[key][name];
          if (saved && saved.color) accent = saved.color;
          if (
            panelCustom &&
            panelColor &&
            name &&
            panelName &&
            name.toLowerCase() === panelName.toLowerCase()
          ) {
            accent = panelColor;
          }
        } catch (e) {}
        if (!accent) {
          const col = btn.querySelector("._dbm_colChange");
          if (col) {
            const c =
              (col.style && col.style.color) ||
              window.getComputedStyle(col).color;
            const parsed = parseCssColor(c);
            if (parsed) {
              const gold =
                Math.abs(parsed.r - 243) < 35 &&
                Math.abs(parsed.g - 217) < 45 &&
                Math.abs(parsed.b - 160) < 45;
              if (!gold) accent = c;
            }
          }
        }
        return accent;
      };

      // Pass 1 — real folders only
      buttons.forEach((btn) => {
        if (!isCmdEvtFolderBtn(btn)) {
          clearChild(btn);
          return;
        }
        const accent = resolveFolderAccent(btn);
        if (accent) {
          const wantBox = true;
          const bg = rgbaOf(accent, 0.3) || "rgba(153, 179, 255, 0.3)";
          const bd = rgbaOf(accent, 0.85) || "rgba(153, 179, 255, 0.8)";
          btn.setAttribute("data-reborn-accent", accent);
          btn.style.setProperty("--folder-accent", accent);
          btn.style.setProperty("--folder-accent-bg", bg);
          btn.style.setProperty("--folder-accent-border", bd);
          btn.style.setProperty("color", accent, "important");
          btn.style.setProperty("background", bg, "important");
          btn.style.setProperty("background-color", bg, "important");
          btn.style.setProperty("border-color", bd, "important");
          btn.style.setProperty(
            "box-shadow",
            wantBox ? "inset 0 0 0 1px " + bd : "none",
            "important",
          );
          btn.classList.toggle("reborn-folder-box", wantBox);
          paintFolderIcon(btn, accent);
          btn.querySelectorAll("._dbm_colChange, span, font").forEach((n) => {
            try {
              n.style.setProperty("color", accent, "important");
            } catch (e) {}
          });
        } else {
          btn.removeAttribute("data-reborn-accent");
          btn.style.removeProperty("--folder-accent");
          btn.style.removeProperty("--folder-accent-bg");
          btn.style.removeProperty("--folder-accent-border");
          btn.style.removeProperty("color");
          btn.style.removeProperty("background");
          btn.style.removeProperty("background-color");
          btn.style.removeProperty("border-color");
          btn.style.removeProperty("box-shadow");
          btn.classList.remove("reborn-folder-box");
        }
      });

      // Pass 2 — never tint commands (keep black box design)
      buttons.forEach((btn) => {
        if (!isCmdEvtFolderBtn(btn)) clearChild(btn);
      });
    });

    flushChildStyles();
  }


  function rebornFolderPreview(isEvent) {
    const p = isEvent ? "e" : "";
    const nameEl = $(p + "folderName");
    const colorEl = $(p + "folderColor");
    const iconEl = $(p + "folderIcon");
    const previewName = $(p + "folderPreviewName");
    const previewIcon = $(p + "folderPreviewIcon");
    if (!previewName) return;

    const name = (nameEl && nameEl.value) || "Folder";
    previewName.textContent = name;

    const useColor = folderChecked(p + "customFolderColor");
    const color = (colorEl && colorEl.value) || "#f3d9a0";
    const accent = useColor ? color : "#f3d9a0";
    previewName.style.color = accent;
    const preview = previewName.parentElement;
    if (preview) {
      preview.style.setProperty("--folder-accent", accent);
      preview.classList.toggle("reborn-folder-box", !!useColor);
      if (useColor) {
        preview.style.setProperty("--folder-accent-bg", rgbaOf(accent, 0.28));
        preview.style.setProperty(
          "--folder-accent-border",
          rgbaOf(accent, 0.75),
        );
      } else {
        preview.style.removeProperty("--folder-accent-bg");
        preview.style.removeProperty("--folder-accent-border");
      }
    }
    previewName.style.fontWeight = folderChecked(p + "folderBold")
      ? "700"
      : "500";
    previewName.style.fontStyle = folderChecked(p + "folderItalic")
      ? "italic"
      : "normal";
    previewName.style.textDecoration = [
      folderChecked(p + "folderUnderline") ? "underline" : "",
      folderChecked(p + "folderStrikethrough") ? "line-through" : "",
    ]
      .filter(Boolean)
      .join(" ") || "none";

    if (previewIcon) {
      const raw = ((iconEl && iconEl.value) || "folder open").trim();
      const cls = raw
        .replace(/icon/gi, "")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .join(" ");
      previewIcon.className = (cls || "folder open") + " icon";
      previewIcon.style.color = accent;
    }

    document
      .querySelectorAll(
        `.reborn-folder-swatches[data-folder-swatches="${isEvent}"] .reborn-folder-swatch`,
      )
      .forEach((btn) => {
        btn.classList.toggle(
          "active",
          useColor &&
            (btn.getAttribute("data-color") || "").toLowerCase() ===
              color.toLowerCase(),
        );
      });

    const iconVal = ((iconEl && iconEl.value) || "").trim().toLowerCase();
    document
      .querySelectorAll(
        `.reborn-folder-icons[data-folder-icons="${isEvent}"] .reborn-folder-icon-btn`,
      )
      .forEach((btn) => {
        const v = (btn.getAttribute("data-icon") || "").toLowerCase();
        btn.classList.toggle(
          "active",
          iconVal === v || (!iconVal && v === "folder open"),
        );
      });
    syncFolderListColors();
  }

  window.rebornFolderPreview = rebornFolderPreview;

  function wireFolderExtras(isEvent) {
    const p = isEvent ? "e" : "";
    const swatchHost = document.querySelector(
      `.reborn-folder-swatches[data-folder-swatches="${isEvent}"]`,
    );
    if (swatchHost && !swatchHost.dataset.ready) {
      swatchHost.dataset.ready = "1";
      FOLDER_SWATCHES.forEach((c) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "reborn-folder-swatch";
        b.style.setProperty("--swatch", c);
        b.setAttribute("data-color", c);
        b.title = c;
        b.addEventListener("click", () => {
          const colorEl = $(p + "folderColor");
          if (colorEl) {
            colorEl.value = c;
            colorEl.dispatchEvent(new Event("input", { bubbles: true }));
          }
          setFolderCheckbox(p + "customFolderColor", true);
          if (window.DBM && DBM.tempFolderSaveData) {
            DBM.tempFolderSaveData({ target: colorEl }, isEvent);
          }
          rebornFolderPreview(isEvent);
        });
        swatchHost.appendChild(b);
      });
    }

    const iconHost = document.querySelector(
      `.reborn-folder-icons[data-folder-icons="${isEvent}"]`,
    );
    if (iconHost && !iconHost.dataset.ready) {
      iconHost.dataset.ready = "1";
      FOLDER_ICONS.forEach((name) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "reborn-folder-icon-btn";
        b.setAttribute("data-icon", name);
        b.title = name;
        b.innerHTML = `<i class="${name} icon"></i>`;
        b.addEventListener("click", () => {
          const iconEl = $(p + "folderIcon");
          if (iconEl) {
            iconEl.value = name === "folder open" ? "" : name;
            iconEl.dispatchEvent(new Event("change", { bubbles: true }));
          }
          if (window.DBM && DBM.tempFolderSaveData) {
            DBM.tempFolderSaveData({ target: iconEl }, isEvent);
          }
          rebornFolderPreview(isEvent);
        });
        iconHost.appendChild(b);
      });
    }

    rebornFolderPreview(isEvent);
  }

  const _rebornLastActive = { myactions: null, emyactions: null };

  function enforceSingleListActive(list, preferBtn) {
    if (!list) return;
    const listId = list.id || "";
    const buttons = [
      ...list.querySelectorAll(
        "button.cmdevtbutton, button[id^='command'], button[id^='event']",
      ),
    ].filter((b) => !b.classList.contains("actionListHole"));
    const actives = buttons.filter(
      (b) =>
        b.classList.contains("active") || b.classList.contains("selected"),
    );
    if (preferBtn && buttons.includes(preferBtn)) {
      _rebornLastActive[listId] = preferBtn;
    }
    let keep = preferBtn || _rebornLastActive[listId];
    if (!keep || !actives.includes(keep)) {
      keep = actives.length ? actives[actives.length - 1] : null;
    }
    if (!keep) return;
    _rebornLastActive[listId] = keep;
    buttons.forEach((b) => {
      if (b === keep) return;
      if (b.classList.contains("active") || b.classList.contains("selected")) {
        b.classList.remove("active");
        b.classList.remove("selected");
      }
    });
  }

  function initFolderUi() {
    wireFolderExtras(false);
    wireFolderExtras(true);
    let lastCmd = "";
    let lastEvt = "";
    ["myactions", "emyactions"].forEach((id) => {
      const list = $(id);
      if (!list || list.dataset.rebornChildObs) return;
      list.dataset.rebornChildObs = "1";
      const obs = new MutationObserver(() => {
        clearTimeout(list._rebornChildT);
        list._rebornChildT = setTimeout(() => {
          enforceSingleListActive(list);
          syncFolderListColors();
        }, 30);
      });
      obs.observe(list, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class"],
      });
      // Capture click: after DBM toggles classes, keep only one active
      list.addEventListener(
        "click",
        (ev) => {
          const btn =
            ev.target && ev.target.closest && ev.target.closest("button");
          if (!btn || !list.contains(btn)) return;
          _rebornLastActive[list.id] = btn;
          setTimeout(() => enforceSingleListActive(list, btn), 0);
          setTimeout(() => enforceSingleListActive(list, btn), 50);
        },
        true,
      );
    });

    // Re-apply folder colors immediately on tab switch (avoid black→colored flash)
    ["a_tab_com", "a_tab_eve", "a_tab_sets", "a_tab_tools"].forEach((tid) => {
      const tab = $(tid);
      if (!tab || tab.dataset.rebornTabSync) return;
      tab.dataset.rebornTabSync = "1";
      tab.addEventListener("click", () => {
        setTimeout(syncFolderListColors, 0);
        setTimeout(syncFolderListColors, 50);
        setTimeout(syncFolderListColors, 150);
      });
    });

    setInterval(() => {
      enforceSingleListActive($('myactions'));
      enforceSingleListActive($('emyactions'));
      syncFolderListColors();
      const cmd = $("command-folder-content");
      const evt = $("event-folder-content");
      if (cmd && cmd.style.display !== "none") {
        const sig =
          ($("folderName") && $("folderName").value) +
          "|" +
          ($("folderColor") && $("folderColor").value) +
          "|" +
          ($("folderIcon") && $("folderIcon").value) +
          "|" +
          folderChecked("customFolderColor") +
          folderChecked("folderBold") +
          folderChecked("folderItalic") +
          folderChecked("folderUnderline") +
          folderChecked("folderStrikethrough");
        if (sig !== lastCmd) {
          lastCmd = sig;
          rebornFolderPreview(false);
        }
      }
      if (evt && evt.style.display !== "none") {
        const sig =
          ($("efolderName") && $("efolderName").value) +
          "|" +
          ($("efolderColor") && $("efolderColor").value) +
          "|" +
          ($("efolderIcon") && $("efolderIcon").value) +
          "|" +
          folderChecked("ecustomFolderColor") +
          folderChecked("efolderBold") +
          folderChecked("efolderItalic") +
          folderChecked("efolderUnderline") +
          folderChecked("efolderStrikethrough");
        if (sig !== lastEvt) {
          lastEvt = sig;
          rebornFolderPreview(true);
        }
      }
    }, 300);
  }
  function pinSideLabels() {
    const map = {
      createcommandbuttonlabel: "New",
      createfolderbuttonlabel: "Folder",
      createeventbuttonlabel: "New",
      createeventfolderbuttonlabel: "Folder",
    };
    Object.keys(map).forEach((id) => {
      const el = $(id);
      if (el && el.textContent.trim() !== map[id]) el.textContent = map[id];
    });
    [
      "createcommandbutton",
      "createfolderbutton",
      "createeventbutton",
      "createeventfolderbutton",
    ].forEach((id) => {
      const btn = $(id);
      if (!btn) return;
      btn.classList.remove(
        "dbm_animated",
        "vertical",
        "dbm_animated_button_commandevent_list",
      );
      btn.querySelectorAll(".hidden.content, .visible.content").forEach((n) => {
        const icon = n.querySelector("i.icon");
        const label = n.querySelector("span, .dbm_animated_label");
        if (icon && !btn.querySelector(":scope > i.icon")) {
          btn.insertBefore(icon, btn.firstChild);
        }
        if (label && label.id) {
          const keep = document.createElement("span");
          keep.id = label.id;
          keep.textContent = map[label.id] || label.textContent.trim();
          btn.appendChild(keep);
        }
        n.remove();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.title = "Discord Bot Maker (DBM-Reborn)";
    updateStatus();
    setInterval(updateStatus, 1500);
    pinSideLabels();
    setInterval(pinSideLabels, 1500);
    initFolderUi();

    wireSearch(
      "commandSearch",
      "myactions",
      "commandsEmpty",
      () => DBM.onCreateCommand(false),
      "No commands",
    );
    wireSearch(
      "eventSearch",
      "emyactions",
      "eventsEmpty",
      () => DBM.onCreateCommand(true),
      "No events",
    );

    const copyBtn = $("copyTokenButton");
    if (copyBtn) copyBtn.addEventListener("click", copyToken);

    fetchLastUpdate();
  });
})();
