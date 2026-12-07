//---------------------------------------------------------------------
// Credits
//---------------------------------------------------------------------
// Originally created by Shadow (DBM-POLAND / DBM-v14).
// https://github.com/shadoow051
//
// Edited for DBM-Reborn by ItzT0kyooFR.
// Thanks to Shadow for the original work this module is based on.
//---------------------------------------------------------------------

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatTime(date) {
  if (!date) return "";
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function formatTimestamp(unix, style) {
  const d = new Date(Number(unix) * 1000);
  if (Number.isNaN(d.getTime())) return escapeHtml(`<t:${unix}>`);
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const weekdays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const time = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  const timeLong = `${time}:${pad2(d.getSeconds())}`;
  const dateShort = `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
  const dateLong = `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  let label = `${dateLong} ${time}`;
  if (style === "t") label = time;
  else if (style === "T") label = timeLong;
  else if (style === "d") label = dateShort;
  else if (style === "D") label = dateLong;
  else if (style === "F") label = `${weekdays[d.getDay()]}, ${dateLong} ${time}`;
  else if (style === "R") {
    const sec = Math.round((d.getTime() - Date.now()) / 1000);
    const abs = Math.abs(sec);
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    const units = [
      ["year", 31536000],
      ["month", 2592000],
      ["day", 86400],
      ["hour", 3600],
      ["minute", 60],
      ["second", 1],
    ];
    for (const [unit, size] of units) {
      if (abs >= size || unit === "second") {
        label = rtf.format(Math.round(sec / size), unit);
        break;
      }
    }
  }
  return `<span class="timestamp" title="${escapeHtml(d.toISOString())}">${escapeHtml(label)}</span>`;
}

function resolveMention(msg, kind, id) {
  if (!msg) return id;
  if (kind === "user") {
    const u =
      msg.mentions?.users?.get?.(id) || msg.client?.users?.cache?.get?.(id);
    return u?.globalName || u?.username || id;
  }
  if (kind === "role") {
    const r =
      msg.mentions?.roles?.get?.(id) || msg.guild?.roles?.cache?.get?.(id);
    return r?.name || id;
  }
  if (kind === "channel") {
    const c =
      msg.mentions?.channels?.get?.(id) ||
      msg.guild?.channels?.cache?.get?.(id) ||
      msg.client?.channels?.cache?.get?.(id);
    return c?.name || id;
  }
  return id;
}

function findClose(src, start, delim) {
  let i = start;
  while (i < src.length) {
    if (src[i] === "\\") {
      i += 2;
      continue;
    }
    if (src.startsWith(delim, i)) return i;
    i++;
  }
  return -1;
}

function findSingle(src, start, ch) {
  for (let i = start; i < src.length; i++) {
    if (src[i] === "\\") {
      i++;
      continue;
    }
    if (src[i] !== ch) continue;
    if (src[i - 1] !== ch && src[i + 1] !== ch) return i;
  }
  return -1;
}

function parseInline(text, msg) {
  if (!text) return "";
  let i = 0;
  const n = text.length;
  let html = "";

  while (i < n) {
    if (text[i] === "\\" && i + 1 < n) {
      html += escapeHtml(text[i + 1]);
      i += 2;
      continue;
    }

    const wrap = (delim, open, close, end) => {
      const stop = end ?? findClose(text, i + delim.length, delim);
      if (stop < 0 || stop === i + delim.length) return false;
      html += `${open}${parseInline(text.slice(i + delim.length, stop), msg)}${close}`;
      i = stop + delim.length;
      return true;
    };

    if (text.startsWith("||", i) && wrap("||", '<span class="spoiler" onclick="event.stopPropagation();this.classList.toggle(\'on\')">', "</span>")) {
      continue;
    }
    if (text.startsWith("***", i) && wrap("***", "<strong><em>", "</em></strong>")) {
      continue;
    }
    if (text.startsWith("**", i) && wrap("**", "<strong>", "</strong>")) continue;
    if (text.startsWith("__", i) && wrap("__", "<u>", "</u>")) continue;
    if (text.startsWith("~~", i) && wrap("~~", "<s>", "</s>")) continue;
    if (text[i] === "*" && text[i + 1] !== "*") {
      const end = findSingle(text, i + 1, "*");
      if (end > i + 1 && wrap("*", "<em>", "</em>", end)) continue;
    }
    if (text[i] === "_" && text[i + 1] !== "_") {
      const prev = i === 0 ? " " : text[i - 1];
      if (/\W/.test(prev)) {
        const end = findSingle(text, i + 1, "_");
        if (end > i + 1 && wrap("_", "<em>", "</em>", end)) continue;
      }
    }
    if (text[i] === "`") {
      const end = text.indexOf("`", i + 1);
      if (end > i) {
        html += `<code>${escapeHtml(text.slice(i + 1, end))}</code>`;
        i = end + 1;
        continue;
      }
    }
    const masked = text
      .slice(i)
      .match(/^\[([^\]]+)\]\((<)?(https?:\/\/[^)\s>]+)\2?\)/);
    if (masked) {
      html += `<a href="${escapeHtml(masked[3])}" target="_blank" rel="noreferrer">${parseInline(masked[1], msg)}</a>`;
      i += masked[0].length;
      continue;
    }
    const angled = text.slice(i).match(/^<(https?:\/\/[^>\s]+)>/);
    if (angled) {
      html += `<a href="${escapeHtml(angled[1])}" target="_blank" rel="noreferrer">${escapeHtml(angled[1])}</a>`;
      i += angled[0].length;
      continue;
    }
    const ts = text.slice(i).match(/^<t:(-?\d+)(?::([tTdDfFR]))?>/);
    if (ts) {
      html += formatTimestamp(ts[1], ts[2] || "f");
      i += ts[0].length;
      continue;
    }
    const emoji = text.slice(i).match(/^<(a)?:(\w+):(\d+)>/);
    if (emoji) {
      const ext = emoji[1] ? "gif" : "png";
      html += `<img class="md-emoji" src="https://cdn.discordapp.com/emojis/${emoji[3]}.${ext}" alt=":${escapeHtml(emoji[2])}:" title=":${escapeHtml(emoji[2])}:">`;
      i += emoji[0].length;
      continue;
    }
    const user = text.slice(i).match(/^<@!?(\d+)>/);
    if (user) {
      html += `<span class="mention">@${escapeHtml(resolveMention(msg, "user", user[1]))}</span>`;
      i += user[0].length;
      continue;
    }
    const role = text.slice(i).match(/^<@&(\d+)>/);
    if (role) {
      html += `<span class="mention role">@${escapeHtml(resolveMention(msg, "role", role[1]))}</span>`;
      i += role[0].length;
      continue;
    }
    const channel = text.slice(i).match(/^<#(\d+)>/);
    if (channel) {
      html += `<span class="mention">#${escapeHtml(resolveMention(msg, "channel", channel[1]))}</span>`;
      i += channel[0].length;
      continue;
    }
    const slash = text.slice(i).match(/^<\/([\w -]+):(\d+)>/);
    if (slash) {
      html += `<span class="mention">/${escapeHtml(slash[1].trim())}</span>`;
      i += slash[0].length;
      continue;
    }
    if (text.startsWith("@everyone", i)) {
      html += `<span class="mention">@everyone</span>`;
      i += 9;
      continue;
    }
    if (text.startsWith("@here", i)) {
      html += `<span class="mention">@here</span>`;
      i += 5;
      continue;
    }
    const url = text.slice(i).match(/^https?:\/\/[^\s<]+/);
    if (url) {
      const href = url[0].replace(/[),.;!?]+$/, "");
      html += `<a href="${escapeHtml(href)}" target="_blank" rel="noreferrer">${escapeHtml(href)}</a>`;
      i += href.length;
      continue;
    }
    html += escapeHtml(text[i]);
    i++;
  }
  return html;
}

function formatBlocks(raw, msg) {
  const lines = String(raw).split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith(">>>")) {
      const rest = [line.replace(/^>>>\s?/, ""), ...lines.slice(i + 1)];
      out.push(
        `<blockquote class="quote">${rest.map((l) => parseInline(l, msg)).join("<br>")}</blockquote>`,
      );
      break;
    }
    const header = line.match(/^(#{1,3}) (.+)$/);
    if (header) {
      out.push(
        `<div class="md-h${header[1].length}">${parseInline(header[2], msg)}</div>`,
      );
      i++;
      continue;
    }
    if (line.startsWith("-# ")) {
      out.push(`<div class="subtext">${parseInline(line.slice(3), msg)}</div>`);
      i++;
      continue;
    }
    if (/^> |^>$/.test(line)) {
      const q = [];
      while (i < lines.length && /^> |^>$/.test(lines[i])) {
        q.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      out.push(
        `<blockquote class="quote">${q.map((l) => parseInline(l, msg)).join("<br>")}</blockquote>`,
      );
      continue;
    }
    if (/^( *)(?:[-*]|\d+\.) /.test(line) && !line.startsWith("**")) {
      const items = [];
      const ordered = /^\s*\d+\. /.test(line);
      while (i < lines.length) {
        const m = lines[i].match(/^( *)(?:[-*]|\d+\.) (.+)$/);
        if (!m || lines[i].startsWith("**")) break;
        const isOrd = /^\s*\d+\. /.test(lines[i]);
        if (isOrd !== ordered && m[1].length === 0) break;
        items.push(
          `<div class="li" style="padding-left:${8 + Math.floor(m[1].length / 2) * 16}px">${parseInline(m[2], msg)}</div>`,
        );
        i++;
      }
      out.push(
        `<div class="list ${ordered ? "ol" : "ul"}">${items.join("")}</div>`,
      );
      continue;
    }
    out.push(parseInline(line, msg));
    if (i < lines.length - 1) out.push("<br>");
    i++;
  }
  return out.join("");
}

function formatContent(text, msg) {
  if (!text) return "";
  const parts = [];
  const re = /```([a-zA-Z0-9+-]*)\r?\n?([\s\S]*?)```/g;
  let last = 0;
  let m;
  const src = String(text);
  while ((m = re.exec(src))) {
    if (m.index > last) {
      parts.push({ type: "text", raw: src.slice(last, m.index) });
    }
    parts.push({
      type: "code",
      lang: m[1] || "",
      body: m[2].replace(/\n$/, ""),
    });
    last = m.index + m[0].length;
  }
  if (last < src.length) parts.push({ type: "text", raw: src.slice(last) });
  if (!parts.length) return formatBlocks(src, msg);
  return parts
    .map((p) => {
      if (p.type !== "code") return formatBlocks(p.raw, msg);
      const lang = p.lang
        ? `<span class="lang">${escapeHtml(p.lang)}</span>`
        : "";
      return `<pre class="codeblock">${lang}${escapeHtml(p.body)}</pre>`;
    })
    .join("");
}

function wrapSpoiler(html, spoiler, block) {
  if (!spoiler) return html;
  const cls = block ? "spoiler-box block" : "spoiler-box";
  return `<div class="${cls}" onclick="event.stopPropagation();this.classList.toggle('on')"><div class="spoiler-content">${html}</div><div class="spoiler-cover">SPOILER</div></div>`;
}

function isAttachmentSpoiler(att) {
  if (!att) return false;
  if (att.spoiler) return true;
  if (att.flags?.has?.(8)) return true;
  if ((att.flags?.bitfield || 0) & 8) return true;
  return String(att.name || "").startsWith("SPOILER_");
}

function isCompSpoiler(c) {
  return Boolean(c?.spoiler || c?.data?.spoiler);
}

async function toDataUri(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return url;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 2_000_000) return url;
    const mime = res.headers.get("content-type") || "image/png";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return url;
  }
}

async function fetchMessages(channel, limit) {
  const all = [];
  let lastId;
  const max = limit > 0 ? limit : Infinity;
  while (all.length < max) {
    const batch = await channel.messages.fetch({
      limit: Math.min(100, max === Infinity ? 100 : max - all.length),
      before: lastId,
    });
    if (!batch.size) break;
    const values = [...batch.values()];
    all.push(...values);
    lastId = values[values.length - 1].id;
    if (batch.size < 100) break;
  }
  return all.reverse();
}

function resolveMediaUrl(url, msg) {
  if (!url) return "";
  if (url.startsWith("attachment://")) {
    const name = url.slice("attachment://".length);
    const att = msg.attachments?.find?.((a) => a.name === name);
    return att?.proxyURL || att?.url || url;
  }
  return url;
}

function emojiHtml(emoji) {
  if (!emoji) return "";
  if (typeof emoji === "string") return escapeHtml(emoji);
  if (emoji.id) {
    const ext = emoji.animated ? "gif" : "png";
    return `<img class="e" src="https://cdn.discordapp.com/emojis/${emoji.id}.${ext}" alt="">`;
  }
  return escapeHtml(emoji.name || emoji.toString?.() || "");
}

function isPollResultEmbed(embed) {
  const type = embed?.data?.type || embed?.type;
  if (type === "poll_result") return true;
  const names = (embed?.fields || []).map((f) => f.name);
  return names.includes("poll_question_text");
}

function fieldMap(embed) {
  const map = {};
  for (const f of embed?.fields || []) {
    if (f?.name) map[f.name] = f.value;
  }
  return map;
}

function renderPollCard({
  question,
  answers,
  total,
  finalized,
  ended,
}) {
  const max = Math.max(1, ...answers.map((a) => a.votes || 0), total || 1);
  const rows = answers
    .map((a) => {
      const pct = Math.round(((a.votes || 0) / max) * 100);
      const win = a.winner ? " win" : "";
      return `<div class="poll-ans${win}"><div class="poll-bar" style="width:${pct}%"></div><div class="poll-ans-in">${a.emoji || ""}<span>${escapeHtml(a.text || "")}</span><span class="poll-votes">${a.votes || 0}</span></div></div>`;
    })
    .join("");
  const label = ended || finalized ? "Poll ended" : "Poll";
  const extra = total != null ? ` · ${total} vote${total === 1 ? "" : "s"}` : "";
  return `<div class="poll"><div class="poll-h">${escapeHtml(label)}</div><div class="poll-q">${escapeHtml(question || "Poll")}</div>${rows}<div class="poll-f">${escapeHtml(label)}${escapeHtml(extra)}</div></div>`;
}

function renderPoll(poll) {
  if (!poll) return "";
  const answers = [...(poll.answers?.values?.() || [])].map((a) => ({
    text: a.text,
    votes: a.voteCount || 0,
    emoji: emojiHtml(a.emoji),
    winner: false,
  }));
  const total = answers.reduce((s, a) => s + a.votes, 0);
  let best = -1;
  if (poll.resultsFinalized && answers.length) {
    best = Math.max(...answers.map((a) => a.votes));
    for (const a of answers) if (a.votes === best && best > 0) a.winner = true;
  }
  return renderPollCard({
    question: poll.question?.text,
    answers,
    total,
    finalized: poll.resultsFinalized,
  });
}

function renderPollResultEmbed(embed) {
  const f = fieldMap(embed);
  const votes = Number(f.victor_answer_votes || 0);
  const total = Number(f.total_votes || 0);
  const answers = [];
  if (f.victor_answer_text || f.victor_answer_id) {
    answers.push({
      text: f.victor_answer_text || `Answer ${f.victor_answer_id}`,
      votes,
      emoji: "",
      winner: true,
    });
  }
  return renderPollCard({
    question: f.poll_question_text || embed.title || "Poll",
    answers,
    total,
    finalized: true,
    ended: true,
  });
}

function renderEmbed(embed, msg) {
  if (isPollResultEmbed(embed)) return renderPollResultEmbed(embed);
  const color = embed.hexColor || "#5865f2";
  const parts = [`<div class="embed" style="border-left-color:${escapeHtml(color)}">`];
  if (embed.author?.name) {
    parts.push(`<div class="embed-author">${escapeHtml(embed.author.name)}</div>`);
  }
  if (embed.title) {
    const title = embed.url
      ? `<a href="${escapeHtml(embed.url)}" target="_blank" rel="noreferrer">${escapeHtml(embed.title)}</a>`
      : escapeHtml(embed.title);
    parts.push(`<div class="embed-title">${title}</div>`);
  }
  if (embed.description) {
    parts.push(`<div class="embed-desc">${formatContent(embed.description, msg)}</div>`);
  }
  for (const field of embed.fields || []) {
    parts.push(
      `<div class="embed-field"><div class="embed-field-name">${escapeHtml(field.name)}</div><div>${formatContent(field.value, msg)}</div></div>`,
    );
  }
  if (embed.footer?.text) {
    parts.push(`<div class="embed-footer">${escapeHtml(embed.footer.text)}</div>`);
  }
  parts.push("</div>");
  return parts.join("");
}

function btnClass(style) {
  return (
    { 1: "primary", 2: "secondary", 3: "success", 4: "danger", 5: "secondary", 6: "premium" }[
      style
    ] || "secondary"
  );
}

function renderButton(c) {
  const label = `${emojiHtml(c.emoji)}${escapeHtml(c.label || (c.style === 6 ? "Premium" : "Button"))}`;
  const dis = c.disabled ? " disabled" : "";
  if (c.url) {
    return `<a class="btn ${btnClass(c.style)}${dis}" href="${escapeHtml(c.url)}" target="_blank" rel="noreferrer">${label}</a>`;
  }
  return `<span class="btn ${btnClass(c.style)}${dis}">${label}</span>`;
}

function renderSelect(c) {
  const ph = escapeHtml(c.placeholder || "Make a selection");
  const opts = (c.options || [])
    .map(
      (o) =>
        `<div class="sel-opt">${emojiHtml(o.emoji)}${escapeHtml(o.label || o.value || "")}</div>`,
    )
    .join("");
  return `<div class="sel${c.disabled ? " disabled" : ""}"><div class="sel-ph">${ph}</div>${opts ? `<div class="sel-list">${opts}</div>` : ""}</div>`;
}

async function renderImg(url, msg, saveImages, spoiler, alt) {
  let src = resolveMediaUrl(url, msg);
  if (!src) return "";
  if (saveImages) src = await toDataUri(src);
  return wrapSpoiler(
    `<img class="att" src="${escapeHtml(src)}" alt="${escapeHtml(alt || "image")}">`,
    spoiler,
  );
}

async function renderComponent(c, msg, saveImages, parentSpoilered) {
  if (!c) return "";
  const type = c.type ?? c.data?.type;
  const hideInner = Boolean(parentSpoilered);
  if (type === 1) {
    const kids = [];
    for (const child of c.components || []) {
      kids.push(await renderComponent(child, msg, saveImages, hideInner));
    }
    return `<div class="row">${kids.join("")}</div>`;
  }
  if (type === 2) return renderButton(c);
  if (type === 3 || type === 5 || type === 6 || type === 7 || type === 8) {
    return renderSelect(c);
  }
  if (type === 9) {
    const texts = [];
    for (const child of c.components || []) {
      texts.push(await renderComponent(child, msg, saveImages, hideInner));
    }
    const acc = c.accessory
      ? await renderComponent(c.accessory, msg, saveImages, hideInner)
      : "";
    return `<div class="section">${texts.join("")}${acc}</div>`;
  }
  if (type === 10) return `<div class="content">${formatContent(c.content, msg)}</div>`;
  if (type === 11) {
    return renderImg(
      c.media?.url,
      msg,
      saveImages,
      !hideInner && isCompSpoiler(c),
      c.description,
    );
  }
  if (type === 12) {
    const imgs = [];
    for (const item of c.items || []) {
      imgs.push(
        await renderImg(
          item.media?.url,
          msg,
          saveImages,
          !hideInner && isCompSpoiler(item),
          item.description,
        ),
      );
    }
    return `<div class="gallery">${imgs.join("")}</div>`;
  }
  if (type === 13) {
    const url = resolveMediaUrl(c.file?.url, msg);
    const name = decodeURIComponent((url || "").split("/").pop()?.split("?")[0] || "file");
    return wrapSpoiler(
      `<div class="file"><a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(name)}</a></div>`,
      !hideInner && isCompSpoiler(c),
    );
  }
  if (type === 14) {
    return c.divider === false ? `<div class="sep space"></div>` : `<hr class="sep">`;
  }
  if (type === 17) {
    const color = c.hexAccentColor || "#2b2d31";
    const spoilered = isCompSpoiler(c);
    const kids = [];
    for (const child of c.components || []) {
      kids.push(
        await renderComponent(child, msg, saveImages, hideInner || spoilered),
      );
    }
    return wrapSpoiler(
      `<div class="container" style="border-left-color:${escapeHtml(color)}">${kids.join("")}</div>`,
      !hideInner && spoilered,
      true,
    );
  }
  return "";
}

async function renderMessage(msg, saveImages) {
  const { MessageFlags } = require("discord.js");
  if (msg.flags?.has?.(MessageFlags.Loading)) return "";

  const author =
    msg.member?.displayName ||
    msg.author?.globalName ||
    msg.author?.username ||
    "Unknown";
  const avatar =
    msg.author?.displayAvatarURL?.({ extension: "png", size: 64 }) || "";
  const avatarSrc = saveImages && avatar ? await toDataUri(avatar) : avatar;
  const color =
    msg.member?.displayHexColor && msg.member.displayHexColor !== "#000000"
      ? msg.member.displayHexColor
      : "#ffffff";

  let body = "";
  if (msg.system && msg.content) {
    body += `<div class="sys">${escapeHtml(msg.content)}</div>`;
  } else if (msg.content) {
    body += `<div class="content">${formatContent(msg.content, msg)}</div>`;
  }

  if (msg.poll) body += renderPoll(msg.poll);

  for (const att of msg.attachments?.values?.() || []) {
    const url = att.proxyURL || att.url;
    const isImg =
      String(att.contentType || "").startsWith("image/") ||
      /\.(png|jpe?g|gif|webp)$/i.test(att.name || url || "");
    if (isImg && url) {
      const src = saveImages ? await toDataUri(url) : url;
      body += wrapSpoiler(
        `<img class="att" src="${escapeHtml(src)}" alt="${escapeHtml(att.name || "image")}">`,
        isAttachmentSpoiler(att),
      );
    } else if (url) {
      body += wrapSpoiler(
        `<div class="file"><a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(att.name || "attachment")}</a></div>`,
        isAttachmentSpoiler(att),
      );
    }
  }

  for (const sticker of msg.stickers?.values?.() || []) {
    const url = sticker.url;
    if (url) {
      const src = saveImages ? await toDataUri(url) : url;
      body += `<img class="att" src="${escapeHtml(src)}" alt="${escapeHtml(sticker.name || "sticker")}">`;
    }
  }

  for (const embed of msg.embeds || []) {
    if (msg.poll && isPollResultEmbed(embed)) continue;
    body += renderEmbed(embed, msg);
  }

  for (const comp of msg.components || []) {
    body += await renderComponent(comp, msg, saveImages);
  }

  if (msg.reactions?.cache?.size) {
    const chips = [];
    for (const reaction of msg.reactions.cache.values()) {
      const emoji = reaction.emoji?.url
        ? `<img src="${escapeHtml(saveImages ? await toDataUri(reaction.emoji.url) : reaction.emoji.url)}" alt="">`
        : escapeHtml(reaction.emoji?.name || "");
      chips.push(`<span class="reac">${emoji} ${reaction.count || 0}</span>`);
    }
    body += `<div class="reacs">${chips.join("")}</div>`;
  }

  if (!body.trim()) return "";

  return `<div class="msg"><img class="av" src="${escapeHtml(avatarSrc)}" alt=""><div class="body"><div class="meta"><span class="name" style="color:${escapeHtml(color)}">${escapeHtml(author)}</span><span class="time">${escapeHtml(formatTime(msg.createdAt))}</span></div>${body}</div></div>`;
}

function buildHtml({ guildName, channelName, messagesHtml, footer, css }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(channelName)} — transcript</title><style>${css}</style></head><body><header><h1>${escapeHtml(guildName)}</h1><h2># ${escapeHtml(channelName)}</h2></header><main>${messagesHtml}</main><footer>${escapeHtml(footer)}</footer></body></html>`;
}

const CSS = `*{box-sizing:border-box}body{margin:0;background:#313338;color:#dbdee1;font-family:gg sans,Whitney,Noto Sans,Helvetica Neue,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.375}header{padding:24px 16px 12px;border-bottom:1px solid #3f4147}h1{margin:0;font-size:20px;color:#f2f3f5}h2{margin:6px 0 0;font-size:16px;font-weight:500;color:#b5bac1}main{padding:16px}footer{padding:16px;color:#949ba4;font-size:12px;border-top:1px solid #3f4147}.msg{display:flex;gap:16px;padding:4px 0 12px}.av{width:40px;height:40px;border-radius:50%;background:#1e1f22;flex:none}.body{min-width:0;flex:1}.meta{margin-bottom:2px}.name{font-weight:600;margin-right:8px}.time{font-size:12px;color:#949ba4}.content{overflow-wrap:anywhere}pre{background:#2b2d31;padding:8px;border-radius:4px;overflow:auto}code{background:#2b2d31;padding:1px 4px;border-radius:4px}a{color:#00a8fc}.att{max-width:min(400px,100%);border-radius:8px;margin-top:8px;display:block}.file{margin-top:6px}.embed{margin-top:8px;background:#2b2d31;border-left:4px solid #5865f2;border-radius:4px;padding:8px 12px}.embed-author{font-size:12px;font-weight:600}.embed-title{font-weight:600;margin:4px 0}.embed-field{margin-top:6px}.embed-field-name{font-weight:600;font-size:13px}.embed-footer{margin-top:8px;font-size:12px;color:#949ba4}.reacs{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.reac{background:#2b2d31;border-radius:8px;padding:2px 6px;font-size:13px;display:inline-flex;align-items:center;gap:4px}.reac img,.e{width:16px;height:16px;vertical-align:middle}.sys{color:#949ba4;font-style:italic}.spoiler{background:#111214;color:transparent;border-radius:4px;cursor:pointer}.spoiler.on{background:#202225;color:inherit}.spoiler-box{position:relative;display:inline-block;cursor:pointer;margin-top:8px;max-width:min(400px,100%);overflow:hidden;border-radius:8px;vertical-align:top}.spoiler-box.block{display:block;max-width:100%}.spoiler-box .att{margin-top:0;display:block;width:100%}.spoiler-content{display:block}.spoiler-box:not(.on){min-width:180px;min-height:90px}.spoiler-box:not(.on) .spoiler-content{filter:blur(28px) brightness(.3);user-select:none;pointer-events:none}.spoiler-cover{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6);color:#fff;font-weight:700;font-size:13px;letter-spacing:.06em;z-index:2;pointer-events:none}.spoiler-box.on .spoiler-cover{display:none}.poll{margin-top:8px;background:#2b2d31;border-radius:8px;padding:12px;max-width:420px}.poll-h{font-size:12px;color:#949ba4;margin-bottom:4px}.poll-q{font-weight:600;margin-bottom:8px}.poll-ans{position:relative;background:#1e1f22;border-radius:6px;margin:4px 0;overflow:hidden}.poll-ans.win{outline:1px solid #23a55a}.poll-bar{position:absolute;inset:0 auto 0 0;background:#5865f24d}.poll-ans-in{position:relative;display:flex;align-items:center;gap:6px;padding:8px 10px}.poll-votes{margin-left:auto;color:#949ba4;font-size:12px}.poll-f{margin-top:8px;font-size:12px;color:#949ba4}.row{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.btn{display:inline-flex;align-items:center;gap:4px;padding:6px 12px;border-radius:4px;font-size:14px;font-weight:500;text-decoration:none;color:#fff;background:#4e5058}.btn.primary{background:#5865f2}.btn.success{background:#248046}.btn.danger{background:#da373c}.btn.premium{background:#8547ec}.btn.disabled{opacity:.5;pointer-events:none}.sel{margin-top:8px;background:#1e1f22;border:1px solid #3f4147;border-radius:4px;min-width:220px;max-width:400px}.sel-ph{padding:8px 12px;color:#949ba4}.sel-list{border-top:1px solid #3f4147}.sel-opt{padding:6px 12px;font-size:14px}.sel.disabled{opacity:.5}.container{margin-top:8px;background:#2b2d31;border-left:4px solid #5865f2;border-radius:8px;padding:10px 12px}.section{display:flex;gap:12px;align-items:flex-start;margin-top:6px}.gallery{display:flex;flex-wrap:wrap;gap:8px}.sep{border:0;border-top:1px solid #3f4147;margin:10px 0}.sep.space{height:8px;border:0}.md-h1{font-size:24px;font-weight:700;line-height:1.2;margin:6px 0 4px}.md-h2{font-size:20px;font-weight:700;line-height:1.25;margin:6px 0 4px}.md-h3{font-size:16px;font-weight:700;margin:6px 0 4px}.subtext{font-size:12px;color:#949ba4;margin:2px 0}.quote{border-left:4px solid #4e5058;padding:0 10px;margin:4px 0;color:#c9cdcf}.list{margin:4px 0}.li{position:relative}.list.ul .li::before{content:"• ";color:#dbdee1}.list.ol .li{list-style:none}.mention{background:#5865f233;color:#c9cdfb;border-radius:3px;padding:0 2px;font-weight:500}.mention.role{color:#f2bfc9}.timestamp{background:#5865f229;border-radius:3px;padding:0 4px;cursor:help;white-space:nowrap}.md-emoji{width:22px;height:22px;vertical-align:-5px}.codeblock{background:#1e1f22;padding:8px;border-radius:4px;overflow:auto;margin:6px 0;position:relative}.codeblock .lang{display:block;font-size:11px;color:#949ba4;margin-bottom:4px}`;

module.exports = {
  name: "Create Transcript",
  section: "Other Stuff",

  size() {
    return { width: 560, height: 620 };
  },

  subtitle(data, presets) {
    return `Gets a Transcript from a Channel: ${presets.getChannelText(
      data.channel,
      data.varName1,
    )}`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "2.2.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/create_transcript.js",
  },

  variableStorage(data, storage) {
    const type = parseInt(data.storage, 10);
    if (type !== storage) return;
    return [data.varName2, "Transcript (HTML)"];
  },

  fields: [
    "fileName",
    "saveImages",
    "useSSR",
    "channel",
    "storage",
    "varName1",
    "varName2",
    "footerText",
    "poweredBy",
    "messageLimit",
    "storageType",
    "storageFolder",
  ],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity: 0.2; transition: opacity 0.3s; font-weight: 900; font-size: 16px; padding: 5px; border-radius: 5px; background: rgba(0, 0, 0, 0.49); border:1px solid rgba(132, 132, 132, 1); position: fixed; bottom: 0; left: 0; z-index: 999999;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity: 0.2; transition: opacity 0.3s; font-weight: 900; font-size: 16px; padding: 5px; border-radius: 5px; background: rgba(0, 0, 0, 0.49); border:1px solid rgba(132, 132, 132, 1); position: fixed; bottom: 0; right: 0; z-index: 999999;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<channel-input dropdownLabel="Source Channel" selectId="channel" variableContainerId="varNameContainer1" variableInputId="varName1"></channel-input>
<br><br><br>
<tab-system style="margin-top: 20px;">
  <tab label="Options" icon="html5">
    <div style="width: 100%; margin-bottom: 20px;">
      <span class="dbminputlabel">File Name</span>
      <input id="fileName" placeholder="Leave blank for transcript.html" value="transcript.html" class="round" type="text">
    </div>
    <div style="display: flex; align-items: center; margin-bottom: 20px;">
      <div style="width: 35%;">
        <select id="saveImages" class="round">
          <option value="0">False</option>
          <option value="1">True</option>
        </select>
      </div>
      <div style="width: 60%; margin-left: 5%;">
        <label>Download all images in the HTML</label>
      </div>
    </div>
    <div style="display: flex; align-items: center;">
      <div style="width: 35%;">
        <select id="useSSR" class="round">
          <option value="0">False</option>
          <option value="1" selected>True</option>
        </select>
      </div>
      <div style="width: 60%; margin-left: 5%;">
        <label>Inline CSS so the transcript works offline</label>
      </div>
    </div>
  </tab>
  <tab label="Advanced" icon="cogs">
    <div style="width: 100%; margin-bottom: 10px;">
      <span class="dbminputlabel">Footer Text</span>
      <input id="footerText" placeholder="Leave blank for default" value="Exported {number} message{s}" class="round" type="text">
    </div>
    <div style="width: 100%; margin-bottom: 10px;">
      <span class="dbminputlabel">Show "Powered By" in Footer?</span>
      <select id="poweredBy" class="round">
        <option value="0" selected>False</option>
        <option value="1">True</option>
      </select>
    </div>
    <div style="width: 100%;">
      <span class="dbminputlabel">Message Limit</span>
      <input id="messageLimit" placeholder="Leave blank or -1 for none limit..." class="round" type="text">
    </div>
  </tab>
  <tab label="Storage" icon="file archive">
    <span class="dbminputlabel">Storage Type</span>
    <select id="storageType" class="round">
      <option value="0" selected>Attachment</option>
      <option value="1">Buffer</option>
      <option value="2">Local File</option>
      <option value="3">String (text)</option>
    </select>
    <br>
    <div id="storageFolderWrapper">
      <span class="dbminputlabel">Storage Folder</span>
      <input id="storageFolder" placeholder="Leave blank for './transcripts'..." class="round" type="text" value="./transcripts">
    </div>
  </tab>
</tab-system>
<div style="height: 220px; clear: both;" aria-hidden="true"></div>
<store-in-variable dropdownLabel="Store In" selectId="storage" variableContainerId="varNameContainer2" variableInputId="varName2"></store-in-variable>
`
    );
  },

  init() {
    const { document } = this;
    const storageType = document.getElementById("storageType");
    const storageFolderWrapper = document.getElementById(
      "storageFolderWrapper",
    );
    function updateStorageWrapper() {
      if (storageType.value !== "2") {
        storageFolderWrapper.style.opacity = "0.5";
        storageFolderWrapper.style.pointerEvents = "none";
      } else {
        storageFolderWrapper.style.opacity = "1";
        storageFolderWrapper.style.pointerEvents = "auto";
      }
    }
    updateStorageWrapper();
    storageType.addEventListener("change", updateStorageWrapper);
  },

  async action(cache) {
    const data = cache.actions[cache.index];
    const { AttachmentBuilder } = require("discord.js");
    const fs = require("fs/promises");
    const path = require("path");
    const channel = await this.getChannelFromData(
      data.channel,
      data.varName1,
      cache,
    );
    if (!channel) {
      this.displayError(data, cache, new Error("Source channel not found."));
      this.callNextAction(cache);
      return;
    }
    const fileName =
      this.evalMessage(data.fileName, cache) || "transcript.html";
    let footerText =
      this.evalMessage(data.footerText, cache) ||
      "Exported {number} message{s}";
    const messageLimit =
      parseInt(this.evalMessage(data.messageLimit, cache), 10) || -1;
    const saveImages = data.saveImages === "1";
    const poweredBy = data.poweredBy === "1";
    const storageType = parseInt(data.storageType, 10);
    const storageFolder =
      this.evalMessage(data.storageFolder, cache) || "./transcripts";
    try {
      const messages = await fetchMessages(channel, messageLimit);
      const parts = [];
      for (const msg of messages) {
        const html = await renderMessage(msg, saveImages);
        if (html) parts.push(html);
      }
      const count = parts.length;
      footerText = footerText
        .replace("{number}", String(count))
        .replace("{s}", count === 1 ? "" : "s");
      if (poweredBy) footerText += " — DBM-Reborn";
      const html = buildHtml({
        guildName: channel.guild?.name || "Direct Messages",
        channelName: channel.name || channel.id,
        messagesHtml: parts.join(""),
        footer: footerText,
        css: CSS,
      });
      let result;
      if (storageType === 0) {
        result = new AttachmentBuilder(Buffer.from(html, "utf8"), {
          name: fileName,
        });
      } else if (storageType === 1) {
        result = Buffer.from(html, "utf8");
      } else if (storageType === 2) {
        const transcriptFolder = path.join(storageFolder);
        const transcriptPath = path.join(transcriptFolder, fileName);
        await fs.mkdir(transcriptFolder, { recursive: true });
        await fs.writeFile(transcriptPath, html, "utf8");
        result = transcriptPath;
      } else {
        result = html;
      }
      this.storeValue(result, parseInt(data.storage, 10), data.varName2, cache);
    } catch (err) {
      this.displayError(data, cache, err);
    }
    this.callNextAction(cache);
  },

  mod() {},
};
