module.exports = {
  name: "Thread Update",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/thread_update_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores new thread):",
    "Temp Variable Name (stores old thread):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.threadUpdate = function threadUpdate(oldThread, newThread) {
      if (!Bot.$evts["Thread Update"]) return;
      const server = newThread.guild || oldThread.guild;
      for (const event of Bot.$evts["Thread Update"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = newThread;
        if (event.temp2) temp[event.temp2] = oldThread;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function threadUpdateOnReady(...params) {
      Bot.bot.on("threadUpdate", DBM.Events.threadUpdate);
      onReady.apply(this, params);
    };
  },
};
