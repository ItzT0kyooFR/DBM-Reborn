module.exports = {
  name: "Member Unboosted Server",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/member_unboosted_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores member):",
    "Temp Variable Name (stores server):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.unboostedGuild = function unboostedGuild(oldMember, newMember) {
      if (!Bot.$evts["Member Unboosted Server"]) return;
      if (!oldMember.premiumSince || newMember.premiumSince) return;
      const server = newMember.guild;
      for (const event of Bot.$evts["Member Unboosted Server"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = newMember;
        if (event.temp2) temp[event.temp2] = server;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function unboostedGuildOnReady(...params) {
      Bot.bot.on("guildMemberUpdate", DBM.Events.unboostedGuild);
      onReady.apply(this, params);
    };
  },
};
