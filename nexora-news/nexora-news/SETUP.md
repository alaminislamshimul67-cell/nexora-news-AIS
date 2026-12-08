# Setup (all free, no credit card)

## 1. Put the code on GitHub
1. Create a free GitHub account → **New repository** → name it `nexora-news` → **Public**.
2. Upload every file from this folder (drag & drop works), keeping the folder structure. Make sure the hidden `.github/workflows/update-news.yml` file is uploaded too. Or with git: `git init && git add -A && git commit -m init && git remote add origin <url> && git push -u origin main`.

## 2. Turn on the news updates
1. Repo → **Settings → Actions → General → Workflow permissions** → choose **Read and write permissions** → Save.
2. Repo → **Actions** tab → enable workflows if asked → open **Update news** → **Run workflow**.
3. When it finishes (green), open the run log. Each feed shows `OK` or `FAIL`. A new `data/news.json` appears in the repo. It then re-runs automatically every 30 minutes.

## 3. Publish the app
Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → Save.
Your app is at `https://YOUR-USERNAME.github.io/nexora-news/` (takes 1–2 minutes the first time).

## 4. Turn on push notifications (OneSignal free plan)
1. Sign up at onesignal.com (free, no card) → **New App** → name `NEXORA NEWS` → **Web**.
2. Choose **Typical Site** (Custom Code). Site Name `NEXORA NEWS`, Site URL `https://YOUR-USERNAME.github.io/nexora-news` (no trailing slash). Turn on Auto Resubscribe. Default icon URL: `https://YOUR-USERNAME.github.io/nexora-news/icons/icon-192.png`. Save.
3. When asked to download/host SDK files, skip it – the app already includes the OneSignal worker inside `sw.js`.
4. Copy your **App ID** (Settings → Keys & IDs) and edit `config.js`: `ONESIGNAL_APP_ID: "your-app-id"`. Commit.
5. In OneSignal → Keys & IDs copy the **REST API Key**.
6. GitHub repo → **Settings → Secrets and variables → Actions**:
   - **Variables** tab → New variable `ONESIGNAL_APP_ID` = your App ID
   - **Secrets** tab → New secret `ONESIGNAL_REST_API_KEY` = your REST API key

## 5. Install and test on your devices
- **Android (Chrome):** open the site → ⋮ menu → **Install app**. Open the app → bell icon → **Enable alerts** → Allow.
- **Windows (Chrome/Edge):** open the site → install icon in the address bar. Bell icon → **Enable alerts** → Allow.
- Settings → **Send test alert** checks that this device can display notifications.
- OneSignal dashboard → **Audience → Subscriptions** should list your device. Use **Messages → New Push** to send yourself a real test while the app is **closed**.
- Real breaking alerts: after the first run, the Action sends a push when a new story from the last 3 hours has a breaking keyword (breaking, urgent, earthquake, tsunami, explosion, airstrike, coup, death toll, ceasefire, evacuation, etc.). Max 2 per run, at least 20 minutes apart, never on the very first run. Edit `BREAKING_RE` in `scripts/lib/news.mjs` to tune it.

## Notes and limits
- GitHub schedules can run a few minutes late. A public repo's scheduled workflows are paused after 60 days with no repository activity; if that happens, re-enable it in the Actions tab.
- The repo gets a small commit about every 30 minutes when news changes. That is normal.
- Android: if alerts are delayed, disable battery optimization for Chrome. Windows: turn off Focus Assist / Do Not Disturb.
- Each headline links to the publisher. Some feeds (Google News fallback) have no image, so a branded placeholder is shown.
- Add or remove sources in `scripts/feeds.mjs`. The Action never overwrites `news.json` if every feed fails.
- Run tests locally: `node scripts/test.mjs` (Node 18+). Preview locally: `npx serve .` after running `node scripts/fetch-news.mjs`.
