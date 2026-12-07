//---------------------------------------------------------------------
// Credits
//---------------------------------------------------------------------
// Created for DBM-Reborn by ItzT0kyooFR.
// Inspired by Androz2091/discord-giveaways (logic only, no dependency).
// https://github.com/ItzT0kyooFR
//---------------------------------------------------------------------

module.exports = {
  name: "Giveaways Engine",

  isEditorExtension: true,

  author: "ItzT0kyooFR",
  help: "https://dbm.t0kyoo.fr",
  authorUrl: "https://github.com/ItzT0kyooFR",
  downloadUrl:
    "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/extensions/giveaways_engine.js",

  saveButtonText: "Save",

  fields: ["enabled"],

  defaultFields: {
    enabled: "1",
  },

  size() {
    return { width: 420, height: 220 };
  },

  html(data) {
    const on = String(data.enabled ?? "1") === "1";
    return `
<div style="padding:16px;font-size:13px;line-height:1.45;">
  <p><b>Giveaways Engine</b> — logique + refresh message custom (Send Giveaway Message).</p>
  <label><input type="checkbox" id="enabled" ${on ? "checked" : ""}> Enabled</label>
  <p style="opacity:.8;margin-top:12px;">Storage: <code>data/giveaways.json</code></p>
  <p style="opacity:.75;margin-top:8px;font-size:12px;">Boutons: <code>gw:join:{id}</code> / <code>gw:leave:{id}</code> (ou <code>gw:join</code> / <code>gw:leave</code> sur le message lié).</p>
</div>`;
  },

  init() {},

  close(document, data) {
    const el = document.getElementById("enabled");
    data.enabled = el && el.checked ? "1" : "0";
  },

  mod(DBM) {
    const { Bot, Actions, Files } = DBM;
    const Giveaways = (DBM.Giveaways = DBM.Giveaways || {});

    Giveaways._timers = Giveaways._timers || new Map();
    Giveaways._lcTimers = Giveaways._lcTimers || new Map();
    Giveaways._refreshTimers = Giveaways._refreshTimers || new Map();
    Giveaways._ready = false;

    function store() {
      if (!Files.data.giveaways || typeof Files.data.giveaways !== "object") {
        Files.data.giveaways = { giveaways: {} };
      }
      if (!Files.data.giveaways.giveaways) {
        Files.data.giveaways.giveaways = {};
      }
      return Files.data.giveaways.giveaways;
    }

    function save() {
      Files.saveData("giveaways");
    }

    function genId() {
      return `gw_${Date.now().toString(36)}_${Math.random()
        .toString(36)
        .slice(2, 10)}`;
    }

    function fire(eventName, server, payload = {}) {
      const list = Bot.$evts?.[eventName];
      if (!list?.length) return;
      for (const event of list) {
        try {
          const temp = {};
          // Map payload → user-configured temp var names (event.temp / temp2 / temp3)
          const keys = Object.keys(payload);
          const slots = [event.temp, event.temp2, event.temp3, event.temp4];
          // Preferred semantic order per event type
          const orderByEvent = {
            "Giveaway Joined": ["giveawayId", "member", "entries", "giveaway"],
            "Giveaway Left": ["giveawayId", "member", "giveaway"],
            "Giveaway Ended": ["giveawayId", "winners", "giveaway", "reason"],
            "Giveaway Reroll": ["giveawayId", "winners", "giveaway"],
            "Giveaway Join Denied": ["giveawayId", "member", "reason", "giveaway"],
            "Giveaway Deleted": ["giveawayId", "giveaway"],
            "Giveaway Paused": ["giveawayId", "remainingMs", "giveaway"],
            "Giveaway Unpaused": ["giveawayId", "remainingMs", "giveaway"],
            "Giveaway Last Chance": ["giveawayId", "remainingMs", "giveaway"],
          };
          const order = orderByEvent[eventName] || keys;
          for (let i = 0; i < slots.length; i++) {
            if (!slots[i]) continue;
            const key = order[i];
            if (key != null && payload[key] !== undefined) temp[slots[i]] = payload[key];
          }
          // Always expose full payload under fixed names too (advanced)
          Object.assign(temp, payload);
          Actions.invokeEvent(event, server, temp);
        } catch (e) {
          console.error(`[Giveaways] Event '${eventName}' error:`, e);
        }
      }
    }

    async function resolveGuild(guildId) {
      if (!guildId || !Bot.bot) return null;
      return (
        Bot.bot.guilds.cache.get(guildId) ||
        (await Bot.bot.guilds.fetch(guildId).catch(() => null))
      );
    }

    function clearTimers(id) {
      const t = Giveaways._timers.get(id);
      if (t) {
        clearTimeout(t);
        Giveaways._timers.delete(id);
      }
      const lc = Giveaways._lcTimers.get(id);
      if (lc) {
        clearTimeout(lc);
        Giveaways._lcTimers.delete(id);
      }
    }

    function schedule(g) {
      clearTimers(g.id);
      if (g.status !== "active" || !g.endsAt) return;

      const now = Date.now();
      const endDelay = Math.max(0, g.endsAt - now);

      if (
        g.lastChance?.enabled &&
        g.lastChance.thresholdMs > 0 &&
        !g.lastChance.fired
      ) {
        const lcAt = g.endsAt - g.lastChance.thresholdMs;
        const lcDelay = lcAt - now;
        if (lcDelay <= 0) {
          void Giveaways._fireLastChance(g.id);
        } else {
          const lcTimer = setTimeout(() => {
            void Giveaways._fireLastChance(g.id);
          }, lcDelay);
          if (typeof lcTimer.unref === "function") lcTimer.unref();
          Giveaways._lcTimers.set(g.id, lcTimer);
        }
      }

      const timer = setTimeout(() => {
        void Giveaways.end(g.id, { reason: "timer" });
      }, endDelay);
      if (typeof timer.unref === "function") timer.unref();
      Giveaways._timers.set(g.id, timer);
    }

    Giveaways._fireLastChance = async function (id) {
      const g = Giveaways.get(id);
      if (!g || g.status !== "active" || g.lastChance?.fired) return g;
      g.lastChance = g.lastChance || {};
      g.lastChance.fired = true;
      save();
      const guild = await resolveGuild(g.guildId);
      fire("Giveaway Last Chance", guild, {
        giveawayId: g.id,
        giveaway: g,
        remainingMs: Math.max(0, (g.endsAt || 0) - Date.now()),
      });
      Giveaways.scheduleRefresh(g.id);
      return g;
    };

    Giveaways.get = function (id) {
      if (!id) return null;
      return store()[String(id)] || null;
    };

    Giveaways.getAll = function (filter) {
      const all = Object.values(store());
      if (!filter) return all;
      return all.filter(filter);
    };

    Giveaways.find = function (query = {}) {
      const all = Object.values(store());
      if (query.id) return all.find((g) => g.id === String(query.id)) || null;
      if (query.messageId) {
        return (
          all.find(
            (g) =>
              g.messageId &&
              String(g.messageId) === String(query.messageId) &&
              (!query.guildId || g.guildId === String(query.guildId)),
          ) || null
        );
      }
      if (query.prize && query.guildId) {
        return (
          all.find(
            (g) =>
              g.guildId === String(query.guildId) &&
              String(g.prize) === String(query.prize),
          ) || null
        );
      }
      return null;
    };

    function compare(op, left, right) {
      const L = left;
      const R = right;
      switch (op) {
        case "has":
          return !!L;
        case "notHas":
          return !L;
        case "eq":
          return String(L) === String(R);
        case "neq":
          return String(L) !== String(R);
        case "gt":
          return Number(L) > Number(R);
        case "gte":
          return Number(L) >= Number(R);
        case "lt":
          return Number(L) < Number(R);
        case "lte":
          return Number(L) <= Number(R);
        default:
          return false;
      }
    }

    Giveaways.evaluateCondition = async function (cond, member, guild, ctx) {
      if (!cond || !cond.type) return true;
      const op = cond.op || "eq";
      const value = cond.value;
      const dataName = cond.dataName;

      switch (cond.type) {
        case "role": {
          const has = member?.roles?.cache?.has?.(String(value));
          return compare(op === "notHas" ? "notHas" : "has", has, true);
        }
        case "boost": {
          const boosting = !!(member?.premiumSince || member?.premiumSinceTimestamp);
          return compare(op === "notHas" ? "notHas" : "has", boosting, true);
        }
        case "permission": {
          const has = !!member?.permissions?.has?.(value);
          return compare(op === "notHas" ? "notHas" : "has", has, true);
        }
        case "accountAgeDays": {
          const created = member?.user?.createdTimestamp ?? member?.createdTimestamp;
          if (!created) return false;
          const days = (Date.now() - created) / 86400000;
          return compare(op, days, Number(value));
        }
        case "serverAgeDays": {
          const joined = member?.joinedTimestamp;
          if (!joined) return false;
          const days = (Date.now() - joined) / 86400000;
          return compare(op, days, Number(value));
        }
        case "memberData": {
          const raw =
            typeof ctx?.getMemberData === "function"
              ? ctx.getMemberData(member, dataName)
              : member?.user?.data?.(dataName) ?? member?.data?.(dataName);
          return compare(op, raw, value);
        }
        case "serverData": {
          const raw =
            typeof ctx?.getServerData === "function"
              ? ctx.getServerData(guild, dataName)
              : guild?.data?.(dataName);
          return compare(op, raw, value);
        }
        case "variable": {
          if (typeof ctx?.getVariable !== "function") return false;
          const raw = ctx.getVariable(cond.varType, dataName || value);
          return compare(op, raw, value);
        }
        default:
          return false;
      }
    };

    Giveaways.evaluateConditions = async function (list, member, guild, ctx) {
      if (!list?.length) return true;
      for (const cond of list) {
        if (!(await Giveaways.evaluateCondition(cond, member, guild, ctx))) {
          return false;
        }
      }
      return true;
    };

    Giveaways.isExempt = function (g, member) {
      if (!member) return true;
      if (!g.botsCanWin && (member.user?.bot || member.bot)) return true;
      const perms = g.exemptPermissions || [];
      if (perms.length && member.permissions) {
        for (const p of perms) {
          try {
            if (member.permissions.has(p)) return true;
          } catch {
            /* ignore invalid */
          }
        }
      }
      return false;
    };

    Giveaways.isExpired = function (g) {
      return !!(g && g.status === "active" && g.endsAt && g.endsAt <= Date.now());
    };

    Giveaways.ensureFresh = async function (g) {
      if (!g) return null;
      if (Giveaways.isExpired(g)) {
        return await Giveaways.end(g.id, { reason: "expired" });
      }
      return g;
    };

    Giveaways.canJoin = async function (id, member, ctx) {
      let g = Giveaways.get(id);
      if (!g) return { ok: false, reason: "not_found" };
      g = (await Giveaways.ensureFresh(g)) || g;
      if (g.status === "ended") return { ok: false, reason: "ended" };
      if (g.status === "cancelled") return { ok: false, reason: "cancelled" };
      if (g.status === "paused") return { ok: false, reason: "paused" };
      if (g.status !== "active") return { ok: false, reason: "not_active" };
      if (Giveaways.isExempt(g, member)) {
        return { ok: false, reason: "exempt" };
      }
      const guild = member?.guild || (await resolveGuild(g.guildId));
      const okReq = await Giveaways.evaluateConditions(
        g.requirements,
        member,
        guild,
        ctx,
      );
      if (!okReq) return { ok: false, reason: "requirements" };
      if (g.entries?.[member.id]) {
        return { ok: false, reason: "already_joined" };
      }
      return { ok: true, reason: null };
    };

    Giveaways.calcEntries = async function (g, member, ctx) {
      let entries = Number(g.baseEntries) || 1;
      const guild = member?.guild || (await resolveGuild(g.guildId));
      let usedNonCumulative = false;
      for (const mul of g.multipliers || []) {
        const pass = await Giveaways.evaluateConditions(
          mul.conditions,
          member,
          guild,
          ctx,
        );
        if (!pass) continue;
        const bonus = Number(mul.bonusEntries) || 0;
        if (mul.cumulative === false) {
          if (usedNonCumulative) continue;
          entries += bonus;
          usedNonCumulative = true;
        } else {
          entries += bonus;
        }
      }
      return Math.max(0, entries);
    };

    Giveaways.isEligibleToWin = async function (g, member, ctx) {
      if (!member) return false;
      if (Giveaways.isExempt(g, member)) return false;
      const guild = member.guild || (await resolveGuild(g.guildId));
      return Giveaways.evaluateConditions(g.requirements, member, guild, ctx);
    };

    Giveaways.start = function (options = {}) {
      const id = options.id ? String(options.id) : genId();
      if (store()[id]) {
        throw new Error(`Giveaway id already exists: ${id}`);
      }
      const duration = Number(options.durationMs) || 0;
      const endsAt =
        options.endsAt != null
          ? Number(options.endsAt)
          : duration > 0
            ? Date.now() + duration
            : null;

      const g = {
        id,
        messageId: options.messageId || null,
        channelId: options.channelId || null,
        guildId: String(options.guildId || ""),
        prize: options.prize != null ? String(options.prize) : "",
        hostedBy: options.hostedBy || null,
        winnerCount: Math.max(1, parseInt(options.winnerCount, 10) || 1),
        baseEntries: Math.max(0, parseInt(options.baseEntries, 10) || 1),
        botsCanWin: !!options.botsCanWin,
        isDrop: !!options.isDrop,
        status: "active",
        endsAt,
        remainingMs: null,
        pause: { unpauseAfter: options.unpauseAfter || null },
        lastChance: {
          enabled: !!options.lastChanceEnabled,
          thresholdMs: Math.max(0, Number(options.lastChanceThresholdMs) || 0),
          fired: false,
        },
        requirements: Array.isArray(options.requirements)
          ? options.requirements
          : [],
        exemptPermissions: Array.isArray(options.exemptPermissions)
          ? options.exemptPermissions
          : [],
        multipliers: Array.isArray(options.multipliers)
          ? options.multipliers
          : [],
        entries: {},
        winners: [],
        extraData:
          options.extraData && typeof options.extraData === "object"
            ? options.extraData
            : {},
        createdAt: Date.now(),
        endedAt: null,
      };

      store()[id] = g;
      save();
      schedule(g);
      return g;
    };

    Giveaways.addRequirement = function (id, condition) {
      const g = Giveaways.get(id);
      if (!g) throw new Error("Giveaway not found");
      g.requirements = g.requirements || [];
      g.requirements.push(condition);
      save();
      return g;
    };

    Giveaways.addMultiplier = function (id, multiplier) {
      const g = Giveaways.get(id);
      if (!g) throw new Error("Giveaway not found");
      g.multipliers = g.multipliers || [];
      g.multipliers.push({
        bonusEntries: Number(multiplier.bonusEntries) || 1,
        cumulative: multiplier.cumulative !== false,
        conditions: Array.isArray(multiplier.conditions)
          ? multiplier.conditions
          : [],
      });
      save();
      return g;
    };

    Giveaways.addExemptPermission = function (id, permission) {
      const g = Giveaways.get(id);
      if (!g) throw new Error("Giveaway not found");
      g.exemptPermissions = g.exemptPermissions || [];
      const p = String(permission || "").trim();
      if (p && !g.exemptPermissions.includes(p)) g.exemptPermissions.push(p);
      save();
      return g;
    };

    Giveaways.join = async function (id, member, ctx) {
      let g = Giveaways.get(id);
      if (!g) {
        return { ok: false, reason: "not_found", giveaway: null };
      }
      g = (await Giveaways.ensureFresh(g)) || g;
      const check = await Giveaways.canJoin(id, member, ctx);
      if (!check.ok) {
        const guild = member?.guild || (await resolveGuild(g.guildId));
        fire("Giveaway Join Denied", guild, {
          giveawayId: g.id,
          giveaway: g,
          member,
          reason: check.reason,
        });
        return { ok: false, reason: check.reason, giveaway: g };
      }

      // Re-check after async canJoin (status may have flipped)
      g = Giveaways.get(id);
      if (!g || g.status !== "active" || Giveaways.isExpired(g)) {
        return { ok: false, reason: "ended", giveaway: g };
      }

      const entries = await Giveaways.calcEntries(g, member, ctx);
      g.entries[member.id] = { entries, joinedAt: Date.now() };
      save();

      const guild = member.guild || (await resolveGuild(g.guildId));
      fire("Giveaway Joined", guild, {
        giveawayId: g.id,
        giveaway: g,
        member,
        entries,
      });

      Giveaways.scheduleRefresh(g.id);

      if (g.isDrop) {
        const eligible = await Giveaways._countEligible(g, ctx);
        if (eligible >= g.winnerCount) {
          await Giveaways.end(g.id, { reason: "drop", ctx });
        }
      }

      return { ok: true, reason: null, giveaway: g, entries };
    };

    Giveaways.leave = async function (id, member) {
      let g = Giveaways.get(id);
      if (!g) return { ok: false, reason: "not_found" };
      g = (await Giveaways.ensureFresh(g)) || g;
      if (g.status === "ended") return { ok: false, reason: "ended" };
      if (g.status === "cancelled") return { ok: false, reason: "cancelled" };
      if (g.status !== "active" && g.status !== "paused") {
        return { ok: false, reason: "not_active" };
      }
      if (!g.entries?.[member.id]) {
        return { ok: false, reason: "not_joined" };
      }
      delete g.entries[member.id];
      save();
      const guild = member.guild || (await resolveGuild(g.guildId));
      fire("Giveaway Left", guild, {
        giveawayId: g.id,
        giveaway: g,
        member,
      });
      Giveaways.scheduleRefresh(g.id);
      return { ok: true, reason: null, giveaway: g };
    };

    Giveaways._countEligible = async function (g, ctx) {
      const guild = await resolveGuild(g.guildId);
      let n = 0;
      for (const userId of Object.keys(g.entries || {})) {
        let member = guild?.members?.cache?.get(userId);
        if (!member && guild?.members?.fetch) {
          member = await guild.members.fetch(userId).catch(() => null);
        }
        if (member && (await Giveaways.isEligibleToWin(g, member, ctx))) n++;
      }
      return n;
    };

    function shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    Giveaways.draw = async function (g, winnerCount, ctx) {
      const guild = await resolveGuild(g.guildId);
      const pool = [];
      for (const [userId, info] of Object.entries(g.entries || {})) {
        let member = guild?.members?.cache?.get(userId) || null;
        if (!member && guild?.members?.fetch) {
          member = await guild.members.fetch(userId).catch(() => null);
        }
        if (member) {
          if (!(await Giveaways.isEligibleToWin(g, member, ctx))) continue;
        }
        // If member cannot be fetched, keep entry — they passed join checks.
        const weight = Math.max(0, Number(info.entries) || 0);
        for (let i = 0; i < weight; i++) pool.push(userId);
      }
      shuffle(pool);
      const winners = [];
      const seen = new Set();
      const need = Math.max(1, parseInt(winnerCount, 10) || g.winnerCount || 1);
      for (const id of pool) {
        if (seen.has(id)) continue;
        seen.add(id);
        winners.push(id);
        if (winners.length >= need) break;
      }
      return winners;
    };

    Giveaways.end = async function (id, opts = {}) {
      const g = Giveaways.get(id);
      if (!g) return null;
      if (g.status === "ended" || g.status === "cancelled") return g;

      clearTimers(id);
      const winners = await Giveaways.draw(
        g,
        opts.winnerCount || g.winnerCount,
        opts.ctx,
      );
      g.winners = winners;
      g.status = "ended";
      g.endedAt = Date.now();
      g.remainingMs = null;

      const entrantCount = Object.keys(g.entries || {}).length;
      if (opts.reason) {
        g.endReason = String(opts.reason);
      } else if (entrantCount === 0) {
        g.endReason = "No participants";
      } else if (!winners.length) {
        g.endReason = "No winners";
      } else {
        g.endReason = "";
      }

      save();

      const guild = await resolveGuild(g.guildId);
      fire("Giveaway Ended", guild, {
        giveawayId: g.id,
        giveaway: g,
        winners,
        reason: g.endReason || opts.reason || "end",
      });
      Giveaways.scheduleRefresh(g.id);
      return g;
    };

    Giveaways.cancel = async function (id, opts = {}) {
      const g = Giveaways.get(id);
      if (!g) return null;
      clearTimers(id);
      g.status = "cancelled";
      g.winners = [];
      g.endedAt = Date.now();
      g.remainingMs = null;
      g.cancelReason =
        opts.reason != null && String(opts.reason).trim() !== ""
          ? String(opts.reason)
          : "Cancelled";
      save();
      const guild = await resolveGuild(g.guildId);
      fire("Giveaway Ended", guild, {
        giveawayId: g.id,
        giveaway: g,
        winners: [],
        reason: g.cancelReason,
      });
      Giveaways.scheduleRefresh(g.id);
      return g;
    };

    Giveaways.reroll = async function (id, opts = {}) {
      const g = Giveaways.get(id);
      if (!g) return null;
      if (g.status !== "ended") {
        throw new Error("Giveaway must be ended to reroll");
      }
      const winners = await Giveaways.draw(
        g,
        opts.winnerCount || g.winnerCount,
        opts.ctx,
      );
      g.winners = winners;
      save();
      const guild = await resolveGuild(g.guildId);
      fire("Giveaway Reroll", guild, {
        giveawayId: g.id,
        giveaway: g,
        winners,
      });
      Giveaways.scheduleRefresh(g.id);
      return g;
    };

    Giveaways.edit = function (id, patch = {}) {
      const g = Giveaways.get(id);
      if (!g) throw new Error("Giveaway not found");
      if (g.status !== "active" && g.status !== "paused") {
        throw new Error("Cannot edit ended/cancelled giveaway");
      }

      if (patch.prize != null) g.prize = String(patch.prize);
      if (patch.winnerCount != null) {
        g.winnerCount = Math.max(1, parseInt(patch.winnerCount, 10) || 1);
      }
      if (patch.baseEntries != null) {
        g.baseEntries = Math.max(0, parseInt(patch.baseEntries, 10) || 0);
      }
      if (patch.messageId != null) g.messageId = patch.messageId || null;
      if (patch.channelId != null) g.channelId = patch.channelId || null;
      if (patch.extraData != null && typeof patch.extraData === "object") {
        g.extraData = { ...g.extraData, ...patch.extraData };
      }
      if (patch.botsCanWin != null) g.botsCanWin = !!patch.botsCanWin;
      if (patch.isDrop != null) g.isDrop = !!patch.isDrop;

      if (g.status === "active") {
        if (patch.addTime != null) {
          g.endsAt = (g.endsAt || Date.now()) + Number(patch.addTime);
        }
        if (patch.setEndTimestamp != null) {
          g.endsAt = Number(patch.setEndTimestamp);
        }
        g.lastChance = g.lastChance || {};
        g.lastChance.fired = false;
        schedule(g);
      } else if (g.status === "paused" && g.remainingMs != null) {
        if (patch.addTime != null) {
          g.remainingMs = Math.max(0, g.remainingMs + Number(patch.addTime));
        }
        if (patch.setEndTimestamp != null) {
          g.remainingMs = Math.max(0, Number(patch.setEndTimestamp) - Date.now());
        }
      }

      save();
      Giveaways.scheduleRefresh(g.id);
      return g;
    };

    Giveaways.pause = async function (id, opts = {}) {
      const g = Giveaways.get(id);
      if (!g) throw new Error("Giveaway not found");
      if (g.status !== "active") throw new Error("Giveaway is not active");
      clearTimers(id);
      g.remainingMs = Math.max(0, (g.endsAt || Date.now()) - Date.now());
      g.status = "paused";
      g.pause = g.pause || {};
      if (opts.unpauseAfter != null) g.pause.unpauseAfter = opts.unpauseAfter;
      save();

      if (g.pause.unpauseAfter) {
        const when =
          g.pause.unpauseAfter > 1e12
            ? g.pause.unpauseAfter
            : Date.now() + Number(g.pause.unpauseAfter);
        const delay = Math.max(0, when - Date.now());
        const t = setTimeout(() => {
          void Giveaways.unpause(id);
        }, delay);
        if (typeof t.unref === "function") t.unref();
        Giveaways._timers.set(id, t);
      }

      const guild = await resolveGuild(g.guildId);
      fire("Giveaway Paused", guild, {
        giveawayId: g.id,
        giveaway: g,
        remainingMs: g.remainingMs,
      });
      Giveaways.scheduleRefresh(g.id);
      return g;
    };

    Giveaways.unpause = async function (id) {
      const g = Giveaways.get(id);
      if (!g) throw new Error("Giveaway not found");
      if (g.status !== "paused") throw new Error("Giveaway is not paused");
      clearTimers(id);
      const rem = Math.max(0, Number(g.remainingMs) || 0);
      g.endsAt = Date.now() + rem;
      g.remainingMs = null;
      g.status = "active";
      g.lastChance = g.lastChance || {};
      g.lastChance.fired = false;
      save();
      schedule(g);
      const guild = await resolveGuild(g.guildId);
      fire("Giveaway Unpaused", guild, {
        giveawayId: g.id,
        giveaway: g,
        remainingMs: rem,
      });
      Giveaways.scheduleRefresh(g.id);
      return g;
    };

    Giveaways.delete = async function (id) {
      const g = Giveaways.get(id);
      if (!g) return false;
      clearTimers(id);
      const guild = await resolveGuild(g.guildId);
      delete store()[id];
      save();
      fire("Giveaway Deleted", guild, {
        giveawayId: id,
        giveaway: g,
      });
      return true;
    };

    Giveaways.stats = function (g) {
      if (!g) return null;
      const entrantIds = Object.keys(g.entries || {});
      let totalEntries = 0;
      for (const e of Object.values(g.entries || {})) {
        totalEntries += Number(e.entries) || 0;
      }
      const now = Date.now();
      let remainingMs = 0;
      if (g.status === "active" && g.endsAt) {
        remainingMs = Math.max(0, g.endsAt - now);
      } else if (g.status === "paused") {
        remainingMs = Math.max(0, Number(g.remainingMs) || 0);
      }
      return {
        entrantsCount: entrantIds.length,
        totalEntries,
        entrantIds,
        remainingMs,
        remainingSec: Math.ceil(remainingMs / 1000),
      };
    };

    Giveaways.placeholderMap = function (g) {
      const stats = Giveaways.stats(g) || {};
      const endsUnix = g.endsAt ? Math.floor(Number(g.endsAt) / 1000) : 0;
      const entrants = stats.entrantsCount || 0;
      const winnerCount = Math.max(1, Number(g.winnerCount) || 1);
      const winnerIds = Array.isArray(g.winners) ? g.winners.filter(Boolean) : [];
      const winners = winnerIds.map((x) => `<@${x}>`).join(", ");
      return {
        prize: String(g.prize ?? ""),
        id: String(g.id ?? ""),
        status: String(g.status ?? ""),
        hostedBy: g.hostedBy ? `<@${g.hostedBy}>` : "",
        entrants: String(entrants),
        totalEntries: String(stats.totalEntries || 0),
        winnerCount: String(winnerCount),
        winners: winners || "—",
        participants: g.isDrop
          ? `${entrants}/${winnerCount}`
          : String(entrants),
        ends: endsUnix ? `<t:${endsUnix}:R>` : "—",
        endsFull: endsUnix ? `<t:${endsUnix}:f>` : "—",
        endsUnix: endsUnix ? String(endsUnix) : "",
      };
    };

    Giveaways.formatPlaceholders = function (value, g) {
      if (value == null) return value;
      if (typeof value === "string") {
        const map = Giveaways.placeholderMap(g);
        return value.replace(/\{([a-zA-Z0-9_]+)\}/g, (m, key) =>
          Object.prototype.hasOwnProperty.call(map, key) ? map[key] : m,
        );
      }
      if (Array.isArray(value)) {
        return value.map((v) => Giveaways.formatPlaceholders(v, g));
      }
      if (typeof value === "object") {
        const out = {};
        for (const [k, v] of Object.entries(value)) {
          out[k] = Giveaways.formatPlaceholders(v, g);
        }
        return out;
      }
      return value;
    };

    function djs() {
      return DBM.DiscordJS || require("discord.js");
    }

    function cloneTpl(template) {
      if (!template || typeof template !== "object") return null;
      return {
        message: template.message || "",
        embeds: Array.isArray(template.embeds)
          ? JSON.parse(JSON.stringify(template.embeds))
          : [],
        buttons: Array.isArray(template.buttons)
          ? JSON.parse(JSON.stringify(template.buttons))
          : [],
        selectMenus: Array.isArray(template.selectMenus)
          ? JSON.parse(JSON.stringify(template.selectMenus))
          : [],
        suppressNotifications: !!template.suppressNotifications,
        allowMentionUsers: template.allowMentionUsers !== false,
        allowMentionRoles: template.allowMentionRoles !== false,
        allowMentionEveryone: template.allowMentionEveryone !== false,
      };
    }

    Giveaways.resolveMessageKind = function (g, preferred) {
      if (preferred) return preferred;
      if (g?.status === "ended") return "end";
      if (g?.status === "cancelled") return "cancel";
      return "active";
    };

    Giveaways.getMessagePlan = function (g, kind) {
      if (!g) return null;
      const k = Giveaways.resolveMessageKind(g, kind);
      if (k === "end") {
        const mode = g.endSendMode || "edit";
        if (mode === "none" || mode === "off") return { kind: k, skip: true };
        const entrants = Object.keys(g.entries || {}).length;
        const noPart = String(g.noParticipantsMessage || "").trim();
        if (entrants === 0 && noPart) {
          return {
            kind: k,
            tpl: {
              message: noPart,
              embeds: [],
              buttons: [],
              selectMenus: [],
              suppressNotifications: !!g.endMessageTemplate?.suppressNotifications,
              allowMentionUsers: g.endMessageTemplate?.allowMentionUsers !== false,
              allowMentionRoles: g.endMessageTemplate?.allowMentionRoles !== false,
              allowMentionEveryone:
                g.endMessageTemplate?.allowMentionEveryone !== false,
            },
            mode,
            forceDisableGwButtons: g.endDisableButtons !== false,
            noParticipants: true,
          };
        }
        const tpl = cloneTpl(g.endMessageTemplate) || cloneTpl(g.messageTemplate);
        if (!tpl) return null;
        return {
          kind: k,
          tpl,
          mode,
          forceDisableGwButtons: g.endDisableButtons !== false,
        };
      }
      if (k === "cancel") {
        const mode = g.cancelSendMode || "edit";
        if (mode === "none" || mode === "off") return { kind: k, skip: true };
        const tpl =
          cloneTpl(g.cancelMessageTemplate) || cloneTpl(g.messageTemplate);
        if (!tpl) return null;
        return {
          kind: k,
          tpl,
          mode,
          forceDisableGwButtons: g.cancelDisableButtons !== false,
        };
      }
      const tpl = cloneTpl(g.messageTemplate);
      if (!tpl) return null;
      return { kind: "active", tpl, mode: "edit", forceDisableGwButtons: false };
    };

    Giveaways.buildMessagePayload = function (g, kind) {
      const plan = Giveaways.getMessagePlan(g, kind);
      if (!plan || plan.skip) return plan?.skip ? { __skip: true } : null;
      const tpl = plan.tpl;
      let buttons = Array.isArray(tpl.buttons) ? tpl.buttons.slice() : [];
      let selectMenus = Array.isArray(tpl.selectMenus)
        ? tpl.selectMenus.slice()
        : [];
      // End/Cancel with empty buttons would leave old active components on edit —
      // inherit live buttons then disable gw:join/leave when force-disable is on.
      if (plan.forceDisableGwButtons) {
        if (
          !buttons.length &&
          Array.isArray(g.messageTemplate?.buttons) &&
          g.messageTemplate.buttons.length
        ) {
          buttons = JSON.parse(JSON.stringify(g.messageTemplate.buttons));
        }
        buttons = buttons.map((b) => {
          const id = String(b?.id || "");
          if (/^gw:(join|leave)/i.test(id)) {
            return { ...b, disabled: "true" };
          }
          return b;
        });
      }
      const formatted = Giveaways.formatPlaceholders(
        {
          message: tpl.message || "",
          embeds: Array.isArray(tpl.embeds) ? tpl.embeds : [],
          buttons,
          selectMenus,
        },
        g,
      );

      const {
        EmbedBuilder,
        ActionRowBuilder,
        ButtonBuilder,
        ButtonStyle,
        StringSelectMenuBuilder,
        UserSelectMenuBuilder,
        RoleSelectMenuBuilder,
        MentionableSelectMenuBuilder,
        ChannelSelectMenuBuilder,
      } = djs();

      const payload = {};
      const content = String(formatted.message || "");
      payload.content = content.length ? content : null;

      const embeds = [];
      for (const e of formatted.embeds) {
        if (!e || typeof e !== "object") continue;
        const emb = new EmbedBuilder();
        if (e.title) emb.setTitle(String(e.title).slice(0, 256));
        if (e.url) emb.setURL(String(e.url));
        if (e.description) emb.setDescription(String(e.description).slice(0, 4096));
        if (e.color) {
          try {
            emb.setColor(e.color);
          } catch {
            /* ignore */
          }
        }
        if (e.author) {
          emb.setAuthor({
            name: String(e.author).slice(0, 256),
            iconURL: e.authorIcon || undefined,
            url: e.authorUrl || undefined,
          });
        }
        if (e.footerText) {
          emb.setFooter({
            text: String(e.footerText).slice(0, 2048),
            iconURL: e.footerIconUrl || undefined,
          });
        }
        if (e.imageUrl) emb.setImage(String(e.imageUrl));
        if (e.thumbUrl) emb.setThumbnail(String(e.thumbUrl));
        if (e.useTimestamp) {
          const ts = e.timestamp ? Number(e.timestamp) || Date.now() : Date.now();
          emb.setTimestamp(ts);
        }
        if (Array.isArray(e.fields)) {
          for (const f of e.fields) {
            if (!f?.name || !f?.value) continue;
            emb.addFields({
              name: String(f.name).slice(0, 256),
              value: String(f.value).slice(0, 1024),
              inline: String(f.inline) === "true" || f.inline === true,
            });
          }
        }
        embeds.push(emb);
      }
      if (embeds.length) payload.embeds = embeds;

      const rows = new Map();
      const ensureRow = (idx) => {
        const key = String(idx);
        if (!rows.has(key)) rows.set(key, new ActionRowBuilder());
        return rows.get(key);
      };
      let autoRow = 1;

      const styleMap = {
        1: ButtonStyle.Primary,
        2: ButtonStyle.Secondary,
        3: ButtonStyle.Success,
        4: ButtonStyle.Danger,
        5: ButtonStyle.Link,
        Primary: ButtonStyle.Primary,
        Secondary: ButtonStyle.Secondary,
        Success: ButtonStyle.Success,
        Danger: ButtonStyle.Danger,
        Link: ButtonStyle.Link,
      };

      for (const b of formatted.buttons) {
        if (!b) continue;
        const type = String(b.type ?? "1");
        if (type === "6") continue;
        const rowNum = parseInt(b.row, 10) || autoRow;
        const row = ensureRow(rowNum);
        if (row.components.length >= 5) continue;
        const btn = new ButtonBuilder();
        const style = styleMap[type] || ButtonStyle.Primary;
        btn.setStyle(style);
        if (b.name) btn.setLabel(String(b.name).slice(0, 80));
        if (b.emoji) {
          try {
            btn.setEmoji(b.emoji);
          } catch {
            /* ignore */
          }
        }
        const disabled =
          String(b.disabled) === "true" || b.disabled === true;
        btn.setDisabled(disabled);
        if (style === ButtonStyle.Link) {
          if (!b.url) continue;
          btn.setURL(String(b.url));
        } else {
          let cid = String(b.id || "").trim();
          if (!cid) cid = `gw-btn-${Math.random().toString(36).slice(2, 9)}`;
          // Expand shorthand gw:join / gw:leave → include giveaway id
          if (cid === "gw:join" || cid === "gw:leave") {
            cid = `${cid}:${g.id}`;
          }
          btn.setCustomId(cid.slice(0, 100));
        }
        row.addComponents(btn);
        if (!b.row) autoRow = rowNum;
      }

      for (const s of formatted.selectMenus) {
        if (!s) continue;
        const rowNum = parseInt(s.row, 10) || autoRow + 1;
        const row = ensureRow(rowNum);
        if (row.components.length) continue;
        let cid = String(s.id || "").trim();
        if (!cid) cid = `gw-sel-${Math.random().toString(36).slice(2, 9)}`;
        const type = s.type || "StringSelectMenu";
        let menu;
        const base = {
          customId: cid.slice(0, 100),
          placeholder: s.placeholder ? String(s.placeholder).slice(0, 150) : undefined,
          disabled: String(s.disabled) === "true" || s.disabled === true,
          minValues: Math.max(0, parseInt(s.min, 10) || 1),
          maxValues: Math.max(1, parseInt(s.max, 10) || 1),
        };
        if (type === "UserSelectMenu") {
          menu = new UserSelectMenuBuilder(base);
        } else if (type === "RoleSelectMenu") {
          menu = new RoleSelectMenuBuilder(base);
        } else if (type === "MentionableSelectMenu") {
          menu = new MentionableSelectMenuBuilder(base);
        } else if (type === "ChannelSelectMenu") {
          menu = new ChannelSelectMenuBuilder(base);
        } else {
          menu = new StringSelectMenuBuilder(base);
          const opts = Array.isArray(s.options) ? s.options : [];
          for (const o of opts.slice(0, 25)) {
            if (!o?.label || !o?.value) continue;
            const opt = {
              label: String(o.label).slice(0, 100),
              value: String(o.value).slice(0, 100),
              description: o.description
                ? String(o.description).slice(0, 100)
                : undefined,
              default: String(o.default) === "true" || o.default === true,
            };
            if (o.emoji) opt.emoji = o.emoji;
            menu.addOptions(opt);
          }
        }
        row.addComponents(menu);
      }

      const components = [...rows.entries()]
        .sort((a, b) => Number(a[0]) - Number(b[0]))
        .map(([, row]) => row)
        .filter((r) => r.components.length)
        .slice(0, 5);
      // Always set components on end/cancel so Discord does not keep old active buttons
      if (components.length) {
        payload.components = components;
      } else if (plan.kind === "end" || plan.kind === "cancel") {
        payload.components = [];
      }

      if (tpl.suppressNotifications) {
        payload.flags = (payload.flags || 0) | 4096;
      }

      return payload;
    };

    Giveaways.setMessageTemplate = function (id, template, opts = {}) {
      const g = Giveaways.get(id);
      if (!g) throw new Error("Giveaway not found");
      if (template) g.messageTemplate = cloneTpl(template);
      if (opts.endTemplate) g.endMessageTemplate = cloneTpl(opts.endTemplate);
      if (opts.cancelTemplate) {
        g.cancelMessageTemplate = cloneTpl(opts.cancelTemplate);
      }
      if (opts.endSendMode != null) g.endSendMode = String(opts.endSendMode);
      if (opts.cancelSendMode != null) {
        g.cancelSendMode = String(opts.cancelSendMode);
      }
      if (opts.endDisableButtons != null) {
        g.endDisableButtons = !!opts.endDisableButtons;
      }
      if (opts.cancelDisableButtons != null) {
        g.cancelDisableButtons = !!opts.cancelDisableButtons;
      }
      if (opts.channelId != null) g.channelId = String(opts.channelId) || null;
      if (opts.messageId != null) g.messageId = String(opts.messageId) || null;
      if (opts.autoUpdate != null) g.autoUpdate = !!opts.autoUpdate;
      else if (g.autoUpdate == null) g.autoUpdate = true;
      if (opts.noParticipantsMessage != null) {
        g.noParticipantsMessage = String(opts.noParticipantsMessage);
      }
      save();
      return g;
    };

    Giveaways.scheduleRefresh = function (id, kind) {
      const g = Giveaways.get(id);
      if (!g) return;
      const resolved = kind || Giveaways.resolveMessageKind(g);
      if (g.autoUpdate === false && resolved === "active") return;
      const plan = Giveaways.getMessagePlan(g, resolved);
      if (!plan || plan.skip) return;
      if (!g.channelId && !g.messageId) return;
      const prev = Giveaways._refreshTimers.get(id);
      if (prev) clearTimeout(prev);
      const t = setTimeout(() => {
        Giveaways._refreshTimers.delete(id);
        void Giveaways.refreshMessage(id, { kind: plan.kind }).catch((e) =>
          console.error("[Giveaways] refreshMessage:", e),
        );
      }, 500);
      if (typeof t.unref === "function") t.unref();
      Giveaways._refreshTimers.set(id, t);
    };

    Giveaways.refreshMessage = async function (id, opts = {}) {
      const g = Giveaways.get(id);
      if (!g) return { ok: false, reason: "not_found" };

      const kind = Giveaways.resolveMessageKind(g, opts.kind);
      const plan = Giveaways.getMessagePlan(g, kind);
      if (!plan) return { ok: false, reason: "no_template" };
      if (plan.skip) return { ok: true, skipped: true, giveaway: g };

      const payload = Giveaways.buildMessagePayload(g, kind);
      if (!payload || payload.__skip) {
        return { ok: true, skipped: true, giveaway: g };
      }

      const channelId = opts.channelId || g.channelId;
      if (!channelId && !g.messageId) {
        return { ok: false, reason: "no_channel" };
      }

      let channel = null;
      if (channelId && Bot.bot) {
        channel =
          Bot.bot.channels.cache.get(channelId) ||
          (await Bot.bot.channels.fetch(channelId).catch(() => null));
      }

      const forceNew =
        opts.forceNew != null
          ? !!opts.forceNew
          : plan.mode === "new" && kind !== "active";

      if (!forceNew && g.messageId && channel) {
        const msg = await channel.messages
          .fetch(g.messageId)
          .catch(() => null);
        if (msg) {
          const edited = await msg.edit(payload).catch((e) => {
            console.error("[Giveaways] message.edit failed:", e);
            return null;
          });
          if (edited) return { ok: true, message: edited, giveaway: g, kind };
        }
      }

      if (!channel) return { ok: false, reason: "channel_missing" };
      if (typeof channel.send !== "function") {
        return { ok: false, reason: "not_text_channel" };
      }
      const sent = await channel.send(payload);
      // Keep original announcement id for edit mode; for "new" end/cancel keep primary linked msg unless active send
      if (kind === "active" || !g.messageId) {
        g.messageId = sent.id;
        g.channelId = channel.id;
      } else if (kind === "end") {
        g.endMessageId = sent.id;
      } else if (kind === "cancel") {
        g.cancelMessageId = sent.id;
      }
      save();
      return { ok: true, message: sent, giveaway: g, kind };
    };

    Giveaways.parseButtonCustomId = function (customId) {
      const id = String(customId || "");
      const m = id.match(/^gw:(join|leave)(?::(.+))?$/i);
      if (!m) return null;
      return { action: m[1].toLowerCase(), giveawayId: m[2] || null };
    };

    Giveaways.handleButton = async function (interaction) {
      const parsed = Giveaways.parseButtonCustomId(interaction.customId);
      if (!parsed) return false;

      let gwId = parsed.giveawayId;
      if (!gwId && interaction.message?.id) {
        const found = Giveaways.find({ messageId: interaction.message.id });
        gwId = found?.id || null;
      }
      if (!gwId) {
        await interaction
          .reply({ content: "Giveaway not found.", ephemeral: true })
          .catch(() => {});
        return true;
      }

      const member =
        interaction.member ||
        (interaction.guild
          ? await interaction.guild.members
              .fetch(interaction.user.id)
              .catch(() => null)
          : null) ||
        interaction.user;

      const g0 = Giveaways.get(gwId);
      if (g0 && (g0.status === "ended" || g0.status === "cancelled")) {
        await interaction
          .reply({
            content: `Giveaway is \`${g0.status}\` — buttons are closed.`,
            ephemeral: true,
          })
          .catch(() => {});
        Giveaways.scheduleRefresh(gwId, g0.status === "ended" ? "end" : "cancel");
        return true;
      }

      if (parsed.action === "join") {
        const res = await Giveaways.join(gwId, member, {});
        const text = res.ok
          ? `Joined! Entries: **${res.entries}**`
          : `Cannot join: \`${res.reason}\``;
        await interaction.reply({ content: text, ephemeral: true }).catch(() => {});
        if (res.ok) Giveaways.scheduleRefresh(gwId);
        else if (res.reason === "already_joined") {
          /* still ok */
        } else Giveaways.scheduleRefresh(gwId);
        return true;
      }

      if (parsed.action === "leave") {
        const res = await Giveaways.leave(gwId, member);
        const text = res.ok
          ? "Left the giveaway."
          : `Cannot leave: \`${res.reason}\``;
        await interaction.reply({ content: text, ephemeral: true }).catch(() => {});
        if (res.ok) Giveaways.scheduleRefresh(gwId);
        return true;
      }
      return false;
    };

    // Hook button interactions for gw:join / gw:leave
    const prevOnButton = Bot.onButtonInteraction;
    Bot.onButtonInteraction = function giveawaysOnButton(interaction) {
      const parsed = Giveaways.parseButtonCustomId(interaction?.customId);
      if (parsed) {
        void Giveaways.handleButton(interaction).catch((e) =>
          console.error("[Giveaways] button:", e),
        );
        return;
      }
      return prevOnButton.apply(this, arguments);
    };

    Giveaways.restore = function () {
      for (const g of Object.values(store())) {
        if (g.status === "active") {
          if (g.endsAt && g.endsAt <= Date.now()) {
            void Giveaways.end(g.id, { reason: "restore" });
          } else {
            schedule(g);
          }
        } else if (g.status === "paused" && g.pause?.unpauseAfter) {
          const when =
            g.pause.unpauseAfter > 1e12
              ? g.pause.unpauseAfter
              : null;
          if (when && when <= Date.now()) {
            void Giveaways.unpause(g.id);
          } else if (when) {
            const delay = Math.max(0, when - Date.now());
            const t = setTimeout(() => {
              void Giveaways.unpause(g.id);
            }, delay);
            if (typeof t.unref === "function") t.unref();
            Giveaways._timers.set(g.id, t);
          }
        }
      }
      Giveaways._ready = true;
    };

    const prevOnReady = Bot.onReady;
    Bot.onReady = function giveawaysEngineOnReady(...params) {
      try {
        Giveaways.restore();
      } catch (e) {
        console.error("[Giveaways] restore error:", e);
      }
      return prevOnReady.apply(this, params);
    };

    Giveaways.DiscordGiveaways = null;
  },
};
