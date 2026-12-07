module.exports = {
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Name
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  name: "Edit Voice Channel",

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

  subtitle(data, presets) {
    const typeLabel =
      {
        voice: "Voice",
        stage: "Stage",
      }[data.channelType || "voice"] || "Voice";
    return `${typeLabel} → ${presets.getChannelText(data.channel, data.varName)}`;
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
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/edit_voice_channel.js",
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Fields
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  fields: [
    "channel",
    "varName",
    "channelType",
    "channelName",
    "channelTopic",
    "channelPosition",
    "parent",
    "reason",
    "slowMode",
    "bitrate",
    "userLimit",
    "rtcRegion",
    "nsfw",
    "spoiler",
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
  #evRoot { display: flex; flex-direction: column; gap: 12px; width: 100%; box-sizing: border-box; }
  #evRoot * { box-sizing: border-box; }
  #evRoot .ev-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  #evRoot .ev-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 12px; width: 100%; }
  #evRoot .ev-row-1 { display: grid; grid-template-columns: 1fr; gap: 10px; width: 100%; }
  #evRoot .ev-checks { display: flex; flex-direction: row; align-items: flex-end; gap: 12px; flex-wrap: wrap; width: 100%; }
  #evRoot .ev-checks .ev-field { flex: 1; min-width: 120px; }
  #evRoot .ev-nav { display: flex; gap: 6px; }
  #evRoot .ev-nav-btn {
    appearance: none; border: 1px solid rgba(132,132,132,0.45); background: rgba(0,0,0,0.28);
    color: rgba(238,238,238,0.75); border-radius: 8px 8px 0 0; padding: 7px 14px; cursor: pointer;
    font-weight: 600; font-size: 12px;
  }
  #evRoot .ev-nav-btn.is-active {
    background: rgba(0,0,0,0.45); color: #fff; border-color: rgba(153,179,255,0.4);
  }
  #evRoot .ev-box {
    border: 1px solid rgba(132,132,132,0.4); border-radius: 0 10px 10px 10px;
    background: rgba(0,0,0,0.32); padding: 12px; display: flex; flex-direction: column; gap: 10px;
  }
  #evRoot .ev-box[hidden] { display: none !important; }
  #evRoot [hidden] { display: none !important; }
</style>

<div id="evRoot">
  <channel-input dropdownLabel="Channel to Edit" selectId="channel" variableContainerId="varNameContainer" variableInputId="varName"></channel-input>

  <div class="ev-field">
    <span class="dbminputlabel">Channel Type</span>
    <select id="channelType" class="round">
      <option value="voice" selected>Voice</option>
      <option value="stage">Stage</option>
    </select>
  </div>

  <div>
    <div class="ev-nav" id="evNav">
      <button type="button" class="ev-nav-btn is-active" data-panel="general">General</button>
      <button type="button" class="ev-nav-btn" data-panel="advanced">Advanced</button>
    </div>

    <div id="panel-general" class="ev-box">
      <div class="ev-row">
        <div class="ev-field">
          <span class="dbminputlabel">Channel Name</span>
          <input id="channelName" class="round" type="text" placeholder="Leave blank for none...">
        </div>
        <div class="ev-field" id="topicField">
          <span class="dbminputlabel">Channel Topic</span>
          <input id="channelTopic" class="round" type="text" placeholder="Leave blank for none...">
        </div>
      </div>

      <div class="ev-row">
        <div class="ev-field">
          <span class="dbminputlabel">Channel Position</span>
          <input id="channelPosition" class="round" type="text" placeholder="Leave blank for none...">
        </div>
        <div class="ev-field">
          <span class="dbminputlabel">Category Parent ID</span>
          <input id="parent" class="round" type="text" placeholder="Leave blank for none...">
        </div>
      </div>

      <div class="ev-row-1">
        <div class="ev-field">
          <span class="dbminputlabel">Reason</span>
          <input id="reason" class="round" type="text" placeholder="Leave blank for none...">
        </div>
      </div>
    </div>

    <div id="panel-advanced" class="ev-box" hidden>
      <div class="ev-row">
        <div class="ev-field">
          <span class="dbminputlabel">SlowMode (in seconds)</span>
          <input id="slowMode" class="round" type="text" placeholder="Leave blank for none...">
        </div>
        <div class="ev-field">
          <span class="dbminputlabel">Bitrate</span>
          <input id="bitrate" class="round" type="text" placeholder="Leave blank for none...">
        </div>
      </div>

      <div class="ev-row">
        <div class="ev-field">
          <span class="dbminputlabel">Members Limit</span>
          <input id="userLimit" class="round" type="text" placeholder="Leave blank for none...">
        </div>
        <div class="ev-field">
          <span class="dbminputlabel">RTC Region</span>
          <input id="rtcRegion" class="round" type="text" placeholder="Leave blank for none...">
        </div>
      </div>

      <div class="ev-checks">
        <dbm-checkbox id="nsfw" label="NSFW"></dbm-checkbox>
        <div class="ev-field" id="spoilerWrap">
          <span class="dbminputlabel">Spoiler Channel</span>
          <select id="spoiler" class="round">
            <option value="" selected>Don't edit</option>
            <option value="true">True</option>
            <option value="false">False</option>
          </select>
        </div>
      </div>
    </div>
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

    function isStage() {
      return (
        (document.getElementById("channelType")?.value || "voice") === "stage"
      );
    }

    function showPanel(name) {
      const general = document.getElementById("panel-general");
      const advanced = document.getElementById("panel-advanced");
      if (general) general.hidden = name !== "general";
      if (advanced) advanced.hidden = name !== "advanced";
      document.querySelectorAll("#evNav .ev-nav-btn").forEach((btn) => {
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
        if (spoiler) spoiler.value = "";
      }
    }

    function readNsfwChecked(el) {
      if (!el) return false;
      if (typeof el.checked === "boolean") return el.checked;
      const input = el.querySelector?.("input[type='checkbox']");
      return !!(input && input.checked);
    }

    function writeNsfwChecked(el, val) {
      if (!el) return;
      if ("checked" in el) el.checked = val;
      const input = el.querySelector?.("input[type='checkbox']");
      if (input) {
        input.checked = val;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }

    function bindExclusive() {
      const nsfw = document.getElementById("nsfw");
      const spoiler = document.getElementById("spoiler");
      if (!nsfw || !spoiler) return;

      spoiler.addEventListener("change", () => {
        if (spoiler.value === "true") writeNsfwChecked(nsfw, false);
      });

      const onNsfw = () => {
        setTimeout(() => {
          if (readNsfwChecked(nsfw) && spoiler.value === "true") {
            spoiler.value = "";
          }
        }, 0);
      };
      nsfw.addEventListener("change", onNsfw);
      nsfw.addEventListener("click", onNsfw);
    }

    document.getElementById("evNav")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".ev-nav-btn");
      if (!btn) return;
      e.preventDefault();
      showPanel(btn.getAttribute("data-panel") || "general");
    });

    document
      .getElementById("channelType")
      ?.addEventListener("change", refreshType);

    showPanel("general");
    refreshType();
    bindExclusive();
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Bot Function
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  async action(cache) {
    const data = cache.actions[cache.index];
    const { ChannelType, ChannelFlagsBitField } = require("discord.js");

    const channel = await this.getChannelFromData(
      data.channel,
      data.varName,
      cache,
    );
    if (!channel?.edit) {
      this.callNextAction(cache);
      return;
    }

    const isStage =
      (data.channelType || "voice") === "stage" ||
      channel.type === ChannelType.GuildStageVoice;

    const channelName = this.evalMessage(data.channelName, cache) || undefined;
    const channelTopic = isStage
      ? this.evalMessage(data.channelTopic, cache) || undefined
      : undefined;
    const pos = parseInt(this.evalMessage(data.channelPosition, cache), 10);
    const channelPosition = isNaN(pos) ? undefined : pos;
    let nsfw = typeof data.nsfw === "boolean" ? data.nsfw : undefined;
    const parentId = this.evalMessage(data.parent, cache) || undefined;
    const sm = parseInt(this.evalMessage(data.slowMode, cache), 10);
    const slowMode = isNaN(sm) ? undefined : sm;
    const br = parseInt(this.evalMessage(data.bitrate, cache), 10);
    const bitrate = isNaN(br) ? undefined : br;
    const ul = parseInt(this.evalMessage(data.userLimit, cache), 10);
    const userLimit = isNaN(ul) ? undefined : ul;
    const reason = this.evalMessage(data.reason, cache) || undefined;
    const rtcRegion = this.evalMessage(data.rtcRegion, cache) || undefined;

    let spoiler = null;
    if (!isStage) {
      spoiler =
        data.spoiler === "true"
          ? true
          : data.spoiler === "false"
            ? false
            : null;
    }

    let flags;
    if (spoiler === true) {
      nsfw = false;
      flags = ChannelFlagsBitField.Flags.IsSpoilerChannel;
    } else if (spoiler === false) {
      flags = 0;
    }

    try {
      await channel.edit(
        {
          name: channelName,
          ...(isStage && channelTopic !== undefined ? { topic: channelTopic } : {}),
          position: channelPosition,
          nsfw: nsfw,
          rateLimitPerUser: slowMode,
          parent: parentId,
          bitrate: bitrate,
          userLimit: userLimit,
          rtcRegion: rtcRegion,
          ...(flags !== undefined ? { flags } : {}),
        },
        { reason },
      );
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