module.exports = {
  name: "Thread Create",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/thread_create_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores thread):",
    "Temp Variable Name (stores server):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.threadCreate = function threadCreate(thread) {
      if (!Bot.$evts["Thread Create"]) return;
      const server = thread.guild;
      for (const event of Bot.$evts["Thread Create"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = thread;
        if (event.temp2) temp[event.temp2] = server;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function threadCreateOnReady(...params) {
      Bot.bot.on("threadCreate", DBM.Events.threadCreate);
      onReady.apply(this, params);
    };
  },
};
