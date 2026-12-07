module.exports = {
  name: "Voice Message Received",
  displayName: "Voice Message Received",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/voice_message_received_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores voice message):",
    "Temp Variable Name (stores author):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.voiceMessageReceived = function voiceMessageReceived(message) {
      if (!Bot.$evts["Voice Message Received"]) return;
      const { MessageFlags } = require("discord.js");
      if (!message?.flags?.has(MessageFlags.IsVoiceMessage)) return;
      if (message.author?.bot && DBM.v14Config?.Events?.IgnoreBotsOnAnyMessageEvent) {
        return;
      }

      const server = message.guild || null;
      for (const event of Bot.$evts["Voice Message Received"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = message;
        if (event.temp2) temp[event.temp2] = message.member ?? message.author;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function voiceMessageReceivedOnReady(...params) {
      Bot.bot.on("messageCreate", DBM.Events.voiceMessageReceived);
      onReady.apply(this, params);
    };
  },
};
