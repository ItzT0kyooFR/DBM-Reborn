//---------------------------------------------------------------------
// Credits
//---------------------------------------------------------------------
// Created for DBM-Reborn by ItzT0kyooFR.
// https://github.com/ItzT0kyooFR
//---------------------------------------------------------------------

function escapeAttr(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function selected(current, value) {
  return String(current) === String(value) ? "selected" : "";
}

function clip(s, n) {
  s = String(s ?? "");
  if (s.length <= n) return s;
  return s.slice(0, Math.max(0, n - 1)) + "…";
}

function parseId(raw) {
  const m = String(raw || "").match(/\d{17,20}/);
  return m ? m[0] : "";
}

function errText(err) {
  if (err == null) return "Unknown error";
  if (typeof err === "string") return err;
  return err.stack || err.message || String(err);
}

function errMessage(err) {
  if (err == null) return "Unknown error";
  if (typeof err === "string") return err;
  return err.message || String(err);
}

function errCode(err) {
  if (!err || typeof err !== "object") return "";
  if (err.code != null) return String(err.code);
  if (err.status != null) return String(err.status);
  return "";
}

module.exports = {
  name: "Error Handler",

  isEditorExtension: true,

  author: "ItzT0kyooFR",
  help: "https://dbm.t0kyoo.fr",
  authorUrl: "https://github.com/ItzT0kyooFR",
  downloadUrl:
    "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/extensions/error_handler.js",

  saveButtonText: "Save Error Handler",

  fields: [
    "mode",
    "channelId",
    "mentionId",
    "includeStack",
    "continueOnError",
    "replyUser",
    "userMessage",
    "cooldown",
    "captureDiscord",
    "captureProcess",
  ],

  defaultFields: {
    mode: "on",
    channelId: "",
    mentionId: "",
    includeStack: "yes",
    continueOnError: "stop",
    replyUser: "ephemeral",
    userMessage: "An error occurred while running this command.",
    cooldown: "10",
    captureDiscord: "yes",
    captureProcess: "yes",
  },

  size() {
    return { width: 560, height: 720 };
  },

  html(data) {
    const d = Object.assign({}, this.defaultFields, data);
    return `
<div style="padding: 16px;">
  <div style="background:rgba(240,177,0,.15);border:1px solid #f0b11a;border-radius:6px;padding:10px 12px;margin-bottom:14px;font-size:13px;line-height:1.4;">
    <b>On</b> keeps the bot alive when an action, Discord client, or unhandled promise crashes.
    Logs go to console always. Optional: a Discord channel + ephemeral reply to the user.
    The native <b>Bot Error</b> event still fires (nested loops are blocked).
  </div>

  <span class="dbminputlabel">Error Handler</span>
  <select id="mode" class="round">
    <option value="on" ${selected(d.mode, "on")}>On</option>
    <option value="off" ${selected(d.mode, "off")}>Off — native DBM only</option>
  </select>
  <br>

  <div id="ehFields">
    <span class="dbminputlabel">Log channel ID</span>
    <input id="channelId" class="round" type="text" value="${escapeAttr(d.channelId)}" placeholder="123456789012345678">
    <div style="font-size:12px;opacity:.85;margin:4px 0 10px;">Empty = console only. Paste an ID or #channel mention.</div>

    <div style="display:flex;gap:8px;">
      <div style="flex:1;">
        <span class="dbminputlabel">Ping user ID (optional)</span>
        <input id="mentionId" class="round" type="text" value="${escapeAttr(d.mentionId)}" placeholder="Owner ID">
      </div>
      <div style="width:140px;">
        <span class="dbminputlabel">Cooldown (sec)</span>
        <input id="cooldown" class="round" type="text" value="${escapeAttr(d.cooldown)}">
      </div>
    </div>
    <div style="font-size:12px;opacity:.85;margin:4px 0 10px;">Same error is grouped during cooldown. Min 5s.</div>

    <div style="display:flex;gap:8px;">
      <div style="flex:1;">
        <span class="dbminputlabel">After an action error</span>
        <select id="continueOnError" class="round">
          <option value="stop" ${selected(d.continueOnError, "stop")}>Stop the sequence</option>
          <option value="continue" ${selected(d.continueOnError, "continue")}>Continue next action</option>
        </select>
      </div>
      <div style="flex:1;">
        <span class="dbminputlabel">Include stack</span>
        <select id="includeStack" class="round">
          <option value="yes" ${selected(d.includeStack, "yes")}>Yes</option>
          <option value="no" ${selected(d.includeStack, "no")}>No (message only)</option>
        </select>
      </div>
    </div>
    <br>

    <div style="display:flex;gap:8px;">
      <div style="flex:1;">
        <span class="dbminputlabel">Discord client errors</span>
        <select id="captureDiscord" class="round">
          <option value="yes" ${selected(d.captureDiscord, "yes")}>Yes</option>
          <option value="no" ${selected(d.captureDiscord, "no")}>No</option>
        </select>
      </div>
      <div style="flex:1;">
        <span class="dbminputlabel">Unhandled / uncaught</span>
        <select id="captureProcess" class="round">
          <option value="yes" ${selected(d.captureProcess, "yes")}>Yes</option>
          <option value="no" ${selected(d.captureProcess, "no")}>No</option>
        </select>
      </div>
    </div>
    <br>

    <span class="dbminputlabel">Reply to slash / button user</span>
    <select id="replyUser" class="round">
      <option value="ephemeral" ${selected(d.replyUser, "ephemeral")}>Ephemeral error message</option>
      <option value="off" ${selected(d.replyUser, "off")}>Off (DBM default reply)</option>
    </select>
    <div id="userMsgWrap" style="margin-top:8px;">
      <span class="dbminputlabel">User message</span>
      <input id="userMessage" class="round" type="text" value="${escapeAttr(d.userMessage)}">
    </div>
  </div>
</div>`;
  },

  init(document) {
    function toggle() {
      const on = document.getElementById("mode")?.value !== "off";
      const fields = document.getElementById("ehFields");
      if (fields) fields.style.display = on ? "block" : "none";
      const reply = document.getElementById("replyUser")?.value === "ephemeral";
      const wrap = document.getElementById("userMsgWrap");
      if (wrap) wrap.style.display = on && reply ? "block" : "none";
    }
    document.getElementById("mode")?.addEventListener("change", toggle);
    document.getElementById("replyUser")?.addEventListener("change", toggle);
    toggle();
  },

  close(document, data) {
    data.mode = document.getElementById("mode")?.value || "on";
    data.channelId = document.getElementById("channelId")?.value || "";
    data.mentionId = document.getElementById("mentionId")?.value || "";
    data.includeStack = document.getElementById("includeStack")?.value || "yes";
    data.continueOnError =
      document.getElementById("continueOnError")?.value || "stop";
    data.replyUser = document.getElementById("replyUser")?.value || "ephemeral";
    data.userMessage =
      document.getElementById("userMessage")?.value ||
      "An error occurred while running this command.";
    data.cooldown = document.getElementById("cooldown")?.value || "10";
    data.captureDiscord =
      document.getElementById("captureDiscord")?.value || "yes";
    data.captureProcess =
      document.getElementById("captureProcess")?.value || "yes";
  },

  mod(DBM) {
    const { AsyncLocalStorage } = require("node:async_hooks");
    const { EmbedBuilder, AttachmentBuilder } =
      DBM.DiscordJS || require("discord.js");
    const actionStore = new AsyncLocalStorage();
    const handled = new WeakSet();
    const rate = new Map();
    const queue = [];
    let flushing = false;
    let inOnError = false;
    let sendingLog = false;

    const dummyCache = {
      server: null,
      temp: {},
      actions: [],
      index: -1,
      _dbmEhProcess: true,
      meta: { isEvent: true, name: "Error Handler" },
      toString() {
        return 'Event "Error Handler"';
      },
    };

    function settings() {
      return (
        DBM.Files?.data.settings?.["Error Handler"]?.customData?.[
          "Error Handler"
        ] || {}
      );
    }

    function enabled() {
      const s = settings();
      return s.mode !== "off";
    }

    function wasHandled(err) {
      return !!(err && typeof err === "object" && handled.has(err));
    }

    function markHandled(err) {
      if (err && typeof err === "object") handled.add(err);
    }

    function fingerprint(kind, err, cache) {
      const loc = cache?.meta?.name || "";
      const act = cache?.actions?.[cache.index]?.name || "";
      return `${kind}|${loc}|${act}|${errCode(err)}|${clip(errMessage(err), 120)}`;
    }

    function cooldownMs() {
      let n = parseInt(settings().cooldown, 10);
      if (Number.isNaN(n) || n < 5) n = 5;
      return n * 1000;
    }

    function consumeRate(key) {
      const now = Date.now();
      const wait = cooldownMs();
      const prev = rate.get(key);
      if (!prev || now - prev.last >= wait) {
        const skipped = prev?.count || 0;
        rate.set(key, { last: now, count: 0 });
        if (rate.size > 200) {
          for (const [k, v] of rate) {
            if (now - v.last > 600000) rate.delete(k);
          }
        }
        return { send: true, skipped };
      }
      prev.count++;
      return { send: false, skipped: 0 };
    }

    function contextFields(cache) {
      const fields = [];
      if (!cache) return fields;
      const server = cache.server;
      if (server) {
        fields.push({
          name: "Server",
          value: clip(`${server.name || "Unknown"}\n\`${server.id}\``, 1024),
          inline: true,
        });
      }
      const ch =
        cache.interaction?.channel ||
        cache.msg?.channel ||
        null;
      if (ch) {
        fields.push({
          name: "Channel",
          value: clip(`${ch.name ? `#${ch.name}` : "DM"}\n\`${ch.id}\``, 1024),
          inline: true,
        });
      }
      const user =
        (typeof cache.getUser === "function" && cache.getUser()) ||
        cache.interaction?.user ||
        cache.msg?.author ||
        null;
      if (user) {
        fields.push({
          name: "User",
          value: clip(`${user.tag || user.username || user.id}\n\`${user.id}\``, 1024),
          inline: true,
        });
      }
      return fields;
    }

    async function resolveLogChannel(id) {
      const bot = DBM.Bot?.bot;
      if (!bot || !id) return null;
      const cached = bot.channels.cache.get(id);
      if (cached) return cached;
      return bot.channels.fetch(id).catch(() => null);
    }

    async function sendLog(item) {
      const s = settings();
      const channelId = parseId(s.channelId);
      if (!channelId) return;
      const channel = await resolveLogChannel(channelId);
      if (!channel || typeof channel.send !== "function") {
        console.error("[DBM-Reborn] Error Handler: invalid log channel", channelId);
        return;
      }

      const mentionId = parseId(s.mentionId);
      const files = [];
      const embed = new EmbedBuilder()
        .setColor(0xed4245)
        .setTitle(item.title)
        .setDescription(clip(item.description, 4096))
        .setTimestamp(new Date());

      if (item.fields?.length) embed.addFields(item.fields.slice(0, 24));

      if (s.includeStack !== "no" && item.stack) {
        if (item.stack.length > 900) {
          files.push(
            new AttachmentBuilder(Buffer.from(item.stack, "utf8"), {
              name: "error.txt",
            }),
          );
          embed.addFields({
            name: "Stack",
            value: "Attached as `error.txt`",
            inline: false,
          });
        } else {
          embed.addFields({
            name: "Stack",
            value: clip("```\n" + item.stack.replace(/```/g, "`ˋ`") + "\n```", 1024),
            inline: false,
          });
        }
      }

      const payload = {
        embeds: [embed],
        allowedMentions: mentionId ? { users: [mentionId] } : { parse: [] },
      };
      if (mentionId) payload.content = `<@${mentionId}>`;
      if (files.length) payload.files = files;

      sendingLog = true;
      try {
        await channel.send(payload);
      } finally {
        sendingLog = false;
      }
    }

    async function flushQueue() {
      if (flushing) return;
      flushing = true;
      try {
        while (queue.length) {
          const item = queue.shift();
          try {
            await sendLog(item);
          } catch (e) {
            console.error("[DBM-Reborn] Error Handler: failed to send log", e);
          }
        }
      } finally {
        flushing = false;
        if (queue.length) flushQueue();
      }
    }

    function enqueue(item) {
      if (!enabled()) return;
      const key = item.key || item.title;
      const { send, skipped } = consumeRate(key);
      if (!send) return;
      if (skipped > 0) {
        item.fields = item.fields || [];
        item.fields.push({
          name: "Suppressed",
          value: `${skipped} similar error(s) during cooldown`,
          inline: false,
        });
      }
      if (queue.length >= 40) queue.shift();
      queue.push(item);
      flushQueue();
    }

    function report(kind, title, err, cache, data) {
      if (wasHandled(err)) return;
      markHandled(err);
      const loc =
        cache && !cache._dbmEhProcess
          ? DBM.Actions.getErrorString(
              data || cache.actions?.[cache.index],
              cache,
            )
          : title;
      const code = errCode(err);
      const fields = contextFields(cache);
      if (code) {
        fields.unshift({
          name: "Code",
          value: `\`${clip(code, 256)}\``,
          inline: true,
        });
      }
      fields.unshift({
        name: "Location",
        value: clip(loc, 1024),
        inline: false,
      });
      enqueue({
        key: fingerprint(kind, err, cache),
        title,
        description: "```\n" + clip(errMessage(err), 1000) + "\n```",
        stack: errText(err),
        fields,
      });
    }

    function onActionFail(act, cache, err, startIndex) {
      if (wasHandled(err)) {
        if (cache) cache._errored = true;
      } else {
        try {
          DBM.Actions.displayError(act, cache, err);
        } catch (e) {
          console.error("[DBM-Reborn] Error Handler:", e);
        }
      }
      if (!enabled()) return;
      if (settings().continueOnError !== "continue") return;
      if (!cache || cache.index !== startIndex) return;
      try {
        DBM.Actions.callNextAction(cache);
      } catch (e) {
        console.error("[DBM-Reborn] Error Handler: continue failed", e);
      }
    }

    DBM.Actions.callNextAction = function (cache) {
      cache.index++;
      const index = cache.index;
      const actions = cache.actions;
      const act = actions[index];
      if (!act) {
        this.endActions(cache);
        return;
      }
      if (!this.exists(act.name)) {
        DBM.PrintError(DBM.MsgType.MISSING_ACTION, act.name);
        this.callNextAction(cache);
        return;
      }
      const startIndex = cache.index;
      const run = () => {
        try {
          const result = this[act.name](cache);
          if (result && typeof result.then === "function") {
            Promise.resolve(result).catch((e) =>
              onActionFail(act, cache, e, startIndex),
            );
          }
        } catch (e) {
          onActionFail(act, cache, e, startIndex);
        }
      };
      actionStore.run({ cache, act, startIndex }, run);
    };

    const origDisplay = DBM.Actions.displayError;
    DBM.Actions.displayError = function (data, cache, err) {
      if (cache) cache._errored = true;
      origDisplay.call(this, data, cache, err);
      if (!enabled() || sendingLog) return;
      report("action", "Action Error", err, cache, data);
    };

    const origOnError = DBM.Events.onError;
    DBM.Events.onError = function (text, text2, cache) {
      if (inOnError) return;
      inOnError = true;
      try {
        origOnError.call(this, text, text2, cache);
      } finally {
        inOnError = false;
      }
    };

    const Cache = DBM.Actions.ActionsCache;
    if (Cache?.prototype?.onMainCacheCompleted) {
      const origCompleted = Cache.prototype.onMainCacheCompleted;
      Cache.prototype.onMainCacheCompleted = function () {
        const s = settings();
        if (
          enabled() &&
          this._errored &&
          s.replyUser !== "off" &&
          this.interaction &&
          !this.interaction.replied &&
          !this.interaction.deferred
        ) {
          const content =
            s.userMessage || "An error occurred while running this command.";
          this.interaction
            .reply({ flags: 64, content })
            .catch(() => origCompleted.call(this));
          return;
        }
        if (
          enabled() &&
          this._errored &&
          s.replyUser !== "off" &&
          this.interaction &&
          this.interaction.deferred &&
          !this.interaction.replied
        ) {
          const content =
            s.userMessage || "An error occurred while running this command.";
          this.interaction
            .editReply({ content })
            .catch(() => origCompleted.call(this));
          return;
        }
        origCompleted.call(this);
      };
    }

    const origInitEvents = DBM.Bot.initEvents;
    DBM.Bot.initEvents = function () {
      origInitEvents.apply(this, arguments);
      const bot = this.bot;
      if (!bot || bot._dbmErrorHandlerBound) return;
      bot._dbmErrorHandlerBound = true;
      bot.on("error", (err) => {
        if (!enabled() || settings().captureDiscord === "no") return;
        console.error("[DBM-Reborn] Discord client error:", err);
        report("discord", "Discord Client Error", err, dummyCache);
        try {
          DBM.Events.onError("Discord Client Error", errText(err), dummyCache);
        } catch {
          /* ignore */
        }
      });
      bot.on("shardError", (err, shardId) => {
        if (!enabled() || settings().captureDiscord === "no") return;
        console.error("[DBM-Reborn] Shard error:", shardId, err);
        report("shard", `Shard Error (${shardId})`, err, dummyCache);
        try {
          DBM.Events.onError(
            `Shard Error (${shardId})`,
            errText(err),
            dummyCache,
          );
        } catch {
          /* ignore */
        }
      });
    };

    if (!process.__dbmErrorHandler) {
      process.__dbmErrorHandler = true;
      process.on("unhandledRejection", (reason) => {
        const ctx = actionStore.getStore();
        if (ctx?.cache) {
          onActionFail(
            ctx.act || ctx.cache.actions?.[ctx.cache.index],
            ctx.cache,
            reason,
            ctx.startIndex ?? ctx.cache.index,
          );
          return;
        }
        if (!enabled() || settings().captureProcess === "no") {
          console.error("[DBM-Reborn] Unhandled rejection:", reason);
          return;
        }
        console.error("[DBM-Reborn] Unhandled rejection:", reason);
        report("process", "Unhandled Rejection", reason, dummyCache);
        try {
          DBM.Events.onError(
            "Unhandled Rejection",
            errText(reason),
            dummyCache,
          );
        } catch {
          /* ignore */
        }
      });
      process.on("uncaughtException", (err) => {
        if (err?.code === "ERR_OUT_OF_MEMORY") {
          console.error("[DBM-Reborn] Fatal OOM:", err);
          return;
        }
        if (!enabled() || settings().captureProcess === "no") {
          console.error("[DBM-Reborn] Uncaught exception:", err);
          return;
        }
        console.error("[DBM-Reborn] Uncaught exception:", err);
        report("process", "Uncaught Exception", err, dummyCache);
        try {
          DBM.Events.onError("Uncaught Exception", errText(err), dummyCache);
        } catch {
          /* ignore */
        }
      });
    }
  },
};
