module.exports = {
  name: "Guild Audit Log Entry Create",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/guild_audit_log_entry_create_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores audit log entry):",
    "Temp Variable Name (stores server):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.guildAuditLogEntryCreate = function guildAuditLogEntryCreate(
      entry,
      guild,
    ) {
      if (!Bot.$evts["Guild Audit Log Entry Create"]) return;
      for (const event of Bot.$evts["Guild Audit Log Entry Create"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = entry;
        if (event.temp2) temp[event.temp2] = guild;
        Actions.invokeEvent(event, guild, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function guildAuditLogEntryCreateOnReady(...params) {
      Bot.bot.on(
        "guildAuditLogEntryCreate",
        DBM.Events.guildAuditLogEntryCreate,
      );
      onReady.apply(this, params);
    };
  },
};
