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
  name: 'Member Stop Streaming',
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/member_stop_streaming_EVT.js",
  },
  fields: ['Temp Variable Name (Store voice channel):', 'Temp Variable Name (Store streaming member object):'],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.offStream = function offStream(oldVoiceState, newVoiceState) {
      if (!Bot.$evts['Member Stop Streaming']) return;
      const oldChannel = oldVoiceState.channel;
      const newChannel = newVoiceState.channel;
      if (!oldChannel || !oldVoiceState.streaming || (newChannel && newVoiceState.streaming)) return;
      const server = (oldChannel || newChannel).guild;

      for (const event of Bot.$evts['Member Stop Streaming']) {
        const temp = {};
        if (event.temp) temp[event.temp] = oldChannel;
        if (event.temp2) temp[event.temp2] = oldVoiceState.member;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function memberStopStreamingOnReady(...params) {
      Bot.bot.on('voiceStateUpdate', DBM.Events.offStream);
      onReady.apply(this, params);
    };
  },
};
