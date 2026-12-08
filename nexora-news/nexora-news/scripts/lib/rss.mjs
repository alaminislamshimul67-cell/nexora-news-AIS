// Dependency-free RSS / Atom / RDF parser (works on GitHub Actions with no npm install).

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const cp = (n) => { try { return String.fromCodePoint(n); } catch { return ''; } };

export function decode(s = '') {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => cp(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => cp(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
}

const unCdata = (s = '') => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');

export function stripHtml(s = '') {
  let t = decode(unCdata(s));
  t = t.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ');
  t = decode(t);
  return t.replace(/\s+/g, ' ').trim();
}

const esc = (n) => n.replace(/[.*+?^${}()|[\]\\:]/g, '\\$&');

function getTag(block, name) {
  const m = block.match(new RegExp(`<${esc(name)}(?:\\s[^>]*)?>([\\s\\S]*?)</${esc(name)}>`, 'i'));
  return m ? unCdata(m[1]).trim() : '';
}

function getAttrs(tagText) {
  const out = {};
  for (const m of tagText.matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) out[m[1].toLowerCase()] = decode(m[3] ?? m[4] ?? '');
  return out;
}

function allTags(block, name) {
  return [...block.matchAll(new RegExp(`<${esc(name)}(?:\\s[^>]*)?\\/?>`, 'gi'))].map((m) => getAttrs(m[0]));
}

const isImgUrl = (u = '') => /^https?:\/\//i.test(u) && !/\.(mp4|mp3|m4a|webm|pdf)(\?|$)/i.test(u);

function pickImage(block) {
  const media = [...allTags(block, 'media:content'), ...allTags(block, 'media:thumbnail')]
    .filter((a) => a.url && isImgUrl(a.url) && (!a.medium || a.medium === 'image') && (!a.type || a.type.startsWith('image')));
  media.sort((a, b) => (Number(b.width) || 0) - (Number(a.width) || 0));
  if (media[0]) return media[0].url;
  const enc = allTags(block, 'enclosure').find((a) => a.url && (a.type || '').startsWith('image') && isImgUrl(a.url));
  if (enc) return enc.url;
  const html = decode(unCdata(getTag(block, 'content:encoded') || getTag(block, 'content') || getTag(block, 'description') || getTag(block, 'summary')));
  const img = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (img && isImgUrl(img[1]) && !/(pixel|tracking|1x1|spacer|\.gif(\?|$))/i.test(img[1])) return img[1];
  return '';
}

function pickLink(block) {
  const text = stripHtml(getTag(block, 'link'));
  if (/^https?:\/\//i.test(text)) return text;
  const links = allTags(block, 'link');
  const alt = links.find((l) => l.href && (!l.rel || l.rel === 'alternate')) || links.find((l) => l.href);
  if (alt) return alt.href;
  const guid = stripHtml(getTag(block, 'guid'));
  return /^https?:\/\//i.test(guid) ? guid : '';
}

export function parseFeed(xml) {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || [];
  return blocks.map((b) => {
    const srcMatch = b.match(/<source(?:\s[^>]*)?>([\s\S]*?)<\/source>/i);
    return {
      title: stripHtml(getTag(b, 'title')),
      link: pickLink(b),
      summary: stripHtml(getTag(b, 'description') || getTag(b, 'summary') || getTag(b, 'content:encoded') || getTag(b, 'content')),
      date: getTag(b, 'pubDate') || getTag(b, 'dc:date') || getTag(b, 'published') || getTag(b, 'updated'),
      image: pickImage(b),
      itemSource: srcMatch ? stripHtml(srcMatch[1]) : '',
    };
  });
}
