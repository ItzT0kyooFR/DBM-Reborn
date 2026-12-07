//---------------------------------------------------------------------
// Credits
//---------------------------------------------------------------------
// Created for DBM-Reborn by ItzT0kyooFR.
// https://github.com/ItzT0kyooFR
//---------------------------------------------------------------------

const STATUSES = [
  ["online", "Online"],
  ["dnd", "Do Not Disturb"],
  ["idle", "Idle"],
  ["invisible", "Invisible"],
];

const ACTIVITY_TYPES = [
  ["none", "None (status only)"],
  ["0", "Playing"],
  ["1", "Streaming"],
  ["2", "Listening"],
  ["3", "Watching"],
  ["4", "Custom"],
  ["5", "Competing"],
];

function escapeAttr(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function selected(current, value) {
  return String(current) === String(value) ? "selected" : "";
}

function typeOptions(current) {
  return ACTIVITY_TYPES.map(
    ([v, l]) => `<option value="${v}" ${selected(current, v)}>${l}</option>`,
  ).join("");
}

function normalizeActivities(data) {
  if (Array.isArray(data.activities) && data.activities.length) {
    return data.activities;
  }
  if (data.activityType || data.name || data.state || data.url) {
    return [
      {
        type: data.activityType || "none",
        name: data.name || "",
        state: data.state || "",
        url: data.url || "",
      },
    ];
  }
  return [
    { type: "none", name: "", state: "", url: "" },
  ];
}

function activityRowHtml(act, index) {
  const a = act || {};
  return `
<div class="act-row" data-i="${index}" style="border:1px solid rgba(132,132,132,.4);border-radius:6px;padding:10px;margin-bottom:8px;">
  <div style="display:flex;gap:8px;align-items:center;">
    <div style="flex:1;">
      <span class="dbminputlabel">Type</span>
      <select class="round act-type">${typeOptions(a.type || "0")}</select>
    </div>
    <button type="button" class="tiny compact ui icon button act-del" style="margin-top:18px">Remove</button>
  </div>
  <div class="act-name-wrap" style="margin-top:8px;">
    <span class="dbminputlabel">Name</span>
    <input class="round act-name" type="text" value="${escapeAttr(a.name)}">
  </div>
  <div class="act-state-wrap" style="margin-top:8px;">
    <span class="dbminputlabel">State</span>
    <input class="round act-state" type="text" value="${escapeAttr(a.state)}">
  </div>
  <div class="act-url-wrap" style="margin-top:8px;">
    <span class="dbminputlabel">Stream URL</span>
    <input class="round act-url" type="text" value="${escapeAttr(a.url)}">
  </div>
</div>`;
}

module.exports = {
  name: "Bot Presence",

  isEditorExtension: true,

  author: "ItzT0kyooFR",
  help: "https://dbm.t0kyoo.fr",
  authorUrl: "https://github.com/ItzT0kyooFR",
  downloadUrl:
    "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/extensions/bot_presence.js",

  saveButtonText: "Save Presence",

  fields: ["mode", "status", "rotate", "interval", "activities"],

  defaultFields: {
    mode: "off",
    status: "online",
    rotate: "off",
    interval: "30",
    activities: [{ type: "none", name: "", state: "", url: "" }],
  },

  size() {
    return { width: 560, height: 760 };
  },

  html(data) {
    const d = Object.assign(
      {
        mode: "off",
        status: "online",
        rotate: "off",
        interval: "30",
      },
      data,
    );
    const activities = normalizeActivities(d);
    const statusOpts = STATUSES.map(
      ([v, l]) => `<option value="${v}" ${selected(d.status, v)}>${l}</option>`,
    ).join("");
    return `
<div style="padding: 16px;">
  <div style="background:rgba(240,177,0,.15);border:1px solid #f0b11a;border-radius:6px;padding:10px 12px;margin-bottom:14px;font-size:13px;line-height:1.4;">
    <b>Warning:</b> if this extension is <b>On</b>, it replaces presence set via
    <b>Bot Initialization</b> + <b>Set Bot Presence</b> / <b>Set Bot Status</b> / <b>Set Bot Activity</b>
    (and any event loop that changes activity). Use <b>Off</b> if you want the old event/action method.
  </div>
  <span class="dbminputlabel">Startup presence</span>
  <select id="mode" class="round">
    <option value="off" ${selected(d.mode, "off")}>Off — use events / actions</option>
    <option value="on" ${selected(d.mode, "on")}>On — set on ready</option>
  </select>
  <br>
  <div id="presenceFields">
    <span class="dbminputlabel">Status</span>
    <select id="status" class="round">${statusOpts}</select>
    <br>
    <div style="display:flex;gap:8px;">
      <div style="flex:1;">
        <span class="dbminputlabel">Rotation</span>
        <select id="rotate" class="round">
          <option value="off" ${selected(d.rotate, "off")}>Off (first activity only)</option>
          <option value="order" ${selected(d.rotate, "order")}>In order</option>
          <option value="random" ${selected(d.rotate, "random")}>Random</option>
        </select>
      </div>
      <div style="width:140px;">
        <span class="dbminputlabel">Interval (sec)</span>
        <input id="interval" class="round" type="text" value="${escapeAttr(d.interval || "30")}">
      </div>
    </div>
    <div style="font-size:12px;opacity:.85;margin:6px 0 10px;">
      Min 15s (rate-limit Discord). Placeholders: {serverCount} {userCount}
    </div>
    <span class="dbminputlabel">Activities</span>
    <div id="actList">${activities.map((a, i) => activityRowHtml(a, i)).join("")}</div>
    <button type="button" id="actAdd" class="tiny compact ui button">Add activity</button>
  </div>
</div>`;
  },

  init(document) {
    function setVis(el, show) {
      if (el) el.style.display = show ? "block" : "none";
    }
    function toggleRow(row) {
      const type = row.querySelector(".act-type")?.value;
      setVis(row.querySelector(".act-name-wrap"), type !== "none" && type !== "4");
      setVis(row.querySelector(".act-state-wrap"), type !== "none");
      setVis(row.querySelector(".act-url-wrap"), type === "1");
    }
    function bindRow(row) {
      row.querySelector(".act-type")?.addEventListener("change", () => toggleRow(row));
      row.querySelector(".act-del")?.addEventListener("click", () => {
        const list = document.getElementById("actList");
        if (list && list.querySelectorAll(".act-row").length > 1) row.remove();
      });
      toggleRow(row);
    }
    function toggleMain() {
      const on = document.getElementById("mode")?.value === "on";
      setVis(document.getElementById("presenceFields"), on);
    }
    document.getElementById("mode")?.addEventListener("change", toggleMain);
    document.getElementById("actAdd")?.addEventListener("click", () => {
      const list = document.getElementById("actList");
      if (!list) return;
      list.insertAdjacentHTML(
        "beforeend",
        activityRowHtml({ type: "0", name: "", state: "", url: "" }, Date.now()),
      );
      bindRow(list.lastElementChild);
    });
    document.querySelectorAll(".act-row").forEach(bindRow);
    toggleMain();
  },

  close(document, data) {
    data.mode = document.getElementById("mode")?.value || "off";
    data.status = document.getElementById("status")?.value || "online";
    data.rotate = document.getElementById("rotate")?.value || "off";
    data.interval = document.getElementById("interval")?.value || "30";
    data.activities = [...document.querySelectorAll(".act-row")].map((row) => ({
      type: row.querySelector(".act-type")?.value || "none",
      name: row.querySelector(".act-name")?.value || "",
      state: row.querySelector(".act-state")?.value || "",
      url: row.querySelector(".act-url")?.value || "",
    }));
  },

  mod(DBM) {
    function getSettings() {
      return DBM.Files?.data.settings?.["Bot Presence"]?.customData?.[
        "Bot Presence"
      ];
    }

    function fill(text, bot) {
      const servers = bot.guilds?.cache?.size ?? 0;
      const users =
        bot.guilds?.cache?.reduce((n, g) => n + (g.memberCount || 0), 0) ?? 0;
      return String(text || "")
        .replace(/\{serverCount\}/g, String(servers))
        .replace(/\{userCount\}/g, String(users));
    }

    function activityList(s) {
      if (Array.isArray(s.activities) && s.activities.length) return s.activities;
      return [
        {
          type: s.activityType || "none",
          name: s.name || "",
          state: s.state || "",
          url: s.url || "",
        },
      ];
    }

    function buildPresence(bot, s, act) {
      const DJS = DBM.DiscordJS || {};
      const ActivityType = DJS.ActivityType || {
        Playing: 0,
        Streaming: 1,
        Listening: 2,
        Watching: 3,
        Custom: 4,
        Competing: 5,
      };
      const PresenceUpdateStatus = DJS.PresenceUpdateStatus || {
        Online: "online",
        DoNotDisturb: "dnd",
        Idle: "idle",
        Invisible: "invisible",
      };
      const statusMap = {
        online: PresenceUpdateStatus.Online,
        dnd: PresenceUpdateStatus.DoNotDisturb,
        idle: PresenceUpdateStatus.Idle,
        invisible: PresenceUpdateStatus.Invisible,
      };
      const typeMap = {
        0: ActivityType.Playing,
        1: ActivityType.Streaming,
        2: ActivityType.Listening,
        3: ActivityType.Watching,
        4: ActivityType.Custom,
        5: ActivityType.Competing,
      };
      const payload = {
        status: statusMap[s.status] || PresenceUpdateStatus.Online,
      };
      if (!act || act.type === "none" || act.type === "") {
        payload.activities = [];
        return payload;
      }
      const type = parseInt(act.type, 10);
      payload.activities = [
        {
          name:
            fill(act.name, bot) || (type === 4 ? "Custom Status" : "\u3164"),
          state: fill(act.state, bot) || undefined,
          type: typeMap[type] ?? ActivityType.Playing,
          url: fill(act.url, bot) || undefined,
        },
      ];
      return payload;
    }

    async function apply(bot, s, index) {
      const list = activityList(s);
      const act = list[index] || list[0];
      await bot.user.setPresence(buildPresence(bot, s, act));
    }

    function startRotate(bot, s) {
      if (bot._presenceRotateTimer) {
        clearInterval(bot._presenceRotateTimer);
        bot._presenceRotateTimer = null;
      }
      const list = activityList(s);
      const rotate = s.rotate || "off";
      if (rotate === "off" || list.length < 2) return;
      let ms = parseInt(s.interval, 10);
      if (Number.isNaN(ms) || ms < 15) ms = 15;
      ms *= 1000;
      let index = bot._presenceRotateIndex || 0;
      bot._presenceRotateTimer = setInterval(() => {
        if (!bot.user) return;
        if (rotate === "random") {
          if (list.length === 1) index = 0;
          else {
            let next = index;
            while (next === index) next = Math.floor(Math.random() * list.length);
            index = next;
          }
        } else {
          index = (index + 1) % list.length;
        }
        bot._presenceRotateIndex = index;
        apply(bot, s, index).catch((err) =>
          console.error("[DBM-Reborn] Bot Presence:", err),
        );
      }, ms);
    }

    const origReady = DBM.Bot.onReady;
    DBM.Bot.onReady = async function (...args) {
      const s = getSettings();
      if (s?.mode === "on" && this.bot?.user) {
        try {
          const list = activityList(s);
          const start =
            s.rotate === "random" && list.length
              ? Math.floor(Math.random() * list.length)
              : 0;
          await apply(this.bot, s, start);
          this.bot._presenceRotateIndex = start;
          startRotate(this.bot, s);
        } catch (err) {
          console.error("[DBM-Reborn] Bot Presence:", err);
        }
      }
      return origReady.apply(this, args);
    };
  },
};
