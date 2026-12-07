//---------------------------------------------------------------------
// DBM Reborn — full Audio stack (loaded only if package.json is-music-bot === true)
// author: ItzT0kyooFR
//---------------------------------------------------------------------
module.exports = function initAudio(DBM) {
//region # Audio
// Contains functions for voice channel stuff.
//≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡≡

const Audio = (DBM.Audio = {});

Audio.voice = null;
try {
  Audio.voice = require("@discordjs/voice");
} catch (e) {
  Audio.voice = null;
}

Audio.davey = null;
try {
  Audio.davey = require("@snazzah/davey");
} catch (e) {
  Audio.davey = null;
}

Audio.youtubei = null;
try {
  Audio.youtubei = require("youtubei");
  const { Client } = Audio.youtubei;
  Audio.youtubeiClient = new Client();
} catch (e) {
  Audio.youtubei = null;
}

Audio.ytdl = null;
try {
  Audio.ytdl = require("@distube/ytdl-core");
} catch (e) {
  Audio.ytdl = null;
}

Audio.ytpl = null;
try {
  Audio.ytpl = require("@distube/ytpl");
} catch (e) {
  Audio.ytpl = null;
}

Audio.Type = {
  File: "file",
  URL: "url",
  YouTube: "yt",
  Spotify: "spotify",
};

Audio.Subscription = class {
  constructor(voiceConnection) {
    this.voiceConnection = voiceConnection;
    this.audioPlayer = Audio.voice.createAudioPlayer();
    this.history = [];
    this.queue = [];
    this.volume = 0.5;
    this.bitrate = 96;

    this.voiceConnection.on("stateChange", async (_, newState) => {
      if (newState.status === Audio.voice.VoiceConnectionStatus.Disconnected) {
        if (
          newState.reason ===
            Audio.voice.VoiceConnectionDisconnectReason.WebSocketClose &&
          newState.closeCode === 4014
        ) {
          try {
            // Probably moved voice channel
            await Audio.voice.entersState(
              this.voiceConnection,
              Audio.voice.VoiceConnectionStatus.Connecting,
              5_000,
            );
          } catch {
            // Probably removed from voice channel
            if (
              this.voiceConnection.state.status !==
              Audio.voice.VoiceConnectionStatus.Destroyed
            ) {
              this.voiceConnection.destroy();
            }
          }
        } else if (this.voiceConnection.rejoinAttempts < 5) {
          setTimeout((this.voiceConnection.rejoinAttempts + 1) * 5_000);
          this.voiceConnection.rejoin();
        } else {
          this.voiceConnection.destroy();
        }
      } else if (
        newState.status === Audio.voice.VoiceConnectionStatus.Destroyed
      ) {
        this.stop();
      } else if (
        !this.readyLock &&
        (newState.status === Audio.voice.VoiceConnectionStatus.Connecting ||
          newState.status === Audio.voice.VoiceConnectionStatus.Signalling)
      ) {
        this.readyLock = true;
        try {
          await Audio.voice.entersState(
            this.voiceConnection,
            Audio.voice.VoiceConnectionStatus.Ready,
            20_000,
          );
        } catch {
          if (
            this.voiceConnection.state.status !==
            Audio.voice.VoiceConnectionStatus.Destroyed
          ) {
            this.voiceConnection.destroy();
          }
        } finally {
          this.readyLock = false;
        }
      }
    });

    this.audioPlayer.on("stateChange", (oldState, newState) => {
      if (
        newState.status === Audio.voice.AudioPlayerStatus.Idle &&
        oldState.status !== Audio.voice.AudioPlayerStatus.Idle
      ) {
        void this.processQueue();
      }
    });

    this.audioPlayer.on("error", console.error);

    voiceConnection.subscribe(this.audioPlayer);
  }

  enqueue(track, beginning = false) {
    if (beginning) this.queue.unshift(track);
    else this.queue.push(track);
    void this.processQueue();
  }

  stop() {
    this.queueLock = true;
    this.queue = [];
    this.audioPlayer.stop(true);
  }

  async processQueue() {
    if (
      this.queueLock ||
      this.audioPlayer.state.status !== Audio.voice.AudioPlayerStatus.Idle
    ) {
      return;
    }

    if (this.queue.length === 0) {
      const leaveVoiceTimeout = Files.data.settings.leaveVoiceTimeout ?? "0";
      let seconds = parseInt(leaveVoiceTimeout, 10);

      if (isNaN(seconds) || seconds < 0) seconds = 0;
      if (leaveVoiceTimeout === "" || !isFinite(seconds)) return;

      require("node:timers")
        .setTimeout(async () => {
          let guild = null;
          try {
            guild = await Bot.bot.guilds.resolve(
              this.voiceConnection.joinConfig.guildId,
            );
          } catch (e) {
            console.error(e);
          }
          if (guild) {
            Audio.disconnectFromVoice(guild);
          }
        }, seconds * 1e3)
        .unref();
      return;
    }

    this.queueLock = true;

    if (this.audioPlayer.state.resource?.metadata) {
      this.history.push(this.audioPlayer.state.resource.metadata);
    }

    const nextTrack = this.queue.shift();
    try {
      const resource = await nextTrack.createAudioResource();
      if (Audio.inlineVolume && typeof resource?.volume?.volume === "number") {
        resource.volume.volume = this.volume ?? 0.5;
      }
      // resource.encoder.setBitrate(this.bitrate * 1e3);
      this.audioPlayer.play(resource);
      this.queueLock = false;
    } catch (e) {
      if (e.toString().includes("opus.node")) {
        console.warn(`-- DBM Error Note --
If you're seeing an error here, it's likely that the version of
NodeJS/NPM or the operating system used to install @discordjs/opus
is different from the NodeJS/NPM/OS running this bot.
Try deleting "node_modules" and running "npm install" to resolve the issue.
`);
      }
      console.error(e);
      this.queueLock = false;
      return this.processQueue();
    }
  }
};

Audio.Track = class {
  constructor({ url, title }) {
    this.url = url;
    this.title = title;
  }

  async createAudioResource() {
    const stream = await Audio.ytdl.stream(this.url);
    const probe = await Audio.voice.demuxProbe(stream.stream);
    return Audio.voice.createAudioResource(probe.stream, {
      metadata: this,
      inlineVolume: !!Audio.inlineVolume,
      inputType: probe.type,
    });
  }

  static async from(url) {
    let info = null;
    try {
      info = await Audio.ytdl.video_info(url);
    } catch (e) {
      PrintError(MsgType.ERROR_GETTING_YT_INFO, e.stack.toString());
    }
    return new Audio.Track({ url, title: info.video_details.title });
  }
};

Audio.BasicTrack = class {
  /**
   * @param {Object} options
   * @param {String} options.url
   */
  constructor({ url }) {
    this.url = url;
  }

  createAudioResource() {
    return Audio.voice.createAudioResource(this.url, {
      inlineVolume: !!Audio.inlineVolume,
      inputType: Audio.voice.StreamType.Arbitrary,
    });
  }
};

Audio.subscriptions = new Map();

Audio.connectToVoice = function (voiceChannel) {
  if (!Audio.voice) {
    return PrintError(MsgType.MISSING_MUSIC_MODULES);
  }

  Audio.inlineVolume ??=
    (Files.data.settings.mutableVolume ?? "true") === "true";

  const existingSubscription = this.subscriptions.get(voiceChannel?.guild?.id);
  if (existingSubscription) {
    const status = existingSubscription.voiceConnection?.state?.status;
    if (status === Audio.voice.VoiceConnectionStatus.Disconnected) {
      existingSubscription.voiceConnection.destroy();
      existingSubscription = null;
    } else if (status === Audio.voice.VoiceConnectionStatus.Destroyed) {
      existingSubscription = null;
    }

    if (
      existingSubscription?.voiceConnection?.joinConfig?.channelId ===
      voiceChannel.id
    ) {
      return;
    }
  }

  const subscription = new this.Subscription(
    this.voice.joinVoiceChannel({
      adapterCreator: voiceChannel.guild.voiceAdapterCreator,
      channelId: voiceChannel.id,
      guildId: voiceChannel.guildId,
      selfDeaf: (Files.data.settings.autoDeafen ?? "true") === "true",
    }),
  );

  this.subscriptions.set(voiceChannel.guildId, subscription);

  return subscription;
};

Audio.getSubscription = function (guild) {
  const subscription = this.subscriptions.get(guild?.id);
  if (!subscription) {
    const voiceChannel = guild?.members?.me?.voice?.channel;
    if (voiceChannel) {
      return this.connectToVoice(voiceChannel);
    }
  }
  return subscription;
};

Audio.disconnectFromVoice = function (guild) {
  if (!guild) return;
  const subscription = this.getSubscription(guild);
  if (!subscription) return;
  subscription.voiceConnection.destroy();
  this.subscriptions.delete(guild?.id);
};

Audio.setVolume = function (volume, cache) {
  const guild = cache.server;
  if (Audio.inlineVolume === false)
    return PrintError(MsgType.MUTABLE_VOLUME_DISABLED);
  if (!guild) return;
  const subscription = this.getSubscription(guild);
  if (!subscription) return PrintError(MsgType.MUTABLE_VOLUME_NOT_IN_CHANNEL);
  subscription.volume = volume;
  if (
    subscription.audioPlayer.state.status ===
    this.voice.AudioPlayerStatus.Playing
  ) {
    subscription.audioPlayer.state.resource.volume.volume = volume;
  }
};

Audio.pause = function (cache) {
  const guild = cache.server;
  const subscription = this.getSubscription(guild);
  if (!subscription) return PrintError(MsgType.NOT_IN_VOICE_CHANNEL);
  subscription.audioPlayer.pause();
};

Audio.unpause = function (cache) {
  const guild = cache.server;
  const subscription = this.getSubscription(guild);
  if (!subscription) return PrintError(MsgType.NOT_IN_VOICE_CHANNEL);
  subscription.audioPlayer.unpause();
};

Audio.stop = function (cache) {
  const guild = cache.server;
  const subscription = this.getSubscription(guild);
  if (!subscription) return PrintError(MsgType.NOT_IN_VOICE_CHANNEL);
  subscription.stop();
};

Audio.skip = function (cache) {
  const guild = cache.server;
  const subscription = this.getSubscription(guild);
  if (!subscription) return PrintError(MsgType.NOT_IN_VOICE_CHANNEL);
  subscription.audioPlayer.stop();
};

Audio.previous = async function (cache) {
  const guild = cache.server;
  const subscription = this.getSubscription(guild);
  if (!subscription) return PrintError(MsgType.NOT_IN_VOICE_CHANNEL);
  if (!subscription.history || subscription.history.length === 0) return;
  const currentResource = subscription.audioPlayer.state.resource;
  if (currentResource?.metadata) {
    subscription.queue.unshift(currentResource.metadata);
  }
  const previousTrack = subscription.history.pop();
  await subscription.enqueue(previousTrack, true);
  subscription.audioPlayer.stop(true);
};

Audio.setBitrate = function (bitrate, cache) {
  const guild = cache.server;
  const subscription = this.getSubscription(guild);
  if (!subscription) return PrintError(MsgType.NOT_IN_VOICE_CHANNEL);
  subscription.bitrate = bitrate;
  const resource = subscription.audioPlayer.state.resource;
  if (resource?.encoder?.setBitrate) {
    resource.encoder.setBitrate(bitrate * 1_000);
  }
};

Audio.addAudio = async function (info, guild, isQueue) {
  if (!guild) return;
  if (isQueue) {
    await Audio.addToQueue(info, guild);
  } else {
    await Audio.playImmediately(info, guild);
  }
};

Audio.addToQueue = async function ([type, options, url], guild) {
  if (!guild) return;
  const id = guild.id;
  const subscription = this.getSubscription(guild);
  if (!subscription) return;
  if (typeof options.volume !== "undefined")
    this.setVolume(options.volume, guild);
  if (typeof options.bitrate !== "undefined")
    subscription.bitrate = options.bitrate;
  let track = null;
  try {
    track = await this.getTrack(url, type);
  } catch (e) {
    PrintError(MsgType.ERROR_CREATING_AUDIO, e.stack.toString());
  }
  if (track !== null) {
    subscription.enqueue(track);
  }
};

Audio.playImmediately = async function ([type, options, url], guild) {
  if (!guild) return;
  const subscription = this.getSubscription(guild);
  if (!subscription) return;
  if (typeof options.volume !== "undefined")
    this.setVolume(options.volume, guild);
  if (typeof options.bitrate !== "undefined")
    subscription.bitrate = options.bitrate;
  let track = null;
  try {
    track = await this.getTrack(url, type);
  } catch (e) {
    PrintError(MsgType.ERROR_CREATING_AUDIO, e.stack.toString());
  }
  if (track !== null) {
    subscription.enqueue(track, true);
  }
  subscription.audioPlayer.stop(true);
};

Audio.clearQueue = function (cache) {
  if (!cache.server) return;
  const subscription = this.getSubscription(cache.server);
  if (!subscription) return;
  subscription.queue = [];
};

Audio.getTrack = async function (url, type) {
  switch (type) {
    case "file":
      return new this.BasicTrack({ url: Actions.getLocalFile(url) });
    case "url":
      return new this.BasicTrack({ url });
    case "yt":
      return this.Track.from(url);
  }
};

};
