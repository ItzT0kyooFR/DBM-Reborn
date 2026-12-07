module.exports = {
  name: "Edit Scheduled Event",
  section: "Server Control",

  size() {
    return { width: 560, height: 780 };
  },

  subtitle(data) {
    return `Edit event ${data.eventId}`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.1.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/edit_scheduled_event.js",
  },

  fields: [
    "server",
    "varName",
    "eventId",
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
  ],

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
<br>
<span class="dbminputlabel">New Name (blank = keep)</span>
<input id="eventName" class="round" type="text">
<br>
<span class="dbminputlabel">New Description (blank = keep)</span>
<textarea id="description" class="round" rows="2"></textarea>
<br>
<span class="dbminputlabel">Type</span>
<select id="entityType" class="round">
  <option value="" selected>Keep</option>
  <option value="3">External</option>
  <option value="2">Voice</option>
  <option value="1">Stage</option>
</select>
<br>
<span class="dbminputlabel">New Start (empty = keep)</span>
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
  <span class="dbminputlabel">New End (empty = keep, required for External)</span>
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
<div id="channelContainer" style="display:none">
  <voice-channel-input dropdownLabel="Voice/Stage Channel" selectId="channel" variableContainerId="varNameContainerCh" variableInputId="channelVarName"></voice-channel-input>
  <br><br><br>
</div>
<div id="locationContainer">
  <span class="dbminputlabel">New Location (blank = keep)</span>
  <input id="location" class="round" type="text">
  <br>
</div>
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
      const type = document.getElementById("entityType")?.value;
      setVis("channelContainer", type === "1" || type === "2");
      setVis("locationContainer", type === "3" || type === "");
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
    toggleType();
    toggleStart();
    toggleEnd();
  },

  async action(cache) {
    const data = cache.actions[cache.index];
    const { GuildScheduledEventEntityType } = require("discord.js");
    const server = await this.getServerFromData(
      data.server,
      data.varName,
      cache,
    );
    const eventId = this.evalMessage(data.eventId, cache);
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
    try {
      const event = await server.scheduledEvents.fetch(eventId);
      const patch = {};
      const name = this.evalMessage(data.eventName, cache);
      const description = this.evalMessage(data.description, cache);
      const start = resolveTime(
        data.startMode,
        data.startTime,
        data.startTimeCustom,
      );
      const end = resolveTime(data.endMode, data.endTime, data.endTimeCustom);
      const location = this.evalMessage(data.location, cache);
      if (name) patch.name = name;
      if (description) patch.description = description;
      if (start) patch.scheduledStartTime = start;
      if (end) patch.scheduledEndTime = end;
      if (data.entityType) {
        const entityType = parseInt(data.entityType, 10);
        patch.entityType = entityType;
        if (entityType === GuildScheduledEventEntityType.External) {
          patch.entityMetadata = {
            location: location || event.entityMetadata?.location || "TBD",
          };
          patch.channel = null;
        } else {
          patch.channel = await this.getVoiceChannelFromData(
            data.channel,
            data.channelVarName,
            cache,
          );
        }
      } else if (location) {
        patch.entityMetadata = { location };
      }
      await event.edit(patch);
    } catch (err) {
      this.displayError(data, cache, err);
    }
    this.callNextAction(cache);
  },

  mod() {},
};
