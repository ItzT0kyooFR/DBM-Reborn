module.exports = {
  name: "Message Forwarded",
  displayName: "Message Forwarded",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/message_forwarded_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores forwarded message):",
    "Temp Variable Name (stores snapshot message):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.messageForwarded = function messageForwarded(message) {
      if (!Bot.$evts["Message Forwarded"]) return;
      const { MessageFlags, MessageReferenceType } = require("discord.js");
      const isForward = Boolean(
        message?.flags?.has(MessageFlags.HasSnapshot) ||
          message?.reference?.type === MessageReferenceType.Forward,
      );
      if (!isForward) return;

      const server = message.guild || null;
      const snapshot = message.messageSnapshots?.first?.() || null;
      for (const event of Bot.$evts["Message Forwarded"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = message;
        if (event.temp2) temp[event.temp2] = snapshot;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function messageForwardedOnReady(...params) {
      Bot.bot.on("messageCreate", DBM.Events.messageForwarded);
      onReady.apply(this, params);
    };
  },
};
