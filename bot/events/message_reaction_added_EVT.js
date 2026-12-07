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
  name: "Message Reaction Added MOD",
  displayName: "Message Reaction Added",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/message_reaction_added_EVT.js",
  },
  fields: [
    "Reaction (Temp Variable Name):",
    `Member who Reacted (Temp Variable Name):
    <div id="tempVarStore3" style="position: absolute; right: 0; top: 0; transform: translateX(0%);">
      <span class="dbminputlabel" id="tempLabel3">Reaction Type</span>
      <select id="etemp3" class="round" style="width: 100%;" onchange="DBM.etempSaveData('etemp3')">
        <option value="all" selected>All (classic + super)</option>
        <option value="classic">Classic only</option>
        <option value="super">Super only</option>
      </select>
    </div>
    `,
  ],

  mod(DBM) {
    DBM.Events = DBM.Events || {};
    const { Bot, Actions } = DBM;

    DBM.Events.reactionAdded = async function reactionAdded(
      reaction,
      member,
      details,
    ) {
      if (!Bot.$evts["Message Reaction Added MOD"]) return;
      if (reaction.partial) await reaction.fetch().catch(() => null);
      const isBurst = Boolean(details?.burst);
      reaction._lastBurst = isBurst;

      const server = reaction.message?.guild || null;
      const user =
        (member?.id && server?.members.cache.get(member.id)) || member;

      for (const event of Bot.$evts["Message Reaction Added MOD"]) {
        const filter = event.temp3 || "all";
        if (filter === "classic" && isBurst) continue;
        if (filter === "super" && !isBurst) continue;
        const temp = {};
        if (event.temp) temp[event.temp] = reaction;
        if (event.temp2) temp[event.temp2] = user;
        Actions.invokeEvent(event, server, temp);
      }
    };

    const { onReady } = Bot;
    Bot.onReady = function messageReactionAddedOnReady(...params) {
      Bot.bot.on("messageReactionAdd", DBM.Events.reactionAdded);
      onReady.apply(this, params);
    };
  },
};
