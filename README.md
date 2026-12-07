# DBM-Reborn

Discord Bot Maker fork for **discord.js v14** — mods, editor overlay, project convert/sync, and Steam installer.

- Docs: [dbm-reborn.gitbook.io/docs](https://dbm-reborn.gitbook.io/docs/)
- Site: [dbm.t0kyoo.fr](https://dbm.t0kyoo.fr)
- Discord: [discord.gg/WFrGFGwK5J](https://discord.gg/WFrGFGwK5J)
- Version: **4.0.0-reborn.1**

## Requirements

- [Discord Bot Maker](https://store.steampowered.com/app/450220/Discord_Bot_Maker/) (Steam)
- Windows
- Node.js for running bots (project folder)

## Install (recommended)

1. Close Discord Bot Maker completely.
2. Download **`DBM-Reborn-Setup-*.exe`** from [Releases](https://github.com/ItzT0kyooFR/DBM-Reborn/releases).
3. Run as administrator, keep **Backup** checked, point at your Steam DBM folder if asked.
4. Relaunch DBM.

The installer patches the Steam editor (`resources/app/html`, themes, translations) and installs Reborn `actions` / `events` / `extensions` into the DBM root.

## After install

| Situation | What happens |
|-----------|----------------|
| **New project** | No convert dialog. Template already marked Reborn. |
| **Legacy project** | After the editor finishes loading: Convert / Open anyway / Cancel. Convert syncs the pack and removes obsolete vanilla files not shipped with Reborn. |
| **Already Reborn** | Quiet; optional background repair if files are missing. |

Manual sync: **Tools → Sync Reborn Pack** (or GitHub Update for release zips).

> Music bots (`"is-music-bot": true` in `package.json`): audio actions are kept on cleanup. Default Reborn bots use a stub + `disable_audio`.

## Repository layout

```text
bot/          Runtime pack (actions, events, extensions, bot.js, bot_audio.js)
dbm/          Editor overlay (html, themes, translations, blank bot template)
```

Installer / Inno sources are **not** published here. Only Release assets ship the Setup executable.

## Tools → GitHub Update

Release assets expected by the editor Tools panel:

| Asset | Purpose |
|-------|---------|
| `DBM-Reborn-bot-<version>.zip` | actions / events / extensions / bot.js |
| `DBM-Reborn-dbm-<version>.zip` | html / themes / translations overlay |
| `DBM-Reborn-Setup-<version>.exe` | Full Steam patch (manual download) |

## Convert / migrate notes

- Source of truth: project `data/reborn.json` (not `settings.json` alone).
- Sync is incremental (manifest + sha1) and async so the editor does not freeze at 100%.
- Files outside the Reborn pack (old Audio Control, legacy embeds, etc.) are removed on Convert unless music-bot mode applies.
- After Convert: update any commands that still reference removed actions; run `npm install` in the project if dependencies changed.

## License

MIT — see [LICENSE](LICENSE).

Copyright (c) 2026 ItzT0kyooFR, Shadow.
