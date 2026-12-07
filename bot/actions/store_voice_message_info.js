module.exports = {
  name: "Store Voice Message Info",
  section: "Messaging",

  subtitle(data, presets) {
    const info = [
      "Is Voice Message?",
      "Duration (seconds)",
      "Waveform",
      "Audio URL",
      "Attachment Object",
      "Filename",
    ];
    return `${presets.getMessageText(data.message, data.varName)} - ${
      info[parseInt(data.info, 10)] || "Unknown"
    }`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/store_voice_message_info.js",
  },

  variableStorage(data, varType) {
    const type = parseInt(data.storage, 10);
    if (type !== varType) return;
    const types = [
      "Boolean",
      "Number",
      "Text",
      "URL",
      "Attachment",
      "Text",
    ];
    return [data.varName2, types[parseInt(data.info, 10)] || "Unknown Type"];
  },

  fields: ["message", "varName", "info", "storage", "varName2"],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<message-input dropdownLabel="Source Message" selectId="message" variableContainerId="varNameContainer" variableInputId="varName"></message-input>
<br><br><br>
<div style="padding-top: 8px;">
  <span class="dbminputlabel">Source Info</span><br>
  <select id="info" class="round">
    <option value="0" selected>Is Voice Message?</option>
    <option value="1">Duration (seconds)</option>
    <option value="2">Waveform</option>
    <option value="3">Audio URL</option>
    <option value="4">Attachment Object</option>
    <option value="5">Filename</option>
  </select>
</div>
<br><br><br>
<store-in-variable dropdownLabel="Store In" selectId="storage" variableContainerId="varNameContainer2" variableInputId="varName2"></store-in-variable>
`
    );
  },

  init() {},

  async action(cache) {
    const data = cache.actions[cache.index];
    const { MessageFlags } = require("discord.js");
    const msg = await this.getMessageFromData(
      data.message,
      data.varName,
      cache,
    );
    if (!msg) return this.callNextAction(cache);

    const attachment = msg.attachments?.first() || null;
    const info = parseInt(data.info, 10);
    let result;
    switch (info) {
      case 0:
        result = Boolean(msg.flags?.has(MessageFlags.IsVoiceMessage));
        break;
      case 1:
        result = attachment?.duration ?? null;
        break;
      case 2:
        result = attachment?.waveform ?? null;
        break;
      case 3:
        result = attachment?.url ?? null;
        break;
      case 4:
        result = attachment;
        break;
      case 5:
        result = attachment?.name ?? null;
        break;
      default:
        break;
    }

    if (result !== undefined) {
      this.storeValue(
        result,
        parseInt(data.storage, 10),
        this.evalMessage(data.varName2, cache),
        cache,
      );
    }
    this.callNextAction(cache);
  },

  mod() {},
};
