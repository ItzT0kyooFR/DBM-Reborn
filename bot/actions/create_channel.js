module.exports = {
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Name
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  name: "Create Channel",

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Section
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  section: "Channel Control",

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Size
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  size() {
    return { width: 640, height: 730 };
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Subtitle
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  subtitle(data) {
    const typeLabel =
      {
        text: "Text",
        announcement: "Announcement",
        forum: "Forum",
      }[data.channelType || "text"] || "Text";
    return `${typeLabel} → ${data.channelName || ""}`;
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Meta Data
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  meta: {
    version: "4.0.0",
    modVersion: "1.1.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/create_channel.js",
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Storage Function
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  variableStorage(data, varType) {
    const type = parseInt(data.storage, 10);
    if (type !== varType) return;
    return [data.varName2, "Channel"];
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Fields
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  fields: [
    "channelType",
    "channelName",
    "channelTopic",
    "channelPosition",
    "parent",
    "slowMode",
    "nsfw",
    "spoiler",
    "defaultForumLayout",
    "defaultAutoArchiveDuration",
    "defaultReactionEmoji",
    "defaultSortOrder",
    "requireTag",
    "tags",
    "reason",
    "storage",
    "varName2",
  ],

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action HTML
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity: 0.2; transition: opacity 0.3s; font-weight: 900; font-size: 16px; padding: 5px; border-radius: 5px; background: rgba(0, 0, 0, 0.49); border:1px solid rgba(132, 132, 132, 1); position: fixed; bottom: 0; left: 0; z-index: 999999;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity: 0.2; transition: opacity 0.3s; font-weight: 900; font-size: 16px; padding: 5px; border-radius: 5px; background: rgba(0, 0, 0, 0.49); border:1px solid rgba(132, 132, 132, 1); position: fixed; bottom: 0; right: 0; z-index: 999999;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<style>
  #ccRoot { display: flex; flex-direction: column; gap: 12px; width: 100%; box-sizing: border-box; }
  #ccRoot * { box-sizing: border-box; }
  #ccRoot .cc-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  #ccRoot .cc-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 12px; width: 100%; }
  #ccRoot .cc-row-1 { display: grid; grid-template-columns: 1fr; gap: 10px; width: 100%; }
  #ccRoot .cc-checks { display: flex; flex-direction: row; align-items: center; gap: 12px; flex-wrap: wrap; padding-top: 18px; }
  #ccRoot .cc-nav { display: flex; gap: 6px; }
  #ccRoot .cc-nav-btn {
    appearance: none; border: 1px solid rgba(132,132,132,0.45); background: rgba(0,0,0,0.28);
    color: rgba(238,238,238,0.75); border-radius: 8px 8px 0 0; padding: 7px 14px; cursor: pointer;
    font-weight: 600; font-size: 12px;
  }
  #ccRoot .cc-nav-btn.is-active {
    background: rgba(0,0,0,0.45); color: #fff; border-color: rgba(153,179,255,0.4);
  }
  #ccRoot .cc-box {
    border: 1px solid rgba(132,132,132,0.4); border-radius: 0 10px 10px 10px;
    background: rgba(0,0,0,0.32); padding: 12px; display: flex; flex-direction: column; gap: 10px;
  }
  #ccRoot .cc-box[hidden] { display: none !important; }
  #ccRoot .cc-store {
    margin-top: 2px; padding-top: 10px; border-top: 1px solid rgba(132,132,132,0.28);
  }
  #ccRoot .cc-hint { opacity: 0.7; padding: 8px 0; }
  #ccRoot .cc-tags-head { display: flex; align-items: center; justify-content: flex-end; min-height: 28px; }
</style>

<div id="ccRoot">
  <div class="cc-field">
    <span class="dbminputlabel">Channel Type</span>
    <select id="channelType" class="round">
      <option value="text" selected>Text</option>
      <option value="announcement">Announcement</option>
      <option value="forum">Forum</option>
    </select>
  </div>

  <div>
    <div class="cc-nav" id="ccNav">
      <button type="button" class="cc-nav-btn is-active" data-panel="common">Common</button>
      <button type="button" class="cc-nav-btn" data-panel="forum">Forum</button>
    </div>

    <div id="panel-common" class="cc-box">
      <div class="cc-row">
        <div class="cc-field">
          <span class="dbminputlabel">Channel Name</span>
          <input id="channelName" class="round" type="text">
        </div>
        <div class="cc-field">
          <span class="dbminputlabel">Channel Topic</span>
          <input id="channelTopic" class="round" type="text" placeholder="Leave blank for none...">
        </div>
      </div>

      <div class="cc-row">
        <div class="cc-field">
          <span class="dbminputlabel">Channel Position</span>
          <input id="channelPosition" class="round" type="text" placeholder="Leave blank for default...">
        </div>
        <div class="cc-field">
          <span class="dbminputlabel">Category Parent ID</span>
          <input id="parent" class="round" type="text" placeholder="Leave blank for default...">
        </div>
      </div>

      <div class="cc-row">
        <div class="cc-field">
          <span class="dbminputlabel">SlowMode (in seconds)</span>
          <input id="slowMode" class="round" type="text" placeholder="Leave blank for none...">
        </div>
        <div class="cc-checks">
          <dbm-checkbox id="nsfw" label="NSFW"></dbm-checkbox>
          <dbm-checkbox id="spoiler" label="Spoiler Channel"></dbm-checkbox>
        </div>
      </div>

      <div class="cc-row-1">
        <div class="cc-field">
          <span class="dbminputlabel">Reason</span>
          <input id="reason" class="round" type="text" placeholder="Leave blank for none...">
        </div>
      </div>
    </div>

    <div id="panel-forum" class="cc-box" hidden>
      <div id="forumOptions">
        <div class="cc-row">
          <div class="cc-field">
            <span class="dbminputlabel">Default Forum Layout</span>
            <select id="defaultForumLayout" class="round">
              <option value="0" selected>List View</option>
              <option value="1">Grid View</option>
            </select>
          </div>
          <div class="cc-field">
            <span class="dbminputlabel">Auto Archive Duration</span>
            <select id="defaultAutoArchiveDuration" class="round">
              <option value="0">1 Hour</option>
              <option value="1">24 Hours</option>
              <option value="2" selected>3 Days</option>
              <option value="3">1 Week</option>
            </select>
          </div>
        </div>

        <div class="cc-row" style="margin-top: 10px;">
          <div class="cc-field">
            <span class="dbminputlabel">Default Reaction Emoji</span>
            <input id="defaultReactionEmoji" class="round" type="text" placeholder="Leave blank for auto...">
          </div>
          <div class="cc-field">
            <span class="dbminputlabel">Default Sort Order</span>
            <select id="defaultSortOrder" class="round">
              <option value="0" selected>Latest Activity</option>
              <option value="1">Creation Date</option>
            </select>
          </div>
        </div>

        <div style="margin-top: 10px;">
          <dbm-checkbox id="requireTag" label="Require Tag"></dbm-checkbox>
        </div>

        <div class="cc-tags-head" id="tagsButtonsHost"></div>
        <dialog-list id="tags" fields='["tagName", "tagEmoji", "moderatorsOnly"]' saveButtonText="Save Tag" dialogTitle="Tag Info" dialogWidth="540" dialogHeight="300" listLabel="Tags" listStyle="height: 120px;" itemName="Tag" itemCols="1" itemHeight="30px;" itemTextFunction="data.tagName" itemStyle="text-align: left; line-height: 30px;">
          <div style="padding: 12px;">
            <span class="dbminputlabel">Name</span><br>
            <input id="tagName" class="round" type="text">
            <br>
            <span class="dbminputlabel">Emoji</span><br>
            <input id="tagEmoji" class="round" type="text" placeholder="Leave blank for none...">
            <br>
            <dbm-checkbox id="moderatorsOnly" label="Moderators Only"></dbm-checkbox>
          </div>
        </dialog-list>
      </div>
      <div id="forumDisabled" class="cc-hint" hidden>
        Select <b>Forum</b> as Channel Type to configure forum options.
      </div>
    </div>
  </div>

  <div class="cc-store" id="storeRow">
    <store-in-variable dropdownLabel="Store Channel In" allowNone selectId="storage" variableInputId="varName2" variableContainerId="varNameContainer2"></store-in-variable>
  </div>
</div>
`
    );
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Editor Init Code
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  init() {
    const { document } = this;
    let activePanel = "common";

    function showPanel(name) {
      const isForum =
        (document.getElementById("channelType")?.value || "text") === "forum";
      if (name === "forum" && !isForum) name = "common";
      activePanel = name;
      const common = document.getElementById("panel-common");
      const forum = document.getElementById("panel-forum");
      if (common) common.hidden = name !== "common";
      if (forum) forum.hidden = name !== "forum";
      document.querySelectorAll("#ccNav .cc-nav-btn").forEach((btn) => {
        btn.classList.toggle("is-active", btn.getAttribute("data-panel") === name);
      });
    }

    function refreshType() {
      const isForum =
        (document.getElementById("channelType")?.value || "text") === "forum";
      const forumBtn = document.querySelector('#ccNav .cc-nav-btn[data-panel="forum"]');
      if (forumBtn) forumBtn.hidden = !isForum;
      const opts = document.getElementById("forumOptions");
      const disabled = document.getElementById("forumDisabled");
      if (opts) opts.hidden = false;
      if (disabled) disabled.hidden = true;
      if (!isForum) showPanel("common");
      else if (activePanel === "forum") showPanel("forum");
    }

    function findTagsButtonGroup(root) {
      const host = document.getElementById("tagsButtonsHost");
      if (host) {
        const already = host.querySelector(
          ".actionbuttongroup, .ui.buttons, .buttons",
        );
        if (already) return already;
      }
      let btns = root.querySelector(".actionbuttongroup");
      if (btns) return btns;
      const floated = [...root.querySelectorAll("div")].find((d) => {
        if (host && host.contains(d)) return false;
        const st = (d.getAttribute("style") || "").replace(/\s/g, "");
        const n = d.querySelectorAll(".ui.button, button").length;
        return n >= 2 && /float:\s*right/i.test(st);
      });
      if (floated) return floated;
      const icon = root.querySelector(
        "i.plus.icon, i.add.icon, i.gavel.icon, i.hammer.icon, i.x.icon, i.trash.icon, i.times.icon",
      );
      if (!icon) return null;
      let p = icon.parentElement;
      for (let i = 0; i < 8 && p && p !== root; i++) {
        if (host && host.contains(p)) return p;
        if (p.querySelectorAll(".ui.button, button").length >= 2) return p;
        p = p.parentElement;
      }
      return null;
    }

    function alignTagsToolbar() {
      const root = document.getElementById("forumOptions");
      const host = document.getElementById("tagsButtonsHost");
      if (!root || !host) return;
      const btns = findTagsButtonGroup(root);
      if (!btns || host.contains(btns)) return;
      btns.style.cssText =
        "float:none!important;margin:0!important;padding:0!important;position:relative!important;display:flex!important;align-items:center!important;gap:4px!important;";
      host.appendChild(btns);
    }

    document.getElementById("ccNav")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".cc-nav-btn");
      if (!btn) return;
      e.preventDefault();
      showPanel(btn.getAttribute("data-panel") || "common");
    });

    document.getElementById("channelType")?.addEventListener("change", refreshType);

    function bindExclusiveChecks() {
      const nsfw = document.getElementById("nsfw");
      const spoiler = document.getElementById("spoiler");
      if (!nsfw || !spoiler) return;

      function readChecked(el) {
        if (typeof el.checked === "boolean") return el.checked;
        const input = el.querySelector?.("input[type='checkbox']");
        return !!(input && input.checked);
      }
      function writeChecked(el, val) {
        if ("checked" in el) el.checked = val;
        const input = el.querySelector?.("input[type='checkbox']");
        if (input) {
          input.checked = val;
          input.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }

      nsfw.addEventListener("change", () => {
        if (readChecked(nsfw)) writeChecked(spoiler, false);
      });
      spoiler.addEventListener("change", () => {
        if (readChecked(spoiler)) writeChecked(nsfw, false);
      });
      nsfw.addEventListener("click", () => {
        setTimeout(() => {
          if (readChecked(nsfw)) writeChecked(spoiler, false);
        }, 0);
      });
      spoiler.addEventListener("click", () => {
        setTimeout(() => {
          if (readChecked(spoiler)) writeChecked(nsfw, false);
        }, 0);
      });
    }

    showPanel("common");
    refreshType();
    bindExclusiveChecks();
    setTimeout(alignTagsToolbar, 0);
    setTimeout(alignTagsToolbar, 50);
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Bot Function
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  async action(cache) {
    const data = cache.actions[cache.index];
    const {
      ChannelType,
      ForumLayoutType,
      ThreadAutoArchiveDuration,
      SortOrderType,
      ChannelFlagsBitField,
    } = require("discord.js");
    const server = cache.server;
    if (!server?.channels?.create) {
      this.callNextAction(cache);
      return;
    }

    const channelTypeKey = data.channelType || "text";
    const typeMap = {
      text: ChannelType.GuildText,
      announcement: ChannelType.GuildAnnouncement,
      forum: ChannelType.GuildForum,
    };
    const channelType = typeMap[channelTypeKey] ?? ChannelType.GuildText;
    const isForum = channelType === ChannelType.GuildForum;

    const channelName = this.evalMessage(data.channelName, cache) || "channel";
    const channelTopic =
      this.evalMessage(data.channelTopic, cache) || undefined;
    const channelPosition =
      parseInt(this.evalMessage(data.channelPosition, cache), 10) || undefined;
    const spoiler = !!data.spoiler;
    const nsfw = spoiler ? false : data.nsfw || undefined;
    const parentId = this.evalMessage(data.parent, cache) || undefined;
    const slowMode = parseInt(this.evalMessage(data.slowMode, cache), 10) || 0;
    const reason = this.evalMessage(data.reason, cache) || undefined;

    const tags = [];
    if (isForum && Array.isArray(data.tags)) {
      for (const t of data.tags) {
        const name = this.evalMessage(t.tagName, cache) || undefined;
        const emoji = this.evalMessage(t.tagEmoji, cache) || undefined;
        tags.push({
          name,
          emoji: emoji ? { name: emoji } : undefined,
          moderated: !!t.moderatorsOnly,
        });
      }
    }

    try {
      const channel = await server.channels.create({
        name: channelName,
        type: channelType,
        topic: channelTopic,
        position: channelPosition,
        nsfw: spoiler ? false : nsfw,
        rateLimitPerUser: slowMode,
        parent: parentId,
        reason,
        availableTags: isForum && tags.length > 0 ? tags : undefined,
      });

      const spoilerFlag =
        ChannelFlagsBitField.Flags.IsSpoilerChannel ?? 1 << 21;
      const needSpoiler = spoiler;
      const needRequireTag = isForum && !!data.requireTag && tags.length > 0;
      if (needSpoiler || needRequireTag) {
        const bitfield = new ChannelFlagsBitField(channel.flags?.bitfield ?? 0);
        if (needSpoiler) bitfield.add(spoilerFlag);
        if (needRequireTag) {
          bitfield.add(ChannelFlagsBitField.Flags.RequireTag);
        }
        await channel.edit(
          {
            flags: bitfield.bitfield,
            ...(needSpoiler ? { nsfw: false } : {}),
          },
          { reason },
        );
      }

      if (isForum) {
        const forumLayoutMap = [
          ForumLayoutType.ListView,
          ForumLayoutType.GridView,
        ];
        const autoArchiveMap = [
          ThreadAutoArchiveDuration.OneHour,
          ThreadAutoArchiveDuration.OneDay,
          ThreadAutoArchiveDuration.ThreeDays,
          ThreadAutoArchiveDuration.OneWeek,
        ];
        const sortOrderMap = [
          SortOrderType.LatestActivity,
          SortOrderType.CreationDate,
        ];

        const defaultForumLayout = parseInt(data.defaultForumLayout, 10);
        const defaultAutoArchiveDuration = parseInt(
          data.defaultAutoArchiveDuration,
          10,
        );
        const defaultSortOrder = parseInt(data.defaultSortOrder, 10);
        const defaultReactionEmoji =
          this.evalMessage(data.defaultReactionEmoji, cache) || undefined;

        if (!Number.isNaN(defaultForumLayout)) {
          await channel.setDefaultForumLayout(
            forumLayoutMap[defaultForumLayout],
            reason,
          );
        }
        if (!Number.isNaN(defaultAutoArchiveDuration)) {
          await channel.setDefaultAutoArchiveDuration(
            autoArchiveMap[defaultAutoArchiveDuration],
            reason,
          );
        }
        if (defaultReactionEmoji) {
          await channel.setDefaultReactionEmoji(
            { emoji: defaultReactionEmoji },
            reason,
          );
        }
        if (!Number.isNaN(defaultSortOrder)) {
          await channel.setDefaultSortOrder(
            sortOrderMap[defaultSortOrder],
            reason,
          );
        }
      }

      const storage = parseInt(data.storage, 10);
      const varName2 = this.evalMessage(data.varName2, cache);
      this.storeValue(channel, storage, varName2, cache);
    } catch (error) {
      this.displayError(data, cache, error);
    }

    this.callNextAction(cache);
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Bot Mod
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  mod() {},
};
