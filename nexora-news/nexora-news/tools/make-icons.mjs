// Generates PNG icons with no dependencies:  node tools/make-icons.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const t = Buffer.from(type); const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([t, data]))); return Buffer.concat([len, t, data, c]); };

const inPoly = (x, y, p) => { let s = 0; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; const cr = (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1); if (cr !== 0) { if (s && Math.sign(cr) !== s) return false; s = Math.sign(cr); } } return true; };
const N = [
  [[.29, .27], [.40, .27], [.40, .73], [.29, .73]],
  [[.60, .27], [.71, .27], [.71, .73], [.60, .73]],
  [[.29, .27], [.40, .27], [.71, .73], [.60, .73]],
];

function png(size, maskable) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const SS = 3;
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
        const u = (x + (sx + .5) / SS) / size, v = (y + (sy + .5) / SS) / size;
        let inside = true;
        if (!maskable) { const rad = .22, cx = Math.min(Math.max(u, rad), 1 - rad), cy = Math.min(Math.max(v, rad), 1 - rad); inside = (u - cx) ** 2 + (v - cy) ** 2 <= rad * rad; }
        if (!inside) continue;
        const t = (u + v) / 2;
        let pr = 8 + (47 - 8) * t, pg = 20 + (107 - 20) * t, pb = 60 + (255 - 60) * t;
        if (N.some((p) => inPoly(u, v, p))) { pr = pg = pb = 255; }
        r += pr; g += pg; b += pb; a += 255;
      }
      const n = SS * SS, o = y * (size * 4 + 1) + 1 + x * 4;
      const cov = a / 255;
      raw[o] = cov ? Math.round(r / cov) : 0; raw[o + 1] = cov ? Math.round(g / cov) : 0; raw[o + 2] = cov ? Math.round(b / cov) : 0; raw[o + 3] = Math.round((cov / n) * 255);
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const out = new URL('../icons/', import.meta.url);
mkdirSync(out, { recursive: true });
writeFileSync(new URL('icon-192.png', out), png(192, false));
writeFileSync(new URL('icon-512.png', out), png(512, false));
writeFileSync(new URL('maskable-512.png', out), png(512, true));
console.log('icons written');
