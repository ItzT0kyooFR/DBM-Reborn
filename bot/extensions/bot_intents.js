//---------------------------------------------------------------------
// Credits
//---------------------------------------------------------------------
// Originally created by Shadow (DBM-POLAND / DBM-v14).
// https://github.com/shadoow051
//
// Edited for DBM-Reborn by ItzT0kyooFR.
// Thanks to Shadow for the original work this module is based on.
//---------------------------------------------------------------------

const PRIVILEGED = ["GuildPresences", "GuildMembers", "MessageContent"];

const INTENTS = [
  "Guilds",
  "GuildMembers",
  "GuildModeration",
  "GuildExpressions",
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

const INTENT_LABELS = {
  Guilds: "Guilds",
  GuildMembers: "Guild Members***",
  GuildModeration: "Guild Bans",
  GuildExpressions: "Guild Emojis & Stickers",
  GuildIntegrations: "Guild Integrations",
  GuildWebhooks: "Guild Webhooks",
  GuildInvites: "Guild Invites",
  GuildVoiceStates: "Guild Voice States",
  GuildPresences: "Guild Presences***",
  GuildMessages: "Guild Messages",
  GuildMessageReactions: "Guild Message Reactions",
  GuildMessageTyping: "Guild Message Typing",
  DirectMessages: "Direct Messages",
  DirectMessageReactions: "Direct Message Reactions",
  DirectMessageTyping: "Direct Message Typing",
  MessageContent: "Message Content***",
  GuildScheduledEvents: "Guild Scheduled Events",
  AutoModerationConfiguration: "Auto Moderation Configuration",
  AutoModerationExecution: "Auto Moderation Execution",
  GuildMessagePolls: "Guild Message Polls",
  DirectMessagePolls: "Direct Message Polls",
};

const INTENT_ALIASES = {
  GuildBans: "GuildModeration",
  GuildEmojisAndStickers: "GuildExpressions",
};

const LEGACY_23_INTENTS = [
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

const UI_MASK_ALL = (1 << INTENTS.length) - 1;

function normalizeIntentName(name) {
  return INTENT_ALIASES[name] || name;
}

function arrayToUiMask(names) {
  return names.reduce((mask, raw) => {
    const i = INTENTS.indexOf(normalizeIntentName(raw));
    if (i !== -1) mask |= 1 << i;
    return mask;
  }, 0);
}

function legacy23MaskToUiMask(n) {
  let mask = 0;
  for (let i = 0; i < LEGACY_23_INTENTS.length; i++) {
    if (n & (1 << i)) {
      const j = INTENTS.indexOf(normalizeIntentName(LEGACY_23_INTENTS[i]));
      if (j !== -1) mask |= 1 << j;
    }
  }
  return mask;
}

function numericToUiMask(n) {
  if (n < 0) return 0;
  if (n >> 21) return legacy23MaskToUiMask(n);
  return n & UI_MASK_ALL;
}

function resolveStoredToUiMask(stored) {
  if (Array.isArray(stored)) return arrayToUiMask(stored);
  if (typeof stored !== "number") return 0;
  if (stored === -1) return UI_MASK_ALL;
  if (stored === -2) {
    return PRIVILEGED.reduce(
      (mask, name) => mask | (1 << INTENTS.indexOf(name)),
      0,
    );
  }
  if (stored >= 0) return numericToUiMask(stored);
  return 0;
}

function checkboxHtml(name, uiMask) {
  const i = INTENTS.indexOf(name);
  const checked = i !== -1 && uiMask & (1 << i) ? "checked" : "";
  const label = INTENT_LABELS[name] || name;
  return `<input type="checkbox" id="${name}" name="${name}" value="${name}" ${checked}><label for="${name}">${label}</label><br>`;
}

module.exports = {
  name: "Bot Intents",

  isEditorExtension: true,

  author: "ItzT0kyooFR",
  help: "https://dbm.t0kyoo.fr",
  authorUrl: "https://github.com/ItzT0kyooFR",
  downloadUrl:
    "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/extensions/bot_intents.js",

  saveButtonText: "Save Intents",

  fields: [],

  defaultFields: {
    intents: -2,
  },

  size: function () {
    return { width: 550, height: 480 };
  },

  html: function (data) {
    if (data.intents === null || data.intents === undefined) {
      data.intents = -2;
    }
    const uiMask = resolveStoredToUiMask(data.intents);
    const col1 = INTENTS.slice(0, 12).map((n) => checkboxHtml(n, uiMask)).join("\n");
    const col2 = INTENTS.slice(12).map((n) => checkboxHtml(n, uiMask)).join("\n");

    return `
		<div style="padding: 10px 10px 10px 10px;">
			<input type="radio" id="All" name="RatioButton" value="All" ${
        data.intents === -1 ? "checked" : ""
      }>
			<label for="All">All Intents</label><br>

      <input type="radio" id="Privileged" name="RatioButton" value="Privileged" ${
        data.intents === -2 ? "checked" : ""
      }>
			<label for="Privileged">Privileged***</label><br>

			<input type="radio" id="NonPrivileged" name="RatioButton" value="NonPrivileged" ${
        data.intents === -3 ? "checked" : ""
      }>
			<label for="NonPrivileged">Non-Privileged</label><br>

			<input type="radio" id="Custom" name="RatioButton" value="Custom" ${
        Array.isArray(data.intents) ? "checked" : ""
      }>
			<label for="Custom">Custom</label><br>

      <br>
			<hr>
      <br>

    <div style="display: flex; gap: 20px;">
     <div style="flex: 1;">
     ${col1}
     </div>
     <div style="flex: 1;">
     ${col2}
     </div>
    </div>

      <br>
			<hr>
      <br>

			<label>*** These require your bot to have them enabled in the developer portal. Furthermore, they can only be enabled if your bot is in less than 100 servers or is whitelisted. If you enable them without turning them on in the portal, your bot will crash!</label>
		</div>`;
  },

  init: function (document, globalObject) {
    const data = globalObject.data;
    function enableAll(enable) {
      for (let i = 0; i < INTENTS.length; i++) {
        const el = document.getElementById(INTENTS[i]);
        if (el) el.disabled = !enable;
      }
    }
    const allRadio = document.getElementById("All");
    if (allRadio) {
      allRadio.onclick = function () {
        enableAll(true);
        for (let i = 0; i < INTENTS.length; i++) {
          const el = document.getElementById(INTENTS[i]);
          if (el) el.checked = true;
        }
        enableAll(false);
      };
    }
    const privRadio = document.getElementById("Privileged");
    if (privRadio) {
      privRadio.onclick = function () {
        enableAll(true);
        for (let i = 0; i < INTENTS.length; i++) {
          const el = document.getElementById(INTENTS[i]);
          if (el) el.checked = PRIVILEGED.indexOf(INTENTS[i]) !== -1;
        }
        enableAll(false);
      };
    }
    const nonPrivRadio = document.getElementById("NonPrivileged");
    if (nonPrivRadio) {
      nonPrivRadio.onclick = function () {
        enableAll(true);
        for (let i = 0; i < INTENTS.length; i++) {
          const el = document.getElementById(INTENTS[i]);
          if (el) el.checked = PRIVILEGED.indexOf(INTENTS[i]) === -1;
        }
        enableAll(false);
      };
    }
    const customRadio = document.getElementById("Custom");
    if (customRadio) {
      customRadio.onclick = function () {
        enableAll(true);
        const mask = resolveStoredToUiMask(data.intents);
        for (let i = 0; i < INTENTS.length; i++) {
          const el = document.getElementById(INTENTS[i]);
          if (el) el.checked = !!(mask & (1 << i));
        }
      };
    }
    if (allRadio && allRadio.checked) allRadio.onclick();
    else if (privRadio && privRadio.checked) privRadio.onclick();
    else if (nonPrivRadio && nonPrivRadio.checked) nonPrivRadio.onclick();
    else if (customRadio && customRadio.checked) customRadio.onclick();
    else {
      if (customRadio) customRadio.onclick();
    }
  },

  close: function (document, data, globalObject) {
    const selectedMode = document.querySelector(
      "input[name='RatioButton']:checked",
    ).value;
    if (selectedMode === "All") {
      data.intents = -1;
    } else if (selectedMode === "Privileged") {
      data.intents = -2;
    } else if (selectedMode === "NonPrivileged") {
      data.intents = -3;
    } else {
      const selectedIntents = [];
      INTENTS.forEach((name) => {
        const cb = document.getElementById(name);
        if (cb && cb.checked) selectedIntents.push(name);
      });
      data.intents = selectedIntents;
    }
    try {
      const { ipcRenderer } = require("electron");
      ipcRenderer.sendSync("setGlobal", {
        name: "botIntents",
        value: data.intents,
      });
    } catch (e) {}
    try {
      const { BrowserWindow } = require("@electron/remote");
      BrowserWindow.getAllWindows().forEach((win) => {
        if (win.isDestroyed()) return;
        win.webContents
          .executeJavaScript(
            "window.__dbmRefreshIntents && window.__dbmRefreshIntents()",
          )
          .catch(() => {});
      });
    } catch (e) {}
  },

  mod: function (DBM) {
    const { GatewayIntentBits } = DBM.DiscordJS || require("discord.js");

    function uiMaskToGatewayBits(mask) {
      let bits = 0;
      for (let i = 0; i < INTENTS.length; i++) {
        if (mask & (1 << i)) {
          const bit = GatewayIntentBits[INTENTS[i]];
          if (bit) bits |= bit;
        }
      }
      return bits;
    }

    function resolveCustomIntents(stored) {
      if (Array.isArray(stored)) {
        let bits = 0;
        for (const raw of stored) {
          const name = normalizeIntentName(raw);
          const bit = GatewayIntentBits[name];
          if (bit) bits |= bit;
        }
        return bits;
      }
      if (typeof stored === "number" && stored >= 0) {
        return uiMaskToGatewayBits(numericToUiMask(stored));
      }
      return DBM.Bot.NON_PRIVILEGED_INTENTS;
    }

    DBM.Bot.intents = function () {
      const intentData = DBM.Files?.data.settings?.["Bot Intents"];
      const intents = intentData?.customData?.["Bot Intents"]?.intents;
      if (!intentData || typeof intents === "undefined")
        return DBM.Bot.NON_PRIVILEGED_INTENTS;
      if (intents === -1) return DBM.Bot.ALL_INTENTS;
      if (intents === -2) return DBM.Bot.PRIVILEGED_INTENTS;
      if (intents === -3) return DBM.Bot.NON_PRIVILEGED_INTENTS;
      return resolveCustomIntents(intents);
    };
  },
};