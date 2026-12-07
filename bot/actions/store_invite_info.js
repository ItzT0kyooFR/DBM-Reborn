module.exports = {
  name: "Store Invite Info",
  section: "Invite Control",

  subtitle(data, presets) {
    const info = [
      "Invite Object",
      "Code",
      "URL",
      "Uses",
      "Max Uses",
      "Inviter",
      "Expires Timestamp",
      "Channel",
      "Temporary?",
      "Created Timestamp",
    ];
    return `${presets.getVariableText(data.invite, data.varName)} - ${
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
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/store_invite_info.js",
  },

  variableStorage(data, varType) {
    if (parseInt(data.storage, 10) !== varType) return;
    const types = [
      "Invite",
      "Text",
      "URL",
      "Number",
      "Number",
      "User",
      "Number",
      "Channel",
      "Boolean",
      "Number",
    ];
    return [data.varName2, types[parseInt(data.info, 10)] || "Unknown Type"];
  },

  fields: ["invite", "varName", "info", "storage", "varName2"],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<retrieve-from-variable dropdownLabel="Invite" selectId="invite" variableContainerId="varNameContainer" variableInputId="varName"></retrieve-from-variable>
<br><br><br>
<span class="dbminputlabel">Source Info</span>
<select id="info" class="round">
  <option value="0" selected>Invite Object</option>
  <option value="1">Code</option>
  <option value="2">URL</option>
  <option value="3">Uses</option>
  <option value="4">Max Uses</option>
  <option value="5">Inviter</option>
  <option value="6">Expires Timestamp</option>
  <option value="7">Channel</option>
  <option value="8">Temporary?</option>
  <option value="9">Created Timestamp</option>
</select>
<br><br>
<store-in-variable dropdownLabel="Store In" selectId="storage" variableContainerId="varNameContainer2" variableInputId="varName2"></store-in-variable>
`
    );
  },

  init() {},

  action(cache) {
    const data = cache.actions[cache.index];
    const invite = this.getVariable(
      parseInt(data.invite, 10),
      this.evalMessage(data.varName, cache),
      cache,
    );
    if (!invite) return this.callNextAction(cache);
    const info = parseInt(data.info, 10);
    let result;
    switch (info) {
      case 0:
        result = invite;
        break;
      case 1:
        result = invite.code;
        break;
      case 2:
        result = invite.url;
        break;
      case 3:
        result = invite.uses;
        break;
      case 4:
        result = invite.maxUses;
        break;
      case 5:
        result = invite.inviter;
        break;
      case 6:
        result = invite.expiresTimestamp;
        break;
      case 7:
        result = invite.channel;
        break;
      case 8:
        result = Boolean(invite.temporary);
        break;
      case 9:
        result = invite.createdTimestamp;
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
