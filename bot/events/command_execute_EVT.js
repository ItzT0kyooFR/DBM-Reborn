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
  name: "Command Execute",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.1",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/command_execute_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores interaction):",
    "Temp Variable Name (stores user who executed the command):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Actions, Bot } = DBM;

    DBM.Events.commandExecute = async function commandExecute(interaction) {
      if (!Bot.$evts["Command Execute"]) return;
      if (!interaction.isChatInputCommand()) return;

      const server = interaction.guild;
      for (const event of Bot.$evts["Command Execute"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = interaction;
        if (event.temp2) temp[event.temp2] = interaction.user;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function commandExecuteOnReady(...params) {
      Bot.bot.on("interactionCreate", DBM.Events.commandExecute);
      onReady.apply(this, params);
    };
  },
};
