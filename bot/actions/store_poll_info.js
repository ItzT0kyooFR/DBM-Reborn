module.exports = {
  name: "Store Poll Info",
  section: "Messaging",

  subtitle(data, presets) {
    const info = [
      "Poll Object",
      "Question",
      "Answers List",
      "Is Finalized?",
      "Allow Multiselect?",
      "Expires Timestamp",
      "Total Votes",
      "Answers Texts",
    ];
    return `${presets.getMessageText(data.message, data.varName)} - ${
      info[parseInt(data.info, 10)] || "Unknown"
    }`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.2.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/store_poll_info.js",
  },

  variableStorage(data, varType) {
    const type = parseInt(data.storage, 10);
    if (type !== varType) return;
    const types = [
      "Poll",
      "Text",
      "List",
      "Boolean",
      "Boolean",
      "Number",
      "Number",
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
<span class="dbminputlabel">Source Info</span>
<select id="info" class="round">
  <option value="0" selected>Poll Object</option>
  <option value="1">Question</option>
  <option value="2">Answers List</option>
  <option value="3">Is Finalized?</option>
  <option value="4">Allow Multiselect?</option>
  <option value="5">Expires Timestamp</option>
  <option value="6">Total Votes</option>
  <option value="7">Answers Texts</option>
</select>
<br>
<store-in-variable dropdownLabel="Store In" selectId="storage" variableContainerId="varNameContainer2" variableInputId="varName2"></store-in-variable>
`
    );
  },

  init() {},

  async action(cache) {
    const data = cache.actions[cache.index];
    const msg = await this.getMessageFromData(
      data.message,
      data.varName,
      cache,
    );
    const poll = msg?.poll;
    if (!poll) return this.callNextAction(cache);
    const info = parseInt(data.info, 10);
    let result;
    switch (info) {
      case 0:
        result = poll;
        break;
      case 1:
        result = poll.question?.text;
        break;
      case 2:
        result = Array.from(poll.answers.values());
        break;
      case 3:
        result = Boolean(poll.resultsFinalized);
        break;
      case 4:
        result = Boolean(poll.allowMultiselect);
        break;
      case 5:
        result = poll.expiresTimestamp;
        break;
      case 6:
        result = Array.from(poll.answers.values()).reduce(
          (n, a) => n + (a.voteCount || 0),
          0,
        );
        break;
      case 7:
        result = Array.from(poll.answers.values())
          .map((a) => a.text)
          .filter(Boolean)
          .join(", ");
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
