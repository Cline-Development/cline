# Cline — Complete Documentation

**An Advanced AI-Powered Multipurpose Discord Bot**  
Developed by **Cline Development**

- **Website:** Coming Soon
- **Support Server:** https://discord.gg/gcBzazgEUv
- **License:** ISC (`LICENSE`)

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Complete Feature Documentation](#2-complete-feature-documentation)
3. [Complete Command Reference](#3-complete-command-reference)
4. [Installation & Setup Guide](#4-installation--setup-guide)
5. [Environment Variable Reference](#5-environment-variable-reference)
6. [Database Documentation](#6-database-documentation)
7. [AI Provider Documentation](#7-ai-provider-documentation)
8. [Music & Lavalink Documentation](#8-music--lavalink-documentation)
9. [Troubleshooting](#9-troubleshooting)
10. [Privacy Policy](#10-privacy-policy)
11. [Terms of Service](#11-terms-of-service)
12. [Premium & Payment Documentation](#12-premium--payment-documentation)
13. [Developer & Contribution Documentation](#13-developer--contribution-documentation)

---

## 1. Project Overview

**Cline** is a multipurpose Discord bot built on **Node.js (>= 20)** and **discord.js v14** (`^14.26.0`), using **PostgreSQL** via **Sequelize** (`^6.37.7`) and **pg** (`^8.20.0`), **Poru** (`^5.3.0`) for Lavalink v4 music playback, and **@napi-rs/canvas** / **canvafy** for image generation (rank cards, welcome/farewell banners, ship cards, music cards).

- **Entry point:** `src/bootstrap.js`
- **Configuration loader:** `src/settings/index.js`
- **Command architecture:**
  - `src/modules/dual/` — Hybrid/dual commands (slash + prefix)
  - `src/modules/interactions/` — Slash-only commands
  - `src/modules/text/` — Prefix-only commands (including `src/modules/text/owner/` for `OWNER_ID`)

---

## 2. Complete Feature Documentation

- **Security & Antinuke:** Antinuke (`antinuke`), Antiraid (`antiraid`), Lockdown (`lockdown`), Permission Guard (`permguard`), Automod (`automod`), Honeypot (`honeypot`), Verification (`verify`), Jail (`jail`).
- **Moderation:** Ban, Kick, Timeout, Warn (with proof images), Purge, Unban, Snipe, Audit/Mod Logging.
- **AI Capabilities:** AI Chat (`ai`), Image Generation (`generate`), Image Analysis (`ai analyse`), Translation, Summarization, Text-to-Speech.
- **Music & Lavalink:** Play, Pause, Resume, Skip, Back, Stop, Disconnect, Queue, Shuffle, Volume, Loop, Seek, Filters, Autoplay, Lyrics, Playlists, 24/7 (`247`).
- **Community & Server Management:** Welcome & Farewell cards, Autorole (`autorole` / `ar`), AutoReact (`autoreact` / `autoreactions`), Reaction Roles, Button Roles, Tickets (panels, claiming, transcripts, ratings), Giveaways, Birthdays, Confessions, Stat Counters, Bump Reminders, VoiceMaster, Server Snapshots.
- **Economy, Levels & Fun:** Economy, Stocks, Casino/Games, Family, Levels & Rank Cards, Profiles, Reminders, Todo, Leaderboards.
- **Social Lookups & Feeds:** Instagram, TikTok, Twitter, Reddit, YouTube, Twitch, GitHub, Pinterest, Steam, Minecraft, Wikipedia.
- **Premium:** Server Premium, User Premium, Branding Premium, Free Trials (`premium`).
- **Localization:** 13 languages selectable per user/server (`tools/check-i18n.js`).

---

## 3. Complete Command Reference

> **Note:** Commands are organized in `src/modules/dual/`, `src/modules/interactions/`, and `src/modules/text/`. Default prefix is `,` (configurable per server or via `PREFIX` in `.env`).

### Key Commands & Subcommands

- **Autorole (Prefix):** `autorole` (alias: `ar`)
  - `ar humans <@role>` / `ar bots <@role>`
  - `ar humans remove <@role>`
  - `ar list` / `ar reset`
  - **Permissions:** Manage Roles (user & bot).
- **AutoReact (Dual):** `autoreact` (alias: `autoreactions`), `/autoreact`
  - Subcommands: `add`, `remove`, `list`, `reset`.
- **Presence (Owner-Only Prefix):** `presence`
  - `presence` — Show current status, activity, and rotation.
  - `presence <playing|watching|listening|competing> <text>`
  - `presence custom <text|clear>`
  - `presence status <online|idle|dnd|invisible>`
  - `presence reset`
  - `presence rotation <on|off|add|remove|list|interval>`
  - **Permissions:** `OWNER_ID` only.
- **Premium (Dual):** `premium`, `/premium`
  - View plans, status, and start server trial (`premium trial`).
- **Music (Dual):** `play`, `pause`, `resume`, `skip`, `back`, `stop`, `disconnect`, `queue`, `shuffle`, `volume`, `loop`, `seek`, `autoplay`, `lyrics`, `playlist`, `247`.
- **Moderation & Security:** `ban`, `kick`, `timeout`, `warn`, `purge`, `unban`, `jail`, `lockdown`, `antinuke`, `antiraid`, `automod`, `verify`, `ticket`.

---

## 4. Installation & Setup Guide

1. **Prerequisites:** Node.js `>= 20`, PostgreSQL `>= 13`, and a Lavalink v4 server (optional, for music).
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   Fill in `BOT_TOKEN`, `CLIENT_ID`, `OWNER_ID`, and `DATABASE_URL`.
4. **Discord Developer Portal:**
   - Enable **Public Bot** and **Guild Install** (`bot` + `applications.commands` scopes).
   - Enable Privileged Gateway Intents: **Presence Intent**, **Server Members Intent**, **Message Content Intent**.
5. **Start the bot:**
   ```bash
   npm start
   ```
   (For Pterodactyl panels, set variables in the Startup/Environment tab; note that panel variables override `.env`.)

---

## 5. Environment Variable Reference

| Variable | Required | Purpose |
|---|---|---|
| `BOT_TOKEN` | Yes | Discord Bot Token |
| `CLIENT_ID` | Yes | Discord Application ID |
| `OWNER_ID` | Yes | Bot Owner Discord User ID |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `BOT_NAME` | No | Display name (default: `Cline`) |
| `PREFIX` | No | Default prefix (default: `,`) |
| `STATUS` | No | Presence status (`online`, `idle`, `dnd`, `invisible`) |
| `ACTIVITY_TEXT` | No | Default presence text (`{prefix}` supported) |
| `LAVALINK_HOSTS` | No | Comma-separated Lavalink hostnames |
| `LAVALINK_PORTS` | No | Comma-separated Lavalink ports (e.g. `443`) |
| `LAVALINK_PASSWORDS` | No | Comma-separated Lavalink passwords |
| `LAVALINK_SECURES` | No | Comma-separated TLS flags (`true` / `false`) |
| `LAVALINK_NODE1_NAME` / `HOST` / `PORT` / `PASSWORD` / `SECURE` | No | Single-node Lavalink configuration |
| `MUSIC_DEFAULT_PLATFORM` | No | `spsearch` or `ytsearch` |
| `GEMINI_API_KEY`, `GROQ_API_KEY`, `CEREBRAS_API_KEY`, `OPENROUTER_API_KEY`, `NAVY_API_KEY` | No | AI chat providers (tried in order) |
| `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `GENIUS_API_KEY`, `LASTFM_API_KEY`, `LASTFM_API_SECRET` | No | Music metadata & lyrics |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `POLLINATIONS_API_KEY`, `SARVAM_API_KEY`, `REMOVEBG_API_KEY` | No | Media & TTS tools |
| `SOCIALCRAWL_API_KEY`, `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET`, `SERPAPI_API_KEY`, `ABUSEIPDB_KEY` | No | Social feeds & lookups |

---

## 6. Database Documentation

- **Engine:** PostgreSQL via Sequelize (`src/database/sequelize.js`, `src/database/connection.js`).
- **Initialization:** Tables are synchronized automatically on startup (`sequelize.sync()`).
- **Schemas:** Located in `src/database/schemas/` (covering Guild settings, Automod, Antinuke, AutoRole, TicketPanel, Economy, Levels, Premium, UserLanguage, BotCustomization, etc.).

---

## 7. AI Provider Documentation

Configured in `src/settings/index.js` and `src/services/aiProvider.js`. Providers are tried in order: `GEMINI_API_KEY` → `GROQ_API_KEY` → `CEREBRAS_API_KEY` → `OPENROUTER_API_KEY` → `NAVY_API_KEY`. Missing keys skip that provider gracefully.

---

## 8. Music & Lavalink Documentation

- **Library:** Poru (`poru ^5.3.0`) connecting to Lavalink v4.
- **Safe example (`.env`):**
  ```env
  LAVALINK_HOSTS=lavalink.example.com
  LAVALINK_PORTS=443
  LAVALINK_PASSWORDS=your_password_here
  LAVALINK_SECURES=true
  ```
- **Diagnostics:** Startup logs display `Lavalink node "<name>" configured: <host>:<port> (secure=<true|false>)` without logging passwords.

---

## 9. Troubleshooting

- **Missing required env vars:** `[config] Missing required environment variable(s): ...` — Check `.env` or Pterodactyl Startup variables.
- **`ECONNREFUSED ...:2333`:** Verify `LAVALINK_PORTS` is set to `443` (or your node's port) in both `.env` and Pterodactyl Startup variables.
- **`ENOTFOUND` on database:** Verify `DATABASE_URL` and network connectivity.
- **`ar` runs AutoReact instead of Autorole:** Fixed in `src/modules/text/roles/autorole.js` (`aliases: ['ar']`) and `src/modules/dual/autoreact/autoreact.js` (`aliases: ['autoreactions']`).

---

## 10. Privacy Policy

*Requires Owner Confirmation before public release.*

1. **Information Collected:** Discord User IDs, Server (Guild) IDs, Channel IDs, Role IDs, command arguments, moderation/warning records, ticket transcripts/ratings, economy/level data, premium entitlements, and optional AI conversation history (when AI chat is used).
2. **Purpose & Use:** Strictly to provide bot features (moderation, tickets, economy, levels, music, AI responses, and localization).
3. **Storage:** Stored in the configured PostgreSQL database (`DATABASE_URL`) and local JSON state (`src/settings/presence.json` for owner presence).
4. **Third-Party Services:** AI prompts/images may be sent to configured AI providers (Gemini, Groq, Cerebras, OpenRouter, Navy, Cloudflare, Pollinations, Sarvam, RemoveBG); music queries are sent to the configured Lavalink node.
5. **Retention & Deletion:** Data persists until removed by server/bot administrators or database cleanup. *Requires Owner Confirmation for formal retention periods and deletion request contact.*
6. **Children's Privacy:** Cline is intended for users who meet Discord's minimum age requirements.
7. **Contact:** Coming Soon (*Requires Owner Confirmation*).

---

## 11. Terms of Service

*Requires Owner Confirmation before public release.*

1. **Acceptable Use:** Users and server owners must comply with Discord's Terms of Service and Community Guidelines.
2. **Prohibited Activities:** Abuse, spam, exploiting bugs, or attempting unauthorized access to owner-only commands.
3. **Availability:** Provided "as is" without uptime guarantees.
4. **Premium Services & Refunds:** *Requires Owner Confirmation* (payment/refund terms must be finalized by the bot owner).
5. **Termination:** Access may be suspended or terminated for abuse or policy violations.
6. **Limitation of Liability:** Cline Development is not liable for indirect or consequential damages arising from bot usage.
7. **Contact:** Coming Soon (*Requires Owner Confirmation*).

---

## 12. Premium & Payment Documentation

- **Plans:** Server Premium, User Premium, and Branding Premium (`src/services/premium/views.js`).
- **Trials:** Server owners can start a free trial via `premium trial` where eligible.
- **Payment Workflow:** Configured via optional `PREMIUM_URL`, `VOTE_URL`, `PREMIUM_PROMO`, and `PREMIUM_PAYMENTS` environment variables (no built-in automatic payment processor in source).

---

## 13. Developer & Contribution Documentation

- **Checks:**
  ```bash
  npm run check:i18n
  npm run test:i18n
  ```
- **License:** ISC License (`LICENSE`, `Copyright (c) 2026 Cline Development`).
