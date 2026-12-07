//---------------------------------------------------------------------
// Credits
//---------------------------------------------------------------------
// Originally created by Shadow (DBM-POLAND / DBM-v14).
// https://github.com/shadoow051
//
// Edited for DBM-Reborn by ItzT0kyooFR.
// Thanks to Shadow for the original work this module is based on.
//---------------------------------------------------------------------

module.exports = {
  name: "Member Join Voice Channel",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/member_join_voice_channel_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores member that entered the channel):",
    "Temp Variable Name (stores channel that the member joined):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Actions, Bot } = DBM;
    DBM.Events.memberJoinVoiceChannel = function memberJoinVoiceChannel(
      oldVoiceState,
      newVoiceState
    ) {
      if (!Bot.$evts["Member Join Voice Channel"]) return;
      const oldChannel = oldVoiceState.channel;
      const newChannel = newVoiceState.channel;
      if (oldChannel || !newChannel) return;

      const server = newChannel.guild;
      for (const event of Bot.$evts["Member Join Voice Channel"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = newVoiceState.member;
        if (event.temp2) temp[event.temp2] = newChannel;
        Actions.invokeEvent(event, server, temp);
      }
    };
    const { onReady } = Bot;
    Bot.onReady = function memberJoinVoiceChannelOnReady(...params) {
      Bot.bot.on("voiceStateUpdate", DBM.Events.memberJoinVoiceChannel);
      onReady.apply(this, params);
    };
  },
};
