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
  name: 'Member Role Removed MOD',
  displayName: 'Member Role Removed',
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/on_member_role_removed_EVT.js",
  },
  fields: ['Temp Variable Name (Stores role object):', 'Temp Variable Name (Stores member object):'],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.roleRemoved = async function roleRemoved(oldMember, newMember) {
      if (!Bot.$evts['Member Role Removed MOD']) return;
      if (newMember.roles.cache.size >= oldMember.roles.cache.size) return;
      const oldRoles = oldMember.roles.cache;
      const newRoles = newMember.roles.cache;

      const difference = oldRoles.filter((role) => !newRoles.has(role.id)).first();
      const server = newMember.guild;
      for (const event of Bot.$evts['Member Role Removed MOD']) {
        const temp = {};

        if (event.temp) temp[event.temp] = difference;
        if (event.temp2) temp[event.temp2] = newMember;

        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function memberRoleRemovedOnReady(...params) {
      Bot.bot.on('guildMemberUpdate', DBM.Events.roleRemoved);
      onReady.apply(this, params);
    };
  },
};
