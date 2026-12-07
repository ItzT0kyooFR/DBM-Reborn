module.exports = {
  name: "End Poll",
  section: "Messaging",

  subtitle(data, presets) {
    return `End poll on ${presets.getMessageText(data.message, data.varName)}`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.1.1",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/end_poll.js",
  },

  fields: ["message", "varName"],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<message-input dropdownLabel="Source Message" selectId="message" variableContainerId="varNameContainer" variableInputId="varName"></message-input>
<br><br><br>
<div style="font-size:12px;opacity:.8;">Discord n'autorise à clore un sondage que son auteur (le bot). Sinon l'action est ignorée.</div>
`
    );
  },

  init() {},

  async action(cache) {
    const data = cache.actions[cache.index];
    let msg = await this.getMessageFromData(
      data.message,
      data.varName,
      cache,
    );
    if (!msg) {
      this.callNextAction(cache);
      return;
    }
    try {
      if (msg.partial) msg = await msg.fetch();
      if (!msg.poll) {
        this.callNextAction(cache);
        return;
      }
      const botId = this.getDBM().Bot.bot.user.id;
      if (msg.author?.id !== botId) {
        console.warn(
          "[End Poll] Ignored: Discord only allows ending a poll created by the bot.",
        );
        this.callNextAction(cache);
        return;
      }
      if (msg.poll.resultsFinalized) {
        this.callNextAction(cache);
        return;
      }
      if (typeof msg.poll.end === "function") {
        await msg.poll.end();
      } else {
        await msg.channel.messages.endPoll(msg.id);
      }
    } catch (err) {
      this.displayError(data, cache, err);
    }
    this.callNextAction(cache);
  },

  mod() {},
};
