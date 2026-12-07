module.exports = {
  name: "Entitlement Create",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/entitlement_create_EVT.js",
  },
  fields: [
    "Temp Variable Name (stores entitlement):",
    "Temp Variable Name (stores user id):",
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.entitlementCreate = function entitlementCreate(entitlement) {
      if (!Bot.$evts["Entitlement Create"]) return;
      const server =
        (entitlement.guildId &&
          Bot.bot.guilds.cache.get(entitlement.guildId)) ||
        null;
      for (const event of Bot.$evts["Entitlement Create"]) {
        const temp = {};
        if (event.temp) temp[event.temp] = entitlement;
        if (event.temp2)
          temp[event.temp2] =
            Bot.bot.users.cache.get(entitlement.userId) || entitlement.userId;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function entitlementCreateOnReady(...params) {
      Bot.bot.on("entitlementCreate", DBM.Events.entitlementCreate);
      onReady.apply(this, params);
    };
  },
};
