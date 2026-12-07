//---------------------------------------------------------------------
// Credits
//---------------------------------------------------------------------
// Originally created by Shadow (DBM-POLAND / DBM-v14).
// https://github.com/shadoow051
//
// Edited for DBM-Reborn by ItzT0kyooFR.
// Thanks to Shadow for the original work this module is based on.
//---------------------------------------------------------------------

module.exports = {
  name: "File Watcher",
  displayName: "File Watch Event",
  isEvent: true,

  meta: {
    version: "4.0.0",
    modVersion: "1.0.1",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/events/file_watcher_EVT.js",
  },
  fields: [
    "Directory to Watch (Relative to bot directory)",
    "Variable Name for Filename",
  ],

  mod(DBM) {
    const { Bot, Actions } = DBM;
    const fs = require("fs");
    const path = require("path");
    DBM.Events = DBM.Events || {};
    const fileWatcher = { watchers: {}, debounce: {} };
    DBM.Events.fileWatcher = fileWatcher;
    const DEBOUNCE_MS = 300;

    fileWatcher.setupWatchers = function setupWatchers() {
      if (!Bot.$evts["File Watcher"]) return;

      for (const event of Bot.$evts["File Watcher"]) {
        try {
          if (!event.temp || !event.temp2) continue;
          const eventName = event.name;
          const watchDir = path.resolve(__dirname, "..", event.temp);
          const variableName = event.temp2;

          if (!fs.existsSync(watchDir)) {
            console.error(`[File Watcher] Directory not found: ${watchDir}`);
            continue;
          }

          const watcher = fs.watch(watchDir, (eventType, filename) => {
            if (!filename) return;
            if (eventType !== "rename" && eventType !== "change") return;
            const key = `${eventName}:${filename}`;
            clearTimeout(fileWatcher.debounce[key]);
            fileWatcher.debounce[key] = setTimeout(() => {
              const payload = {};
              payload[variableName] = filename;
              Actions.invokeEvent(event, null, payload);
            }, DEBOUNCE_MS);
          });

          fileWatcher.watchers[eventName] = watcher;
          console.log(
            `[File Watcher] Event '${eventName}' watching '${watchDir}'.`,
          );
        } catch (error) {
          console.error(`[File Watcher] ${error}`);
        }
      }
    };

    const { onReady } = DBM.Bot;
    DBM.Bot.onReady = function fileWatcherOnReady(...params) {
      fileWatcher.setupWatchers();
      onReady.apply(this, params);
    };
  },
};
