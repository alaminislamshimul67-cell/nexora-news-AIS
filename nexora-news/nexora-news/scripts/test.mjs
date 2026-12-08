// Unit tests: node scripts/test.mjs   (no dependencies)
// The XML below is test input for the parser only. It is never shipped to the app.
import assert from 'node:assert/strict';
import { parseFeed, stripHtml } from './lib/rss.mjs';
import { normalizeItem, dedupe, pickNotifications, buildPushPayload, BREAKING_RE } from './lib/news.mjs';

const NOW = Date.parse('2026-11-30T09:00:00Z');
let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok -', name); };

const RSS = `<?xml version="1.0"?><rss xmlns:media="http://search.yahoo.com/mrss/" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel>
<item><title><![CDATA[Test headline &amp; more]]></title><link>http://example.com/a?utm_source=x</link>
<description><![CDATA[<p>Hello <b>world</b> summary.</p>]]></description><pubDate>Mon, 30 Nov 2026 08:30:00 GMT</pubDate>
<media:thumbnail width="240" url="https://ichef.bbci.co.uk/news/240/cpsprodpb/abc/img.jpg"/></item>
<item><title>No date item</title><link>https://example.com/b</link></item>
<item><title>Inline image</title><link>https://example.com/c</link><pubDate>Mon, 30 Nov 2026 07:00:00 GMT</pubDate>
<content:encoded><![CDATA[<img src="https://cdn.example.com/pic.jpg"><p>text</p>]]></content:encoded></item></channel></rss>`;

const ATOM = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Atom story</title><link rel="alternate" href="https://example.com/atom"/>
<updated>2026-11-30T08:00:00Z</updated><summary>Atom summary</summary></entry></feed>`;

const GN = `<rss><channel><item><title>Dhaka event happens - The Daily Star</title><link>https://news.google.com/rss/articles/xyz</link>
<pubDate>Mon, 30 Nov 2026 08:10:00 GMT</pubDate><source url="https://www.thedailystar.net">The Daily Star</source></item></channel></rss>`;

t('stripHtml decodes entities and removes tags', () => assert.equal(stripHtml('<p>A &amp; <b>B</b>&nbsp;&#8217;</p>'), 'A & B ’'));

t('RSS parsing: title, link, summary, date, image', () => {
  const [a, b, c] = parseFeed(RSS);
  assert.equal(a.title, 'Test headline & more');
  assert.equal(a.summary, 'Hello world summary.');
  assert.match(a.image, /ichef\.bbci\.co\.uk/);
  assert.equal(b.date, '');
  assert.equal(c.image, 'https://cdn.example.com/pic.jpg');
});

t('Atom parsing', () => {
  const [a] = parseFeed(ATOM);
  assert.equal(a.link, 'https://example.com/atom');
  assert.equal(a.title, 'Atom story');
});

t('normalizeItem upgrades http, BBC image size, and drops undated items', () => {
  const feed = { source: 'Test', category: 'world' };
  const [a, b] = parseFeed(RSS);
  const x = normalizeItem(a, feed, NOW);
  assert.ok(x.url.startsWith('https://'));
  assert.ok(x.image.includes('/800/'));
  assert.equal(x.publishedAt, '2026-11-30T08:30:00.000Z');
  assert.equal(normalizeItem(b, feed, NOW), null);
});

t('Google News source override and title suffix stripping', () => {
  const [g] = parseFeed(GN);
  const x = normalizeItem(g, { source: 'Google News', category: 'bangladesh', googleNews: true }, NOW);
  assert.equal(x.source, 'The Daily Star');
  assert.equal(x.title, 'Dhaka event happens');
});

t('dedupe removes same URL and same headline', () => {
  const base = { id: '1', title: 'Same Story!', url: 'u', publishedAt: '', category: 'world', source: 's', image: '', summary: '', breaking: false };
  assert.equal(dedupe([base, { ...base }, { ...base, id: '2', title: 'same story' }, { ...base, id: '3', title: 'Other' }]).length, 2);
});

t('breaking regex', () => {
  assert.ok(BREAKING_RE.test('Breaking: Earthquake hits coast'));
  assert.ok(!BREAKING_RE.test('New phone review roundup'));
});

const mk = (id, title, mins, extra = {}) => ({ id, title, summary: '', url: 'https://e.com/' + id, image: '', source: 'S', category: 'world', publishedAt: new Date(NOW - mins * 60e3).toISOString(), breaking: BREAKING_RE.test(title), ...extra });

t('notifications: first run sends nothing', () => assert.deepEqual(pickNotifications([mk('a', 'Breaking: x', 5)], new Set(), { sent: [] }, NOW), []));

t('notifications: only new, recent, breaking items; capped at 2', () => {
  const items = [mk('a', 'Breaking: one', 5), mk('b', 'Breaking: two', 10), mk('c', 'Breaking: three', 15), mk('old', 'Breaking: old', 600), mk('plain', 'Plain story', 3), mk('seen', 'Breaking: seen', 4)];
  const picks = pickNotifications(items, new Set(['seen']), { sent: [] }, NOW);
  assert.deepEqual(picks.map((p) => p.id), ['a', 'b']);
});

t('notifications: respects minimum gap and already-sent ids', () => {
  const items = [mk('a', 'Breaking: one', 5)];
  assert.deepEqual(pickNotifications(items, new Set(['z']), { sent: [], lastSentAt: new Date(NOW - 5 * 60e3).toISOString() }, NOW), []);
  assert.deepEqual(pickNotifications(items, new Set(['z']), { sent: ['a'] }, NOW), []);
});

t('push payload shape matches OneSignal REST API', () => {
  const p = buildPushPayload(mk('a', 'Breaking: one', 5, { image: 'https://i.com/x.jpg' }), 'APPID', 'https://u.github.io/nexora-news/');
  assert.equal(p.app_id, 'APPID');
  assert.equal(p.target_channel, 'push');
  assert.deepEqual(p.included_segments, ['Subscribed Users']);
  assert.equal(p.contents.en, 'Breaking: one');
  assert.equal(p.chrome_web_icon, 'https://u.github.io/nexora-news/icons/icon-192.png');
  assert.equal(p.web_url, 'https://e.com/a');
});

console.log(`\nAll ${n} tests passed`);
