module.exports = {
  name: "Message Deleted",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/message_deleted_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores deleted message):",
    "Temp Variable Name (stores channel):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.messageDeleted = function messageDeleted(message) {
      if (!Bot.$evts["Message Deleted"]) return;
      const server = message.guild || null;
      for (const event of Bot.$evts["Message Deleted"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = message;
        if (event.temp2) temp[event.temp2] = message.channel;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function messageDeletedOnReady(...params) {
      Bot.bot.on("messageDelete", DBM.Events.messageDeleted);
      onReady.apply(this, params);
    };
  },
};
