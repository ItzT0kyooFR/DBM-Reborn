module.exports = {
  name: "Start Voice Activity",
  section: "Channel Control",

  subtitle(data) {
    const names = {
      "880218394199220334": "YouTube Together",
      "755827207812677713": "Poker Night",
      "832012774040141894": "Chess in the Park",
      "832013003968348200": "Checkers in the Park",
      "902271654783242291": "Sketch Heads",
      "879863686565621790": "Letter League",
      "852509694341283871": "SpellCast",
      "832025144389533716": "Blazing 8s",
      "945737671223947305": "Putt Party",
      "773336526917861400": "Betrayal.io",
      "814288819477020702": "Fishington.io",
      "879863976006127627": "Word Snacks",
      "903769130790969345": "Land-io",
      custom: "Custom",
    };
    return names[data.activity] || data.activity || "Voice Activity";
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.2.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/start_voice_activity.js",
  },

  variableStorage(data, varType) {
    if (parseInt(data.storage, 10) !== varType) return;
    return [data.varName2, "Invite"];
  },

  fields: [
    "channel",
    "varName",
    "activity",
    "customId",
    "maxAge",
    "sendInvite",
    "sendChannel",
    "sendVarName",
    "storage",
    "varName2",
  ],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<voice-channel-input dropdownLabel="Voice Channel" selectId="channel" variableContainerId="varNameContainer" variableInputId="varName"></voice-channel-input>
<br><br><br>
<span class="dbminputlabel">Activity</span>
<select id="activity" class="round">
  <option value="880218394199220334" selected>YouTube Together</option>
  <option value="755827207812677713">Poker Night</option>
  <option value="832012774040141894">Chess in the Park</option>
  <option value="832013003968348200">Checkers in the Park</option>
  <option value="902271654783242291">Sketch Heads</option>
  <option value="879863686565621790">Letter League</option>
  <option value="852509694341283871">SpellCast</option>
  <option value="832025144389533716">Blazing 8s</option>
  <option value="945737671223947305">Putt Party</option>
  <option value="773336526917861400">Betrayal.io</option>
  <option value="814288819477020702">Fishington.io</option>
  <option value="879863976006127627">Word Snacks</option>
  <option value="903769130790969345">Land-io</option>
  <option value="custom">Custom Application ID</option>
</select>
<br>
<div id="customIdContainer" style="display:none;">
  <span class="dbminputlabel">Application ID</span>
  <input id="customId" class="round" type="text" placeholder="Discord application ID">
  <br>
</div>
<span class="dbminputlabel">Invite Max Age (seconds, 0 = never)</span>
<input id="maxAge" class="round" type="text" value="86400" placeholder="86400">
<br>
<span class="dbminputlabel">Send Invite Link</span>
<select id="sendInvite" class="round">
  <option value="0" selected>No</option>
  <option value="1">Yes</option>
</select>
<br>
<div id="sendChannelContainer">
  <channel-input dropdownLabel="Send To Channel" selectId="sendChannel" variableContainerId="varNameContainerSend" variableInputId="sendVarName"></channel-input>
  <br><br><br>
</div>
<store-in-variable allowNone dropdownLabel="Store Invite In" selectId="storage" variableContainerId="varNameContainer2" variableInputId="varName2"></store-in-variable>
`
    );
  },

  init() {
    const { document } = this;
    function toggleCustom() {
      const sel = document.getElementById("activity");
      const custom = document.getElementById("customIdContainer");
      if (custom)
        custom.style.display = sel?.value === "custom" ? "block" : "none";
    }
    function toggleSend() {
      const sel = document.getElementById("sendInvite");
      const box = document.getElementById("sendChannelContainer");
      if (box) box.style.display = sel?.value === "1" ? "block" : "none";
    }
    const activity = document.getElementById("activity");
    const send = document.getElementById("sendInvite");
    if (activity) activity.onchange = toggleCustom;
    if (send) send.onchange = toggleSend;
    toggleCustom();
    toggleSend();
  },

  async action(cache) {
    const data = cache.actions[cache.index];
    const { InviteTargetType } = require("discord.js");
    const voiceChannel = await this.getVoiceChannelFromData(
      data.channel,
      data.varName,
      cache,
    );
    const activityId =
      data.activity === "custom"
        ? this.evalMessage(data.customId, cache)
        : data.activity;
    const maxAge = parseInt(this.evalMessage(data.maxAge, cache), 10);
    try {
      if (!voiceChannel?.createInvite) {
        throw new Error("Voice channel not found");
      }
      if (!activityId) throw new Error("Missing activity application ID");
      const invite = await voiceChannel.createInvite({
        maxAge: Number.isNaN(maxAge) ? 86400 : maxAge,
        maxUses: 0,
        unique: true,
        targetType: InviteTargetType.EmbeddedApplication,
        targetApplication: activityId,
      });
      const storage = parseInt(data.storage, 10);
      if (storage) {
        this.storeValue(
          invite,
          storage,
          this.evalMessage(data.varName2, cache),
          cache,
        );
      }
      if (data.sendInvite === "1") {
        const textChannel = await this.getChannelFromData(
          data.sendChannel,
          data.sendVarName,
          cache,
        );
        if (textChannel?.send) await textChannel.send({ content: invite.url });
      }
    } catch (err) {
      this.displayError(data, cache, err);
    }
    this.callNextAction(cache);
  },

  mod() {},
};
