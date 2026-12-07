module.exports = {
  name: "Create Scheduled Event",
  section: "Server Control",

  size() {
    return { width: 560, height: 780 };
  },

  subtitle(data) {
    return `Create event: ${data.eventName}`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.1.2",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/create_scheduled_event.js",
  },

  variableStorage(data, varType) {
    if (parseInt(data.storage, 10) !== varType) return;
    return [data.varName2, "Scheduled Event"];
  },

  fields: [
    "server",
    "varName",
    "eventName",
    "description",
    "startMode",
    "startTime",
    "startTimeCustom",
    "endMode",
    "endTime",
    "endTimeCustom",
    "entityType",
    "channel",
    "channelVarName",
    "location",
    "storage",
    "varName2",
  ],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<server-input dropdownLabel="Server" selectId="server" variableContainerId="varNameContainer" variableInputId="varName"></server-input>
<br><br><br>
<span class="dbminputlabel">Event Name</span>
<input id="eventName" class="round" type="text">
<br>
<span class="dbminputlabel">Description</span>
<textarea id="description" class="round" rows="2"></textarea>
<br>
<span class="dbminputlabel">Type</span>
<select id="entityType" class="round">
  <option value="3" selected>External</option>
  <option value="2">Voice</option>
  <option value="1">Stage</option>
</select>
<br>
<span class="dbminputlabel">Start</span>
<select id="startMode" class="round" style="margin-bottom:8px">
  <option value="0" selected>Date & time</option>
  <option value="1">Variable / ISO / timestamp</option>
</select>
<div id="startPickerWrap">
  <input id="startTime" class="round" type="datetime-local" step="60">
</div>
<div id="startCustomWrap" style="display:none">
  <input id="startTimeCustom" class="round" type="text" placeholder="\${tempVars('start')}">
</div>
<br>
<div id="endTimeContainer">
  <span class="dbminputlabel">End (required for External)</span>
  <select id="endMode" class="round" style="margin-bottom:8px">
    <option value="0" selected>Date & time</option>
    <option value="1">Variable / ISO / timestamp</option>
  </select>
  <div id="endPickerWrap">
    <input id="endTime" class="round" type="datetime-local" step="60">
  </div>
  <div id="endCustomWrap" style="display:none">
    <input id="endTimeCustom" class="round" type="text" placeholder="\${tempVars('end')}">
  </div>
  <br>
</div>
<div id="channelContainer">
  <voice-channel-input dropdownLabel="Voice/Stage Channel" selectId="channel" variableContainerId="varNameContainerCh" variableInputId="channelVarName"></voice-channel-input>
  <br><br><br>
</div>
<div id="locationContainer">
  <span class="dbminputlabel">Location (External)</span>
  <input id="location" class="round" type="text">
  <br>
</div>
<store-in-variable dropdownLabel="Store In" selectId="storage" variableContainerId="varNameContainer2" variableInputId="varName2"></store-in-variable>
`
    );
  },

  init() {
    const { document } = this;
    function setVis(id, show) {
      const el = document.getElementById(id);
      if (el) el.style.display = show ? "block" : "none";
    }
    function toggleType() {
      const external = document.getElementById("entityType")?.value === "3";
      setVis("endTimeContainer", external);
      setVis("locationContainer", external);
      setVis("channelContainer", !external);
    }
    function toggleStart() {
      const custom = document.getElementById("startMode")?.value === "1";
      setVis("startPickerWrap", !custom);
      setVis("startCustomWrap", custom);
    }
    function toggleEnd() {
      const custom = document.getElementById("endMode")?.value === "1";
      setVis("endPickerWrap", !custom);
      setVis("endCustomWrap", custom);
    }
    const typeSel = document.getElementById("entityType");
    const startSel = document.getElementById("startMode");
    const endSel = document.getElementById("endMode");
    if (typeSel) typeSel.onchange = toggleType;
    if (startSel) startSel.onchange = toggleStart;
    if (endSel) endSel.onchange = toggleEnd;
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const min = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const startEl = document.getElementById("startTime");
    const endEl = document.getElementById("endTime");
    if (startEl) startEl.min = min;
    if (endEl) endEl.min = min;
    toggleType();
    toggleStart();
    toggleEnd();
  },

  async action(cache) {
    const data = cache.actions[cache.index];
    const {
      GuildScheduledEventPrivacyLevel,
      GuildScheduledEventEntityType,
    } = require("discord.js");
    const server = await this.getServerFromData(
      data.server,
      data.varName,
      cache,
    );
    const entityType = parseInt(data.entityType, 10);
    const parseDate = (v) => {
      if (!v) return undefined;
      const local = String(v).match(
        /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/,
      );
      if (local) {
        return new Date(
          Number(local[1]),
          Number(local[2]) - 1,
          Number(local[3]),
          Number(local[4]),
          Number(local[5]),
        );
      }
      const n = Number(v);
      if (!Number.isNaN(n) && n > 9999999999) return new Date(n);
      if (!Number.isNaN(n) && n > 999999999) return new Date(n * 1000);
      const d = new Date(v);
      return Number.isNaN(d.getTime()) ? undefined : d;
    };
    const resolveTime = (mode, picker, custom) => {
      const raw =
        mode === "1"
          ? this.evalMessage(custom, cache)
          : this.evalMessage(picker, cache) || this.evalMessage(custom, cache);
      return parseDate(raw);
    };
    const options = {
      name: this.evalMessage(data.eventName, cache),
      description: this.evalMessage(data.description, cache) || undefined,
      scheduledStartTime: resolveTime(
        data.startMode,
        data.startTime,
        data.startTimeCustom,
      ),
      scheduledEndTime: resolveTime(
        data.endMode,
        data.endTime,
        data.endTimeCustom,
      ),
      privacyLevel: GuildScheduledEventPrivacyLevel.GuildOnly,
      entityType,
    };
    try {
      if (entityType === GuildScheduledEventEntityType.External) {
        options.entityMetadata = {
          location: this.evalMessage(data.location, cache) || "TBD",
        };
      } else {
        options.channel = await this.getVoiceChannelFromData(
          data.channel,
          data.channelVarName,
          cache,
        );
      }
      const event = await server.scheduledEvents.create(options);
      this.storeValue(
        event,
        parseInt(data.storage, 10),
        this.evalMessage(data.varName2, cache),
        cache,
      );
    } catch (err) {
      this.displayError(data, cache, err);
    }
    this.callNextAction(cache);
  },

  mod() {},
};
