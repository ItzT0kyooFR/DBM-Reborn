module.exports = {
  name: "Thread Delete",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/thread_delete_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores thread):",
    "Temp Variable Name (stores server):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.threadDelete = function threadDelete(thread) {
      if (!Bot.$evts["Thread Delete"]) return;
      const server = thread.guild;
      for (const event of Bot.$evts["Thread Delete"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = thread;
        if (event.temp2) temp[event.temp2] = server;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function threadDeleteOnReady(...params) {
      Bot.bot.on("threadDelete", DBM.Events.threadDelete);
      onReady.apply(this, params);
    };
  },
};
