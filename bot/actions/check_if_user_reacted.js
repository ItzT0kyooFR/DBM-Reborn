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
  name: "Check If Member Reacted",
  section: "Conditions",

  subtitle(data, presets) {
    const types = { all: "any", classic: "classic", super: "super" };
    return `${presets.getMemberText(data.member, data.varName)} (${types[data.reactionType] || "any"})`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.1.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/check_if_user_reacted.js",
  },

  fields: ["member", "varName", "reaction", "varName2", "reactionType", "branch"],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<member-input dropdownLabel="Source Member" selectId="member" variableContainerId="varNameContainer" variableInputId="varName"></member-input>
<br><br><br><br>
<retrieve-from-variable dropdownLabel="Reaction" selectId="reaction" variableContainerId="varNameContainer2" variableInputId="varName2"></retrieve-from-variable>
<br><br><br>
<span class="dbminputlabel">Reaction type</span>
<select id="reactionType" class="round">
  <option value="all" selected>All (classic + super)</option>
  <option value="classic">Classic only</option>
  <option value="super">Super only</option>
</select>
<br>
<conditional-input id="branch" style="padding-top: 8px;"></conditional-input>`
    );
  },

  init() {},

  async action(cache) {
    const data = cache.actions[cache.index];
    const { ReactionType } = require("discord.js");
    const member = await this.getMemberFromData(
      data.member,
      data.varName,
      cache,
    );
    const reaction = this.getVariable(
      parseInt(data.reaction, 10),
      this.evalMessage(data.varName2, cache),
      cache,
    );
    const memberId = member?.id ?? member?.user?.id;
    let result = false;
    if (reaction && memberId && typeof reaction.users?.fetch === "function") {
      try {
        const type = data.reactionType || "all";
        if (type === "classic") {
          const users = await reaction.users.fetch({
            type: ReactionType.Normal,
          });
          result = users.has(memberId);
        } else if (type === "super") {
          const users = await reaction.users.fetch({
            type: ReactionType.Burst,
          });
          result = users.has(memberId);
        } else {
          const [classic, burst] = await Promise.all([
            reaction.users.fetch({ type: ReactionType.Normal }),
            reaction.users.fetch({ type: ReactionType.Burst }),
          ]);
          result = classic.has(memberId) || burst.has(memberId);
        }
      } catch (err) {
        this.displayError(data, cache, err);
      }
    }
    this.executeResults(result, data?.branch ?? data, cache);
  },

  modInit(data) {
    this.prepareActions(data.branch?.iftrueActions);
    this.prepareActions(data.branch?.iffalseActions);
  },

  mod() {},
};
