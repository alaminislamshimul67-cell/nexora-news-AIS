// Fetches all feeds, writes data/news.json, and sends breaking-news push alerts via OneSignal (free plan).
// Run:  node scripts/fetch-news.mjs      (Node 18+, no dependencies)
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { FEEDS, MAX_AGE_DAYS } from './feeds.mjs';
import { parseFeed } from './lib/rss.mjs';
import { normalizeItem, dedupe, pickNotifications, buildPushPayload } from './lib/news.mjs';

const DATA = new URL('../data/', import.meta.url);
const NEWS_FILE = new URL('news.json', DATA);
const STATE_FILE = new URL('state.json', DATA);
const PER_FEED = 20;
const PER_CATEGORY = 60;

const APP_ID = process.env.ONESIGNAL_APP_ID || '';
const REST_KEY = process.env.ONESIGNAL_REST_API_KEY || '';
const SITE_URL = process.env.SITE_URL || 'https://example.github.io/nexora-news/';

const readJson = async (f, fallback) => { try { return JSON.parse(await readFile(f, 'utf8')); } catch { return fallback; } };

async function fetchFeed(feed) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  const status = { source: feed.source, category: feed.category, url: feed.url, ok: false, count: 0 };
  try {
    const res = await fetch(feed.url, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; NexoraNewsBot/1.0)', accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = parseFeed(await res.text());
    if (!parsed.length) throw new Error('no items found');
    const now = Date.now();
    const maxAge = (MAX_AGE_DAYS[feed.category] || 7) * 864e5;
    const items = parsed.map((r) => normalizeItem(r, feed, now)).filter(Boolean)
      .filter((i) => now - Date.parse(i.publishedAt) < maxAge)
      .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
      .slice(0, feed.max || PER_FEED);
    status.ok = true;
    status.count = items.length;
    return { items, status };
  } catch (e) {
    status.error = e.name === 'AbortError' ? 'timeout' : String(e.message || e);
    return { items: [], status };
  } finally { clearTimeout(timer); }
}

async function pool(list, n, fn) {
  const out = new Array(list.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) { const k = i++; out[k] = await fn(list[k]); } }));
  return out;
}

async function sendPush(item) {
  const res = await fetch('https://api.onesignal.com/notifications?c=push', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Key ${REST_KEY}` },
    body: JSON.stringify(buildPushPayload(item, APP_ID, SITE_URL)),
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`OneSignal HTTP ${res.status}: ${body.slice(0, 300)}`);
  return body;
}

const results = await pool(FEEDS, 8, fetchFeed);
const feedStatus = results.map((r) => r.status);
const ok = feedStatus.filter((s) => s.ok).length;
feedStatus.forEach((s) => console.log(`${s.ok ? 'OK  ' : 'FAIL'} [${s.category}] ${s.source} ${s.ok ? s.count + ' items' : '- ' + s.error}`));

// Category order decides which copy of a duplicate story wins.
let all = dedupe(results.flatMap((r) => r.items).sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)));
const perCat = {};
all = all.filter((i) => (perCat[i.category] = (perCat[i.category] || 0) + 1) <= PER_CATEGORY);

if (ok === 0 || all.length < 15) {
  console.error(`Refusing to overwrite news.json: only ${ok} feeds OK and ${all.length} items.`);
  process.exit(1);
}

await mkdir(DATA, { recursive: true });
const prev = await readJson(NEWS_FILE, { items: [] });
const prevIds = new Set((prev.items || []).map((i) => i.id));
const state = await readJson(STATE_FILE, { sent: [], lastSentAt: null });

// Breaking-news push
const picks = pickNotifications(all, prevIds, state);
if (picks.length && APP_ID && REST_KEY) {
  for (const item of picks) {
    try {
      await sendPush(item);
      state.sent = [item.id, ...(state.sent || [])].slice(0, 300);
      state.lastSentAt = new Date().toISOString();
      console.log('PUSH sent:', item.title);
    } catch (e) { console.error('PUSH failed:', e.message); }
  }
} else if (picks.length) {
  console.log(`${picks.length} breaking stories found, push skipped (ONESIGNAL_APP_ID / ONESIGNAL_REST_API_KEY not set).`);
} else {
  console.log('No new breaking stories to push this run.');
}

await writeFile(NEWS_FILE, JSON.stringify({ generatedAt: new Date().toISOString(), count: all.length, feeds: feedStatus.map(({ source, category, ok, count, error }) => ({ source, category, ok, count, ...(error ? { error } : {}) })), items: all }));
await writeFile(STATE_FILE, JSON.stringify(state));
console.log(`Wrote ${all.length} stories from ${ok}/${FEEDS.length} feeds.`);
