module.exports = {
  name: "Member Timeout",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/member_timeout_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores member):",
    "Temp Variable Name (stores timeout until):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.memberTimeout = function memberTimeout(oldMember, newMember) {
      if (!Bot.$evts["Member Timeout"]) return;
      const was = oldMember.communicationDisabledUntilTimestamp;
      const now = newMember.communicationDisabledUntilTimestamp;
      if (!now || was === now) return;
      const server = newMember.guild;
      for (const event of Bot.$evts["Member Timeout"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = newMember;
        if (event.temp2) temp[event.temp2] = newMember.communicationDisabledUntil;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function memberTimeoutOnReady(...params) {
      Bot.bot.on("guildMemberUpdate", DBM.Events.memberTimeout);
      onReady.apply(this, params);
    };
  },
};
