module.exports = {
  name: "Fetch User",
  section: "Member Control",

  subtitle(data) {
    return `Fetch user ${data.userId}`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/fetch_user.js",
  },

  variableStorage(data, varType) {
    if (parseInt(data.storage, 10) !== varType) return;
    return [data.varName, "User"];
  },

  fields: ["userId", "storage", "varName"],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<span class="dbminputlabel">User ID</span>
<input id="userId" class="round" type="text">
<br>
<store-in-variable dropdownLabel="Store In" selectId="storage" variableContainerId="varNameContainer" variableInputId="varName"></store-in-variable>
`
    );
  },

  init() {},

  async action(cache) {
    const data = cache.actions[cache.index];
    const userId = this.evalMessage(data.userId, cache);
    try {
      const user = await this.getDBM().Bot.bot.users.fetch(userId, {
        force: true,
      });
      this.storeValue(
        user,
        parseInt(data.storage, 10),
        this.evalMessage(data.varName, cache),
        cache,
      );
    } catch (err) {
      this.displayError(data, cache, err);
    }
    this.callNextAction(cache);
  },

  mod() {},
};
