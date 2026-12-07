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
  name: "Delete Bulk Messages",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/delete_bulk_messages_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores list of messages):",
    "Temp Variable Name (stores amount of messages):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.messageDeleteBulk = function messageDeleteBulk(messagesList) {
      if (!Bot.$evts["Delete Bulk Messages"]) return;
      const server = messagesList.first()?.guild;
      if (!server) return;

      for (const event of Bot.$evts["Delete Bulk Messages"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = Array.from(messagesList.values());
        if (event.temp2) temp[event.temp2] = messagesList.size;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function messageDeleteBulkOnReady(...params) {
      Bot.bot.on("messageDeleteBulk", DBM.Events.messageDeleteBulk);
      onReady.apply(this, params);
    };
  },
};
