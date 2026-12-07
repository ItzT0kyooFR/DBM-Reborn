module.exports = {
  name: "Member Untimeout",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/member_untimeout_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores member):",
    "Temp Variable Name (stores server):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.memberUntimeout = function memberUntimeout(oldMember, newMember) {
      if (!Bot.$evts["Member Untimeout"]) return;
      if (
        !oldMember.communicationDisabledUntilTimestamp ||
        newMember.communicationDisabledUntilTimestamp
      )
        return;
      const server = newMember.guild;
      for (const event of Bot.$evts["Member Untimeout"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = newMember;
        if (event.temp2) temp[event.temp2] = server;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function memberUntimeoutOnReady(...params) {
      Bot.bot.on("guildMemberUpdate", DBM.Events.memberUntimeout);
      onReady.apply(this, params);
    };
  },
};
