module.exports = {
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Name
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  name: "Edit Channel",

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Section
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  section: "Channel Control",

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Size
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  size() {
    return { width: 680, height: 780 };
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Subtitle
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  subtitle(data, presets) {
    const typeLabel = {
      auto: "Auto",
      text: "Text",
      announcement: "Announcement",
      forum: "Forum",
      thread: "Thread",
    }[data.channelType || "auto"] || "Auto";
    return `${typeLabel} → ${presets.getChannelText(data.channel, data.varName)}`;
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Meta Data
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  meta: {
    version: "4.0.0",
    modVersion: "1.0.2",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/edit_channel.js",
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Fields
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  fields: [
    "channel",
    "varName",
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
    "applyTags",
    "tags",
    "threadAutoArchiveDuration",
    "reason",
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
<div style="overflow: hidden; width: 100%;">
  <channel-input dropdownLabel="Channel to Edit" selectId="channel" variableContainerId="varNameContainer" variableInputId="varName"></channel-input>
</div>
<div style="clear: both; height: 12px;"></div>

<span class="dbminputlabel">Channel Type</span><br>
<select id="channelType" class="round">
  <option value="auto" selected>Auto (detect from channel)</option>
  <option value="text">Text</option>
  <option value="announcement">Announcement</option>
  <option value="forum">Forum</option>
  <option value="thread">Thread / Post</option>
</select>

<br>

<div style="clear: both;"></div>
<tab-system>
<tab label="Common" icon="comments">

<div style="float: left; width: 49%;">
  <span class="dbminputlabel">Channel Name</span><br>
  <input id="channelName" class="round" type="text" placeholder="Leave blank to keep...">
</div>
<div id="topicRow" style="float: right; width: 49%;">
  <span class="dbminputlabel">Channel Topic</span><br>
  <input id="channelTopic" class="round" type="text" placeholder="Leave blank to keep...">
</div>

<br><br><br>

<div id="positionRow" style="float: left; width: 49%;">
  <span class="dbminputlabel">Channel Position</span><br>
  <input id="channelPosition" class="round" type="text" placeholder="Leave blank to keep...">
</div>
<div id="parentRow" style="float: right; width: 49%;">
  <span class="dbminputlabel">Category Parent ID</span><br>
  <input id="parent" class="round" type="text" placeholder="Leave blank to keep...">
</div>

<br><br><br>

<div id="slowModeRow" style="float: left; width: 49%;">
  <span class="dbminputlabel">SlowMode (in seconds)</span><br>
  <input id="slowMode" class="round" type="text" placeholder="Leave blank to keep...">
</div>
<div id="nsfwRow" style="float: right; width: 49%;">
  <span class="dbminputlabel">NSFW</span><br>
  <select id="nsfw" class="round">
    <option value="" selected>Don't edit</option>
    <option value="true">True</option>
    <option value="false">False</option>
  </select>
</div>

<br><br><br>

<div id="spoilerRow" style="float: left; width: 49%;">
  <span class="dbminputlabel">Spoiler Channel</span><br>
  <select id="spoiler" class="round">
    <option value="" selected>Don't edit</option>
    <option value="true">True</option>
    <option value="false">False</option>
  </select>
</div>

<br><br><br>

<span class="dbminputlabel">Reason</span><br>
<input id="reason" class="round" type="text" placeholder="Leave blank for none...">

</tab>

<tab label="Forum" icon="tags">

<div id="forumOptions">
  <div style="float: left; width: 49%;">
    <span class="dbminputlabel">Default Forum Layout</span><br>
    <select id="defaultForumLayout" class="round">
      <option value="" selected>Don't edit</option>
      <option value="0">List View</option>
      <option value="1">Grid View</option>
    </select>
  </div>
  <div style="float: right; width: 49%;">
    <span class="dbminputlabel">Auto Archive Duration</span><br>
    <select id="defaultAutoArchiveDuration" class="round">
      <option value="" selected>Don't edit</option>
      <option value="0">1 Hour</option>
      <option value="1">24 Hours</option>
      <option value="2">3 Days</option>
      <option value="3">1 Week</option>
    </select>
  </div>
  <br style="clear: both;">
  <div style="height: 8px;"></div>

  <div style="float: left; width: 49%;">
    <span class="dbminputlabel">Default Reaction Emoji</span><br>
    <input id="defaultReactionEmoji" class="round" type="text" placeholder="Leave blank to keep...">
  </div>
  <div style="float: right; width: 49%;">
    <span class="dbminputlabel">Default Sort Order</span><br>
    <select id="defaultSortOrder" class="round">
      <option value="" selected>Don't edit</option>
      <option value="0">Latest Activity</option>
      <option value="1">Creation Date</option>
    </select>
  </div>
  <br style="clear: both;">
  <div style="height: 8px;"></div>

  <span class="dbminputlabel">Require Tag</span><br>
  <select id="requireTag" class="round">
    <option value="" selected>Don't edit</option>
    <option value="true">True</option>
    <option value="false">False</option>
  </select>
  <div style="height: 8px;"></div>
  <div id="tagsToolbarRow" style="display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%;">
    <div style="flex: 1; min-width: 0;">
      <dbm-checkbox id="applyTags" label="Apply Tags Below (replaces existing)"></dbm-checkbox>
    </div>
    <div id="tagsButtonsHost" style="flex: 0 0 auto;"></div>
  </div>
  <div id="tagsListHost" style="margin-top: 4px;"></div>
  <dialog-list id="tags" fields='["tagName", "tagEmoji", "moderatorsOnly"]' saveButtonText="Save Tag", dialogTitle="Tag Info" dialogWidth="540" dialogHeight="300" listLabel="Tags" listStyle="height: 140px;" itemName="Tag" itemCols="1" itemHeight="30px;" itemTextFunction="data.tagName" itemStyle="text-align: left; line-height: 30px;">
    <div style="padding: 12px;">
      <span class="dbminputlabel">Name</span><br>
      <input id="tagName" class="round" type="text">
      <br>
      <span class="dbminputlabel">Emoji</span><br>
      <input id="tagEmoji" class="round" type="text" placeholder="Unicode or custom emoji ID...">
      <br>
      <dbm-checkbox id="moderatorsOnly" label="Moderators Only"></dbm-checkbox>
    </div>
  </dialog-list>
</div>

</tab>

<tab label="Thread" icon="discussions">

<div id="threadOptions">
  <span class="dbminputlabel">Auto Archive Duration</span><br>
  <select id="threadAutoArchiveDuration" class="round">
    <option value="" selected>Don't edit</option>
    <option value="0">1 Hour</option>
    <option value="1">24 Hours</option>
    <option value="2">3 Days</option>
    <option value="3">1 Week</option>
  </select>
</div>

</tab>
</tab-system>

<div style="height: 240px; clear: both;" aria-hidden="true"></div>
`
    );
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Editor Init Code
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  init() {
    const { document } = this;

    function setVis(id, show) {
      const el = document.getElementById(id);
      if (el) el.style.display = show ? "" : "none";
    }

    function refresh() {
      const t = document.getElementById("channelType")?.value || "auto";
      const isAuto = t === "auto";
      const isThread = t === "thread";
      const isForum = t === "forum";
      const isGuild = isAuto || t === "text" || t === "announcement" || isForum;

      setVis("topicRow", isGuild && !isThread);
      setVis("positionRow", isGuild && !isThread);
      setVis("parentRow", isGuild && !isThread);
      setVis("nsfwRow", isGuild && !isThread);
      setVis("spoilerRow", isGuild && !isThread);
      setVis("slowModeRow", true);
      setVis("forumOptions", isAuto || isForum);
      setVis("threadOptions", isAuto || isThread);
    }

    function findTagsButtonGroup(forum) {
      const host = document.getElementById("tagsButtonsHost");
      if (host) {
        const already = host.querySelector(
          ".actionbuttongroup, .ui.buttons, .buttons",
        );
        if (already) return already;
      }
      let btns = forum.querySelector(".actionbuttongroup");
      if (btns) return btns;
      const floated = [...forum.querySelectorAll("div")].find((d) => {
        if (host && host.contains(d)) return false;
        const st = (d.getAttribute("style") || "").replace(/\s/g, "");
        const n = d.querySelectorAll(".ui.button, button").length;
        return n >= 2 && /float:\s*right/i.test(st);
      });
      if (floated) return floated;
      const icon = forum.querySelector(
        "i.plus.icon, i.add.icon, i.gavel.icon, i.hammer.icon, i.x.icon, i.trash.icon, i.times.icon",
      );
      if (!icon) return null;
      let p = icon.parentElement;
      for (let i = 0; i < 8 && p && p !== forum; i++) {
        if (host && host.contains(p)) return p;
        const count = p.querySelectorAll(".ui.button, button").length;
        if (count >= 2) return p;
        p = p.parentElement;
      }
      return null;
    }

    function alignTagsToolbar() {
      const forum = document.getElementById("forumOptions");
      const host = document.getElementById("tagsButtonsHost");
      const listHost = document.getElementById("tagsListHost");
      const row = document.getElementById("tagsToolbarRow");
      if (!forum || !host) return false;

      const btns = findTagsButtonGroup(forum);
      if (btns && !host.contains(btns)) {
        host.appendChild(btns);
        btns.style.cssText =
          "float:none!important;margin:0!important;padding:0!important;position:relative!important;display:flex!important;align-items:center!important;gap:4px!important;";
      }
      if (row) row.style.marginBottom = "2px";

      const labels = forum.querySelectorAll(
        ".dbminputlabel, .dbmactionslabel, span.dbminputlabel",
      );
      const tagsLabel = [...labels].find(
        (el) => (el.textContent || "").trim().toLowerCase() === "tags",
      );

      // Only strip spacer <br> sitting above the TAGS label (keep row clears)
      if (tagsLabel) {
        let node = tagsLabel.previousSibling;
        while (node) {
          const prev = node.previousSibling;
          if (node.nodeName === "BR") node.remove();
          else if (node.nodeType === 3 && !(node.textContent || "").trim())
            node.remove();
          else break;
          node = prev;
        }
      }

      let listEl =
        forum.querySelector("div.actionslist#tags, #tags.actionslist") ||
        forum.querySelector("div.actionslist, div.parameterlistcontainer, div.list");
      if (listEl && listEl.tagName === "DIALOG-LIST") listEl = null;
      const tagsById = document.getElementById("tags");
      if (
        tagsById &&
        tagsById.tagName !== "DIALOG-LIST" &&
        (tagsById.classList.contains("actionslist") ||
          tagsById.classList.contains("list") ||
          tagsById.style.height)
      ) {
        listEl = tagsById;
      }

      if (listHost && tagsLabel) {
        if (tagsLabel.parentNode !== listHost) listHost.appendChild(tagsLabel);
        if (listEl && listEl !== tagsLabel && listEl.parentNode !== listHost) {
          listHost.appendChild(listEl);
        }
        listHost.style.marginTop = "2px";
        listHost.style.clear = "both";
      }

      if (listEl) {
        listEl.style.marginTop = "2px";
        listEl.style.height = "140px";
      }

      return !!(btns && tagsLabel && listEl);
    }

    const sel = document.getElementById("channelType");
    if (sel) {
      sel.addEventListener("change", refresh);
      refresh();
    }

    const nsfwSel = document.getElementById("nsfw");
    const spoilerSel = document.getElementById("spoiler");
    if (nsfwSel && spoilerSel) {
      nsfwSel.addEventListener("change", () => {
        if (nsfwSel.value === "true" && spoilerSel.value === "true") {
          spoilerSel.value = "false";
        }
      });
      spoilerSel.addEventListener("change", () => {
        if (spoilerSel.value === "true" && nsfwSel.value === "true") {
          nsfwSel.value = "false";
        }
      });
    }

    let tries = 0;
    const tick = () => {
      const ok = alignTagsToolbar();
      tries += 1;
      if (!ok && tries < 20) setTimeout(tick, 50);
    };
    setTimeout(tick, 0);

    const forum = document.getElementById("forumOptions");
    if (forum && typeof MutationObserver !== "undefined") {
      const obs = new MutationObserver(() => alignTagsToolbar());
      obs.observe(forum, { childList: true, subtree: true });
      setTimeout(() => obs.disconnect(), 3000);
    }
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

    const forumLayoutMap = [ForumLayoutType.ListView, ForumLayoutType.GridView];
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

    const manualMap = {
      text: ChannelType.GuildText,
      announcement: ChannelType.GuildAnnouncement,
      forum: ChannelType.GuildForum,
      thread: "thread",
    };

    const channel = await this.getChannelFromData(
      data.channel,
      data.varName,
      cache,
    );

    if (!channel) {
      this.callNextAction(cache);
      return;
    }

    const mode = data.channelType || "auto";
    const isThreadChannel =
      typeof channel.isThread === "function"
        ? channel.isThread()
        : [
            ChannelType.PublicThread,
            ChannelType.PrivateThread,
            ChannelType.AnnouncementThread,
          ].includes(channel.type);

    let kind;
    if (mode === "auto") {
      if (isThreadChannel) kind = "thread";
      else if (channel.type === ChannelType.GuildForum) kind = "forum";
      else if (channel.type === ChannelType.GuildAnnouncement)
        kind = "announcement";
      else if (channel.type === ChannelType.GuildText) kind = "text";
      else {
        this.displayError(
          data,
          cache,
          new Error(
            `Edit Channel: unsupported channel type (${channel.type}). Use Voice/Category actions or set type manually.`,
          ),
        );
        this.callNextAction(cache);
        return;
      }
    } else {
      kind = mode;
      if (kind === "thread") {
        if (!isThreadChannel) {
          this.displayError(
            data,
            cache,
            new Error("Edit Channel: channel is not a thread/post."),
          );
          this.callNextAction(cache);
          return;
        }
      } else if (channel.type !== manualMap[kind]) {
        this.displayError(
          data,
          cache,
          new Error(
            `Edit Channel: channel type mismatch (expected ${kind}, got ${channel.type}).`,
          ),
        );
        this.callNextAction(cache);
        return;
      }
    }

    const reason = this.evalMessage(data.reason, cache) || undefined;
    const name = this.evalMessage(data.channelName, cache) || undefined;
    const topicRaw = this.evalMessage(data.channelTopic, cache);
    const topic = topicRaw === "" ? undefined : topicRaw || undefined;
    const position = parseInt(
      this.evalMessage(data.channelPosition, cache),
      10,
    );
    const parent = this.evalMessage(data.parent, cache) || undefined;
    const slowMode = parseInt(this.evalMessage(data.slowMode, cache), 10);
    const reactionRaw = this.evalMessage(data.defaultReactionEmoji, cache);

    const layoutIdx = parseInt(data.defaultForumLayout, 10);
    const archiveIdx = parseInt(data.defaultAutoArchiveDuration, 10);
    const sortIdx = parseInt(data.defaultSortOrder, 10);
    const threadArchiveIdx = parseInt(data.threadAutoArchiveDuration, 10);

    const nsfwRaw = String(data.nsfw ?? "");
    const spoilerRaw = String(data.spoiler ?? "");
    const requireTagRaw = String(data.requireTag ?? "");

    const parseEmoji = (raw) => {
      if (!raw) return undefined;
      const custom = raw.match(/^<a?:(\w+):(\d+)>$/);
      if (custom) return { id: custom[2], name: custom[1] };
      if (/^\d{17,20}$/.test(raw)) return { id: raw, name: null };
      return { id: null, name: raw };
    };

    const payload = {
      name,
      rateLimitPerUser: Number.isNaN(slowMode) ? undefined : slowMode,
    };

    let flags = null;
    const ensureFlags = () => {
      if (!flags) {
        flags = new ChannelFlagsBitField(channel.flags?.bitfield ?? 0);
      }
      return flags;
    };

    if (kind === "thread") {
      if (!Number.isNaN(threadArchiveIdx)) {
        payload.autoArchiveDuration = autoArchiveMap[threadArchiveIdx];
      }
    } else {
      payload.topic = topic;
      payload.position = Number.isNaN(position) ? undefined : position;
      payload.parent = parent;
      if (nsfwRaw === "true") {
        payload.nsfw = true;
        ensureFlags().remove(ChannelFlagsBitField.Flags.IsSpoilerChannel);
      } else if (nsfwRaw === "false") {
        payload.nsfw = false;
      }

      if (spoilerRaw === "true") {
        ensureFlags().add(ChannelFlagsBitField.Flags.IsSpoilerChannel);
        payload.nsfw = false;
      } else if (spoilerRaw === "false") {
        ensureFlags().remove(ChannelFlagsBitField.Flags.IsSpoilerChannel);
      }
    }

    if (kind === "forum") {
      if (!Number.isNaN(layoutIdx)) {
        payload.defaultForumLayout = forumLayoutMap[layoutIdx];
      }
      if (!Number.isNaN(archiveIdx)) {
        payload.defaultAutoArchiveDuration = autoArchiveMap[archiveIdx];
      }
      if (!Number.isNaN(sortIdx)) {
        payload.defaultSortOrder = sortOrderMap[sortIdx];
      }
      const emoji = parseEmoji(reactionRaw);
      if (emoji) payload.defaultReactionEmoji = emoji;

      if (requireTagRaw === "true") {
        ensureFlags().add(ChannelFlagsBitField.Flags.RequireTag);
      } else if (requireTagRaw === "false") {
        ensureFlags().remove(ChannelFlagsBitField.Flags.RequireTag);
      }

      if (data.applyTags) {
        const tags = [];
        for (const t of data.tags || []) {
          const tagName = this.evalMessage(t.tagName, cache);
          if (!tagName) continue;
          const emojiTag = parseEmoji(this.evalMessage(t.tagEmoji, cache));
          tags.push({
            name: tagName,
            emoji: emojiTag || null,
            moderated: !!t.moderatorsOnly,
          });
        }
        payload.availableTags = tags;
      }
    }

    if (flags) payload.flags = flags.bitfield;

    Object.keys(payload).forEach((k) => {
      if (payload[k] === undefined) delete payload[k];
    });

    try {
      if (Object.keys(payload).length > 0) {
        await channel.edit(payload, { reason });
      }
    } catch (err) {
      this.displayError(data, cache, err);
    }

    this.callNextAction(cache);
  },

  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡
  //region # Action Bot Mod
  //≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

  mod() {},
};
