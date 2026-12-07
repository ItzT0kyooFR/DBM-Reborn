(function () {
  const META = {
    members: {
      title: "Guild Members",
      portal: "SERVER MEMBERS INTENT",
      dbm: "Guild Members",
    },
    presence: {
      title: "Presence",
      portal: "PRESENCE INTENT",
      dbm: "Guild Presences",
    },
    content: {
      title: "Message Content",
      portal: "MESSAGE CONTENT INTENT",
      dbm: "Message Content",
    },
    voice: {
      title: "Voice States",
      portal: null,
      dbm: "Guild Voice States",
    },
  };

  const ALWAYS = {
    "Find Member": ["members"],
    "Store Bot as Member": ["members"],
    "Store Data List": ["members"],
    "Check If Member": ["members"],
    "Check If Member In Server": ["members"],
    "Check Member Permissions": ["members"],
    "Move Member to Voice Channel": ["members", "voice"],
    "Store Member Info": ["members"],
    "Join Voice Channel": ["voice"],
    "Leave Voice Channel": ["voice"],
    "Set Member Mute": ["voice"],
    "Set Member Deafen": ["voice"],
  };

  const CONDITIONAL = {
    "Find Member": { field: "info", presence: ["7"] },
    "Check If Member": {
      field: "info",
      presence: ["12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22"],
    },
    "Store Member Info": { field: "info", presence: ["95", "100", "105"] },
    "Store Server Info": {
      field: "info",
      members: ["12", "15", "30", "33", "35"],
      presence: ["26", "27", "28", "29"],
    },
    "Store Message Info": { field: "info", content: ["2", "17"] },
    "Find Message": { field: "info", content: ["0"] },
  };

  const EVENT_RULES = [
    { test: /join voice|leave voice|move voice|voice channel switch/i, intents: ["voice"] },
    { test: /streaming|presence/i, intents: ["presence"] },
    { test: /member join|member leave|nickname|member role|boosted/i, intents: ["members"] },
  ];

  const PREFIX_TYPES = ["0", "1", "2", "3"];

  const INTENT_NAMES = {
    members: "GuildMembers",
    presence: "GuildPresences",
    content: "MessageContent",
    voice: "GuildVoiceStates",
  };

  const INTENTS_ORDER = [
    "Guilds",
    "GuildMembers",
    "GuildModeration",
    "GuildBans",
    "GuildExpressions",
    "GuildEmojisAndStickers",
    "GuildIntegrations",
    "GuildWebhooks",
    "GuildInvites",
    "GuildVoiceStates",
    "GuildPresences",
    "GuildMessages",
    "GuildMessageReactions",
    "GuildMessageTyping",
    "DirectMessages",
    "DirectMessageReactions",
    "DirectMessageTyping",
    "MessageContent",
    "GuildScheduledEvents",
    "AutoModerationConfiguration",
    "AutoModerationExecution",
    "GuildMessagePolls",
    "DirectMessagePolls",
  ];

  function coerce(raw) {
    if (raw === "-1") return -1;
    if (raw === "-2") return -2;
    if (raw === "-3") return -3;
    return raw;
  }

  function extractIntents(settings) {
    if (!settings) return undefined;
    return settings["Bot Intents"]?.customData?.["Bot Intents"]?.intents;
  }

  function readSettingsFile(projectPath) {
    if (!projectPath) return undefined;
    const fs = require("fs");
    const path = require("path");
    return JSON.parse(
      fs.readFileSync(path.join(projectPath, "data", "settings.json"), "utf8"),
    );
  }

  function readRawIntentsFromSources() {
    try {
      const fs = require("fs");
      const path = require("path");
      const dbm = window.DBM || {};

      const mem = extractIntents(dbm.Files?.data?.settings);
      if (typeof mem !== "undefined") return coerce(mem);

      const projects = [];
      if (dbm._currentProject) projects.push(dbm._currentProject);
      if (dbm.actLocs) projects.push(path.join(dbm.actLocs, ".."));
      if (dbm.extLocs) projects.push(path.join(dbm.extLocs, ".."));

      const editorRoots = [];
      if (dbm.mainLoc) editorRoots.push(dbm.mainLoc);
      if (typeof __dirname === "string") {
        editorRoots.push(path.join(__dirname, "..", "..", ".."));
      }

      editorRoots.forEach((root) => {
        try {
          const ed = JSON.parse(
            fs.readFileSync(path.join(root, "settings.json"), "utf8"),
          );
          if (ed["current-project"]) projects.push(ed["current-project"]);
        } catch (e) {}
      });

      for (let i = 0; i < projects.length; i++) {
        try {
          const raw = extractIntents(readSettingsFile(projects[i]));
          if (typeof raw !== "undefined") return coerce(raw);
        } catch (e) {}
      }
    } catch (e) {}
    return undefined;
  }

  function readRawIntents() {
    try {
      const { ipcRenderer } = require("electron");
      const cached = ipcRenderer.sendSync("getGlobal", "botIntents");
      if (typeof cached !== "undefined" && cached !== null) return coerce(cached);
    } catch (e) {}
    return readRawIntentsFromSources();
  }

  function isIntentOn(key) {
    const raw = readRawIntents();
    const name = INTENT_NAMES[key];
    if (typeof raw === "undefined") return true;
    if (raw === -1) return true;
    if (raw === -2) return key !== "voice";
    if (raw === -3) return key === "voice";
    if (Array.isArray(raw)) {
      if (raw.length === 0) return false;
      return raw.indexOf(name) !== -1;
    }
    if (typeof raw === "number" && raw >= 0) {
      const i = INTENTS_ORDER.indexOf(name);
      return i !== -1 && !!(raw & (1 << i));
    }
    return true;
  }

  function unique(list) {
    return list.filter((item, i) => list.indexOf(item) === i);
  }

  function missingIntents(keys) {
    return unique(keys).filter((k) => !isIntentOn(k));
  }

  function injectStyle() {
    if (document.getElementById("dbm-intent-alert-style")) return;
    const style = document.createElement("style");
    style.id = "dbm-intent-alert-style";
    style.textContent = `
      #dbm-intent-alert-host, #dbm-intent-alert-host-com, #dbm-intent-alert-host-eve {
        width: 100%;
      }
      .dbm-intent-alert {
        margin: 0 0 12px 0;
        padding: 10px 12px;
        border-radius: 6px;
        border: 1px solid #d4a017;
        background: rgba(212, 160, 23, 0.15);
        color: #f3d27a;
        font-size: 13px;
        line-height: 1.45;
        text-align: left;
        box-sizing: border-box;
      }
      .dbm-intent-alert + .dbm-intent-alert { margin-top: -6px; }
      .dbm-intent-alert b { color: #ffd666; }
      .dbm-intent-alert .dbm-intent-steps {
        opacity: 0.9;
        font-size: 12px;
        margin-top: 4px;
      }
    `;
    document.head.appendChild(style);
  }

  function buildBox(key) {
    const meta = META[key];
    if (!meta) return "";
    const portalStep = meta.portal
      ? `1. Discord Developer Portal → your application → <b>Bot</b> → Privileged Gateway Intents → enable <b>${meta.portal}</b><br>2. In DBM: <b>Extensions → Bot Intents</b> → check <b>${meta.dbm}</b>`
      : `In DBM: <b>Extensions → Bot Intents</b> → check <b>${meta.dbm}</b>`;
    return `<div class="dbm-intent-alert"><b>⚠ Intent required: ${meta.title}</b><br>If this intent is not enabled, this action may throw errors and fail.<div class="dbm-intent-steps">${portalStep}</div></div>`;
  }

  function intentsForAction(name) {
    const keys = (ALWAYS[name] || []).slice();
    const cond = CONDITIONAL[name];
    if (cond) {
      const field = document.getElementById(cond.field);
      const value = field ? String(field.value) : "";
      ["members", "presence", "content", "voice"].forEach((key) => {
        if (cond[key] && cond[key].includes(value) && keys.indexOf(key) === -1) {
          keys.push(key);
        }
      });
    }
    return unique(keys);
  }

  function render(host, keys) {
    if (!host) return;
    host.innerHTML = keys.map(buildBox).join("");
  }

  function actionName() {
    const label = document.getElementById("action-label");
    return label ? label.textContent.replace(/\s+/g, " ").trim() : "";
  }

  function bindConditional(name) {
    const cond = CONDITIONAL[name];
    if (!cond) return;
    const field = document.getElementById(cond.field);
    if (!field || field.dataset.dbmIntentBound === "1") return;
    field.dataset.dbmIntentBound = "1";
    field.addEventListener("change", refreshAction);
  }

  function refreshAction() {
    const host = document.getElementById("dbm-intent-alert-host");
    if (!host) return;
    const name = actionName();
    bindConditional(name);
    render(host, missingIntents(intentsForAction(name)));
  }

  function initActionEditor() {
    const main = document.getElementById("action-main");
    const input = document.querySelector(".action-input");
    if (!main || !input) return false;
    injectStyle();
    let host = document.getElementById("dbm-intent-alert-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "dbm-intent-alert-host";
      input.insertBefore(host, main);
    }
    const label = document.getElementById("action-label");
    const observer = new MutationObserver(refreshAction);
    if (label) observer.observe(label, { childList: true, characterData: true, subtree: true });
    observer.observe(main, { childList: true });
    bindIntentIpc();
    refreshAction();
    return true;
  }

  function selectedEventText() {
    const sel = document.getElementById("event-type");
    if (!sel) return "";
    const opt = sel.options[sel.selectedIndex];
    return opt ? opt.textContent.trim() : "";
  }

  function intentsForEvent(text) {
    const keys = [];
    EVENT_RULES.forEach((rule) => {
      if (rule.test.test(text)) keys.push.apply(keys, rule.intents);
    });
    return unique(keys);
  }

  function publishIntents() {
    try {
      const { ipcRenderer } = require("electron");
      const raw = readRawIntentsFromSources();
      if (typeof raw === "undefined") return;
      if (Array.isArray(raw) && raw.length === 0) {
        const cached = ipcRenderer.sendSync("getGlobal", "botIntents");
        if (cached === -1 || cached === -2 || cached === -3) return;
      }
      ipcRenderer.sendSync("setGlobal", { name: "botIntents", value: raw });
    } catch (e) {}
  }

  function renderMainAlerts() {
    const comHost = document.getElementById("dbm-intent-alert-host-com");
    const eveHost = document.getElementById("dbm-intent-alert-host-eve");
    const comType = document.getElementById("comType");
    if (comHost && comType) {
      const needContent = PREFIX_TYPES.indexOf(String(comType.value)) !== -1;
      render(comHost, missingIntents(needContent ? ["content"] : []));
    }
    if (eveHost) render(eveHost, missingIntents(intentsForEvent(selectedEventText())));
  }

  function refreshMain() {
    publishIntents();
    renderMainAlerts();
  }

  function bindIntentIpc() {
    window.__dbmRefreshIntents = function () {
      refreshAction();
      renderMainAlerts();
    };
    try {
      const { ipcRenderer } = require("electron");
      ipcRenderer.on("botIntentsUpdated", window.__dbmRefreshIntents);
      window.addEventListener("focus", window.__dbmRefreshIntents);
    } catch (e) {}
  }

  function placeHost(id, beforeEl) {
    let host = document.getElementById(id);
    if (host) return host;
    host = document.createElement("div");
    host.id = id;
    host.style.padding = "8px 0 0 0";
    beforeEl.parentNode.insertBefore(host, beforeEl);
    return host;
  }

  function initMainEditor() {
    const comList = document.querySelector('action-list-input[actionListId="actions"]');
    const eveList = document.querySelector('action-list-input[actionListId="event-actions"]');
    if (!comList && !eveList) return false;
    injectStyle();
    if (comList) placeHost("dbm-intent-alert-host-com", comList);
    if (eveList) placeHost("dbm-intent-alert-host-eve", eveList);
    const comType = document.getElementById("comType");
    const eventType = document.getElementById("event-type");
    if (comType) comType.addEventListener("change", refreshMain);
    if (eventType) eventType.addEventListener("change", refreshMain);
    const observer = new MutationObserver(refreshMain);
    if (eventType) observer.observe(eventType, { childList: true, subtree: true, attributes: true });
    bindIntentIpc();
    refreshMain();
    return true;
  }

  function boot() {
    if (initActionEditor()) return;
    if (initMainEditor()) return;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
