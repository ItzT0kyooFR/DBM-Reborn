module.exports = {
  name: "Create Giveaway",
  section: "Giveaways",
  size() { return { width: 640, height: 560 }; },
  subtitle(data, presets) {
    return `Create → ${data.prize || data.customId || "giveaway"}`;
  },
  meta: {
    version: "4.0.0",
    modVersion: "1.1.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/create_giveaway.js",
  },
  variableStorage(data, varType) {
    const type = parseInt(data.storage, 10);
    if (type !== varType) return;
    return [data.varName2, "Giveaway ID"];
  },
  fields: [
    "server",
    "varName",
    "prize",
    "duration",
    "endsAt",
    "winnerCount",
    "baseEntries",
    "botsCanWin",
    "isDrop",
    "lastChanceEnabled",
    "lastChanceThreshold",
    "hostedBy",
    "hostedVarName",
    "customId",
    "messageId",
    "channelId",
    "extraData",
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
  #gwRoot .gw-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 12px; width: 100%; }
  #gwRoot .gw-row-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px 12px; width: 100%; }
  #gwRoot .gw-row-1 { display: grid; grid-template-columns: 1fr; gap: 10px; width: 100%; }
  #gwRoot .gw-checks { display: flex; flex-direction: row; align-items: center; gap: 16px; flex-wrap: wrap; }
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
  #gwRoot .gw-store {
    margin-top: 2px; padding-top: 10px; border-top: 1px solid rgba(132,132,132,0.28);
  }
  #gwRoot [hidden] { display: none !important; }
</style>

<div id="gwRoot">
  <div>
    <div class="gw-nav" id="gwNav">
      <button type="button" class="gw-nav-btn is-active" data-panel="general">General</button>
      <button type="button" class="gw-nav-btn" data-panel="timing">Timing</button>
      <button type="button" class="gw-nav-btn" data-panel="options">Options</button>
      <button type="button" class="gw-nav-btn" data-panel="links">Links</button>
    </div>

    <div id="panel-general" class="gw-box">
      <server-input dropdownLabel="Server" selectId="server" variableContainerId="varNameContainer" variableInputId="varName"></server-input>
      <div class="gw-field">
        <span class="dbminputlabel">Prize</span>
        <input id="prize" class="round" type="text">
      </div>
      <div class="gw-row-3">
        <div class="gw-field">
          <span class="dbminputlabel">Winner Count</span>
          <input id="winnerCount" class="round" type="text" value="1">
        </div>
        <div class="gw-field">
          <span class="dbminputlabel">Base Entries</span>
          <input id="baseEntries" class="round" type="text" value="1">
        </div>
        <div class="gw-field">
          <span class="dbminputlabel">Custom ID</span>
          <input id="customId" class="round" type="text" placeholder="auto">
        </div>
      </div>
      <member-input dropdownLabel="Hosted By (optional)" selectId="hostedBy" variableContainerId="hostedVarNameContainer" variableInputId="hostedVarName"></member-input>
    </div>

    <div id="panel-timing" class="gw-box" hidden>
      <div class="gw-row">
        <div class="gw-field">
          <span class="dbminputlabel">Duration (ms or 1d/2h/30m)</span>
          <input id="duration" class="round" type="text" placeholder="e.g. 1d or 3600000">
        </div>
        <div class="gw-field">
          <span class="dbminputlabel">Ends At (timestamp ms)</span>
          <input id="endsAt" class="round" type="text" placeholder="Optional override">
        </div>
      </div>
      <div class="gw-row">
        <div class="gw-checks">
          <dbm-checkbox id="lastChanceEnabled" label="Last Chance"></dbm-checkbox>
        </div>
        <div class="gw-field" id="lastChanceThresholdWrap">
          <span class="dbminputlabel">Last Chance Threshold (ms)</span>
          <input id="lastChanceThreshold" class="round" type="text" placeholder="10000">
        </div>
      </div>
    </div>

    <div id="panel-options" class="gw-box" hidden>
      <div class="gw-checks">
        <dbm-checkbox id="botsCanWin" label="Bots Can Win"></dbm-checkbox>
        <dbm-checkbox id="isDrop" label="Drop mode"></dbm-checkbox>
      </div>
    </div>

    <div id="panel-links" class="gw-box" hidden>
      <div class="gw-row">
        <div class="gw-field">
          <span class="dbminputlabel">Message ID (optional)</span>
          <input id="messageId" class="round" type="text">
        </div>
        <div class="gw-field">
          <span class="dbminputlabel">Channel ID (optional)</span>
          <input id="channelId" class="round" type="text">
        </div>
      </div>
      <div class="gw-field">
        <span class="dbminputlabel">Extra Data (JSON / eval)</span>
        <input id="extraData" class="round" type="text" name="is-eval" placeholder='{"key":"value"}'>
      </div>
    </div>
  </div>

  <div class="gw-store">
    <store-in-variable dropdownLabel="Store Giveaway ID In" allowNone selectId="storage" variableInputId="varName2" variableContainerId="varNameContainer2"></store-in-variable>
  </div>
</div>
`
    );
  },

  init() {
    const { document } = this;

    function readChecked(el) {
      if (!el) return false;
      if (typeof el.checked === "boolean") return el.checked;
      const input = el.querySelector?.("input[type='checkbox']");
      return !!(input && input.checked);
    }

    function refreshLastChance() {
      const enabled = readChecked(document.getElementById("lastChanceEnabled"));
      const wrap = document.getElementById("lastChanceThresholdWrap");
      if (wrap) wrap.hidden = !enabled;
    }

    function showPanel(name) {
      const panels = ["general", "timing", "options", "links"];
      panels.forEach((p) => {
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

    const lc = document.getElementById("lastChanceEnabled");
    lc?.addEventListener("change", refreshLastChance);
    lc?.addEventListener("click", () => setTimeout(refreshLastChance, 0));

    showPanel("general");
    refreshLastChance();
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

    function parseDuration(raw) {
      if (raw == null || raw === "") return 0;
      const s = String(raw).trim();
      if (/^\d+$/.test(s)) return Number(s);
      const m = s.match(/^(\d+(?:\.\d+)?)\s*([smhdw])$/i);
      if (!m) return Number(s) || 0;
      const n = Number(m[1]);
      const mult = { s: 1e3, m: 6e4, h: 36e5, d: 864e5, w: 6048e5 }[m[2].toLowerCase()];
      return n * mult;
    }
    const server = await this.getServerFromData(data.server, data.varName, cache);
    if (!server) return this.callNextAction(cache);
    let host = null;
    try { host = await this.getMemberFromData(data.hostedBy, data.hostedVarName, cache); } catch {}
    let extraData = {};
    const extraRaw = String(this.evalMessage(data.extraData, cache) || "").trim();
    if (extraRaw) {
      try {
        extraData = JSON.parse(extraRaw);
      } catch {
        try {
          // Only eval non-JSON expressions (avoid `{a:1}` SyntaxError)
          if (!extraRaw.startsWith("{") && !extraRaw.startsWith("[")) {
            extraData = this.eval(extraRaw, cache);
          }
        } catch {
          extraData = {};
        }
      }
      if (!extraData || typeof extraData !== "object" || Array.isArray(extraData)) {
        extraData = {};
      }
    }
    try {
      const endsRaw = this.evalMessage(data.endsAt, cache);
      const g = Giveaways.start({
        id: this.evalMessage(data.customId, cache) || undefined,
        guildId: server.id,
        prize: this.evalMessage(data.prize, cache),
        durationMs: parseDuration(this.evalMessage(data.duration, cache)),
        endsAt: endsRaw ? Number(endsRaw) : undefined,
        winnerCount: this.evalMessage(data.winnerCount, cache),
        baseEntries: this.evalMessage(data.baseEntries, cache),
        botsCanWin: !!data.botsCanWin,
        isDrop: !!data.isDrop,
        lastChanceEnabled: !!data.lastChanceEnabled,
        lastChanceThresholdMs: this.evalMessage(data.lastChanceThreshold, cache),
        hostedBy: host?.id || host?.user?.id || null,
        messageId: this.evalMessage(data.messageId, cache) || null,
        channelId: this.evalMessage(data.channelId, cache) || null,
        extraData,
      });
      this.storeValue(g.id, parseInt(data.storage, 10), this.evalMessage(data.varName2, cache), cache);
    } catch (e) { this.displayError(data, cache, e); }
    this.callNextAction(cache);
  
  },
  mod() {},
};
