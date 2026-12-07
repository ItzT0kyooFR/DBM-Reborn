//---------------------------------------------------------------------
// Credits
//---------------------------------------------------------------------
// Originally created by Shadow (DBM-POLAND / DBM-v14).
// https://github.com/shadoow051
//
// Edited for DBM-Reborn by ItzT0kyooFR.
// Thanks to Shadow for the original work this module is based on.
//---------------------------------------------------------------------

//---------------------------------------------------------------------
// Defining global array of partials so they are not repeated later on.
//---------------------------------------------------------------------

const PARTIALS = [
  "User",
  "Channel",
  "GuildMember",
  "Message",
  "Reaction",
  "GuildScheduledEvent",
  "ThreadMember",
  "SoundboardSound",
  "Poll",
  "PollAnswer",
];

module.exports = {
  //---------------------------------------------------------------------
  // Editor Extension Name
  //---------------------------------------------------------------------

  name: "Bot Partials",

  //---------------------------------------------------------------------
  // Is Editor Extension
  //---------------------------------------------------------------------

  isEditorExtension: true,

  author: "ItzT0kyooFR",
  help: "https://dbm.t0kyoo.fr",
  authorUrl: "https://github.com/ItzT0kyooFR",
  downloadUrl:
    "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/extensions/bot_partials.js",

  //---------------------------------------------------------------------
  // Save Button Text
  //---------------------------------------------------------------------

  saveButtonText: "Save Partials",

  //---------------------------------------------------------------------
  // Extension Fields
  //---------------------------------------------------------------------

  fields: [],

  //---------------------------------------------------------------------
  // Default Fields
  //---------------------------------------------------------------------

  defaultFields: {
    partials: [],
  },

  //---------------------------------------------------------------------
  // Extension Dialog Size
  //---------------------------------------------------------------------

  size: function () {
    return { width: 460, height: 360 };
  },

  //---------------------------------------------------------------------
  // Extension HTML
  //---------------------------------------------------------------------

  html: function (data) {
    if (!data.partials) {
      data.partials = [];
    }
    let result = `
    <div style="padding: 24px 16px 16px 16px;">
      <div style="padding: 0px 24px 0px 24px; display: flex; gap: 10px;">
        <div style="flex: 1; text-align: center;">
          <input type="radio" id="None" name="RatioButton" value="None" ${
            data.partials.length === 0 ? "checked" : ""
          }>
          <label for="None">No Partials</label>
        </div>

        <div style="flex: 1; text-align: center;">
          <input type="radio" id="AllPartials" name="RatioButton" value="AllPartials" ${
            data.partials.length === PARTIALS.length ? "checked" : ""
          }>
          <label for="AllPartials">All Partials</label>
        </div>

        <div style="flex: 1; text-align: center;">
          <input type="radio" id="Custom" name="RatioButton" value="Custom" ${
            data.partials.length > 0 && data.partials.length < PARTIALS.length
              ? "checked"
              : ""
          }>
          <label for="Custom">Custom</label>
        </div>
      </div>

      <br>
      <hr>
      <br>

      <div style="padding: 0px 24px 0px 24px;">
  `;
    const partialNames = [
      "User",
      "Channel (Enables DMs)",
      "Guild Member",
      "Message",
      "Reaction",
      "Guild Scheduled Event",
      "ThreadMember",
      "Soundboard Sound",
      "Poll",
      "Poll Answer",
    ];
    for (let i = 0; i < PARTIALS.length; i++) {
      const partial = PARTIALS[i];
      result += `
      <div style="width: 50%; float: left;">
        <input type="checkbox" id="${partial}" name="${partial}" value="${partial}" ${
        data.partials.includes(partial) ? "checked" : ""
      }>
        <label for="${partial}">${partialNames[i]}</label>
      </div>
      ${i % 2 === 1 ? `<div style="height: 24px;"><br></div>` : ""}
    `;
    }
    result += `</div>
      <div style="clear:both;padding:16px 24px 0 24px;font-size:12px;opacity:.85;">
        Les Partials permettent de recevoir des objets non présents dans le cache (message déjà envoyé, réaction sur un vieux message, DM, poll). Sans <b>Message</b> + <b>Reaction</b>, Message Deleted / Reaction Added ne se déclenchent souvent pas.
      </div>
    </div>`;
    return result;
  },

  //---------------------------------------------------------------------
  // Extension Dialog Init Code
  //---------------------------------------------------------------------

  init: function (document, globalObject) {
    const noneRadio = document.getElementById("None");
    const allRadio = document.getElementById("AllPartials");
    const customRadio = document.getElementById("Custom");
    function EnableAll(enable) {
      for (let i = 0; i < PARTIALS.length; i++) {
        const val = document.getElementById(PARTIALS[i]);
        if (val) val.disabled = !enable;
      }
    }
    if (noneRadio) {
      noneRadio.onclick = function () {
        EnableAll(false);
        for (let i = 0; i < PARTIALS.length; i++) {
          const val = document.getElementById(PARTIALS[i]);
          if (val) val.checked = false;
        }
      };
    }
    if (allRadio) {
      allRadio.onclick = function () {
        EnableAll(false);
        for (let i = 0; i < PARTIALS.length; i++) {
          const val = document.getElementById(PARTIALS[i]);
          if (val) val.checked = true;
        }
      };
    }

    if (customRadio) {
      customRadio.onclick = function () {
        EnableAll(true);
      };
    }
    if (allRadio && allRadio.checked) allRadio.onclick();
    else if (customRadio && customRadio.checked) customRadio.onclick();
    else if (noneRadio && noneRadio.checked) noneRadio.onclick();
  },

  //---------------------------------------------------------------------
  // Extension Dialog Close Code
  //---------------------------------------------------------------------

  close: function (document, data, globalObject) {
    let result = [];
    const noneRadio = document.getElementById("None");
    const allRadio = document.getElementById("AllPartials");
    const customRadio = document.getElementById("Custom");
    if (allRadio && allRadio.checked) {
      result = [...PARTIALS];
    } else if (customRadio && customRadio.checked) {
      for (let i = 0; i < PARTIALS.length; i++) {
        const partial = PARTIALS[i];
        const val = document.getElementById(partial).checked;
        if (val) result.push(partial);
      }
    }
    data.partials = result;
  },

  //---------------------------------------------------------------------
  // Editor Extension Bot Mod
  //---------------------------------------------------------------------

  mod: function (DBM) {
    const { Partials } = DBM.DiscordJS || require("discord.js");

    function resolvePartials(list) {
      if (!Array.isArray(list) || !list.length) return [];
      const out = [];
      for (const entry of list) {
        if (typeof entry === "number" && Number.isFinite(entry)) {
          out.push(entry);
          continue;
        }
        const key = String(entry || "").trim();
        if (!key) continue;
        const byName = Partials[key];
        if (typeof byName === "number") {
          out.push(byName);
          continue;
        }
        const upper = key.toUpperCase();
        const match = Object.keys(Partials).find(
          (k) => typeof Partials[k] === "number" && k.toUpperCase() === upper,
        );
        if (match) out.push(Partials[match]);
      }
      return [...new Set(out)];
    }

    DBM.Bot.usePartials = function () {
      const partialData = DBM.Files?.data.settings?.["Bot Partials"];
      const partials = partialData?.customData?.["Bot Partials"]?.partials;
      return resolvePartials(partials).length > 0;
    };

    DBM.Bot.partials = function () {
      const partialData = DBM.Files?.data.settings?.["Bot Partials"];
      const raw = partialData?.customData?.["Bot Partials"]?.partials;
      const partials = resolvePartials(raw);
      if (!partials.length) {
        console.warn(
          "[DBM-Reborn] Aucun Partial activé. Message Deleted, réactions hors cache et polls incomplets. Active au minimum Message, Reaction, Channel.",
        );
      }
      return partials;
    };
  },
};
