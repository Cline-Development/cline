# Cline

**An Advanced AI-Powered Multipurpose Discord Bot** — Developed by **Cline Development**.

Built on `discord.js` v14 with a clean Components V2 interface, PostgreSQL persistence via Sequelize, Lavalink v4 music via Poru, and multi-language localization.

- **Website:** Coming Soon
- **Documentation:** Coming Soon
- **Support Server:** https://discord.gg/gcBzazgEUv

---

## Features

- **Security & Antinuke:** Antinuke, antiraid, lockdown, permission guard, automod, audit logging, purge, snipe, and warnings with proof images.
- **AI-Powered Capabilities:** AI chat with configurable providers (`GEMINI_API_KEY`, `GROQ_API_KEY`, `CEREBRAS_API_KEY`, `OPENROUTER_API_KEY`, `NAVY_API_KEY`), image generation, text-to-speech, and background removal.
- **Music System:** Lavalink v4 playback through Poru with queue management, filters, playlists, favorites, autoplay, 24/7 stay mode, and lyrics.
- **Moderation & Server Management:** Tickets with panels and transcripts, verification, welcome and farewell cards, autoroles, reaction/button roles, stat counters, voicemaster, and server snapshots.
- **Community & Economy:** Levels and rank cards, profiles, giveaways, birthdays, confessions, bump reminders, family system, economy, stocks, games, reminders, todo, and leaderboards.
- **Lookups & Feeds:** Instagram, TikTok, Twitter, Reddit, YouTube, Twitch, GitHub, Pinterest, and more.
- **Localization:** 13 languages selectable per user/server.

---

## Requirements

- **Node.js** 20 or newer
- **PostgreSQL** 13 or newer
- **Lavalink v4** server (optional, required for music)

---

## Installation

```bash
npm install
cp .env.example .env
```

Fill in `.env` (or set the variables in your hosting panel, such as Pterodactyl), then start the bot:

```bash
npm start
```

Database tables are synchronized automatically on startup.

---

## Environment Configuration

### Required

| Variable | Description |
|---|---|
| `BOT_TOKEN` | Bot token from the Discord Developer Portal |
| `CLIENT_ID` | Discord Application ID |
| `OWNER_ID` | Bot owner's Discord user ID |
| `DATABASE_URL` | PostgreSQL connection string |

### General & Branding

| Variable | Description |
|---|---|
| `BOT_NAME` | Display name (`Cline` by default) |
| `PREFIX` | Default text command prefix (`,` if empty) |
| `STATUS` | Bot presence status (`online`, `idle`, `dnd`, `invisible`) |
| `ACTIVITY_TEXT` | Default presence activity text (`{prefix}` supported) |
| `SUPPORT_SERVER` | Support server invite link |
| `WEBSITE` | Website URL |
| `HELP_BANNER` | Direct image URL for the help menu banner |

### Lavalink Music Configuration

| Variable | Description |
|---|---|
| `LAVALINK_HOSTS` | Comma-separated Lavalink hostnames (leave empty to disable music) |
| `LAVALINK_PORTS` | Comma-separated Lavalink ports (e.g. `443`) |
| `LAVALINK_PASSWORDS` | Comma-separated Lavalink passwords |
| `LAVALINK_SECURES` | Comma-separated TLS flags (`true` or `false`) |
| `LAVALINK_NODE1_NAME` | Optional single-node name |
| `LAVALINK_NODE1_HOST` | Optional single-node host (used if `LAVALINK_HOSTS` is empty) |
| `LAVALINK_NODE1_PORT` | Optional single-node port |
| `LAVALINK_NODE1_PASSWORD` | Optional single-node password |
| `LAVALINK_NODE1_SECURE` | Optional single-node TLS flag (`true` or `false`) |
| `MUSIC_DEFAULT_PLATFORM` | `spsearch` (requires LavaSrc) or `ytsearch` |

See [.env.example](.env.example) for all optional AI, media, social, and logging variables.

---

## Checks

```bash
npm run check:i18n
npm run test:i18n
```

---

**Cline | Developed by Cline Development**
