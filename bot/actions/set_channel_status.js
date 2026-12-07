module.exports = {
  name: "Set Channel Status",
  section: "Channel Control",

  subtitle(data) {
    return `Set status: ${data.status}`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.0.1",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/set_channel_status.js",
  },

  fields: ["channel", "varName", "status"],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<voice-channel-input dropdownLabel="Voice Channel" selectId="channel" variableContainerId="varNameContainer" variableInputId="varName"></voice-channel-input>
<br><br><br>
<span class="dbminputlabel">Status (leave empty to clear)</span>
<input id="status" class="round" type="text" maxlength="500">
`
    );
  },

  init() {},

  async action(cache) {
    const data = cache.actions[cache.index];
    const { ChannelType, Routes } = require("discord.js");
    const channel = await this.getVoiceChannelFromData(
      data.channel,
      data.varName,
      cache,
    );
    if (!channel) {
      this.displayError(
        data,
        cache,
        new Error(
          "No voice channel found (join a voice channel, or enable Guild Voice States intent).",
        ),
      );
      this.callNextAction(cache);
      return;
    }
    if (channel.type !== ChannelType.GuildVoice) {
      this.displayError(data, cache, new Error("Not a voice channel"));
      this.callNextAction(cache);
      return;
    }
    const status = this.evalMessage(data.status, cache) || null;
    try {
      if (typeof channel.setStatus === "function") {
        await channel.setStatus(status);
      } else {
        await channel.client.rest.put(Routes.channelVoiceStatus(channel.id), {
          body: { status },
        });
      }
    } catch (err) {
      this.displayError(data, cache, err);
    }
    this.callNextAction(cache);
  },

  mod() {},
};
