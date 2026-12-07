module.exports = {
  name: "Forward Message",
  section: "Messaging",

  subtitle(data, presets) {
    return `Forward ${presets.getMessageText(
      data.message,
      data.varName,
    )} to ${presets.getChannelText(data.channel, data.channelVarName)}`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/forward_message.js",
  },

  variableStorage(data, varType) {
    const type = parseInt(data.storage, 10);
    if (type !== varType) return;
    return [data.varName2, "Message"];
  },

  fields: [
    "message",
    "varName",
    "channel",
    "channelVarName",
    "storage",
    "varName2",
  ],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<message-input dropdownLabel="Source Message" selectId="message" variableContainerId="varNameContainer" variableInputId="varName"></message-input>
<br><br><br>
<channel-input dropdownLabel="Target Channel" selectId="channel" variableContainerId="channelVarNameContainer" variableInputId="channelVarName"></channel-input>
<br><br><br>
<store-in-variable allowNone dropdownLabel="Store Forwarded Message In" selectId="storage" variableInputId="varName2" variableContainerId="varNameContainer2"></store-in-variable>
`
    );
  },

  init() {},

  async action(cache) {
    const data = cache.actions[cache.index];
    const message = await this.getMessageFromData(
      data.message,
      data.varName,
      cache,
    );
    const channel = await this.getChannelFromData(
      data.channel,
      data.channelVarName,
      cache,
    );

    if (!message || !channel) {
      this.displayError(
        data,
        cache,
        new Error("Forward Message: message or channel is missing"),
      );
      this.callNextAction(cache);
      return;
    }

    try {
      if (message.partial) await message.fetch();
      const forwarded = await message.forward(channel);
      const storage = parseInt(data.storage, 10);
      const varName2 = this.evalMessage(data.varName2, cache);
      this.storeValue(forwarded, storage, varName2, cache);
    } catch (err) {
      this.displayError(data, cache, err);
    }

    this.callNextAction(cache);
  },

  mod() {},
};
