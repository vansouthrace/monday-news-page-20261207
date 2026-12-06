// Today's News in One Image: sum up Monday 7 December 2026 in a single page
// Draws a 1024x1024 newspaper front page (PNG, <=1 MiB) with Node stdlib only.
// Stories researched 7 Dec 2026 (UTC): Eisenkot midnight deadline (AP/Reuters,
// 6 Dec), Fed week with a hike priced in (Polymarket/Kalshi, 6 Dec), U.S.
// Caribbean strike on Monday (U.S. Southern Command, 7 Dec); background items
// are labelled with their own dates: Hormuz tankers (5 Dec), Hamas chief
// killed in Gaza City (6 Dec), MH370 search resumes (6 Dec).
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------- 5x7 bitmap font: each glyph is 7 rows of 5 bits ----------
const FONT: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30],
  C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 25, 21, 19, 17, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  a: [0, 0, 14, 1, 15, 17, 15], b: [16, 16, 22, 25, 17, 17, 30],
  c: [0, 0, 14, 16, 16, 17, 14], d: [1, 1, 13, 19, 17, 17, 15],
  e: [0, 0, 14, 17, 31, 16, 14], f: [6, 9, 8, 30, 8, 8, 8],
  g: [0, 15, 17, 17, 15, 1, 14], h: [16, 16, 22, 25, 17, 17, 17],
  i: [4, 0, 12, 4, 4, 4, 14], j: [2, 0, 6, 2, 2, 2, 12],
  k: [16, 16, 18, 20, 24, 20, 18], l: [12, 4, 4, 4, 4, 4, 14],
  m: [0, 0, 26, 21, 21, 21, 21], n: [0, 0, 22, 25, 17, 17, 17],
  o: [0, 0, 14, 17, 17, 17, 14], p: [0, 0, 22, 25, 17, 30, 16],
  q: [0, 0, 13, 19, 17, 15, 1], r: [0, 0, 22, 25, 16, 16, 16],
  s: [0, 0, 15, 16, 14, 1, 30], t: [8, 8, 28, 8, 8, 8, 6],
  u: [0, 0, 17, 17, 17, 19, 13], v: [0, 0, 17, 17, 17, 10, 4],
  w: [0, 0, 17, 21, 21, 21, 10], x: [0, 0, 17, 10, 4, 10, 17],
  y: [0, 0, 17, 17, 15, 1, 14], z: [0, 0, 31, 2, 4, 8, 31],
  "0": [14, 17, 19, 21, 25, 17, 14], "1": [4, 12, 4, 4, 4, 4, 14],
  "2": [14, 17, 1, 6, 8, 16, 31], "3": [31, 2, 4, 2, 1, 17, 14],
  "4": [2, 6, 10, 18, 31, 2, 2], "5": [31, 16, 30, 1, 1, 17, 14],
  "6": [6, 8, 16, 30, 17, 17, 14], "7": [31, 1, 2, 4, 8, 8, 8],
  "8": [14, 17, 17, 14, 17, 17, 14], "9": [14, 17, 17, 15, 1, 2, 12],
  " ": [0, 0, 0, 0, 0, 0, 0], ".": [0, 0, 0, 0, 0, 12, 12],
  ",": [0, 0, 0, 0, 12, 4, 8], ":": [0, 12, 12, 0, 12, 12, 0],
  ";": [0, 12, 12, 0, 12, 4, 8], "!": [4, 4, 4, 4, 4, 0, 4],
  "?": [14, 17, 1, 6, 4, 0, 4], "-": [0, 0, 0, 14, 0, 0, 0],
  "'": [4, 4, 8, 0, 0, 0, 0], '"': [10, 10, 0, 0, 0, 0, 0],
  "(": [2, 4, 8, 8, 8, 4, 2], ")": [8, 4, 2, 2, 2, 4, 8],
  "/": [1, 2, 2, 4, 8, 8, 16], "%": [25, 26, 2, 4, 8, 11, 19],
  $: [4, 15, 20, 14, 5, 30, 4], "&": [12, 18, 20, 8, 21, 18, 13],
  "+": [0, 4, 4, 31, 4, 4, 0], "=": [0, 0, 31, 0, 31, 0, 0],
  "#": [10, 10, 31, 10, 31, 10, 10], "*": [0, 21, 14, 31, 14, 21, 0],
  _: [0, 0, 0, 0, 0, 0, 31], "@": [14, 17, 23, 21, 22, 16, 14],
  "<": [2, 4, 8, 16, 8, 4, 2], ">": [8, 4, 2, 1, 2, 4, 8],
};

// ---------- canvas ----------
const W = 1024, H = 1024;
const PAPER: [number, number, number] = [251, 248, 241];
const INK: [number, number, number] = [26, 26, 26];
const RED: [number, number, number] = [139, 26, 26];
const GRAY: [number, number, number] = [90, 90, 90];
const px = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) { px[i * 3] = PAPER[0]; px[i * 3 + 1] = PAPER[1]; px[i * 3 + 2] = PAPER[2]; }

type RGB = [number, number, number];
function setPix(x: number, y: number, c: RGB) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const o = (y * W + x) * 3; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2];
}
function fillRect(x: number, y: number, w: number, h: number, c: RGB) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) setPix(i, j, c);
}
function drawLine(x0: number, y0: number, x1: number, y1: number, c: RGB) {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, x = x0, y = y0;
  for (;;) { setPix(x, y, c); if (x === x1 && y === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x += sx; } if (e2 <= dx) { err += dx; y += sy; } }
}
function fillTriangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB) {
  const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    const edges: [number, number, number, number][] = [[x0, y0, x1, y1], [x1, y1, x2, y2], [x2, y2, x0, y0]];
    for (const [ax, ay, bx, by] of edges) {
      if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
    }
    if (xs.length >= 2) { const a = Math.min(...xs), b = Math.max(...xs); for (let x = Math.ceil(a); x <= b; x++) setPix(x, y, c); }
  }
}
function drawCircle(cx: number, cy: number, r: number, c: RGB, fill: boolean) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.sqrt(x * x + y * y);
    if (fill ? d <= r : Math.abs(d - r) < 1.2) setPix(cx + x, cy + y, c);
  }
}
function textWidth(s: string, scale: number) { return s.length * 6 * scale - scale; }
function drawText(s: string, x: number, y: number, scale: number, c: RGB) {
  let cx = x;
  for (const ch of s) {
    const g = FONT[ch] ?? FONT[" "];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if ((g[row] >> (4 - col)) & 1) fillRect(cx + col * scale, y + row * scale, scale, scale, c);
      }
    }
    cx += 6 * scale;
  }
}
function wrapText(s: string, maxW: number, scale: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? cur + " " + w : w;
    if (textWidth(test, scale) <= maxW || !cur) cur = test;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawPara(s: string, x: number, y: number, maxW: number, scale: number, c: RGB, lh: number): number {
  let cy = y;
  for (const line of wrapText(s, maxW, scale)) { drawText(line, x, cy, scale, c); cy += lh; }
  return cy;
}
function hRule(y: number, thick: number, c: RGB = INK) { fillRect(32, y, 960, thick, c); }

// ---------- page ----------
// Masthead
drawText("THE MONDAY PAGE", (W - textWidth("THE MONDAY PAGE", 6)) / 2, 30, 6, INK);
drawText("WORLD NEWS IN ONE PAGE", (W - textWidth("WORLD NEWS IN ONE PAGE", 2)) / 2, 86, 2, RED);
hRule(108, 3); hRule(114, 1);
drawText("MONDAY 7 DECEMBER 2026", (W - textWidth("MONDAY 7 DECEMBER 2026", 2)) / 2, 124, 2, INK);
hRule(146, 1);

// Lead story: Eisenkot midnight deadline
drawText("LEAD STORY", 32, 160, 2, RED);
drawText("EISENKOT'S MIDNIGHT GAMBLE", 32, 182, 3, INK);
drawPara(
  "Israeli opposition leader Gadi Eisenkot has until midnight Sunday to tell President Isaac Herzog he has a government - or ask for two more weeks. As Monday opens, the answer is due. Short of the 61 Knesset seats at midday Sunday, he must find the numbers or Netanyahu stays on as caretaker. Source: AP, 6 Dec 2026; Reuters, 6 Dec 2026.",
  32, 216, 620, 2, INK, 17);
// Lead illustration: parliament building + midnight clock
fillRect(700, 260, 260, 90, INK);
fillTriangle(700, 260, 830, 200, 960, 260, INK);
for (let i = 0; i < 5; i++) fillRect(716 + i * 48, 280, 16, 70, PAPER);
drawCircle(830, 178, 26, PAPER, true);
drawCircle(830, 178, 26, INK, false);
drawLine(830, 178, 830, 158, INK); drawLine(830, 178, 846, 178, INK);
hRule(372, 2);

// Row 2: Fed (left) and Caribbean strike (right)
drawText("MONEY", 32, 388, 2, RED);
drawText("THE FED WEEK: HIKE PRICED IN", 32, 410, 2, INK);
drawPara(
  "The Federal Reserve meets Tue-Wed, 8-9 Dec, and decides on Wed 9 Dec. Markets price a 25bp hike to 4.00-4.25% at about 95%. The October hold was 10-2, with two voters wanting a rise. Source: Polymarket, Kalshi, 6 Dec 2026.",
  32, 436, 468, 2, INK, 17);
// Fed illustration: columns building (kept clear of the body text above)
fillTriangle(32, 586, 132, 560, 232, 586, INK);
for (let i = 0; i < 4; i++) fillRect(40 + i * 48, 586, 14, 34, INK);
fillRect(32, 620, 200, 8, INK);
drawText("4.00-4.25% ?", 260, 592, 2, INK);

drawText("AMERICAS", 524, 388, 2, RED);
drawText("U.S. STRIKE KILLS SIX AT SEA", 524, 410, 2, INK);
drawPara(
  "U.S. Southern Command said it launched a lethal strike on an alleged drug vessel in the Caribbean on Monday, killing six aboard. The military says the boat was carrying drugs. Source: U.S. Southern Command, 7 Dec 2026.",
  524, 436, 468, 2, INK, 17);
// Caribbean illustration: boat + waves (kept clear of the body text above)
fillRect(616, 540, 6, 62, INK);
fillTriangle(560, 602, 620, 546, 680, 602, INK);
for (let i = 0; i < 3; i++) { drawLine(524, 614 + i * 5, 700, 614 + i * 5, INK); }
hRule(640, 2);

// Row 3: three background cards
function card(x: number, label: string, head: string, body: string, draw: () => void) {
  drawText(label, x, 656, 2, RED);
  drawPara(head, x, 678, 304, 2, INK, 17);
  draw();
  drawPara(body, x, 820, 304, 2, INK, 17);
}
card(32, "BACKGROUND - 5 DEC 2026", "FIVE TANKERS AFIRE IN HORMUZ",
  "Iran's Revolutionary Guards navy says five tankers caught fire in the Strait of Hormuz on 5 Dec. Source: IRGC navy claim, 5 Dec 2026.",
  () => { fillRect(32, 756, 200, 26, INK); fillRect(200, 742, 18, 40, INK); fillTriangle(240, 756, 258, 716, 276, 756, RED); });
card(360, "BACKGROUND - 6 DEC 2026", "HAMAS CHIEF KILLED IN GAZA",
  "Israel says a 6 Dec strike in Gaza City killed Hamas military chief Nafez Sabih. Source: Israeli officials, 6 Dec 2026.",
  () => { for (let i = 0; i < 4; i++) fillRect(360 + i * 52, 792 - i * 8, 36, 28 + i * 6, INK); });
card(688, "BACKGROUND - 6 DEC 2026", "MH370 SEARCH RESUMES",
  "Families say the search for missing flight MH370 resumed on Sunday, 12 years after it vanished. Source: families, via Reuters, 6 Dec 2026.",
  () => { fillRect(700, 760, 180, 12, INK); fillTriangle(880, 760, 920, 748, 920, 784, INK); fillTriangle(760, 760, 800, 736, 840, 760, INK); drawCircle(800, 720, 22, INK, false); });

// Footer
hRule(936, 1);
drawText("Sources: AP, Reuters, Polymarket, Kalshi, U.S. Southern Command, Kyiv Independent", 32, 950, 2, GRAY);
drawText("All stories dated 7 Dec 2026 unless labelled BACKGROUND.", 32, 972, 2, GRAY);

// ---------- PNG encode (8-bit RGB, filter 0) ----------
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcTable[n] = c; }
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) { raw[y * (1 + W * 3)] = 0; raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1); }
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
if (png.length > 1048576) throw new Error(`PNG is ${png.length} bytes, over the 1 MiB cap`);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
console.log(`Wrote ${W}x${H} PNG, ${png.length} bytes, to entry.png`);
