module.exports = {
  name: "Store Giveaway Info",
  section: "Giveaways",

  subtitle(data, presets) {
    const infos = ["ID","Prize","Status","Guild ID","Channel ID","Message ID","Hosted By","Winner Count","Winners List","Winners Mentions","Entrants Count","Total Entries","Participant Entries","Is Participant","Ends At","Remaining Sec","Created At","Ended At","Is Drop","Bots Can Win","Extra Data","Object","Entrants List","Ends Discord Relative","Ends Discord Full","Ends Unix","Participants Label"];
    return `${infos[parseInt(data.info,10)] || "Info"} ← ${data.giveawayId || ""}`;
  },
  meta: {
    version: "4.0.0",
    modVersion: "1.2.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/store_giveaway_info.js",
  },
  variableStorage(data, varType) {
    if (parseInt(data.storage, 10) !== varType) return;
    return [data.varName2, "Unknown Type"];
  },
  fields: [
    "giveawayId",
    "info",
    "member",
    "varName",
    "storage",
    "varName2"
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
  #gwRoot .gw-store {
    margin-top: 2px; padding-top: 10px; border-top: 1px solid rgba(132,132,132,0.28);
  }
</style>
<div id="gwRoot">
  <div class="gw-box">
    <div class="gw-field">
      <span class="dbminputlabel">Giveaway ID</span>
      <input id="giveawayId" class="round" type="text">
    </div>
    <div class="gw-field">
      <span class="dbminputlabel">Info</span>
      <select id="info" class="round">
  <option value="0" selected>Giveaway ID</option>
  <option value="1">Prize</option>
  <option value="2">Status</option>
  <option value="3">Guild ID</option>
  <option value="4">Channel ID</option>
  <option value="5">Message ID</option>
  <option value="6">Hosted By</option>
  <option value="7">Winner Count</option>
  <option value="8">Winners List</option>
  <option value="9">Winners Mentions</option>
  <option value="10">Entrants Count</option>
  <option value="11">Total Entries</option>
  <option value="12">Participant Entries</option>
  <option value="13">Is Participant</option>
  <option value="14">Ends At (ms)</option>
  <option value="15">Remaining Seconds</option>
  <option value="16">Created At</option>
  <option value="17">Ended At</option>
  <option value="18">Is Drop</option>
  <option value="19">Bots Can Win</option>
  <option value="20">Extra Data</option>
  <option value="21">Giveaway Object</option>
  <option value="22">Entrants List</option>
  <option value="23">Ends Discord Relative (&lt;t:R&gt;)</option>
  <option value="24">Ends Discord Full (&lt;t:f&gt;)</option>
  <option value="25">Ends Unix (sec)</option>
  <option value="26">Participants Label (n or n/limit)</option>
      </select>
    </div>
    <member-input dropdownLabel="Member (for participant infos)" selectId="member" variableContainerId="varNameContainer" variableInputId="varName"></member-input>
  </div>
  <div class="gw-store">
    <store-in-variable dropdownLabel="Store In" allowNone selectId="storage" variableInputId="varName2" variableContainerId="varNameContainer2"></store-in-variable>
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
    const g = Giveaways.get(id);
    if (!g) return this.callNextAction(cache);
    const stats = Giveaways.stats(g);
    let member = null;
    try { member = await this.getMemberFromData(data.member, data.varName, cache); } catch {}
    if (!member) {
      const { interaction, msg } = cache;
      member = interaction?.member ?? msg?.member ?? interaction?.user ?? msg?.author ?? null;
    }
    const info = parseInt(data.info, 10);
    let result;
    switch (info) {
      case 0: result = g.id; break;
      case 1: result = g.prize; break;
      case 2: result = g.status; break;
      case 3: result = g.guildId; break;
      case 4: result = g.channelId; break;
      case 5: result = g.messageId; break;
      case 6: result = g.hostedBy; break;
      case 7: result = g.winnerCount; break;
      case 8: result = g.winners || []; break;
      case 9: result = (g.winners || []).map((x) => "<@" + x + ">").join(", "); break;
      case 10: result = stats.entrantsCount; break;
      case 11: result = stats.totalEntries; break;
      case 12: result = member ? (g.entries?.[member.id]?.entries || 0) : 0; break;
      case 13: result = !!(member && g.entries?.[member.id]); break;
      case 14: result = g.endsAt; break;
      case 15: result = stats.remainingSec; break;
      case 16: result = g.createdAt; break;
      case 17: result = g.endedAt; break;
      case 18: result = !!g.isDrop; break;
      case 19: result = !!g.botsCanWin; break;
      case 20: result = g.extraData || {}; break;
      case 21: result = g; break;
      case 22: result = stats.entrantIds; break;
      case 23: {
        const u = g.endsAt ? Math.floor(Number(g.endsAt) / 1000) : 0;
        result = u ? `<t:${u}:R>` : "";
        break;
      }
      case 24: {
        const u = g.endsAt ? Math.floor(Number(g.endsAt) / 1000) : 0;
        result = u ? `<t:${u}:f>` : "";
        break;
      }
      case 25:
        result = g.endsAt ? Math.floor(Number(g.endsAt) / 1000) : 0;
        break;
      case 26: {
        const n = stats.entrantsCount || 0;
        const lim = Math.max(1, Number(g.winnerCount) || 1);
        result = g.isDrop ? `${n}/${lim}` : String(n);
        break;
      }
      default: result = undefined;
    }
    this.storeValue(result, parseInt(data.storage, 10), this.evalMessage(data.varName2, cache), cache);
    this.callNextAction(cache);
  
  },
  mod() {},
};
