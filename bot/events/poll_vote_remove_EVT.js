module.exports = {
  name: "Poll Vote Remove",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/poll_vote_remove_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores poll answer):",
    "Temp Variable Name (stores user id):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.pollVoteRemove = function pollVoteRemove(pollAnswer, userId) {
      if (!Bot.$evts["Poll Vote Remove"]) return;
      const server = pollAnswer.poll?.message?.guild || null;
      for (const event of Bot.$evts["Poll Vote Remove"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = pollAnswer;
        if (event.temp2)
          temp[event.temp2] =
            server?.members.cache.get(userId) ||
            Bot.bot.users.cache.get(userId) ||
            userId;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function pollVoteRemoveOnReady(...params) {
      Bot.bot.on("messagePollVoteRemove", DBM.Events.pollVoteRemove);
      onReady.apply(this, params);
    };
  },
};
