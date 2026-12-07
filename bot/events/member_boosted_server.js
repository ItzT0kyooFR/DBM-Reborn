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
  name: "Member Boosted Server",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/member_boosted_server.js",
  },
  fields: ["Member (Temp Variable Name):", "Server (Temp Variable Name):"],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.boostedGuild = function boostedGuild(old, recent) {
      if (!Bot.$evts["Member Boosted Server"]) return;
      const server = recent.guild;
      if (old.premiumSince || !recent.premiumSince) return;

      for (const event of Bot.$evts["Member Boosted Server"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = recent;
        if (event.temp2) temp[event.temp2] = recent.guild;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function boostedGuildOnReady(...params) {
      Bot.bot.on("guildMemberUpdate", DBM.Events.boostedGuild);
      onReady.apply(this, params);
    };
  },
};
