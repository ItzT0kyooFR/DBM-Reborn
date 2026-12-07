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
  name: 'Member Start Streaming',
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.1",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/member_start_streaming_EVT.js",
  },
  fields: ['Temp Variable Name (Store voice channel):', 'Temp Variable Name (Store streaming member object):'],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.onStream = function onStream(oldVoiceState, newVoiceState) {
      if (!Bot.$evts['Member Start Streaming']) return;
      const oldChannel = oldVoiceState.channel;
      const newChannel = newVoiceState.channel;
      if (!newChannel || oldVoiceState.streaming || !newVoiceState.streaming) return;
      const server = newChannel.guild;

      for (const event of Bot.$evts['Member Start Streaming']) {
        const temp = {};
        if (event.temp) temp[event.temp] = newChannel;
        if (event.temp2) temp[event.temp2] = newVoiceState.member;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function memberStartStreamingOnReady(...params) {
      Bot.bot.on('voiceStateUpdate', DBM.Events.onStream);
      onReady.apply(this, params);
    };
  },
};
