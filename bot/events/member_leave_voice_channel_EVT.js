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
  name: 'Member Leave Voice Channel',
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/member_leave_voice_channel_EVT.js",
  },
  fields: [
    'Temp Variable Name (Stores member that entered the channel):',
    'Temp Variable Name (Stores channel that the member left):',
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Actions, Bot } = DBM;
    DBM.Events.memberLeaveVoiceChannel = function memberLeaveVoiceChannel(oldVoiceState, newVoiceState) {
      if (!Bot.$evts['Member Leave Voice Channel']) return;
      const oldChannel = oldVoiceState.channel;
      const newChannel = newVoiceState.channel;
      if (!oldChannel || newChannel) return;

      const server = oldChannel.guild;

      for (const event of Bot.$evts['Member Leave Voice Channel']) {
        const temp = {};
        if (event.temp) temp[event.temp] = oldVoiceState.member;
        if (event.temp2) temp[event.temp2] = oldChannel;
        Actions.invokeEvent(event, server, temp);
      }
    };
    const { onReady } = Bot;
    Bot.onReady = function memberLeaveVoiceChannelOnReady(...params) {
      Bot.bot.on('voiceStateUpdate', DBM.Events.memberLeaveVoiceChannel);
      onReady.apply(this, params);
    };
  },
};
