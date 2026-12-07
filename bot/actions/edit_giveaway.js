module.exports = {
  name: "Edit Giveaway",
  section: "Giveaways",

  subtitle(data, presets) {
    return `Edit ${data.giveawayId || ""}`;
  },
  meta: {
    version: "4.0.0",
    modVersion: "1.1.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/edit_giveaway.js",
  },

  fields: [
    "giveawayId",
    "prize",
    "winnerCount",
    "addTime",
    "setEndTimestamp",
    "messageId",
    "channelId",
    "extraData",
    "botsCanWin",
    "isDrop"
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
  #gwRoot .gw-row-1 { display: grid; grid-template-columns: 1fr; gap: 10px; width: 100%; }
  #gwRoot .gw-nav { display: flex; gap: 6px; flex-wrap: wrap; }
  #gwRoot .gw-nav-btn {
    appearance: none; border: 1px solid rgba(132,132,132,0.45); background: rgba(0,0,0,0.28);
    color: rgba(238,238,238,0.75); border-radius: 8px 8px 0 0; padding: 7px 14px; cursor: pointer;
    font-weight: 600; font-size: 12px;
  }
  #gwRoot .gw-nav-btn.is-active {
    background: rgba(0,0,0,0.45); color: #fff; border-color: rgba(153,179,255,0.4);
  }
  #gwRoot .gw-box {
    border: 1px solid rgba(132,132,132,0.4); border-radius: 0 10px 10px 10px;
    background: rgba(0,0,0,0.32); padding: 12px; display: flex; flex-direction: column; gap: 10px;
  }
  #gwRoot [hidden] { display: none !important; }
</style>

<div id="gwRoot">
  <div>
    <div class="gw-nav" id="gwNav">
      <button type="button" class="gw-nav-btn is-active" data-panel="general">General</button>
      <button type="button" class="gw-nav-btn" data-panel="timing">Timing</button>
      <button type="button" class="gw-nav-btn" data-panel="options">Options</button>
    </div>

    <div id="panel-general" class="gw-box">
      <div class="gw-field">
        <span class="dbminputlabel">Giveaway ID</span>
        <input id="giveawayId" class="round" type="text">
      </div>
      <div class="gw-field">
        <span class="dbminputlabel">New Prize (blank = no change)</span>
        <input id="prize" class="round" type="text">
      </div>
      <div class="gw-row">
        <div class="gw-field">
          <span class="dbminputlabel">New Winner Count</span>
          <input id="winnerCount" class="round" type="text" placeholder="blank = no change">
        </div>
        <div class="gw-field">
          <span class="dbminputlabel">Merge Extra Data (JSON / eval)</span>
          <input id="extraData" class="round" type="text" name="is-eval">
        </div>
      </div>
      <div class="gw-row">
        <div class="gw-field">
          <span class="dbminputlabel">Message ID</span>
          <input id="messageId" class="round" type="text">
        </div>
        <div class="gw-field">
          <span class="dbminputlabel">Channel ID</span>
          <input id="channelId" class="round" type="text">
        </div>
      </div>
    </div>

    <div id="panel-timing" class="gw-box" hidden>
      <div class="gw-row">
        <div class="gw-field">
          <span class="dbminputlabel">Add Time (ms, can be negative)</span>
          <input id="addTime" class="round" type="text">
        </div>
        <div class="gw-field">
          <span class="dbminputlabel">Set End Timestamp (ms)</span>
          <input id="setEndTimestamp" class="round" type="text" placeholder="blank = no change">
        </div>
      </div>
    </div>

    <div id="panel-options" class="gw-box" hidden>
      <div class="gw-field">
        <span class="dbminputlabel">Bots Can Win</span>
        <select id="botsCanWin" class="round">
          <option value="" selected>No change</option>
          <option value="true">True</option>
          <option value="false">False</option>
        </select>
      </div>
      <div class="gw-field">
        <span class="dbminputlabel">Drop Mode</span>
        <select id="isDrop" class="round">
          <option value="" selected>No change</option>
          <option value="true">True</option>
          <option value="false">False</option>
        </select>
      </div>
    </div>
  </div>
</div>
`
    );
  },

  init() {
    const { document } = this;

    function showPanel(name) {
      ["general", "timing", "options"].forEach((p) => {
        const el = document.getElementById(`panel-${p}`);
        if (el) el.hidden = p !== name;
      });
      document.querySelectorAll("#gwNav .gw-nav-btn").forEach((btn) => {
        btn.classList.toggle(
          "is-active",
          btn.getAttribute("data-panel") === name,
        );
      });
    }

    document.getElementById("gwNav")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".gw-nav-btn");
      if (!btn) return;
      e.preventDefault();
      showPanel(btn.getAttribute("data-panel") || "general");
    });

    showPanel("general");
  },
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
    const patch = {};
    const prize = this.evalMessage(data.prize, cache);
    if (prize !== "") patch.prize = prize;
    const wc = this.evalMessage(data.winnerCount, cache);
    if (wc !== "") patch.winnerCount = wc;
    const add = this.evalMessage(data.addTime, cache);
    if (add !== "") patch.addTime = Number(add);
    const setEnd = this.evalMessage(data.setEndTimestamp, cache);
    if (setEnd !== "") patch.setEndTimestamp = Number(setEnd);
    const mid = this.evalMessage(data.messageId, cache);
    if (mid !== "") patch.messageId = mid;
    const cid = this.evalMessage(data.channelId, cache);
    if (cid !== "") patch.channelId = cid;
    const extraRaw = String(this.evalMessage(data.extraData, cache) || "").trim();
    if (extraRaw) {
      try {
        patch.extraData = JSON.parse(extraRaw);
      } catch {
        try {
          if (!extraRaw.startsWith("{") && !extraRaw.startsWith("[")) {
            patch.extraData = this.eval(extraRaw, cache);
          }
        } catch {
          /* ignore */
        }
      }
    }
    if (data.botsCanWin === "true") patch.botsCanWin = true;
    if (data.botsCanWin === "false") patch.botsCanWin = false;
    if (data.isDrop === "true") patch.isDrop = true;
    if (data.isDrop === "false") patch.isDrop = false;
    try { Giveaways.edit(id, patch); } catch (e) { this.displayError(data, cache, e); }
    this.callNextAction(cache);
  
  },
  mod() {},
};
