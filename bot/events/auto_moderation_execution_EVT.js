module.exports = {
  name: "Auto Moderation Execution",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/auto_moderation_execution_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores execution):",
    "Temp Variable Name (stores member/user):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.autoModerationExecution = function autoModerationExecution(
      execution,
    ) {
      if (!Bot.$evts["Auto Moderation Execution"]) return;
      const server = execution.guild;
      const user =
        server?.members.cache.get(execution.userId) ||
        Bot.bot.users.cache.get(execution.userId) ||
        execution.userId;
      for (const event of Bot.$evts["Auto Moderation Execution"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = execution;
        if (event.temp2) temp[event.temp2] = user;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function autoModerationExecutionOnReady(...params) {
      Bot.bot.on(
        "autoModerationActionExecution",
        DBM.Events.autoModerationExecution,
      );
      onReady.apply(this, params);
    };
  },
};
