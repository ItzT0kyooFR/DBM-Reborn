module.exports = {
  name: "Store Forward Info",
  section: "Messaging",

  subtitle(data, presets) {
    const info = [
      "Is Forwarded?",
      "Original Message ID",
      "Original Channel ID",
      "Original Guild ID",
      "Snapshot Message",
      "Snapshot Content",
      "Snapshot Author",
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
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/store_forward_info.js",
  },

  variableStorage(data, varType) {
    const type = parseInt(data.storage, 10);
    if (type !== varType) return;
    const types = [
      "Boolean",
      "Message ID",
      "Channel ID",
      "Server ID",
      "Message",
      "Text",
      "User",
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
    <option value="0" selected>Is Forwarded?</option>
    <option value="1">Original Message ID</option>
    <option value="2">Original Channel ID</option>
    <option value="3">Original Guild ID</option>
    <option value="4">Snapshot Message</option>
    <option value="5">Snapshot Content</option>
    <option value="6">Snapshot Author</option>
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
    const { MessageFlags, MessageReferenceType } = require("discord.js");
    const msg = await this.getMessageFromData(
      data.message,
      data.varName,
      cache,
    );
    if (!msg) return this.callNextAction(cache);

    const isForward = Boolean(
      msg.flags?.has(MessageFlags.HasSnapshot) ||
        msg.reference?.type === MessageReferenceType.Forward,
    );
    const snapshot = msg.messageSnapshots?.first?.() || null;
    const info = parseInt(data.info, 10);
    let result;
    switch (info) {
      case 0:
        result = isForward;
        break;
      case 1:
        result = msg.reference?.messageId ?? null;
        break;
      case 2:
        result = msg.reference?.channelId ?? null;
        break;
      case 3:
        result = msg.reference?.guildId ?? null;
        break;
      case 4:
        result = snapshot;
        break;
      case 5:
        result = snapshot?.content ?? null;
        break;
      case 6:
        result = snapshot?.author ?? null;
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
