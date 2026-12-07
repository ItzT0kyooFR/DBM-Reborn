//---------------------------------------------------------------------
// Credits
//---------------------------------------------------------------------
// Created for DBM-Reborn by ItzT0kyooFR.
// https://github.com/ItzT0kyooFR
//---------------------------------------------------------------------

module.exports = {
  name: "Disable Audio",

  author: "ItzT0kyooFR",
  help: "https://dbm.t0kyoo.fr",
  authorUrl: "https://github.com/ItzT0kyooFR",
  downloadUrl:
    "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/extensions/disable_audio.js",

  mod(DBM) {
    let musicBot = false;
    try {
      musicBot = require("../package.json")["is-music-bot"] === true;
    } catch {
      /* ignore */
    }
    if (musicBot) return;

    const noop = () => {};
    const noopAsync = async () => {};

    const Audio = (DBM.Audio = {
    disabled: true,
    voice: null,
    davey: null,
    youtubei: null,
    youtubeiClient: null,
    ytdl: null,
    ytpl: null,
    inlineVolume: false,
    subscriptions: new Map(),
    Type: {
      File: "file",
      URL: "url",
      YouTube: "yt",
      Spotify: "spotify",
    },
    Subscription: class {
      constructor() {
        this.queue = [];
        this.history = [];
        this.volume = 0.5;
        this.bitrate = 96;
        this.voiceConnection = { destroy: noop };
        this.audioPlayer = { stop: noop, pause: noop, unpause: noop, state: {} };
      }
      enqueue() {}
      stop() {}
      processQueue() {}
    },
    Track: class {
      static async from() {
        return null;
      }
      async createAudioResource() {
        return null;
      }
    },
    BasicTrack: class {
      createAudioResource() {
        return null;
      }
    },
    connectToVoice: noop,
    getSubscription: () => null,
    disconnectFromVoice: noop,
    setVolume: noop,
    pause: noop,
    unpause: noop,
    stop: noop,
    skip: noop,
    previous: noopAsync,
    setBitrate: noop,
    addAudio: noopAsync,
    addToQueue: noopAsync,
    playImmediately: noopAsync,
    clearQueue: noop,
    getTrack: noopAsync,
    });

    Object.freeze(Audio.Type);
  },
};