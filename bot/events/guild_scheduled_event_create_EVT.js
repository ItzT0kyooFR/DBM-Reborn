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
  name: "Guild Scheduled Event Create",
  displayName: "Guild Scheduled Event Create",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/guild_scheduled_event_create_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores scheduled event):",
    "Temp Variable Name (stores guild):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Actions, Bot } = DBM;

    DBM.Events.guildScheduledEventCreate =
      async function guildScheduledEventCreate(event) {
        if (!Bot.$evts["Guild Scheduled Event Create"]) return;

        const server = event.guild;
        for (const ev of Bot.$evts["Guild Scheduled Event Create"]) {
          const temp = {};
          if (ev.temp) temp[ev.temp] = event;
          if (ev.temp2) temp[ev.temp2] = server;
          Actions.invokeEvent(ev, server, temp);
        }
      };

    const { onReady } = Bot;
    Bot.onReady = function guildScheduledEventCreateOnReady(...params) {
      Bot.bot.on(
        "guildScheduledEventCreate",
        DBM.Events.guildScheduledEventCreate
      );
      onReady.apply(this, params);
    };
  },
};
