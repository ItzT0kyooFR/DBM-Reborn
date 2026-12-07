module.exports = {
  name: "Check Giveaway",
  section: "Giveaways",

  subtitle(data, presets) {
    return `Check ${data.info} → ${data.giveawayId || ""}`;
  },
  meta: {
    version: "4.0.0",
    modVersion: "1.1.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/check_giveaway.js",
  },

  fields: [
    "giveawayId",
    "info",
    "member",
    "varName",
    "branch"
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
  #gwRoot .gw-branch {
    padding-top: 10px; border-top: 1px solid rgba(132,132,132,0.28);
  }
</style>
<div id="gwRoot">
  <div class="gw-box">
    <div class="gw-field">
      <span class="dbminputlabel">Giveaway ID</span>
      <input id="giveawayId" class="round" type="text">
    </div>
    <div class="gw-field">
      <span class="dbminputlabel">Check</span>
      <select id="info" class="round">
        <option value="0" selected>Is Active?</option>
        <option value="1">Is Paused?</option>
        <option value="2">Is Ended?</option>
        <option value="3">Is Cancelled?</option>
        <option value="4">Exists?</option>
        <option value="5">Is Participant?</option>
        <option value="6">Can Join?</option>
      </select>
    </div>
    <member-input dropdownLabel="Member (for participant / can join)" selectId="member" variableContainerId="varNameContainer" variableInputId="varName"></member-input>
  </div>
  <div class="gw-branch">
    <conditional-input id="branch"></conditional-input>
  </div>
</div>
`
    );
  },
  preInit(data, formatters) {
    return formatters.compatibility_2_0_0_iftruefalse_to_branch(data);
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
    const g = Giveaways.get(id);
    const info = parseInt(data.info, 10);
    let member = null;
    try { member = await this.getMemberFromData(data.member, data.varName, cache); } catch {}
    if (!member) {
      const { interaction, msg } = cache;
      member = interaction?.member ?? msg?.member ?? interaction?.user ?? msg?.author ?? null;
    }
    let result = false;
    switch (info) {
      case 0: result = !!g && g.status === "active"; break;
      case 1: result = !!g && g.status === "paused"; break;
      case 2: result = !!g && g.status === "ended"; break;
      case 3: result = !!g && g.status === "cancelled"; break;
      case 4: result = !!g; break;
      case 5: result = !!(g && member && g.entries?.[member.id]); break;
      case 6: {
        if (!g || !member) { result = false; break; }
        const check = await Giveaways.canJoin(id, member, makeCtx());
        result = !!check.ok;
        break;
      }
    }
    this.executeResults(result, data?.branch ?? data, cache);
  
  },
  mod() {},
};
