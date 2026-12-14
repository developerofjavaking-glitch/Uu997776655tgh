<div align="center">

<img src="docs/assets/hero-banner.svg" alt="Boom-Stik-Bot — Telegram Sticker, Video & Custom Emoji Studio" width="100%" />

# Boom-Stik-Bot

**Telegram Sticker, Video & Custom Emoji Studio with a Live Web Control Panel**

Create regular sticker packs, animated VP9 video packs, TGS Lottie packs, and 100×100 custom emoji grids — or launch your own hosted bot instance from a `@BotFather` token in seconds on port `3000`.

[![Node.js](https://img.shields.io/badge/Node.js-LTS-16A34A?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Telegraf](https://img.shields.io/badge/Telegram-Telegraf_3.40-2563EB?style=flat-square&logo=telegram&logoColor=white)](https://github.com/telegraf/telegraf)
[![FFmpeg VP9](https://img.shields.io/badge/Video-FFmpeg_VP9_Alpha-0EA5E9?style=flat-square&logo=ffmpeg&logoColor=white)](https://ffmpeg.org/)
[![Sharp](https://img.shields.io/badge/Images-Sharp_EXIF_%26_Mosaic-10B981?style=flat-square)](https://sharp.pixelplumbing.com/)
[![License](https://img.shields.io/badge/License-PolyForm_Noncommercial-475569?style=flat-square)](LICENSE)

</div>

---

## Live Pipeline & Feature Demos

### 4-Stage Sticker Conversion Architecture

<img src="docs/assets/pipeline-flow.svg" alt="Boom-Stik-Bot 4-Stage Media Pipeline Architecture" width="100%" />

### Interactive Transcoding, Mosaic Splitting & Round Video Notes

| Video, GIF, APNG & Animated WebP Pipeline | `/mosaic` Splitter & `/frame` / `/round` Studio |
| :---: | :---: |
| <img src="docs/assets/sticker-pipeline-demo.gif" alt="Live Video, GIF, EXIF Photo and Animated WebP Conversion Pipeline" width="100%" /> | <img src="docs/assets/mosaic-round-demo.gif" alt="Mosaic Grid Splitter and Frame/Round Video Note Studio" width="100%" /> |

---

## Core Capabilities

- **All-Format Media Pipeline**:
  - **Video & GIFs (`MP4`, `WebM`, `GIF`, `APNG`, Animated `WebP`)**: Auto-sniffed by magic bytes, converted via `libvpx-vp9` with alpha preservation, duration clamped to `<= 2.88s`, and dynamically bitrate-capped below Telegram's `256 KB` (stickers) / `64 KB` (custom emoji) ceilings.
  - **Static Photos & EXIF Normalization**: Automatic EXIF orientation rotation before scaling (`512px` longest side for stickers, `100×100` contain for custom emoji) and before `/mosaic` cropping.
  - **TGS Lottie Stickers**: Canvas retargeting to `512×512` and automatic static-keyframe repair when Telegram rejects an animation.
- **Mosaic Splitter (`/mosaic`)**: Splits photos into multi-tile `100×100` custom emoji grids with live grid preview overlays and 1-tap rollback undo.
- **Frame & Video Note Tools (`/frame`, `/round`)**: Applies `square`, `lite`, `medium`, `rounded`, or `circle` alpha masks to pack items, or produces `384×384` H.264 circular video notes.
- **Built-in Web Control Studio (`http://localhost:3000`)**:
  - Launch, verify, stop, restart, or switch your `@BotFather` bot without editing config files.
  - Real-time Server-Sent Events (`SSE`) log terminal with level filters (`All`, `Updates`, `Warn/Err`), search, pause, and auto-scroll.
  - Light & Dark themes + English / Bengali (`en` / `bn`) interface localization.
  - Built-in **Studio & Media** tab showcasing the pipeline SVG, animated demos, and all 14 compiled Telegram menu banners.
- **Zero-Dependency Local Fallback**: Boots seamlessly without MongoDB or Redis using an atomic snapshotted in-memory DB (`.data/`) and local FFmpeg conversion queues (`convertQueue`, `videoNoteQueue`).
- **Co-Editing, Catalog & Localization**: Share co-edit passcodes, browse/publish to the public catalog, inline search (including Tenor GIFs), Telegram Stars boosts, and 17 built-in bot locales.

---

## Compiled Bot Menu Banners

All 14 Telegram interface banners live in `banners/dist/*.png`, are cached in RAM keyed by file `mtime`, and can be browsed directly inside the Web Control Studio (`Studio & Media`).

| Welcome (`/start`) | Pack Manager (`/packs`) | Mosaic Studio (`/mosaic`) |
| :---: | :---: | :---: |
| <img src="banners/dist/welcome.png" alt="Welcome Banner" width="280" /> | <img src="banners/dist/packs.png" alt="Packs Banner" width="280" /> | <img src="banners/dist/mosaic.png" alt="Mosaic Banner" width="280" /> |
| **New Pack (`/new`)** | **Custom Emoji** | **Public Catalog (`/catalog`)** |
| <img src="banners/dist/new-pack.png" alt="New Pack Banner" width="280" /> | <img src="banners/dist/emoji.png" alt="Emoji Banner" width="280" /> | <img src="banners/dist/catalog.png" alt="Catalog Banner" width="280" /> |

---

## Bot Commands

| Command | Scope | Description |
| :--- | :--- | :--- |
| `/start` | Private · Group | Opens the welcome banner, active pack shortcut, and main menu |
| `/new` | Private | Guided wizard to create regular sticker, custom emoji, or inline packs |
| `/packs` | Private · Group | Switch packs, rename, hide, boost, share co-edit links, or restore |
| `/mosaic` | Private | Split any image into a multi-tile custom emoji mosaic grid |
| `/frame` | Private | Choose `square`, `lite`, `medium`, `rounded`, or `circle` sticker masks |
| `/round` | Private | Convert videos, GIFs, or animated WebP into 384px circular video notes |
| `/clear` | Private | Remove backgrounds from sent photos (requires Redis `removebg` worker) |
| `/original` | Private | Download the original source file behind any Telegram sticker |
| `/catalog` | Private | Browse or publish packs in the public community catalog |
| `/lang` | Private | Switch per-user bot interface across 17 languages |
| `/donate` | Private | Purchase pack boost credits via Telegram Stars |
| `/ss` | Group | Reply to any image, GIF, video, or sticker to add it to the group pack |

---

## Quick Start

### 1. Run Directly with Node.js (Zero External DB Required)

```bash
git clone <repo-url>
cd Boom-Stik-Bot
cp .env.example .env
cp config.example.json config.json
npm install
npm start
```

Open **`http://localhost:3000`** in your browser, paste your `@BotFather` token, click **Verify**, and click **Host & Launch Bot**.

### 2. Run with Docker Compose (Full Production Stack)

```bash
cp .env.example .env
cp config.example.json config.json
# Set BOT_TOKEN, MONGODB_URI, REDIS_HOST, etc. in .env
docker compose up -d
```

> Webhook mode enables automatically when `BOT_DOMAIN` is set in `.env`. Otherwise the bot uses long polling with a `409` conflict guard and exponential-backoff auto-reconnect.

---

## Configuration

| File | Purpose |
| :--- | :--- |
| `.env` | Runtime secrets & integrations (`BOT_TOKEN`, `MONGODB_URI`, `REDIS_HOST`, `TELEGRAM_API_ID`, `TELEGRAM_API_HASH`, `TENOR_KEY`, `BOT_DOMAIN`, `APP_PORT`) |
| `config.json` | Non-secret app metadata (admin ID, log chat ID, sticker/emoji link prefixes, catalog URLs) |
| `.data/` | Auto-managed persistent local JSON snapshot (`bot-config.json`, `db-<id>.json`) when running without `MONGODB_URI` |

---

## Development & Verification Scripts

```bash
npm start               # Start bot + Web Control Studio on port 3000
npm test                # Run full unit & media-pipeline test suite (scripts/test-*.js)
npm run lint            # Run ESLint (standard style) across all files
npm run lint:fix        # Auto-fix ESLint formatting issues
npm run banners:build   # Rebuild PNG banners in banners/dist/ from HTML templates
```

---

## Tech Stack

- **Bot & MTProto**: [`telegraf`](https://github.com/telegraf/telegraf) (Bot API), [`telegram`](https://github.com/gram-js/gramjs) (MTProto owner lookup), `telegraf-i18n`
- **Media Engine**: [`sharp`](https://sharp.pixelplumbing.com/) (EXIF auto-orient, PNG/WebP encoding, mosaic slicing) + `ffmpeg` / `ffprobe` (`libvpx-vp9` alpha WebM & H.264 video notes)
- **Data & Queues**: `mongoose` (MongoDB + automatic snapshotted in-memory fallback) & `bull` (Redis workers + local FFmpeg in-process queue fallback)
- **Web Control Studio**: Native Node `http` server + SSE (`/api/logs/stream`) + vanilla ES6 UI with Light/Dark theme support

## License

[PolyForm Noncommercial 1.0.0](LICENSE). Free for personal, research, educational, and nonprofit use. For commercial licensing inquiries, contact [@LyoSU](https://t.me/LyoSU).
