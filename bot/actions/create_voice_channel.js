module.exports = {
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Name
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  name: "Create Voice Channel",

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Section
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  section: "Channel Control",

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Size
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  size() {
    return { width: 640, height: 570 };
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Subtitle
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  subtitle(data) {
    const typeLabel =
      {
        voice: "Voice",
        stage: "Stage",
      }[data.channelType || "voice"] || "Voice";
    return `${typeLabel} → ${data.channelName || ""}`;
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Meta Data
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  meta: {
    version: "4.0.0",
    modVersion: "1.1.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/create_voice_channel.js",
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Storage Function
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  variableStorage(data, varType) {
    const type = parseInt(data.storage, 10);
    if (type !== varType) return;
    return [data.varName2, "Channel"];
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Fields
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  fields: [
    "channelType",
    "channelName",
    "channelTopic",
    "channelPosition",
    "parent",
    "slowMode",
    "bitrate",
    "userLimit",
    "rtcRegion",
    "nsfw",
    "spoiler",
    "reason",
    "storage",
    "varName2",
  ],

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action HTML
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity: 0.2; transition: opacity 0.3s; font-weight: 900; font-size: 16px; padding: 5px; border-radius: 5px; background: rgba(0, 0, 0, 0.49); border:1px solid rgba(132, 132, 132, 1); position: fixed; bottom: 0; left: 0; z-index: 999999;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity: 0.2; transition: opacity 0.3s; font-weight: 900; font-size: 16px; padding: 5px; border-radius: 5px; background: rgba(0, 0, 0, 0.49); border:1px solid rgba(132, 132, 132, 1); position: fixed; bottom: 0; right: 0; z-index: 999999;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<style>
  #cvRoot { display: flex; flex-direction: column; gap: 12px; width: 100%; box-sizing: border-box; }
  #cvRoot * { box-sizing: border-box; }
  #cvRoot .cv-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  #cvRoot .cv-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 12px; width: 100%; }
  #cvRoot .cv-row-1 { display: grid; grid-template-columns: 1fr; gap: 10px; width: 100%; }
  #cvRoot .cv-checks { display: flex; flex-direction: row; align-items: center; gap: 12px; flex-wrap: wrap; padding-top: 18px; }
  #cvRoot .cv-nav { display: flex; gap: 6px; }
  #cvRoot .cv-nav-btn {
    appearance: none; border: 1px solid rgba(132,132,132,0.45); background: rgba(0,0,0,0.28);
    color: rgba(238,238,238,0.75); border-radius: 8px 8px 0 0; padding: 7px 14px; cursor: pointer;
    font-weight: 600; font-size: 12px;
  }
  #cvRoot .cv-nav-btn.is-active {
    background: rgba(0,0,0,0.45); color: #fff; border-color: rgba(153,179,255,0.4);
  }
  #cvRoot .cv-box {
    border: 1px solid rgba(132,132,132,0.4); border-radius: 0 10px 10px 10px;
    background: rgba(0,0,0,0.32); padding: 12px; display: flex; flex-direction: column; gap: 10px;
  }
  #cvRoot .cv-box[hidden] { display: none !important; }
  #cvRoot .cv-store {
    margin-top: 2px; padding-top: 10px; border-top: 1px solid rgba(132,132,132,0.28);
  }
  #cvRoot [hidden] { display: none !important; }
</style>

<div id="cvRoot">
  <div class="cv-field">
    <span class="dbminputlabel">Channel Type</span>
    <select id="channelType" class="round">
      <option value="voice" selected>Voice</option>
      <option value="stage">Stage</option>
    </select>
  </div>

  <div>
    <div class="cv-nav" id="cvNav">
      <button type="button" class="cv-nav-btn is-active" data-panel="general">General</button>
      <button type="button" class="cv-nav-btn" data-panel="advanced">Advanced</button>
    </div>

    <div id="panel-general" class="cv-box">
      <div class="cv-row">
        <div class="cv-field">
          <span class="dbminputlabel">Channel Name</span>
          <input id="channelName" class="round" type="text">
        </div>
        <div class="cv-field" id="topicField">
          <span class="dbminputlabel">Channel Topic</span>
          <input id="channelTopic" class="round" type="text" placeholder="Leave blank for none...">
        </div>
      </div>

      <div class="cv-row">
        <div class="cv-field">
          <span class="dbminputlabel">Channel Position</span>
          <input id="channelPosition" class="round" type="text" placeholder="Leave blank for default...">
        </div>
        <div class="cv-field">
          <span class="dbminputlabel">Category Parent ID</span>
          <input id="parent" class="round" type="text" placeholder="Leave blank for default...">
        </div>
      </div>

      <div class="cv-row-1">
        <div class="cv-field">
          <span class="dbminputlabel">Reason</span>
          <input id="reason" class="round" type="text" placeholder="Leave blank for none...">
        </div>
      </div>
    </div>

    <div id="panel-advanced" class="cv-box" hidden>
      <div class="cv-row">
        <div class="cv-field">
          <span class="dbminputlabel">SlowMode (in seconds)</span>
          <input id="slowMode" class="round" type="text" placeholder="Leave blank for none...">
        </div>
        <div class="cv-field">
          <span class="dbminputlabel">Bitrate</span>
          <input id="bitrate" class="round" type="text" placeholder="Leave blank for default...">
        </div>
      </div>

      <div class="cv-row">
        <div class="cv-field">
          <span class="dbminputlabel">Members Limit</span>
          <input id="userLimit" class="round" type="text" placeholder="Leave blank for none...">
        </div>
        <div class="cv-field">
          <span class="dbminputlabel">RTC Region</span>
          <input id="rtcRegion" class="round" type="text" placeholder="Leave blank for auto...">
        </div>
      </div>

      <div class="cv-checks">
        <dbm-checkbox id="nsfw" label="NSFW"></dbm-checkbox>
        <span id="spoilerWrap"><dbm-checkbox id="spoiler" label="Spoiler Channel"></dbm-checkbox></span>
      </div>
    </div>
  </div>

  <div class="cv-store" id="storeRow">
    <store-in-variable dropdownLabel="Store Channel In" allowNone selectId="storage" variableInputId="varName2" variableContainerId="varNameContainer2"></store-in-variable>
  </div>
</div>
`
    );
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Editor Init Code
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  init() {
    const { document } = this;
    let activePanel = "general";

    function isStage() {
      return (
        (document.getElementById("channelType")?.value || "voice") === "stage"
      );
    }

    function showPanel(name) {
      activePanel = name;
      const general = document.getElementById("panel-general");
      const advanced = document.getElementById("panel-advanced");
      if (general) general.hidden = name !== "general";
      if (advanced) advanced.hidden = name !== "advanced";
      document.querySelectorAll("#cvNav .cv-nav-btn").forEach((btn) => {
        btn.classList.toggle(
          "is-active",
          btn.getAttribute("data-panel") === name,
        );
      });
    }

    function refreshType() {
      const stage = isStage();
      const topic = document.getElementById("topicField");
      const spoilerWrap = document.getElementById("spoilerWrap");
      if (topic) topic.hidden = !stage;
      if (spoilerWrap) spoilerWrap.hidden = stage;
      if (stage) {
        const spoiler = document.getElementById("spoiler");
        if (spoiler) {
          if ("checked" in spoiler) spoiler.checked = false;
          const input = spoiler.querySelector?.("input[type='checkbox']");
          if (input) input.checked = false;
        }
      }
    }

    function bindExclusiveChecks() {
      const nsfw = document.getElementById("nsfw");
      const spoiler = document.getElementById("spoiler");
      if (!nsfw || !spoiler) return;

      function readChecked(el) {
        if (typeof el.checked === "boolean") return el.checked;
        const input = el.querySelector?.("input[type='checkbox']");
        return !!(input && input.checked);
      }
      function writeChecked(el, val) {
        if ("checked" in el) el.checked = val;
        const input = el.querySelector?.("input[type='checkbox']");
        if (input) {
          input.checked = val;
          input.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }

      const sync = (src, other) => {
        setTimeout(() => {
          if (readChecked(src)) writeChecked(other, false);
        }, 0);
      };
      nsfw.addEventListener("change", () => sync(nsfw, spoiler));
      spoiler.addEventListener("change", () => sync(spoiler, nsfw));
      nsfw.addEventListener("click", () => sync(nsfw, spoiler));
      spoiler.addEventListener("click", () => sync(spoiler, nsfw));
    }

    document.getElementById("cvNav")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".cv-nav-btn");
      if (!btn) return;
      e.preventDefault();
      showPanel(btn.getAttribute("data-panel") || "general");
    });

    document
      .getElementById("channelType")
      ?.addEventListener("change", refreshType);

    showPanel("general");
    refreshType();
    bindExclusiveChecks();
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Bot Function
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  async action(cache) {
    const data = cache.actions[cache.index];
    const { ChannelType, ChannelFlagsBitField } = require("discord.js");
    const server = cache.server;
    if (!server?.channels?.create) {
      this.callNextAction(cache);
      return;
    }

    const isStage = (data.channelType || "voice") === "stage";
    const channelType = isStage
      ? ChannelType.GuildStageVoice
      : ChannelType.GuildVoice;

    const channelName = this.evalMessage(data.channelName, cache) || "channel";
    const channelTopic = isStage
      ? this.evalMessage(data.channelTopic, cache) || undefined
      : undefined;
    const channelPosition =
      parseInt(this.evalMessage(data.channelPosition, cache), 10) || undefined;
    const spoiler = !isStage && !!data.spoiler;
    const nsfw = spoiler ? false : data.nsfw || undefined;
    const parentId = this.evalMessage(data.parent, cache) || undefined;
    const slowMode = parseInt(this.evalMessage(data.slowMode, cache), 10) || 0;
    const bitrate =
      parseInt(this.evalMessage(data.bitrate, cache), 10) || undefined;
    const userLimit =
      parseInt(this.evalMessage(data.userLimit, cache), 10) || 0;
    const reason = this.evalMessage(data.reason, cache) || undefined;
    const rtcRegion = this.evalMessage(data.rtcRegion, cache) || undefined;

    try {
      const channel = await server.channels.create({
        name: channelName,
        type: channelType,
        topic: channelTopic,
        position: channelPosition,
        nsfw,
        rateLimitPerUser: slowMode,
        parent: parentId,
        bitrate,
        userLimit,
        rtcRegion,
        reason,
      });

      if (spoiler) {
        const spoilerFlag =
          ChannelFlagsBitField.Flags.IsSpoilerChannel ?? 1 << 21;
        const bitfield = new ChannelFlagsBitField(channel.flags?.bitfield ?? 0);
        bitfield.add(spoilerFlag);
        await channel.edit(
          { flags: bitfield.bitfield, nsfw: false },
          { reason },
        );
      }

      const storage = parseInt(data.storage, 10);
      const varName2 = this.evalMessage(data.varName2, cache);
      this.storeValue(channel, storage, varName2, cache);
    } catch (error) {
      this.displayError(data, cache, error);
    }

    this.callNextAction(cache);
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Bot Mod
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  mod() {},
};
