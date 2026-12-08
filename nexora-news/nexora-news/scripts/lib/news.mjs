import { createHash } from 'node:crypto';

// Words that make a headline "breaking". Used for the BREAKING badge and push alerts.
export const BREAKING_RE = /\b(breaking|urgent|just in|flash|earthquake|tsunami|explosion|airstrikes?|assassinat\w*|coup|state of emergency|death toll|plane crash|ceasefire|declares war|resigns?|evacuat\w+)\b/i;

export const canonicalUrl = (u) => {
  try {
    const x = new URL(u);
    x.hash = '';
    for (const k of [...x.searchParams.keys()]) if (/^(utm_|at_|ocid|cmp|ref|source$)/i.test(k)) x.searchParams.delete(k);
    return x.toString().replace(/\/$/, '');
  } catch { return u; }
};

export const makeId = (url) => createHash('sha1').update(canonicalUrl(url)).digest('hex').slice(0, 16);
const titleKey = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const upgradeBbc = (img) => img.replace(/(ichef\.bbci\.co\.uk\/[^?]*?)\/(?:240|320|480|624)\//, '$1/800/');

export function normalizeItem(raw, feed, now = Date.now()) {
  if (!raw.title || !raw.link) return null;
  let published = Date.parse(raw.date);
  if (Number.isNaN(published)) return null;
  if (published > now + 3600e3) published = now; // clamp bad future dates
  let title = raw.title;
  let source = feed.source;
  if (feed.googleNews && raw.itemSource) {
    source = raw.itemSource;
    const suffix = ` - ${raw.itemSource}`;
    if (title.endsWith(suffix)) title = title.slice(0, -suffix.length);
  }
  let summary = raw.summary || '';
  if (summary.toLowerCase().startsWith(title.toLowerCase().slice(0, 40))) summary = '';
  if (feed.googleNews) summary = '';
  if (summary.length > 240) summary = summary.slice(0, 237).replace(/\s+\S*$/, '') + '…';
  let image = raw.image ? upgradeBbc(raw.image.replace(/^http:\/\//i, 'https://')) : '';
  return {
    id: makeId(raw.link),
    title,
    summary,
    url: raw.link.replace(/^http:\/\//i, 'https://'),
    image,
    source,
    category: feed.category,
    publishedAt: new Date(published).toISOString(),
    breaking: BREAKING_RE.test(title) && now - published < 6 * 3600e3,
  };
}

export function dedupe(items) {
  const ids = new Set();
  const titles = new Set();
  const out = [];
  for (const it of items) {
    const tk = titleKey(it.title);
    if (ids.has(it.id) || titles.has(tk)) continue;
    ids.add(it.id);
    titles.add(tk);
    out.push(it);
  }
  return out;
}

// Decide which new stories deserve a push notification this run.
export function pickNotifications(items, prevIds, state, now = Date.now(), { max = 2, minGapMs = 20 * 60e3, maxAgeMs = 3 * 3600e3 } = {}) {
  if (!prevIds || prevIds.size === 0) return []; // first run: never spam
  if (state.lastSentAt && now - Date.parse(state.lastSentAt) < minGapMs) return [];
  const sent = new Set(state.sent || []);
  return items
    .filter((i) => i.breaking && !prevIds.has(i.id) && !sent.has(i.id) && now - Date.parse(i.publishedAt) < maxAgeMs)
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, max);
}

export function buildPushPayload(item, appId, siteUrl) {
  const label = { world: 'World', bangladesh: 'Bangladesh', technology: 'Technology', science: 'Science', business: 'Business', health: 'Health' }[item.category] || 'News';
  return {
    app_id: appId,
    target_channel: 'push',
    included_segments: ['Subscribed Users'],
    headings: { en: `BREAKING · ${label}` },
    contents: { en: item.title },
    subtitle: { en: item.source },
    web_url: item.url,
    chrome_web_icon: new URL('icons/icon-192.png', siteUrl).toString(),
    ...(item.image ? { chrome_web_image: item.image } : {}),
    web_push_topic: item.id,
    priority: 10,
    ttl: 3 * 3600,
  };
}
