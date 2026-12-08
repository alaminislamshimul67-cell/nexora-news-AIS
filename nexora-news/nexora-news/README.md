# NEXORA NEWS – SHIMUL

A free, installable news PWA (Android + Windows) with real headlines, images, sources and dates.

- **Frontend:** static site (HTML/CSS/JS) hosted on **GitHub Pages**
- **News data:** **GitHub Actions** fetches public RSS feeds every 30 minutes and writes `data/news.json`
- **Push alerts (work with the app closed):** **OneSignal free plan** – the same Action sends a push when new breaking stories appear
- **No paid API, no subscription, no credit card. No sample or fake headlines** – if the feed is empty the app says so.

Categories: Latest · World · Bangladesh · Technology · Science & Discoveries · Business · Health

## Files

| Path | Purpose |
|---|---|
| `index.html`, `styles.css`, `app.js` | The app (search, filters, saved stories, share, settings, install, alerts) |
| `config.js` | **Put your OneSignal App ID here** |
| `sw.js`, `manifest.webmanifest`, `icons/` | PWA install, offline shell, background push |
| `scripts/feeds.mjs` | The list of RSS sources (edit to add/remove) |
| `scripts/fetch-news.mjs` | Fetch, dedupe, write `data/news.json`, send breaking push |
| `scripts/lib/*.mjs` | Dependency-free RSS parser and breaking-news logic |
| `scripts/test.mjs` | Unit tests (`node scripts/test.mjs`) |
| `.github/workflows/update-news.yml` | Runs every 30 minutes |
| `tools/make-icons.mjs` | Regenerates the PNG icons |

## Quick start

See **[SETUP.md](SETUP.md)** – about 15 minutes, all free.
