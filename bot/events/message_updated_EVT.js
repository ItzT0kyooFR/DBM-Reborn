module.exports = {
  name: "Message Updated",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/message_updated_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores new message):",
    "Temp Variable Name (stores old message):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.messageUpdated = async function messageUpdated(oldMsg, newMsg) {
      if (!Bot.$evts["Message Updated"]) return;
      if (newMsg.partial) await newMsg.fetch().catch(() => null);
      const server = newMsg.guild || oldMsg.guild || null;
      for (const event of Bot.$evts["Message Updated"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = newMsg;
        if (event.temp2) temp[event.temp2] = oldMsg;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function messageUpdatedOnReady(...params) {
      Bot.bot.on("messageUpdate", DBM.Events.messageUpdated);
      onReady.apply(this, params);
    };
  },
};
