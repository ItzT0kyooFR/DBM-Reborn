const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");
const { promisify } = require("util");
const execFileAsync = promisify(execFile);

function makeWaveform(buffer, samples = 256) {
  const out = Buffer.alloc(samples);
  if (!buffer?.length) {
    for (let i = 0; i < samples; i++) {
      out[i] = Math.round(Math.sin((i / samples) * Math.PI) * 200);
    }
    return out.toString("base64");
  }
  const start = Math.min(buffer.length, 4096);
  const usable = buffer.subarray(start);
  const len = usable.length || buffer.length;
  const src = usable.length ? usable : buffer;
  const step = Math.max(1, Math.floor(len / samples));
  for (let i = 0; i < samples; i++) {
    out[i] = src[Math.min(src.length - 1, i * step)];
  }
  return out.toString("base64");
}

function parseDuration(stderr) {
  const match = String(stderr || "").match(
    /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/,
  );
  if (!match) return null;
  return (
    parseInt(match[1], 10) * 3600 +
    parseInt(match[2], 10) * 60 +
    parseFloat(match[3])
  );
}

async function convertToOggOpus(buffer, filename) {
  let ffmpeg;
  try {
    ffmpeg = require("ffmpeg-static");
  } catch {
    return { buffer, filename, duration: null };
  }
  if (!ffmpeg) return { buffer, filename, duration: null };

  const tmp = os.tmpdir();
  const inFile = path.join(
    tmp,
    `dbm-vm-in-${Date.now()}${path.extname(filename) || ".bin"}`,
  );
  const outFile = path.join(tmp, `dbm-vm-out-${Date.now()}.ogg`);
  await fs.promises.writeFile(inFile, buffer);
  try {
    await execFileAsync(ffmpeg, [
      "-y",
      "-i",
      inFile,
      "-c:a",
      "libopus",
      "-b:a",
      "64k",
      "-ac",
      "1",
      "-ar",
      "48000",
      outFile,
    ]);
    const out = await fs.promises.readFile(outFile);
    let duration = null;
    try {
      await execFileAsync(ffmpeg, ["-i", outFile, "-f", "null", "-"]);
    } catch (err) {
      duration = parseDuration(err.stderr);
    }
    return { buffer: out, filename: "voice-message.ogg", duration };
  } catch {
    return { buffer, filename, duration: null };
  } finally {
    fs.promises.unlink(inFile).catch(() => null);
    fs.promises.unlink(outFile).catch(() => null);
  }
}

module.exports = {
  name: "Send Voice Message",
  section: "Messaging",

  subtitle(data, presets) {
    return `Voice message in ${presets.getChannelText(
      data.channel,
      data.varName,
    )}`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.1.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/send_voice_message.js",
  },

  variableStorage(data, varType) {
    const type = parseInt(data.storage, 10);
    if (type !== varType) return;
    return [data.varName2, "Message"];
  },

  fields: [
    "channel",
    "varName",
    "file",
    "duration",
    "reply",
    "ephemeral",
    "storage",
    "varName2",
  ],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<channel-input dropdownLabel="Target Channel" selectId="channel" variableContainerId="varNameContainer" variableInputId="varName"></channel-input>
<br><br><br>
<div style="padding-top: 8px;">
  <span class="dbminputlabel">Audio File (path / url)
    <help-icon dialogTitle="Voice Message" dialogWidth="480" dialogHeight="220">
      <div style="background:rgba(0,0,0,0.25);border:1px solid rgba(255,255,255,0.5);padding:10px;border-radius:5px;">
        Discord n'accepte que l'audio Ogg/Opus pour un vrai message vocal.<br>
        Si ffmpeg-static est installé, le fichier est converti automatiquement.<br>
        Permission requise: Send Voice Messages.
      </div>
    </help-icon>
  </span><br>
  <input id="file" class="round" type="text" placeholder="resources/voice.ogg">
  <br>
  <span class="dbminputlabel">Duration (seconds)</span><br>
  <input id="duration" class="round" type="text" placeholder="Leave blank to auto-detect...">
</div>
<br>
<dbm-checkbox id="reply" label="Reply to Interaction if Possible" checked></dbm-checkbox>
<dbm-checkbox id="ephemeral" label="Make Reply Private (ephemeral)"></dbm-checkbox>
<br>
<store-in-variable allowNone dropdownLabel="Store Message In" selectId="storage" variableInputId="varName2" variableContainerId="varNameContainer2"></store-in-variable>
`
    );
  },

  init() {},

  async action(cache) {
    const data = cache.actions[cache.index];
    const { MessageFlags, Routes, InteractionResponseType } = require("discord.js");
    const channel = await this.getChannelFromData(
      data.channel,
      data.varName,
      cache,
    );
    const fileInput = this.evalMessage(data.file, cache);
    const durationInput = this.evalMessage(data.duration, cache);
    const wantReply = data.reply === true || data.reply === "true";
    const wantEphemeral = data.ephemeral === true || data.ephemeral === "true";
    const interaction = cache.interaction;
    const useInteraction =
      wantReply &&
      interaction &&
      (!channel || channel.id === interaction.channelId);

    if (!fileInput || (!channel && !useInteraction)) {
      this.displayError(
        data,
        cache,
        new Error("Send Voice Message: channel or file is missing"),
      );
      this.callNextAction(cache);
      return;
    }

    try {
      let buffer;
      let filename = "voice-message.ogg";
      const resolved = await this.resolveAttachment(fileInput, {
        name: filename,
      });

      if (typeof resolved === "string") {
        const res = await fetch(resolved);
        if (!res.ok) throw new Error(`Failed to fetch audio: ${res.status}`);
        buffer = Buffer.from(await res.arrayBuffer());
        try {
          filename = path.basename(new URL(resolved).pathname) || filename;
        } catch {
          filename = "voice-message.ogg";
        }
      } else if (Buffer.isBuffer(resolved)) {
        buffer = resolved;
      } else if (resolved?.attachment) {
        if (Buffer.isBuffer(resolved.attachment)) {
          buffer = resolved.attachment;
        } else if (typeof resolved.attachment === "string") {
          if (/^https?:\/\//i.test(resolved.attachment)) {
            const res = await fetch(resolved.attachment);
            buffer = Buffer.from(await res.arrayBuffer());
          } else {
            buffer = await fs.promises.readFile(resolved.attachment);
          }
        }
        filename = resolved.name || filename;
      }

      if (!buffer) {
        throw new Error("Could not load audio buffer");
      }

      const converted = await convertToOggOpus(buffer, filename);
      buffer = converted.buffer;
      filename = converted.filename || filename;

      let duration = parseFloat(durationInput);
      if (!Number.isFinite(duration) || duration <= 0) {
        duration = converted.duration || 1;
      }

      const client = channel?.client || interaction?.client;
      const files = [
        {
          name: filename,
          data: buffer,
          contentType: "audio/ogg",
        },
      ];
      const body = {
        flags:
          MessageFlags.IsVoiceMessage |
          (useInteraction && wantEphemeral ? MessageFlags.Ephemeral : 0),
        attachments: [
          {
            id: "0",
            filename,
            duration_secs: duration,
            waveform: makeWaveform(buffer),
          },
        ],
      };
      if (
        !useInteraction &&
        wantReply &&
        cache.msg &&
        channel?.id === cache.msg.channelId
      ) {
        body.message_reference = {
          message_id: cache.msg.id,
          fail_if_not_exists: false,
        };
      }

      let raw;
      if (useInteraction) {
        if (interaction.replied || interaction.deferred) {
          raw = await client.rest.post(
            Routes.webhook(interaction.applicationId, interaction.token),
            { query: { wait: true }, auth: false, files, body },
          );
          interaction.replied = true;
        } else {
          await client.rest.post(
            Routes.interactionCallback(interaction.id, interaction.token),
            {
              body: {
                type: InteractionResponseType.ChannelMessageWithSource,
                data: body,
              },
              files,
              auth: false,
            },
          );
          interaction.replied = true;
          interaction.ephemeral = Boolean(wantEphemeral);
          raw = await client.rest.get(
            Routes.webhookMessage(
              interaction.applicationId,
              interaction.token,
              "@original",
            ),
            { auth: false },
          );
        }
      } else {
        raw = await client.rest.post(Routes.channelMessages(channel.id), {
          files,
          body,
        });
      }

      const dest = channel || interaction.channel;
      const message =
        dest?.messages?.cache?.get(raw.id) || dest?.messages?._add?.(raw) || raw;
      const storage = parseInt(data.storage, 10);
      const varName2 = this.evalMessage(data.varName2, cache);
      this.storeValue(message, storage, varName2, cache);
    } catch (err) {
      this.displayError(data, cache, err);
    }

    this.callNextAction(cache);
  },

  mod() {},
};
