module.exports = {
  name: "Add Giveaway Multiplier",
  section: "Giveaways",

  subtitle(data, presets) {
    return `+entries ${data.bonusEntries || "?"} → ${data.giveawayId || ""}`;
  },
  meta: {
    version: "4.0.0",
    modVersion: "1.1.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/add_giveaway_multiplier.js",
  },

  fields: [
    "giveawayId",
    "bonusEntries",
    "cumulative",
    "condType",
    "condOp",
    "condValue",
    "condDataName",
    "condVarType"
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
  #gwRoot .gw-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 12px; width: 100%; }
  #gwRoot .gw-row-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px 12px; width: 100%; }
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
    <div class="gw-row">
      <div class="gw-field">
        <span class="dbminputlabel">Bonus Entries</span>
        <input id="bonusEntries" class="round" type="text" value="1">
      </div>
      <div class="gw-field">
        <span class="dbminputlabel">Cumulative</span>
        <select id="cumulative" class="round">
          <option value="true" selected>Yes</option>
          <option value="false">No (first match only)</option>
        </select>
      </div>
    </div>
    <div class="gw-field">
      <span class="dbminputlabel">Condition Type</span>
      <select id="condType" class="round">
        <option value="role" selected>Has Role (value = role id)</option>
        <option value="boost">Is Boosting</option>
        <option value="permission">Has Permission (value = perm name)</option>
        <option value="accountAgeDays">Account Age Days</option>
        <option value="serverAgeDays">Server Age Days</option>
        <option value="memberData">Member Data</option>
        <option value="serverData">Server Data</option>
        <option value="variable">Temp/Server/Global Variable</option>
      </select>
    </div>
    <div class="gw-row-3">
      <div class="gw-field">
        <span class="dbminputlabel">Operator</span>
        <select id="condOp" class="round">
          <option value="has" selected>Has / Truthy</option>
          <option value="notHas">Not Has</option>
          <option value="eq">Equals</option>
          <option value="neq">Not Equals</option>
          <option value="gte">&gt;=</option>
          <option value="lte">&lt;=</option>
          <option value="gt">&gt;</option>
          <option value="lt">&lt;</option>
        </select>
      </div>
      <div class="gw-field">
        <span class="dbminputlabel">Value</span>
        <input id="condValue" class="round" type="text">
      </div>
      <div class="gw-field">
        <span class="dbminputlabel">Data / Var Name</span>
        <input id="condDataName" class="round" type="text" placeholder="for data/variable">
      </div>
    </div>
    <div class="gw-field">
      <span class="dbminputlabel">Variable Type (for variable condition)</span>
      <select id="condVarType" class="round">
        <option value="1" selected>Temp</option>
        <option value="2">Server</option>
        <option value="3">Global</option>
      </select>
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
    
    const condition = {
      type: data.condType,
      op: data.condOp,
      value: this.evalMessage(data.condValue, cache),
      dataName: this.evalMessage(data.condDataName, cache),
      varType: data.condVarType,
    };

    try {
      Giveaways.addMultiplier(id, {
        bonusEntries: this.evalMessage(data.bonusEntries, cache),
        cumulative: data.cumulative !== "false",
        conditions: [condition],
      });
    } catch (e) { this.displayError(data, cache, e); }
    this.callNextAction(cache);
  
  },
  mod() {},
};
