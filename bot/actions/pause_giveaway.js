module.exports = {
  name: "Pause Giveaway",
  section: "Giveaways",

  subtitle(data, presets) {
    return `Pause ${data.giveawayId || ""}`;
  },
  meta: {
    version: "4.0.0",
    modVersion: "1.1.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/pause_giveaway.js",
  },

  fields: [
    "giveawayId",
    "unpauseAfter"
  ],
  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity: 0.2; transition: opacity 0.3s; font-weight: 900; font-size: 16px; padding: 5px; border-radius: 5px; background: rgba(0, 0, 0, 0.49); border:1px solid rgba(132, 132, 132, 1); position: fixed; bottom: 0; left: 0; z-index: 999999;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity: 0.2; transition: opacity 0.3s; font-weight: 900; font-size: 16px; padding: 5px; border-radius: 5px; background: rgba(0, 0, 0, 0.49); border:1px solid rgba(132, 132, 132, 1); position: fixed; bottom: 0; right: 0; z-index: 999999;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<style>
  #gwRoot { display: flex; flex-direction: column; gap: 12px; width: 100%; box-sizing: border-box; }
  #gwRoot * { box-sizing: border-box; }
  #gwRoot .gw-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  #gwRoot .gw-box {
    border: 1px solid rgba(132,132,132,0.4); border-radius: 10px;
    background: rgba(0,0,0,0.32); padding: 12px; display: flex; flex-direction: column; gap: 10px;
  }
</style>
<div id="gwRoot">
  <div class="gw-box">
    <div class="gw-field">
      <span class="dbminputlabel">Giveaway ID</span>
      <input id="giveawayId" class="round" type="text">
    </div>
    <div class="gw-field">
      <span class="dbminputlabel">Auto-Unpause After (ms or timestamp, optional)</span>
      <input id="unpauseAfter" class="round" type="text">
    </div>
  </div>
</div>
`
    );
  },

  init() {},
  async action(cache) {
    const data = cache.actions[cache.index];
    const DBM = this.getDBM();
    const { Giveaways } = DBM;
    if (!Giveaways || typeof Giveaways.get !== "function") {
      this.displayError(data, cache, new Error("Giveaways Engine not loaded"));
      return this.callNextAction(cache);
    }
    const makeCtx = () => ({
      getMemberData: (member, name) => {
        try {
          return member?.user?.data?.(name) ?? member?.data?.(name);
        } catch {
          return undefined;
        }
      },
      getServerData: (guild, name) => {
        try {
          return guild?.data?.(name);
        } catch {
          return undefined;
        }
      },
      getVariable: (type, name) => {
        try {
          return this.getVariable(parseInt(type, 10) || 1, name, cache);
        } catch {
          return undefined;
        }
      },
    });

    const id = this.evalMessage(data.giveawayId, cache);
    if (!id) return this.callNextAction(cache);
    const u = this.evalMessage(data.unpauseAfter, cache);
    try {
      await Giveaways.pause(id, { unpauseAfter: u ? Number(u) : null });
    } catch (e) { this.displayError(data, cache, e); }
    this.callNextAction(cache);
  
  },
  mod() {},
};
