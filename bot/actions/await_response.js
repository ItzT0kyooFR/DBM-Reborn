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
  name: "Await Response",
  section: "Messaging",

  size() {
    return { width: 560, height: 820 };
  },

  subtitle(data) {
    const mode = data.mode === "1" || (data.mode == null && data.filter);
    if (mode) return `Advanced | ${data.max || 1} message(s) / ${data.time || 0}ms`;
    return `Simple | ${data.max || 1} / ${data.time || 0}ms`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "2.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/await_response.js",
  },

  variableStorage(data, varType) {
    if (parseInt(data.storage2, 10) !== varType) return;
    return [
      data.varName2,
      parseInt(data.max, 10) === 1 ? "Message" : "Message List",
    ];
  },

  fields: [
    "storage",
    "varName",
    "mode",
    "matchType",
    "matchText",
    "userFilter",
    "member",
    "memberVarName",
    "ignoreBots",
    "filter",
    "max",
    "time",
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
<channel-input dropdownLabel="Source Channel" selectId="storage" variableContainerId="varNameContainer" variableInputId="varName"></channel-input>
<br><br><br>
<span class="dbminputlabel">Mode</span>
<select id="mode" class="round">
  <option value="0" ${!advanced ? "selected" : ""}>Simple</option>
  <option value="1" ${advanced ? "selected" : ""}>Advanced (JavaScript)</option>
</select>
<br>
<div id="simpleContainer">
  <span class="dbminputlabel">Match</span>
  <select id="matchType" class="round">
    <option value="any" selected>Any message</option>
    <option value="contains">Contains</option>
    <option value="equals">Equals</option>
    <option value="starts">Starts with</option>
    <option value="ends">Ends with</option>
    <option value="regex">Regex</option>
  </select>
  <br>
  <div id="matchTextWrap">
    <span class="dbminputlabel">Text / Regex</span>
    <input id="matchText" class="round" type="text" placeholder="hello">
    <br>
  </div>
  <div style="float:left;width:49%;">
    <span class="dbminputlabel">Who can reply</span>
    <select id="userFilter" class="round">
      <option value="0" selected>Anyone</option>
      <option value="1">Command / interaction user</option>
      <option value="2">Specific member</option>
    </select>
  </div>
  <div style="float:right;width:49%;">
    <span class="dbminputlabel">Ignore bots</span>
    <select id="ignoreBots" class="round">
      <option value="true" selected>Yes</option>
      <option value="false">No</option>
    </select>
  </div>
  <br><br><br>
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
        <b>Variables:</b> content, author, msg, user, member, server, tempVars, serverVars, globalVars<br><br>
        content.length > 0 && author.id === user.id<br>
        content.includes('yes')<br>
        author.username === 'Clyde'<br>
        content.match(/^\\d+$/)
      </div>
    </div>
  </help-icon>
  </span>
  <input id="filter" class="round" type="text" placeholder="content.length > 0 && author.id === user.id">
  <br>
</div>
<div style="float: left; width: 49%;">
  <span class="dbminputlabel">Max Messages</span>
  <input id="max" class="round" type="text" value="1" placeholder="Optional">
</div>
<div style="float: right; width: 49%;">
  <span class="dbminputlabel">Max Time (milliseconds)</span>
  <input id="time" class="round" type="text" value="60000" placeholder="Optional">
</div>
<br><br><br>
<store-in-variable allowNone dropdownLabel="Store Message/List In" selectId="storage2" variableContainerId="varNameContainer2" variableInputId="varName2"></store-in-variable>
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
      if (simple) simple.style.display = mode === "1" ? "none" : "block";
      if (adv) adv.style.display = mode === "1" ? "block" : "none";
      toggleMember();
      toggleMatch();
    }
    function toggleMember() {
      const mode = document.getElementById("mode")?.value;
      const who = document.getElementById("userFilter")?.value;
      const box = document.getElementById("memberContainer");
      if (box)
        box.style.display = mode !== "1" && who === "2" ? "block" : "none";
    }
    function toggleMatch() {
      const type = document.getElementById("matchType")?.value;
      const wrap = document.getElementById("matchTextWrap");
      if (wrap) wrap.style.display = type === "any" ? "none" : "block";
    }
    const modeSel = document.getElementById("mode");
    const whoSel = document.getElementById("userFilter");
    const matchSel = document.getElementById("matchType");
    if (modeSel) modeSel.onchange = toggle;
    if (whoSel) whoSel.onchange = toggleMember;
    if (matchSel) matchSel.onchange = toggleMatch;
    toggle();
  },

  async action(cache) {
    const data = cache.actions[cache.index];
    const { Actions } = this.getDBM();
    const channel = await this.getChannelFromData(
      data.storage,
      data.varName,
      cache,
    );
    if (!channel || typeof channel.awaitMessages !== "function") {
      this.executeResults(false, data.branch, cache);
      return;
    }

    const isAdvanced =
      data.mode === "1" || (data.mode == null && Boolean(data.filter));
    const max = parseInt(this.evalMessage(data.max, cache), 10);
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

    const matchText = this.evalMessage(data.matchText || "", cache);
    const js = String(this.evalMessage(data.filter || "", cache));

    const filter = (msg) => {
      if (isAdvanced) {
        const { interaction, msg: message, server } = cache;
        const { author, content } = msg;
        const user = message?.author ?? interaction?.user;
        const member = message?.member ?? interaction?.member;
        const tempVars = Actions.getActionVariable.bind(cache.temp);
        const globalVars = Actions.getActionVariable.bind(Actions.global);
        const serverVars = server
          ? Actions.getActionVariable.bind(Actions.server[server.id])
          : null;
        try {
          return Boolean(eval(js));
        } catch {
          return false;
        }
      }

      if (data.ignoreBots !== "false" && msg.author?.bot) return false;

      const content = msg.content || "";
      const type = data.matchType || "any";
      if (type === "contains" && !content.includes(matchText)) return false;
      if (type === "equals" && content !== matchText) return false;
      if (type === "starts" && !content.startsWith(matchText)) return false;
      if (type === "ends" && !content.endsWith(matchText)) return false;
      if (type === "regex") {
        try {
          if (!new RegExp(matchText).test(content)) return false;
        } catch {
          return false;
        }
      }

      const commandUser =
        cache.msg?.author ?? cache.interaction?.user ?? null;
      if (data.userFilter === "1") {
        if (!commandUser || commandUser.id !== msg.author?.id) return false;
      } else if (data.userFilter === "2") {
        if (!allowedMemberId || allowedMemberId !== msg.author?.id) return false;
      }

      return true;
    };

    const options = { filter };
    if (!Number.isNaN(max) && max > 0) options.max = max;
    if (!Number.isNaN(time) && time > 0) options.time = time;

    try {
      const c = await channel.awaitMessages(options);
      if (!c?.size) {
        this.executeResults(false, data.branch, cache);
        return;
      }
      this.storeValue(
        c.size === 1 ? c.first() : [...c.values()],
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
