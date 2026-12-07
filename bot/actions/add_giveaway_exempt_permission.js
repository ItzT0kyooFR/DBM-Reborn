module.exports = {
  name: "Add Giveaway Exempt Permission",
  section: "Giveaways",

  subtitle(data, presets) {
    return `Exempt ${data.permission || ""} → ${data.giveawayId || ""}`;
  },
  meta: {
    version: "4.0.0",
    modVersion: "1.2.1",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/add_giveaway_exempt_permission.js",
  },

  fields: [
    "giveawayId",
    "permission"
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
</style>
<div id="gwRoot">
  <div class="gw-box">
    <div class="gw-field">
      <span class="dbminputlabel">Giveaway ID</span>
      <input id="giveawayId" class="round" type="text">
    </div>
    <div class="gw-field">
      <span class="dbminputlabel">Exclude members with permission</span>
      <select id="permission" class="round">
        <option value="CreateInstantInvite">Create Instant Invite</option>
        <option value="KickMembers">Kick Members</option>
        <option value="BanMembers">Ban Members</option>
        <option value="Administrator" selected>Administrator</option>
        <option value="ManageChannels">Manage Channels</option>
        <option value="ManageGuild">Manage Guild</option>
        <option value="AddReactions">Add Reactions</option>
        <option value="ViewAuditLog">View Audit Log</option>
        <option value="PrioritySpeaker">Priority Speaker</option>
        <option value="Stream">Stream</option>
        <option value="ViewChannel">View Channel</option>
        <option value="SendMessages">Send Messages</option>
        <option value="SendTTSMessages">Send TTS Messages</option>
        <option value="ManageMessages">Manage Messages</option>
        <option value="EmbedLinks">Embed Links</option>
        <option value="AttachFiles">Attach Files</option>
        <option value="ReadMessageHistory">Read Message History</option>
        <option value="MentionEveryone">Mention Everyone</option>
        <option value="UseExternalEmojis">Use External Emojis</option>
        <option value="ViewGuildInsights">View Guild Insights</option>
        <option value="Connect">Connect</option>
        <option value="Speak">Speak</option>
        <option value="MuteMembers">Mute Members</option>
        <option value="DeafenMembers">Deafen Members</option>
        <option value="MoveMembers">Move Members</option>
        <option value="UseVAD">Use VAD</option>
        <option value="ChangeNickname">Change Nickname</option>
        <option value="ManageNicknames">Manage Nicknames</option>
        <option value="ManageRoles">Manage Roles</option>
        <option value="ManageWebhooks">Manage Webhooks</option>
        <option value="ManageGuildExpressions">Manage Guild Expressions</option>
        <option value="UseApplicationCommands">Use Application Commands</option>
        <option value="RequestToSpeak">Request To Speak</option>
        <option value="ManageEvents">Manage Events</option>
        <option value="ManageThreads">Manage Threads</option>
        <option value="CreatePublicThreads">Create Public Threads</option>
        <option value="CreatePrivateThreads">Create Private Threads</option>
        <option value="UseExternalStickers">Use External Stickers</option>
        <option value="SendMessagesInThreads">Send Messages In Threads</option>
        <option value="UseEmbeddedActivities">Use Embedded Activities</option>
        <option value="ModerateMembers">Moderate Members</option>
        <option value="ViewCreatorMonetizationAnalytics">View Creator Monetization Analytics</option>
        <option value="UseSoundboard">Use Soundboard</option>
        <option value="CreateGuildExpressions">Create Guild Expressions</option>
        <option value="CreateEvents">Create Events</option>
        <option value="UseExternalSounds">Use External Sounds</option>
        <option value="SendVoiceMessages">Send Voice Messages</option>
        <option value="SendPolls">Send Polls</option>
        <option value="UseExternalApps">Use External Apps</option>
        <option value="PinMessages">Pin Messages</option>
        <option value="BypassSlowmode">Bypass Slowmode</option>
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
    const perm = String(data.permission || "").trim();
    if (!id || !perm) return this.callNextAction(cache);
    try { Giveaways.addExemptPermission(id, perm); } catch (e) { this.displayError(data, cache, e); }
    this.callNextAction(cache);
  
  },
  mod() {},
};
