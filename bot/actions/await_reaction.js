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
  name: "Await Reaction",
  section: "Messaging",

  size() {
    return { width: 560, height: 820 };
  },

  subtitle(data) {
    const mode = data.mode === "1" || (data.mode == null && data.filter);
    if (mode) return `Advanced | ${data.max || 1} reaction(s) / ${data.time || 0}ms`;
    const emojis = data.emojis ? data.emojis : "any emoji";
    return `Simple | ${emojis} | ${data.max || 1} / ${data.time || 0}ms`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "2.1.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/await_reaction.js",
  },

  variableStorage(data, varType) {
    if (parseInt(data.storage2, 10) !== varType) return;
    return [
      data.varName2,
      `Reaction${parseInt(data.max, 10) === 1 ? "" : " List"}`,
    ];
  },

  fields: [
    "storage",
    "varName",
    "mode",
    "emojis",
    "userFilter",
    "member",
    "memberVarName",
    "ignoreBots",
    "reactionType",
    "filter",
    "max",
    "time",
    "maxEmojis",
    "maxUsers",
    "branch",
    "storage2",
    "varName2",
  ],

  html(isEvent, data) {
    const m = this.meta;
    const advanced =
      data?.mode === "1" || (data?.mode == null && Boolean(data?.filter));
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<message-input dropdownLabel="Source Message" selectId="storage" variableContainerId="varNameContainer" variableInputId="varName"></message-input>
<br><br><br>
<span class="dbminputlabel">Mode</span>
<select id="mode" class="round">
  <option value="0" ${!advanced ? "selected" : ""}>Simple</option>
  <option value="1" ${advanced ? "selected" : ""}>Advanced (JavaScript)</option>
</select>
<br>
<div id="simpleContainer">
  <span class="dbminputlabel">Emojis (comma-separated, empty = any)</span>
  <input id="emojis" class="round" type="text" placeholder="👍,👎 or emoji ID">
  <br>
  <div style="float:left;width:49%;">
    <span class="dbminputlabel">Who can react</span>
    <select id="userFilter" class="round">
      <option value="0" selected>Anyone</option>
      <option value="1">Command / interaction user</option>
      <option value="2">Specific member</option>
    </select>
  </div>
  <div style="float:right;width:49%;">
    <span class="dbminputlabel">Reaction type</span>
    <select id="reactionType" class="round">
      <option value="all" selected>All (classic + super)</option>
      <option value="classic">Classic only</option>
      <option value="super">Super only</option>
    </select>
  </div>
  <br><br><br>
  <span class="dbminputlabel">Ignore bots</span>
  <select id="ignoreBots" class="round">
    <option value="true" selected>Yes</option>
    <option value="false">No</option>
  </select>
  <br>
  <div id="memberContainer" style="display:none;">
    <member-input dropdownLabel="Member" selectId="member" variableContainerId="varNameContainerMember" variableInputId="memberVarName"></member-input>
    <br><br><br>
  </div>
</div>
<div id="advancedContainer">
  <span class="dbminputlabel">JavaScript Filter
  <help-icon dialogTitle="Filter Examples" dialogWidth="550" dialogHeight="380">
    <div style="background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.5); padding: 10px; border-radius: 5px;">
      <div class="codeblock" style="color:#9b9b9b">
        <b>Variables:</b> reaction, user, details, author, msg, server, member, tempVars, serverVars, globalVars<br><br>
        reaction.emoji.name === '👌'<br>
        author.id === user.id<br>
        details.burst // super reaction<br>
        !details.burst // classic only
      </div>
    </div>
  </help-icon>
  </span>
  <input id="filter" class="round" type="text" placeholder="reaction.emoji.name === '👌' && author.id === user.id">
  <br>
</div>
<div style="float: left; width: 49%;">
  <span class="dbminputlabel">Max Reactions</span>
  <input id="max" class="round" type="text" value="1" placeholder="Optional">
</div>
<div style="float: right; width: 49%;">
  <span class="dbminputlabel">Max Time (milliseconds)</span>
  <input id="time" class="round" type="text" value="60000" placeholder="Optional">
</div>
<br><br><br>
<div id="extraLimits">
  <div style="float: left; width: 49%;">
    <span class="dbminputlabel">Max Emojis</span>
    <input id="maxEmojis" class="round" type="text" placeholder="Optional">
  </div>
  <div style="float: right; width: 49%;">
    <span class="dbminputlabel">Max Users</span>
    <input id="maxUsers" class="round" type="text" placeholder="Optional">
  </div>
  <br><br><br>
</div>
<store-in-variable allowNone dropdownLabel="Store Reaction/List In" selectId="storage2" variableContainerId="varNameContainer2" variableInputId="varName2"></store-in-variable>
<br><br><br>
<conditional-input id="branch"></conditional-input>
`
    );
  },

  init() {
    const { document } = this;
    function toggle() {
      const mode = document.getElementById("mode")?.value;
      const simple = document.getElementById("simpleContainer");
      const adv = document.getElementById("advancedContainer");
      const extra = document.getElementById("extraLimits");
      if (simple) simple.style.display = mode === "1" ? "none" : "block";
      if (adv) adv.style.display = mode === "1" ? "block" : "none";
      if (extra) extra.style.display = mode === "1" ? "block" : "none";
      toggleMember();
    }
    function toggleMember() {
      const mode = document.getElementById("mode")?.value;
      const who = document.getElementById("userFilter")?.value;
      const box = document.getElementById("memberContainer");
      if (box)
        box.style.display =
          mode !== "1" && who === "2" ? "block" : "none";
    }
    const modeSel = document.getElementById("mode");
    const whoSel = document.getElementById("userFilter");
    if (modeSel) modeSel.onchange = toggle;
    if (whoSel) whoSel.onchange = toggleMember;
    toggle();
  },

  async action(cache) {
    const data = cache.actions[cache.index];
    const { Actions } = this.getDBM();
    let msg = await this.getMessageFromData(
      data.storage,
      data.varName,
      cache,
    );
    if (!msg && cache.interaction) {
      try {
        if (cache.interaction.replied || cache.interaction.deferred) {
          msg = await cache.interaction.fetchReply();
        } else {
          msg = cache.interaction.message ?? null;
        }
      } catch {
        msg = cache.interaction.message ?? null;
      }
    }
    if (msg?.partial) {
      try {
        msg = await msg.fetch();
      } catch {
        msg = null;
      }
    }
    if (msg && typeof msg.awaitReactions !== "function") {
      try {
        const ch =
          msg.channel ||
          this.getDBM().Bot.bot.channels.cache.get(msg.channelId);
        if (ch) msg = await ch.messages.fetch(msg.id);
      } catch {
        msg = null;
      }
    }
    if (!msg || typeof msg.awaitReactions !== "function") {
      this.executeResults(false, data.branch, cache);
      return;
    }

    const isAdvanced =
      data.mode === "1" || (data.mode == null && Boolean(data.filter));
    const max = parseInt(this.evalMessage(data.max, cache), 10);
    const maxEmojis = parseInt(this.evalMessage(data.maxEmojis, cache), 10);
    const maxUsers = parseInt(this.evalMessage(data.maxUsers, cache), 10);
    const time = parseInt(this.evalMessage(data.time, cache), 10);

    let allowedMemberId = null;
    if (!isAdvanced && data.userFilter === "2") {
      const member = await this.getMemberFromData(
        data.member,
        data.memberVarName,
        cache,
      );
      allowedMemberId = member?.id ?? member?.user?.id ?? null;
    }

    const emojiList = this.evalMessage(data.emojis || "", cache)
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean);

    const js = String(this.evalMessage(data.filter || "", cache));

    const filter = (reaction, user, details) => {
      if (isAdvanced) {
        const { interaction, msg: message, server } = cache;
        const author = message?.author ?? interaction?.user;
        const member = message?.member ?? interaction?.member;
        const tempVars = Actions.getActionVariable.bind(cache.temp);
        const globalVars = Actions.getActionVariable.bind(Actions.global);
        const serverVars = server
          ? Actions.getActionVariable.bind(Actions.server[server.id])
          : null;
        try {
          const ok = Boolean(eval(js));
          if (ok) reaction._lastBurst = Boolean(details?.burst);
          return ok;
        } catch {
          return false;
        }
      }

      if (data.ignoreBots !== "false" && user.bot) return false;

      const burst = Boolean(details?.burst);
      if (data.reactionType === "classic" && burst) return false;
      if (data.reactionType === "super" && !burst) return false;

      if (emojiList.length) {
        const name = reaction.emoji?.name;
        const id = reaction.emoji?.id;
        const str = reaction.emoji?.toString?.() || "";
        const ok = emojiList.some(
          (e) => e === name || e === id || e === str,
        );
        if (!ok) return false;
      }

      const commandUser =
        cache.msg?.author ?? cache.interaction?.user ?? null;
      if (data.userFilter === "1") {
        if (!commandUser || commandUser.id !== user.id) return false;
      } else if (data.userFilter === "2") {
        if (!allowedMemberId || allowedMemberId !== user.id) return false;
      }

      reaction._lastBurst = burst;
      return true;
    };

    const options = { filter };
    if (!Number.isNaN(max) && max > 0) options.max = max;
    if (!Number.isNaN(time) && time > 0) options.time = time;
    if (isAdvanced) {
      if (!Number.isNaN(maxEmojis) && maxEmojis > 0)
        options.maxEmojis = maxEmojis;
      if (!Number.isNaN(maxUsers) && maxUsers > 0) options.maxUsers = maxUsers;
    }

    try {
      const c = await msg.awaitReactions(options);
      if (!c?.size) {
        this.executeResults(false, data.branch, cache);
        return;
      }
      const stored = c.size === 1 ? c.first() : [...c.values()];
      this.storeValue(
        stored,
        parseInt(data.storage2, 10),
        this.evalMessage(data.varName2, cache),
        cache,
      );
      this.executeResults(true, data.branch, cache);
    } catch (err) {
      if (err?.constructor?.name === "Collection") {
        this.executeResults(false, data.branch, cache);
        return;
      }
      this.displayError(data, cache, err);
      this.executeResults(false, data.branch, cache);
    }
  },

  modInit(data) {
    this.prepareActions(data.branch?.iftrueActions);
    this.prepareActions(data.branch?.iffalseActions);
  },

  mod() {},
};
