module.exports = {
  name: "Delete Scheduled Event",
  section: "Server Control",

  subtitle(data) {
    return `Delete event ${data.eventId}`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/delete_scheduled_event.js",
  },

  fields: ["server", "varName", "eventId"],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<server-input dropdownLabel="Server" selectId="server" variableContainerId="varNameContainer" variableInputId="varName"></server-input>
<br><br><br>
<span class="dbminputlabel">Event ID</span>
<input id="eventId" class="round" type="text">
`
    );
  },

  init() {},

  async action(cache) {
    const data = cache.actions[cache.index];
    const server = await this.getServerFromData(
      data.server,
      data.varName,
      cache,
    );
    const eventId = this.evalMessage(data.eventId, cache);
    try {
      const event = await server.scheduledEvents.fetch(eventId);
      await event.delete();
    } catch (err) {
      this.displayError(data, cache, err);
    }
    this.callNextAction(cache);
  },

  mod() {},
};
