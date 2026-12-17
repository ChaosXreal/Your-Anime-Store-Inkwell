// ---------- Procedural pixel graphics ----------
const FONT = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111',
  0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
  '$': '011110010011110', '.': '000000000000010', '/': '001001010100100', ':': '000010000010000', '-': '000000111000000', '!': '010010010000010', '?': '110001010000010', '+': '000010111010000', '%': '101001010100101', "'": '010010000000000', '*': '000101010101000', '#': '101111101111101', '&': '010101010101011', ',': '000000000010100', ';': '000010000010100', '(': '010100100100010', ')': '010001001001010', '=': '000111000111000', '<': '001010100010001', '>': '100010001010100', '~': '000011110000000', '@': '111101111100111', ' ': '000000000000000'
};
function ptext(ctx, str, x, y, col, scale = 1) {
  ctx.fillStyle = col; str = String(str).toUpperCase();
  for (let k = 0; k < str.length; k++) {
    const g = FONT[str[k]] || FONT['?'];
    for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(x + (i % 3) * scale, y + Math.floor(i / 3) * scale, scale, scale);
    x += 4 * scale;
  }
}
const ptextW = (s, sc = 1) => String(s).length * 4 * sc - sc;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
// dithered vertical gradient between two colors
function ditherRect(ctx, x, y, w, h, c1, c2) {
  for (let j = 0; j < h; j++) {
    const t = (j / Math.max(1, h - 1)) * 16;
    for (let i = 0; i < w; i++) { ctx.fillStyle = BAYER[(i & 3) + ((j & 3) << 2)] < t ? c2 : c1; ctx.fillRect(x + i, y + j, 1, 1); }
  }
}
function outline(c, col = '#120c18') {
  const x = c.getContext('2d'); const d = x.getImageData(0, 0, c.width, c.height); const w = c.width, h = c.height; const a = d.data; const o = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (a[(j * w + i) * 4 + 3] > 0) continue; const n = (ii, jj) => ii >= 0 && jj >= 0 && ii < w && jj < h && a[(jj * w + ii) * 4 + 3] > 0; if (n(i - 1, j) || n(i + 1, j) || n(i, j - 1) || n(i, j + 1)) o[j * w + i] = 1; }
  x.fillStyle = col; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (o[j * w + i]) x.fillRect(i, j, 1, 1);
}

// ---------- Bust / chibi heads ----------
function drawHead(x, cx, top, look, skin, scale, back) {
  const [hair, style, eye] = look; const s = scale; const P = (px, py, w, h, c) => { x.fillStyle = c; x.fillRect(cx + px * s, top + py * s, w * s, h * s); };
  const hd = U.shade(hair, -0.18);
  // back hair
  if (style === 'long') P(-6, 2, 12, 11, hd);
  if (style === 'twin') { P(-9, 3, 3, 10, hd); P(6, 3, 3, 10, hd); }
  if (style === 'pony') P(4, 1, 4, 8, hd);
  if (style === 'bob') P(-6, 2, 12, 7, hd);
  // face
  P(-5, 1, 10, 9, skin); P(-4, 10, 8, 1, skin);
  if (!back) {
    // eyes
    P(-4, 5, 3, 3, '#fff'); P(1, 5, 3, 3, '#fff');
    P(-3, 5, 2, 3, eye); P(2, 5, 2, 3, eye); P(-3, 5, 1, 1, '#fff'); P(2, 5, 1, 1, '#fff');
    P(-4, 4, 3, 1, '#2a1a1a'); P(1, 4, 3, 1, '#2a1a1a');
    P(-1, 9, 2, 1, U.shade(skin, -0.25));
    P(-5, 8, 1, 1, '#ff9aa8'); P(4, 8, 1, 1, '#ff9aa8');
  }
  // hair top
  if (style === 'bald') { P(-5, 0, 10, 2, U.shade(skin, -0.08)); return; }
  P(-6, -1, 12, 3, hair); P(-6, 2, 2, 3, hair); P(4, 2, 2, 3, hair);
  if (back) P(-6, 0, 12, 10, hair);
  if (style === 'spiky') { P(-7, -3, 2, 3, hair); P(-3, -4, 2, 3, hair); P(1, -4, 2, 3, hair); P(5, -3, 2, 3, hair); P(-2, 2, 2, 2, hair); P(2, 2, 2, 1, hair); }
  else if (style === 'short') { P(-5, 2, 4, 1, hair); P(1, 2, 3, 1, hair); }
  else { P(-5, 2, 10, 1, hair); P(-3, 3, 2, 1, hair); P(2, 3, 2, 1, hair); }
  if (style === 'long') { P(-7, 2, 2, 10, hair); P(5, 2, 2, 10, hair); }
  if (style === 'bob') { P(-7, 2, 2, 7, hair); P(5, 2, 2, 7, hair); }
  if (style === 'twin') { P(-9, 1, 3, 3, hair); P(6, 1, 3, 3, hair); }
  P(-3, -1, 3, 1, U.shade(hair, 0.18));
}

const SKINS = ['#ffe0c8', '#f8d0b0', '#e8b890', '#c89068', '#a06848', '#ffd8c0'];
const cardCache = new Map();
function cardArtPx(ci) {
  if (cardCache.has(ci)) return cardCache.get(ci);
  const c = DB.CARDS[ci], f = DB.FR[c.fr], R = RAR[c.r];
  const [cv, x] = mkCanvas(48, 66); const h = hashStr(c.uid);
  // frame
  if (c.r === 9) { for (let j = 0; j < 66; j++) { x.fillStyle = U.hslToHex((j * 11) % 360, 80, 60); x.fillRect(0, j, 48, 1); } }
  else ditherRect(x, 0, 0, 48, 66, R.col, U.shade(R.col, -0.25));
  x.fillStyle = '#12101c'; x.fillRect(2, 2, 44, 62);
  // name bar
  x.fillStyle = f.col; x.fillRect(3, 3, 42, 7);
  const nm = c.char.split(' ')[0].replace(/[^A-Za-z0-9.:]/g, '').slice(0, 10);
  ptext(x, nm, 4, 4, '#fff');
  // art window
  const ec = ELEM_COL[c.el];
  ditherRect(x, 3, 11, 42, 32, U.shade(ec, 0.15), U.shade(ec, -0.35));
  if (c.r >= 3) { x.fillStyle = 'rgba(255,255,255,0.18)'; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + (h % 10); for (let t = 0; t < 26; t++) { const px = 24 + Math.cos(a) * t, py = 26 + Math.sin(a) * t * 0.8; if (px > 3 && px < 45 && py > 11 && py < 43) x.fillRect(px | 0, py | 0, 1, 1); } } }
  if (c.r >= 6) { x.fillStyle = 'rgba(255,255,200,0.7)'; for (let k = 0; k < 14; k++) x.fillRect(4 + ((h >>> k) % 40), 12 + ((h >>> (k + 3)) % 30), 1, 1); }
  const look = charLook(c.char); const skin = SKINS[(hashStr(c.char) >>> 3) % 5];
  const outfit = U.hslToHex((hashStr(c.char + 'o') % 360), 50, 40);
  x.save(); x.beginPath(); x.rect(3, 11, 42, 32); x.clip();
  x.fillStyle = outfit; x.fillRect(11, 36, 26, 8); x.fillRect(13, 34, 22, 2); x.fillStyle = U.shade(outfit, 0.2); x.fillRect(22, 34, 4, 9);
  x.fillStyle = skin; x.fillRect(22, 29, 4, 6);
  drawHead(x, 24, 18, look, skin, 1, false);
  x.restore();
  // info
  ptext(x, R.s, 4, 46, R.col);
  ptext(x, c.num.split('/')[0], 44 - ptextW(c.num.split('/')[0]), 46, '#aaa');
  ptext(x, 'A' + (c.atk / 100), 4, 53, '#ff8a6a'); ptext(x, 'D' + (c.def / 100), 26, 53, '#6ac8ff');
  x.fillStyle = ec; x.fillRect(4, 60, 40, 2);
  outlineNone();
  cardCache.set(ci, cv); return cv;
}
function outlineNone() { }
let cardBackCv = null;
function cardBackPx() {
  if (cardBackCv) return cardBackCv;
  const [cv, x] = mkCanvas(48, 66); ditherRect(x, 0, 0, 48, 66, '#2a3c9c', '#0c1450');
  x.fillStyle = '#e8e8f0'; x.fillRect(2, 2, 44, 1); x.fillRect(2, 63, 44, 1); x.fillRect(2, 2, 1, 62); x.fillRect(45, 2, 1, 62);
  x.fillStyle = '#ffd23a'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 5; for (let t = 0; t < 10; t++) x.fillRect(24 + Math.cos(a) * t | 0, 30 + Math.sin(a) * t | 0, 2, 2); }
  ptext(x, 'ANIME', 14, 46, '#fff'); ptext(x, 'TCG', 18, 53, '#ffd23a');
  cardBackCv = cv; return cv;
}
const packCache = new Map();
function packArtPx(sku) {
  if (packCache.has(sku)) return packCache.get(sku);
  const p = PACKS[sku]; const [cv, x] = mkCanvas(40, 60);
  ditherRect(x, 0, 4, 40, 52, p.col, U.shade(p.col, -0.3));
  for (let i = 0; i < 40; i += 4) { x.fillStyle = '#c8c8d0'; x.fillRect(i, 0, 2, 4); x.fillRect(i + 2, 2, 2, 2); x.fillRect(i, 56, 2, 4); x.fillRect(i + 2, 56, 2, 2); }
  x.fillStyle = p.col2; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; for (let t = 4; t < 15; t += 2) x.fillRect(20 + Math.cos(a) * t | 0, 26 + Math.sin(a) * t | 0, 1, 1); }
  if (p.pool >= 0) { const f = DB.FR[p.pool]; const look = charLook(f.chars[0]); drawHead(x, 20, 20, look, SKINS[0], 1, false); }
  else { x.fillStyle = p.col2; x.fillRect(14, 20, 12, 12); x.fillStyle = p.col; x.fillRect(17, 23, 6, 6); }
  x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(0, 40, 40, 14);
  const words = (p.pool >= 0 ? DB.FR[p.pool].name : p.name.split(' ')[0]).toUpperCase().replace(/[^A-Z0-9:;!.' ]/g, '');
  ptext(x, words.slice(0, 9), 20 - ptextW(words.slice(0, 9)) / 2, 42, '#fff');
  ptext(x, p.sku === 'mix' ? 'MIX' : p.pool >= 0 && p.sku !== 'rzdx' ? 'BOOSTER' : (p.name.split(' ')[1] || p.name).toUpperCase().slice(0, 9), 2, 48, p.col2);
  x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(3, 6, 2, 30);
  packCache.set(sku, cv); return cv;
}
const figCache = new Map();
function figArtPx(fi) {
  if (figCache.has(fi)) return figCache.get(fi);
  const g = DB.FIGS[fi]; const [cv, x] = mkCanvas(24, 34); const h = hashStr(g.uid);
  const look = charLook(g.char); const skin = SKINS[(hashStr(g.char) >>> 3) % 5]; const outfit = U.hslToHex((hashStr(g.char + 'o' + g.ver) % 360), 55, 45);
  x.fillStyle = '#2a2a3a'; x.fillRect(3, 30, 18, 4); x.fillStyle = RAR[g.r].col; x.fillRect(3, 31, 18, 1);
  const pose = h % 3;
  x.fillStyle = U.shade(outfit, -0.25); x.fillRect(8, 24, 3, 6); x.fillRect(13, 24, 3, 6);
  x.fillStyle = outfit; x.fillRect(7, 16, 10, 8); x.fillRect(6, 21, 12, 4); x.fillStyle = U.shade(outfit, 0.2); x.fillRect(11, 16, 2, 8);
  x.fillStyle = skin;
  if (pose === 0) { x.fillRect(5, 16, 2, 6); x.fillRect(17, 16, 2, 6); }
  else if (pose === 1) { x.fillRect(4, 11, 2, 6); x.fillRect(17, 16, 2, 6); }
  else { x.fillRect(2, 16, 5, 2); x.fillRect(17, 16, 5, 2); }
  if (g.r >= 5) { x.fillStyle = '#ddd'; x.fillRect(20, 6, 1, 15); x.fillStyle = '#ffd23a'; x.fillRect(19, 20, 3, 1); }
  drawHead(x, 12, 5, look, skin, 1, false);
  outline(cv);
  figCache.set(fi, cv); return cv;
}

// ---------- People (double-detail sprites) ----------
const personCache = new Map();
// Sheet: 6 frames x 4 dirs. World size 16x26, drawn at 2x detail (32x52 per frame).
// Frames: 0 stand, 1-2 walk, 3 look-left, 4 look-right, 5 reach. Dirs: 0 down, 1 up, 2 left, 3 right.
const PFW = 16, PFH = 26, PFRAMES = 16, PHR = 2, PSW = PFW * PHR, PSH = PFH * PHR, NWALK = 12, WALK0 = 4;
// Frames: 0 stand, 1 look-left, 2 look-right, 3 reach, 4..15 walk cycle (12 frames). Dirs: 0 down, 1 up, 2 left, 3 right.
const PFEET = 50;
// How far each foot swings from the hips while walking, in sprite pixels. Short legs take shorter steps (so kids scurry), long legs take longer ones.
function strideA(app) { return Math.max(7, Math.min(11, (14 + 2 * (app.h ?? 0)) * 0.72)); }
function personHip(app) { return PFEET - 1 - (14 + 2 * (app.h ?? 0)); }
function personHandY(app) { return (personHip(app) + 2) / PHR; }
// A variant is the same person drawn differently: with a facial expression, carrying something, or sitting.
function appVar(app, o = {}) {
  const ex = o.expr && o.expr !== 'neutral' ? o.expr : '', carry = !!o.carry, sit = !!o.sit; if (!ex && !carry && !sit) return app;
  const k = (carry ? 'c' : '') + (sit ? 's' : '') + (ex ? ':' + ex : ''); const m = app.xv || (app.xv = {});
  return m[k] || (m[k] = Object.assign({}, app, { expr: ex || undefined, carry, sit, key: app.key + '#' + k, xv: m }));
}
function exprApp(app, ex) { return appVar(app, { expr: ex }); }
// ----- sprite sheets. A sheet is a canvas of 4 directions x PFRAMES poses, but each pose is only drawn (and outlined) the first time somebody needs it:
// about half a millisecond per pose, so a new shopper, a new expression or a new outfit never makes the game stutter, and nothing is drawn that is never seen.
const SHEETQ = { tick: 0, bytes: 0, LIMIT: 48e6 };
let _olC = null;
function outlineCell(cv, ox, oy, col = '#1a1022') { // dark 1px outline around what was just drawn in this cell
  if (!_olC) { _olC = document.createElement('canvas'); _olC.width = PSW; _olC.height = PSH; }
  const t = _olC.getContext('2d'); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, PSW, PSH); t.drawImage(cv, ox, oy, PSW, PSH, 0, 0, PSW, PSH);
  t.globalCompositeOperation = 'source-in'; t.fillStyle = col; t.fillRect(0, 0, PSW, PSH); t.globalCompositeOperation = 'source-over';
  const x = cv.getContext('2d'); x.save(); x.beginPath(); x.rect(ox, oy, PSW, PSH); x.clip(); x.globalCompositeOperation = 'destination-over';
  x.drawImage(_olC, ox - 1, oy); x.drawImage(_olC, ox + 1, oy); x.drawImage(_olC, ox, oy - 1); x.drawImage(_olC, ox, oy + 1); x.restore();
}
function newSheet(app) { const [cv] = mkCanvas(PSW * PFRAMES, PSH * 4); cv.__app = app; cv.__d = new Uint8Array(4 * PFRAMES); cv.__u = SHEETQ.tick; SHEETQ.bytes += cv.width * cv.height * 4; return cv; }
function sheetFor(app) { let cv = personCache.get(app.key); if (!cv) { cv = newSheet(app); personCache.set(app.key, cv); } cv.__u = SHEETQ.tick; return cv; }
function ensureCell(cv, d, fr) { const i = d * PFRAMES + fr; if (cv.__d[i]) return cv; cv.__d[i] = 1; const ox = fr * PSW, oy = d * PSH; drawPersonFrame(cv.getContext('2d'), cv.__app, d, fr, ox, oy); outlineCell(cv, ox, oy); return cv; }
function warmSheet(cv, dirs = [0, 1, 2, 3], from = 0) { for (const d of dirs) for (let f = from; f < PFRAMES; f++) { if (cv.__app.sit && (d > 0 || f >= WALK0)) continue; ensureCell(cv, d, f); } return cv; }
function personSheet(app) { return ensureCell(sheetFor(app), 0, 0); } // the standing pose facing the camera (portraits)
function evictSheets() { // over budget: drop sheets nobody has used for a while. Everybody currently in the shop or on the street keeps their main sheet; their extra looks (expressions, carrying) are simply redrawn when needed again.
  const live = new Set(typeof activeAppKeys === 'function' ? activeAppKeys() : []);
  for (const [k, cv] of personCache) {
    if (SHEETQ.bytes < SHEETQ.LIMIT * 0.75) break; if (cv.__pin) continue;
    const h = k.indexOf('#'), base = h < 0 ? k : k.slice(0, h), age = SHEETQ.tick - cv.__u;
    if (live.has(base) ? (h < 0 || age < 300) : age < 600) continue;
    personCache.delete(k); SHEETQ.bytes -= cv.width * cv.height * 4;
  }
}
function drawPersonFrame(x, app, d, fr, ox, oy) {
  const sh = U.shade;
  const P = (px, py, w, h, c) => { if (w <= 0 || h <= 0) return; x.fillStyle = c; x.fillRect(ox + Math.round(px), oy + Math.round(py), Math.round(w), Math.round(h)); };
  const E = (cx, cy, rx, ry, c, jaw = 0) => { x.fillStyle = c; for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) { const dy = (j + 0.5 - cy) / ry; if (Math.abs(dy) > 1) continue; let hw = rx * Math.sqrt(1 - dy * dy); if (dy > 0) hw *= 1 - jaw * dy; const a = Math.round(cx - hw), b = Math.round(cx + hw); if (b > a) x.fillRect(ox + a, oy + j, b - a, 1); } };
  const L = (x1, y1, x2, y2, w, c) => { x.fillStyle = c; const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 1.5)); for (let i = 0; i <= n; i++) { const t = i / n; x.fillRect(ox + Math.round(x1 + (x2 - x1) * t - w / 2), oy + Math.round(y1 + (y2 - y1) * t - w / 2), w, w); } };
  const walking = fr >= WALK0, wph = walking ? (fr - WALK0) * 2 * Math.PI / NWALK : 0, step = walking ? Math.sin(wph) : 0, velo = walking ? Math.cos(wph) : 0, look = fr === 1 ? -1 : fr === 2 ? 1 : 0, reach = fr === 3, sway = walking ? Math.sin(wph - 0.9) : 0, tri = walking ? (2 / Math.PI) * Math.asin(Math.sin(wph)) : 0, /* triangle wave: constant foot speed while it is planted */
    A = strideA(app), bobY = walking ? Math.round(Math.abs(velo) * 1.2) : 0; // A: how far each foot swings from the hips in sprite px (half a stride): a step is A world px, so one full cycle (WALK_CYCLE) is 2*A world px. sway: hair and cloth lag behind the body
  const hg = app.h ?? 0, b = app.b ?? 1, cx = 16;
  const legL = 14 + hg * 2 - (app.sit ? 4 : 0), hip = PFEET - 1 - legL - bobY, torsoH = 12 + hg, shY = hip - torsoH;
  const headBot = shY - 1, headTop = headBot - 13, hcy = headTop + 6.5, ey = headTop + 7;
  const shW = [10, 12, 15][b], waistW = [8, 10, 13][b], hipW = [9, 11, 13][b];
  const skin = app.skin, skinD = sh(skin, -0.16), skinL = sh(skin, 0.07);
  const shirt = app.shirt, shirtD = sh(shirt, -0.22), shirtL = sh(shirt, 0.14);
  const pants = app.pants, pantsD = sh(pants, -0.25), pantsL = sh(pants, 0.12);
  const shoe = app.shoes, hc = app.hair, hd = sh(hc, -0.24), hl = sh(hc, 0.28);
  const jk = app.jacket, jkD = jk && sh(jk, -0.22), jkL = jk && sh(jk, 0.12);
  const sleeve = jk || (app.sleeves ? shirt : null);
  const st = app.style, eye = app.eye || '#3a2a1a';
  const side = d >= 2, f = d === 3 ? 1 : -1, front = d === 0, back = d === 1;
  const hx = cx + (front || back ? look + (walking ? Math.round(step * 0.8) : 0) : 0); // head x (turns when looking around, rocks a little while walking)
  // ---- hair that hangs behind the body
  if (front) {
    if (st === 'long') { P(hx - 7, headTop + 4, 14, shY - headTop + 6, hd); P(hx - 6, shY + 10, 12, 2, hd); }
    if (st === 'twin') { for (const s of [-1, 1]) { P(hx + s * 8 - 1 - (s < 0 ? 1 : 0), headTop + 4, 3, shY - headTop + 6, hd); P(hx + s * 8 - (s < 0 ? 1 : 0), shY + 9, 2, 3, hd); } }
    if (st === 'curly') E(hx, hcy - 0.5, 9, 8, hd);
  }
  if (side) {
    if (st === 'long') { const hh = shY - headTop + 7, h1 = Math.round(hh * 0.55), tr = walking ? Math.round(-f * (1 + sway * 1.6)) : 0; P(cx - f * 3 - (f > 0 ? 4 : 0), headTop + 5, 5, h1, hd); P(cx - f * 3 - (f > 0 ? 4 : 0) + tr, headTop + 5 + h1, 5, hh - h1, hd); }
    if (st === 'twin') P(cx - f * 6 - 1, headTop + 4, 3, shY - headTop + 6, hd);
  }
  if (app.cape && !back) { // cape behind the body
    const cp = app.cape, cD = sh(cp, -0.25), sw3 = walking ? step * 1.8 + 1 : 0;
    if (front) { P(cx - shW / 2 - 3, shY, shW + 6, hip - shY + 9, cp); P(cx - shW / 2 - 3, shY + 4, 2, hip - shY + 5, cD); P(cx + shW / 2 + 1, shY + 4, 2, hip - shY + 5, cD); P(cx - shW / 2 - 3, hip + 8, shW + 6, 1, cD); }
    else { const bx = f > 0 ? cx - 9 - sw3 : cx + 1 + sw3; P(bx, shY, 8, hip - shY + 9, cp); P(bx, hip + 8, 8, 1, cD); P(bx + (f > 0 ? 0 : 7), shY, 1, hip - shY + 9, cD); }
  }
  // ---- legs
  const kneeY = hip + Math.round((PFEET - 1 - hip) * 0.5);
  const shorts = app.shorts;
  if (app.sit && front) { // seated: the thighs point at the camera (a short lit block), the lower legs hang straight down
    const lw = Math.max(4, Math.floor(hipW / 2)), thH = 4, bottom = PFEET - 1;
    for (const s of [-1, 1]) {
      const lx = s < 0 ? cx - lw : cx;
      P(lx, hip, lw, thH, pants); P(lx, hip, lw, 1, pantsL); P(s < 0 ? lx : lx + lw - 1, hip + 1, 1, thH - 1, s < 0 ? pantsL : pantsD); P(lx, hip + thH - 1, lw, 1, pantsD);
      P(lx + (s < 0 ? 0 : 1), hip + thH, lw - 1, bottom - hip - thH - 1, shorts ? skin : pants); P(s < 0 ? lx : lx + lw - 1, hip + thH, 1, bottom - hip - thH - 1, s < 0 ? pantsL : pantsD);
      const sx = s < 0 ? lx - 1 : lx + 1; P(sx, bottom - 1, lw, 2, shoe); P(sx, bottom, lw, 1, sh(shoe, -0.35)); P(sx + 1, bottom - 1, 2, 1, sh(shoe, 0.25));
    }
    P(cx - 1, hip, 1, thH, pantsD);
  } else if (!side) {
    const lw = Math.max(4, Math.floor(hipW / 2));
    for (const s of [-1, 1]) {
      const fwdS = tri * s, liftS = Math.max(0, s * velo); // forward amount and swing-phase lift of this leg
      const dyF = walking ? Math.min(1, Math.round(fwdS * 1.4 * (back ? -1 : 1) - liftS * 3.2)) : 0; // toward the camera the forward foot comes DOWN the screen; away from it, it goes UP
      const lx = s < 0 ? cx - lw : cx;
      const bottom = PFEET - 1 + dyF;
      P(lx, hip, lw, kneeY - hip, shorts ? pants : pants);
      P(lx + (s < 0 ? 0 : 1), kneeY, lw - 1, bottom - kneeY - 1, shorts ? skin : pants);
      P(s < 0 ? lx : lx + lw - 1, hip, 1, bottom - hip - 1, s < 0 ? (shorts ? pantsL : pantsL) : pantsD);
      if (shorts) P(lx + (s < 0 ? 0 : 1), kneeY, lw - 1, 1, sh(skin, -0.08));
      // shoe
      const sx = s < 0 ? lx - 1 : lx + 1;
      P(sx, bottom - 1, lw, 2, shoe); P(sx, bottom, lw, 1, sh(shoe, -0.35)); P(sx + 1, bottom - 1, 2, 1, sh(shoe, 0.25));
    }
    P(cx - 1, hip, 1, kneeY - hip, pantsD);
  } else {
    const legW = b === 2 ? 5 : 4;
    const legPose = s => { const fwd = tri * s, lf = Math.round(Math.max(0, s * velo) * 3.4); return { kx: cx + f * (fwd * A * 0.5 + lf * 0.8), ky: kneeY - Math.round(lf * 0.7), fx: cx + f * fwd * A, lift: lf }; };
    for (const s of [-1, 1]) { // -1 far leg, 1 near leg
      const p = legPose(s); const c = s < 0 ? pantsD : pants; const cs = s < 0 ? sh(skin, -0.2) : skin;
      const ay = PFEET - 2 - p.lift;
      L(cx, hip + 1, p.kx, p.ky, legW, c);
      L(p.kx, p.ky, p.fx, ay - 1, legW - 1, shorts ? cs : c);
      if (s > 0 && !shorts) P(p.kx - f * 1 - (f > 0 ? 0 : 0), p.ky - 1, 1, 3, pantsL);
      const sc = s < 0 ? sh(shoe, -0.25) : shoe;
      P(p.fx - (f > 0 ? 2 : 3), ay - 1, 6, 2, sc); P(p.fx + (f > 0 ? 3 : -4), ay, 1, 1, sc); P(p.fx - (f > 0 ? 2 : 3), ay + 1, 6, 1, sh(sc, -0.35));
    }
  }
  // ---- skirt
  if (app.skirt) {
    const sc = app.skirt; const sw0 = side ? 8 : hipW, sw1 = (side ? 11 : hipW + 4) + (walking ? Math.round(sway * 1.4) : 0), skl = walking && side ? Math.round(-f * (0.8 + sway * 1.2)) : 0;
    for (let j = 0; j < 7; j++) { const w = Math.round(sw0 + (sw1 - sw0) * j / 6); P(cx - w / 2 + (side ? -f : 0) + Math.round(skl * j / 6), hip - 1 + j, w, 1, j === 6 ? sh(sc, -0.25) : sc); }
    if (!side) for (let k = -1; k <= 1; k += 2) P(cx + k * 3, hip + 2, 1, 4, sh(sc, -0.15));
  }
  // ---- arms behind the body (side view far arm)
  const armW = b === 2 ? 4 : 3;
  const armSw = walking ? 6 : 0, nearF = walking ? -step : 0, farF = walking ? step : 0; // arms swing opposite to the leg on the same side
  const handX = fw => cx + f * fw * armSw, handY = fw => hip + 2 - Math.max(0, fw) * 3.6; // the arm that swings forward bends and lifts
  const handC = skin;
  const drawArm = (sx, sy, hx2, hy2, c, cl, isFar) => {
    const mx = (sx + hx2) / 2, my = (sy + hy2) / 2;
    const up = sleeve ? c : (app.tank ? skin : c);
    L(sx, sy, mx, my, armW, isFar ? sh(up, -0.18) : up);
    L(mx, my, hx2, hy2, armW - 1, isFar ? sh(sleeve || skin, -0.18) : (sleeve || skin));
    if (!isFar && cl) L(sx - 0.5, sy, mx - 0.5, my, 1, cl);
    P(hx2 - 1.5, hy2 - 1, 3, 3, isFar ? skinD : handC);
  };
  if (side) {
    if (reach) drawArm(cx - f, shY + 2, cx + f * 9, shY + 3, shirt, null, true);
    else if (app.carry) drawArm(cx - f, shY + 2, cx + f * 7, shY + 6, shirt, null, true);
    else drawArm(cx - f, shY + 2, handX(farF), handY(farF), shirt, null, true);
  }
  if (app.acc === 3 && (back || side)) { // bag on the back / side
    const bc = app.bag; if (back) { P(cx - 5, shY + 2, 10, 9, bc); P(cx - 5, shY + 2, 10, 1, sh(bc, 0.2)); P(cx - 3, shY + 5, 6, 3, sh(bc, -0.2)); }
    else { P(cx - f * 6 - 3, shY + 2, 5, 9, bc); P(cx - f * 6 - 3, shY + 2, 5, 1, sh(bc, 0.2)); }
  }
  // ---- torso
  const tw = side ? [7, 8, 10][b] : shW;
  for (let j = 0; j < torsoH; j++) {
    const t = j / (torsoH - 1);
    let w = side ? tw + (j > 1 && j < 6 ? 1 : 0) : Math.round(t < 0.65 ? shW + (waistW - shW) * (t / 0.65) : waistW + (hipW - waistW) * ((t - 0.65) / 0.35));
    if (j === 0) w -= 2;
    const x0 = side ? cx - Math.floor(tw / 2) + (f > 0 && j > 1 && j < 6 ? 0 : 0) - (f < 0 && j > 1 && j < 6 ? 1 : 0) : cx - w / 2;
    P(x0, shY + j, w, 1, shirt);
    if (!side) { P(x0, shY + j, 1, 1, shirtL); P(x0 + w - 1, shY + j, 1, 1, shirtD); }
    else P(f > 0 ? x0 : x0 + w - 1, shY + j, 1, 1, shirtD);
  }
  const hemY = hip - 1;
  if (!side) {
    P(cx - waistW / 2 - (hipW - waistW) / 2, hemY, hipW, 1, shirtD);
    if (app.pattern === 1) for (let j = shY + 2; j < hip - 1; j += 3) P(cx - shW / 2 + 1, j, shW - 2, 1, app.shirt2);
    if (app.pattern === 2 && front) { P(cx - 2, shY + 3, 4, 4, app.shirt2); P(cx - 1, shY + 4, 2, 2, sh(app.shirt2, 0.35)); }
    if (front && !jk) P(cx - 2, shY, 4, 1, skinD); // neckline
    if (front && app.pattern === 3) { P(cx - 3, shY, 6, 1, shirtD); P(cx - 2, shY + 1, 1, 3, '#e8e8e8'); P(cx + 1, shY + 1, 1, 3, '#e8e8e8'); P(cx - 3, shY + 6, 6, 3, shirtD); }
    if (back && app.pattern === 3) { P(cx - 4, shY - 1, 8, 4, shirtD); P(cx - 3, shY, 6, 2, sh(shirt, -0.32)); }
  } else {
    if (app.pattern === 1) for (let j = shY + 2; j < hip - 1; j += 3) P(cx - Math.floor(tw / 2), j, tw, 1, app.shirt2);
    if (app.pattern === 3) P(cx - f * 3 - 2, shY - 1, 4, 3, shirtD);
    P(cx - Math.floor(tw / 2), hemY, tw, 1, shirtD);
  }
  if (jk) {
    if (front) { const w = shW; P(cx - w / 2, shY, 4, torsoH, jk); P(cx + w / 2 - 4, shY, 4, torsoH, jk); P(cx - w / 2 + 3, shY, 1, torsoH, jkD); P(cx + w / 2 - 4, shY, 1, torsoH, jkD); P(cx - 2, shY, 1, 3, jkL); P(cx + 1, shY, 1, 3, jkL); P(cx - w / 2, shY, 1, torsoH, jkL); }
    else if (back) { for (let j = 0; j < torsoH; j++) { const t = j / (torsoH - 1); const w = Math.round(t < 0.65 ? shW + (waistW - shW) * (t / 0.65) : waistW + (hipW - waistW) * ((t - 0.65) / 0.35)) - (j === 0 ? 2 : 0); P(cx - w / 2, shY + j, w, 1, jk); } P(cx, shY + 2, 1, torsoH - 3, jkD); P(cx - waistW / 2 - 1, hemY, hipW, 1, jkD); }
    else { P(cx - Math.floor(tw / 2), shY, tw, torsoH, jk); P(cx + f * (Math.floor(tw / 2) - 2), shY + 1, 2, torsoH - 1, shirt); P(cx - Math.floor(tw / 2), hemY, tw, 1, jkD); }
  }
  if (app.apron) {
    const ac = app.apron, acD = sh(ac, -0.2);
    if (front) { P(cx - waistW / 2, shY + 3, waistW, hip - shY + 3, ac); P(cx - waistW / 2 + 1, shY, 1, 3, ac); P(cx + waistW / 2 - 2, shY, 1, 3, ac); P(cx - waistW / 2, hip + 5, waistW, 1, acD); P(cx - 3, hip, 6, 1, acD); P(cx, hip, 1, 4, acD); }
    else if (back) { L(cx - shW / 2 + 2, shY, cx + 2, hip - 3, 1, ac); L(cx + shW / 2 - 2, shY, cx - 2, hip - 3, 1, ac); P(cx - waistW / 2, hip - 3, waistW, 1, ac); P(cx - 1, hip - 3, 3, 3, acD); }
    else { P(cx + f * (Math.floor(tw / 2) - 1) - (f > 0 ? 1 : 0), shY + 3, 2, hip - shY + 3, ac); P(cx - Math.floor(tw / 2), hip - 3, tw, 1, ac); }
  }
  if (app.badge && front) { P(cx - shW / 2 + 2, shY + 3, 3, 2, app.badge); P(cx - shW / 2 + 2, shY + 3, 3, 1, sh(app.badge, 0.3)); }
  if (app.acc === 3 && front) { L(cx - shW / 2 + 2, shY, cx + waistW / 2, hip - 2, 1, sh(app.bag, -0.25)); P(cx + waistW / 2 - 1, hip - 3, 5, 5, app.bag); P(cx + waistW / 2 - 1, hip - 3, 5, 1, sh(app.bag, 0.2)); }
  if (app.scarf) {
    const sc = app.scarf;
    if (side) { P(cx - 4, shY - 1, 8, 3, sc); P(cx - f * 3 - 1, shY + 1, 2, 5, sh(sc, -0.15)); }
    else { P(cx - shW / 2 + 1, shY - 1, shW - 2, 3, sc); P(cx - shW / 2 + 1, shY + 1, shW - 2, 1, sh(sc, -0.2)); if (front) { P(cx - 4, shY + 2, 3, 6, sc); P(cx - 4, shY + 7, 3, 1, sh(sc, -0.25)); } }
  }
  if (app.cape && back) { const cp = app.cape, cD = sh(cp, -0.25); P(cx - shW / 2 - 3, shY - 1, shW + 6, hip - shY + 11, cp); for (let k = -2; k <= 2; k += 2) P(cx + k * 2, shY + 2, 1, hip - shY + 7, cD); P(cx - shW / 2 - 3, hip + 10, shW + 6, 1, cD); P(cx - 2, shY - 1, 4, 1, '#d8b848'); }
  // ---- arms (front / back / near side arm)
  if (!side) {
    const ax = shW / 2 + armW / 2 - 0.5;
    for (const s of [-1, 1]) {
      const sx = cx + s * ax, sy = shY + 2;
      let hx2, hy2;
      if (reach && front) { hx2 = cx + s * 2; hy2 = shY + 7; }
      else if (reach && back) { hx2 = cx + s * (ax - 1); hy2 = shY - 4; }
      else if (app.sit && front) { hx2 = cx + s * (hipW / 2 - 1.5); hy2 = hip + 2; }
      else if (app.carry) { hx2 = back ? cx + s * (ax - 0.5) : cx + s * 3; hy2 = shY + 9; }
      else { const armF = walking ? -step * s : 0; hx2 = sx + s * 1 - (armF > 0 ? s * armF * 1.2 : -s * armF * 0.5); hy2 = hip + 2 - Math.max(0, armF) * 3.2 + Math.max(0, -armF) * 0.8; } // the forward arm lifts and swings in, the back arm drops and swings out
      drawArm(sx, sy, hx2, hy2, shirt, s < 0 ? shirtL : null, false);
    }
  } else {
    if (reach) drawArm(cx + f, shY + 2, cx + f * 10, shY + 4, shirt, null, false);
    else if (app.carry) drawArm(cx + f * 0, shY + 2, cx + f * 7, shY + 8, shirt, null, false);
    else drawArm(cx + f * 0, shY + 2, handX(nearF), handY(nearF), shirt, null, false);
  }
  // ---- neck
  P(cx - 2 + (side ? -f : 0), headBot - 1, 4, shY - headBot + 2, skinD);
  // ---- head
  if (!side) {
    E(hx, hcy, 6, 6.5, skin, 0.22);
    P(hx - 6, ey, 1, 3, skinD); P(hx + 5, ey, 1, 3, skinD); // ears
    if (front) {
      P(hx - 5, hcy - 2, 1, 5, skinL);
      drawFaceFront(x, ox, oy, app, hx, ey, look, eye, skin, skinD, hd, hc);
    }
  } else {
    E(cx, hcy, 6, 6.5, skin, 0.22);
    P(cx + f * 6 - (f > 0 ? 1 : 0), ey + 2, 1, 2, skin); // nose tip
    drawFaceSide(x, ox, oy, app, cx, ey, f, eye, skin, skinD, hd, hc);
    P(cx - f * 1 - 1, ey, 2, 3, skinD); // ear
  }
  // ---- hair
  const capH = !!(app.acc === 2);
  const bangs = (x0, x1, base, pat) => { for (let i = x0; i <= x1; i++) { const k = pat[(i - x0) % pat.length]; P(i, base, 1, k, hc); } };
  if (!side && front) {
    const hx0 = hx;
    if (st === 'buzz') { E(hx0, hcy - 0.5, 6.5, 6.5, hc); x.save(); x.beginPath(); x.rect(ox, oy + headTop + 3, PSW, 20); x.clip(); E(hx, hcy, 6, 6.5, skin, 0.22); x.restore(); drawFaceFront(x, ox, oy, app, hx, ey, look, eye, skin, skinD, hd, hc); P(hx0 - 3, headTop, 4, 1, hl); }
    else if (st === 'mohawk') { P(hx0 - 2, headTop - 3, 4, 7, hc); P(hx0 - 1, headTop - 3, 1, 5, hl); P(hx0 - 5, headTop + 1, 2, 3, sh(skin, -0.25)); P(hx0 + 3, headTop + 1, 2, 3, sh(skin, -0.25)); }
    else {
      E(hx0, hcy - 1.5, 7, 6.5, hc);       // re-draw face area under the fringe line by painting skin back below the hairline
      x.save(); x.beginPath(); x.rect(ox, oy + headTop + 5, PSW, 20); x.clip(); E(hx, hcy, 6, 6.5, skin, 0.22); x.restore();
      // redraw eyes/face since we repainted skin
      drawFaceFront(x, ox, oy, app, hx, ey, look, eye, skin, skinD, hd, hc);
      const sideLen = { short: 8, spiky: 9, long: 15, pony: 8, bob: 12, twin: 9, bun: 8, curly: 11, side: 10 }[st] || 8;
      const sw = st === 'bob' ? 3 : st === 'curly' ? 3 : 2;
      P(hx0 - 7, headTop + 3, sw, sideLen, hc); P(hx0 + 7 - sw, headTop + 3, sw, sideLen, hc);
      P(hx0 - 7, headTop + 3, 1, sideLen, hd); P(hx0 + 6, headTop + 3, 1, sideLen, hd);
      if (st === 'long') { P(hx0 - 7, headTop + 3, 3, sideLen + 4, hc); P(hx0 + 4, headTop + 3, 3, sideLen + 4, hc); P(hx0 - 5, headTop + 3, 1, sideLen + 3, hd); P(hx0 + 4, headTop + 3, 1, sideLen + 3, hd); }
      const pat = st === 'spiky' ? [3, 1, 2, 3, 1, 2] : st === 'bob' ? [2, 2, 2, 2, 2, 2] : st === 'side' ? [4, 4, 3, 3, 2, 2, 1, 1, 1, 1, 1, 1] : st === 'curly' ? [2, 1, 2, 1] : [2, 1, 2, 2, 1, 3, 1, 2];
      bangs(hx0 - 5, hx0 + 4, headTop + 4, pat);
      if (st === 'spiky') { for (const sx of [-5, -2, 1, 4]) { P(hx0 + sx, headTop - 2, 2, 2, hc); P(hx0 + sx, headTop - 3, 1, 1, hc); } P(hx0 - 8, headTop + 3, 1, 2, hc); P(hx0 + 7, headTop + 3, 1, 2, hc); }
      if (st === 'bun') { E(hx0, headTop - 1.5, 3.5, 3, hc); P(hx0 - 1, headTop - 3, 2, 1, hl); P(hx0 - 3, headTop + 1, 6, 1, app.tie || '#e84a6a'); }
      if (st === 'pony') { P(hx0 + 6, headTop + 2, 2, 6, hd); }
      if (st === 'twin') { P(hx0 - 9, headTop + 3, 3, 2, app.tie || '#e84a6a'); P(hx0 + 6, headTop + 3, 3, 2, app.tie || '#e84a6a'); }
      if (st === 'curly') { for (let k = 0; k < 7; k++) { const a = Math.PI * (1.05 + k * 0.15); P(hx0 + Math.cos(a) * 8 - 1, hcy - 1 + Math.sin(a) * 7.5 - 1, 2, 2, hc); } }
      // shine
      P(hx0 - 4, headTop + 1, 4, 1, hl); P(hx0 - 5, headTop + 2, 1, 1, hl); P(hx0 + 1, headTop + 1, 1, 1, hl);
    }
  } else if (back) {
    const hx0 = hx;
    if (st === 'buzz') { E(hx0, hcy, 6.2, 6.7, hd); for (let j = 0; j < 10; j += 2) P(hx0 - 4 + (j % 4), headTop + 2 + j, 1, 1, sh(skin, -0.2)); }
    else if (st === 'mohawk') { E(hx0, hcy, 6, 6.5, sh(skin, -0.12)); P(hx0 - 2, headTop - 3, 4, 14, hc); P(hx0 - 1, headTop - 3, 1, 10, hl); }
    else {
      E(hx0, hcy - 0.5, 7, 7, hc);
      const nape = { long: shY + 10, bob: headBot + 1, curly: headBot + 1 }[st];
      if (nape) { P(hx0 - 7, hcy, 14, nape - hcy, hc); P(hx0 - 7, hcy, 1, nape - hcy, hd); P(hx0 + 6, hcy, 1, nape - hcy, hd); if (st === 'long') { for (let k = -6; k <= 5; k += 2) P(hx0 + k, nape, 1, 1, hc); P(hx0 - 3, hcy + 2, 1, nape - hcy - 3, hd); P(hx0 + 2, hcy + 2, 1, nape - hcy - 3, hd); } }
      else { P(hx0 - 6, headBot - 3, 12, 2, hc); P(hx0 - 4, headBot - 1, 8, 1, hd); }
      if (st === 'pony') { P(hx0 - 2, headTop + 6, 4, 2, app.tie || '#e84a6a'); P(hx0 - 2, headTop + 8, 4, shY - headTop - 2, hc); P(hx0 - 1, headTop + 8, 2, shY - headTop + 1, hc); P(hx0 + 1, headTop + 8, 1, shY - headTop - 2, hd); }
      if (st === 'twin') { for (const s of [-1, 1]) { P(hx0 + s * 7 - 1, headTop + 3, 3, 2, app.tie || '#e84a6a'); P(hx0 + s * 7 - 1, headTop + 5, 3, shY - headTop + 4, hc); P(hx0 + s * 7 - (s < 0 ? 1 : -1), headTop + 5, 1, shY - headTop + 4, hd); } }
      if (st === 'bun') { E(hx0, headTop - 1, 3.5, 3, hc); P(hx0 - 3, headTop + 1, 6, 1, app.tie || '#e84a6a'); }
      if (st === 'spiky') for (const sx of [-5, -2, 1, 4]) { P(hx0 + sx, headTop - 2, 2, 2, hc); }
      if (st === 'curly') { for (let k = 0; k < 9; k++) { const a = Math.PI * (0.9 + k * 0.15); P(hx0 + Math.cos(a) * 8 - 1, hcy + Math.sin(a) * 7.5 - 1, 2, 2, hc); } }
      P(hx0 - 3, headTop + 1, 5, 1, hl); P(hx0 - 4, headTop + 2, 2, 1, hl);
      for (let k = -3; k <= 3; k += 3) P(hx0 + k, headTop + 5, 1, 5, hd);
    }
  } else if (side) {
    const bx = cx - f * 1;
    if (st === 'buzz') { E(cx - f, hcy - 1, 6.3, 6, hc); x.save(); x.beginPath(); x.rect(ox, oy + headTop + 4, PSW, 20); x.clip(); E(cx, hcy, 6, 6.5, skin, 0.22); x.restore(); drawFaceSide(x, ox, oy, app, cx, ey, f, eye, skin, skinD, hd, hc); P(cx - f * 5 - 2, headTop + 3, 4, 6, hd); P(cx - f * 1 - 1, ey, 2, 3, skinD); }
    else if (st === 'mohawk') { P(cx - f - 2, headTop - 3, 5, 5, hc); P(cx - f * 4 - 2, headTop + 1, 5, 6, hc); P(cx - f, headTop - 3, 1, 3, hl); }
    else {
      E(bx, hcy - 1, 7, 6.5, hc);
      x.save(); x.beginPath(); if (f > 0) x.rect(ox + cx + 1, oy + headTop + 4, 10, 20); else x.rect(ox + cx - 11, oy + headTop + 4, 10, 20); x.clip(); E(cx, hcy, 6, 6.5, skin, 0.22); x.restore();
      drawFaceSide(x, ox, oy, app, cx, ey, f, eye, skin, skinD, hd, hc);
      const backLen = { long: shY + 10, bob: headBot, curly: headBot }[st] || headBot - 3;
      P(f > 0 ? cx - 7 : cx + 1, hcy, 6, backLen - hcy, hc); P(f > 0 ? cx - 7 : cx + 6, hcy, 1, backLen - hcy, hd);
      P(cx - f * 1 - 1, ey, 2, 3, skinD); // ear in front of hair
      for (let i = 0; i < 4; i++) P(cx + f * (2 + i) - (f < 0 ? 1 : 0), headTop + 4, 1, [2, 1, 3, 1][i] + (st === 'side' ? 2 : 0), hc);
      if (st === 'spiky') { for (const sx of [-4, -1, 2]) P(cx + f * sx - 1, headTop - 2, 2, 2, hc); P(cx - f * 8 - (f > 0 ? 0 : 1), headTop + 2, 2, 2, hc); }
      if (st === 'pony') { P(cx - f * 7 - (f > 0 ? 1 : 0), headTop + 3, 2, 2, app.tie || '#e84a6a'); L(cx - f * 8, headTop + 5, cx - f * 9, shY + 3, 3, hc); }
      if (st === 'twin') { P(cx - f * 6 - 1, headTop + 3, 3, 2, app.tie || '#e84a6a'); }
      if (st === 'bun') { E(cx - f * 3, headTop - 1, 3.5, 3, hc); }
      if (st === 'curly') E(bx - f, hcy - 2, 7.5, 6, hc);
      P(cx - f * 2 - 1, headTop + 1, 4, 1, hl);
    }
  }
  // ---- accessories on the head
  if (app.acc === 1) { // glasses
    const gc = app.gcol || '#5a5a72';
    if (front) { const e2 = look; const ex1 = hx - 4 + e2, ex2 = hx + 1 + e2; for (const ex of [ex1, ex2]) { P(ex - 1, ey - 1, 5, 1, gc); P(ex - 1, ey + 3, 5, 1, U.shade(gc, 0.3)); P(ex - 1, ey, 1, 3, gc); P(ex + 3, ey, 1, 3, gc); P(ex + 2, ey + 1, 1, 1, '#ffffff'); } P(ex1 + 3, ey, 1, 1, gc); }
    else if (side) { const ex = cx + f * 3 - 1; P(ex - 1, ey - 1, 4, 1, gc); P(ex - 1, ey + 3, 4, 1, gc); P(f > 0 ? ex + 2 : ex - 1, ey - 1, 1, 5, gc); L(ex + (f > 0 ? -1 : 2), ey, cx - f, ey, 1, gc); }
  }
  if (capH) {
    const cc = app.cap, ccD = sh(cc, -0.25);
    const ccx = side ? cx - f : hx;
    E(ccx, headTop + 3.5, 7, 4.5, cc); P(ccx - 7, headTop + 4, 14, 1, ccD); P(ccx - 3, headTop, 3, 1, sh(cc, 0.25));
    if (front) { P(ccx - 6, headTop + 5, 12, 1, ccD); P(ccx - 4, headTop + 6, 8, 1, sh(cc, -0.4)); }
    if (side) { P(f > 0 ? ccx + 4 : ccx - 9, headTop + 5, 5, 1, ccD); P(f > 0 ? ccx + 5 : ccx - 9, headTop + 6, 4, 1, sh(cc, -0.4)); }
    if (back) { P(ccx - 2, headTop + 5, 4, 1, sh(cc, -0.4)); }
  }
  if (app.phones) {
    const pc = app.phones;
    if (!side) { P(hx - 6, headTop - 1, 12, 1, pc); P(hx - 7, headTop, 1, 2, pc); P(hx + 6, headTop, 1, 2, pc); P(hx - 8, ey - 1, 3, 4, pc); P(hx + 5, ey - 1, 3, 4, pc); P(hx - 8, ey - 1, 3, 1, sh(pc, 0.3)); P(hx + 5, ey - 1, 3, 1, sh(pc, 0.3)); }
    else { P(cx - f * 2 - 3, headTop - 1, 6, 1, pc); P(cx - f * 1 - 2, ey - 1, 4, 4, pc); P(cx - f * 1 - 2, ey - 1, 4, 1, sh(pc, 0.3)); }
  }
  // ---- costume pieces and props
  const ccx2 = side ? cx - f : hx;
  if (app.cape && front) P(cx - 2, shY, 4, 1, '#d8b848');
  if (app.ears) {
    const ec = app.ears;
    if (!side) { for (const s2 of [-1, 1]) { const e0 = hx + s2 * 4; P(e0 - 1, headTop - 3, 2, 1, ec); P(e0 - 2, headTop - 2, 4, 1, ec); P(e0 - 3, headTop - 1, 5, 2, ec); if (front) P(e0 - 1, headTop - 2, 2, 2, '#ff9ec0'); } }
    else { P(cx - f * 2 - 1, headTop - 3, 3, 1, ec); P(cx - f * 2 - 2, headTop - 2, 5, 3, ec); P(cx - f * 2 - 1 + f, headTop - 1, 2, 2, '#ff9ec0'); }
  }
  if (app.hat) {
    const hcol = app.hatCol || '#c8a060', hD = sh(hcol, -0.25), hL = sh(hcol, 0.2);
    if (app.hat === 'beret') { E(ccx2, headTop + 2, 7.5, 3, hcol); P(ccx2 - 7, headTop + 3, 14, 1, hD); P(ccx2 - 1, headTop - 2, 2, 2, hcol); P(ccx2 - 3, headTop, 4, 1, hL); }
    else if (app.hat === 'sun') { P(ccx2 - 10, headTop + 3, 20, 2, hcol); P(ccx2 - 10, headTop + 5, 20, 1, hD); E(ccx2, headTop + 1, 6, 4, hcol); P(ccx2 - 6, headTop + 2, 12, 1, '#d84a4a'); P(ccx2 - 3, headTop - 1, 4, 1, hL); }
    else if (app.hat === 'bucket') { P(ccx2 - 6, headTop - 1, 12, 5, hcol); P(ccx2 - 9, headTop + 4, 18, 2, hD); P(ccx2 - 6, headTop + 1, 12, 1, hL); P(ccx2 - 6, headTop + 3, 12, 1, hD); }
    else if (app.hat === 'band') { P(ccx2 - 7, headTop + 3, 14, 2, hcol); if (front) { P(hx - 3, headTop + 3, 6, 2, '#d0d8e4'); P(hx - 3, headTop + 3, 6, 1, '#ffffff'); P(hx - 1, headTop + 4, 2, 1, '#8a94a4'); } if (back) { P(hx + 5, headTop + 4, 3, 5, hcol); P(hx + 7, headTop + 8, 2, 4, hD); } if (side) P(cx - f * 7 - (f > 0 ? 1 : -1), headTop + 4, 3, 5, hcol); }
    else if (app.hat === 'bow') { const bx = side ? cx - f * 3 : hx + 4; P(bx - 3, headTop - 3, 4, 4, hcol); P(bx + 2, headTop - 3, 4, 4, hcol); P(bx - 1, headTop - 2, 4, 2, hD); P(bx - 3, headTop - 3, 4, 1, hL); P(bx + 2, headTop - 3, 4, 1, hL); }
  }
  if (app.shades) {
    const gc = '#101018', gl = '#6a7aa0';
    if (front) { P(hx - 5 + look, ey - 1, 5, 3, gc); P(hx + look, ey - 1, 5, 3, gc); P(hx - 1 + look, ey - 1, 2, 1, gc); P(hx - 4 + look, ey - 1, 2, 1, gl); P(hx + 1 + look, ey - 1, 2, 1, gl); }
    else if (side) { const ex = cx + f * 3 - 1; P(ex - 1, ey - 1, 4, 3, gc); P(ex, ey - 1, 2, 1, gl); L(ex + (f > 0 ? -1 : 3), ey, cx - f, ey, 1, gc); }
  }
  if (app.necktie) {
    const tc = app.necktie;
    if (front) { P(cx - 2, shY - 1, 1, 2, '#f4f4f4'); P(cx + 1, shY - 1, 1, 2, '#f4f4f4'); P(cx - 1, shY, 2, 2, tc); P(cx - 1, shY + 2, 2, 6, tc); P(cx, shY + 2, 1, 5, sh(tc, -0.22)); P(cx - 1, shY + 8, 1, 1, tc); }
    else if (side) P(cx + f * 3 - 1, shY + 1, 2, 7, tc);
  }
  if (app.cam) {
    if (front || back) { P(cx - 4, shY, 1, 6, '#1a1a1a'); P(cx + 3, shY, 1, 6, '#1a1a1a'); }
    if (front) { P(cx - 3, shY + 6, 7, 4, '#2a2a30'); P(cx - 3, shY + 6, 7, 1, '#5a5a66'); P(cx - 1, shY + 7, 3, 2, '#9ad8ff'); P(cx, shY + 7, 1, 1, '#ffffff'); P(cx + 2, shY + 5, 2, 1, '#e8e8e8'); }
    if (side) { P(cx + f * 4 - 2, shY + 5, 4, 4, '#2a2a30'); P(cx + f * 6 - (f > 0 ? 1 : 0), shY + 6, 1, 2, '#9ad8ff'); P(cx + f * 2, shY + 1, 1, 4, '#1a1a1a'); }
  }
  if (app.brief) {
    const bc = '#4a3220'; const by2 = hip + 2; const bx2 = side ? handX(nearF) - 3 : cx + shW / 2 + armW / 2 - 2;
    P(bx2, by2, 7, 5, bc); P(bx2, by2, 7, 1, sh(bc, 0.25)); P(bx2 + 2, by2 - 1, 3, 1, '#1a1a1a'); P(bx2 + 3, by2 + 2, 1, 1, '#d8b848'); P(bx2, by2 + 4, 7, 1, sh(bc, -0.3));
  }
  if (app.cane) {
    const cc = '#7a5a34';
    if (side) { L(handX(nearF), hip + 2, cx + f * 6, PFEET - 1, 1, cc); P(handX(nearF) - 1, hip + 1, 3, 1, cc); }
    else { const cxn = cx - (shW / 2 + armW / 2) - 1; P(cxn, hip + 3, 1, PFEET - hip - 4, cc); P(cxn - 1, hip + 2, 3, 1, cc); }
  }
}
const LINE = '#1a1020', MOUTH_IN = '#7a1a3a';
function drawFaceFront(x, ox, oy, app, hx, ey, look, eye, skin, skinD, hd, hc) {
  const P = (px, py, w, h, c) => { x.fillStyle = c; x.fillRect(ox + Math.round(px), oy + Math.round(py), w, h); };
  const ex = app.expr || 'neutral', e2 = look, ex1 = hx - 4 + e2, ex2 = hx + 1 + e2, mc = U.shade(skin, -0.42), mx = hx - 1 + e2 * 0.5;
  const pup = (ex0, io, dy = 0) => { P(ex0 + io, ey + 1 + dy, 2, 2, eye); P(ex0 + io, ey + 2 + dy, 2, 1, U.shade(eye, -0.35)); P(ex0 + io, ey + 1 + dy, 1, 1, '#ffffff'); };
  const open = (ex0, io) => { P(ex0, ey, 3, 1, LINE); P(ex0, ey + 1, 3, 2, '#ffffff'); pup(ex0, io); };
  for (const [e0, left] of [[ex1, true], [ex2, false]]) {
    const io = e2 < 0 ? 0 : e2 > 0 ? 1 : (left ? 1 : 0), inner = left ? 1 : -1; // inner direction: toward the nose
    const brow = (dy1, dy2, dy3) => { if (left) { P(e0, ey + dy1, 1, 1, hd); P(e0 + 1, ey + dy2, 1, 1, hd); P(e0 + 2, ey + dy3, 1, 1, hd); } else { P(e0, ey + dy3, 1, 1, hd); P(e0 + 1, ey + dy2, 1, 1, hd); P(e0 + 2, ey + dy1, 1, 1, hd); } };
    switch (ex) {
      case 'happy': case 'laugh': P(e0, ey + 2, 1, 1, LINE); P(e0 + 1, ey + 1, 1, 1, LINE); P(e0 + 2, ey + 2, 1, 1, LINE); brow(-2, -3, -2); break;
      case 'closed': P(e0, ey + 1, 3, 1, LINE); P(e0 + 1, ey + 2, 1, 1, U.shade(skin, -0.2)); brow(-2, -2, -2); break;
      case 'yawn': P(e0, ey + 1, 3, 1, LINE); P(e0, ey + 2, 3, 1, U.shade(skin, -0.2)); brow(-3, -3, -3); break;
      case 'angry': P(e0, ey + 1, 3, 1, LINE); P(e0, ey + 2, 3, 1, '#ffffff'); P(e0 + io, ey + 2, 2, 1, eye); brow(-1, left ? -1 : -1, 0); if (left) { P(e0, ey - 2, 1, 1, hd); P(e0 + 1, ey - 1, 2, 1, hd); P(e0 + 2, ey, 1, 1, hd); } else { P(e0 + 2, ey - 2, 1, 1, hd); P(e0, ey - 1, 2, 1, hd); P(e0, ey, 1, 1, hd); } break;
      case 'annoyed': P(e0, ey + 1, 3, 1, LINE); P(e0, ey + 2, 3, 1, '#ffffff'); P(e0 + io, ey + 2, 2, 1, eye); P(e0, ey, 3, 1, U.shade(skin, -0.12)); brow(-1, -1, -1); break;
      case 'sad': case 'worry': open(e0, io); P(e0 + (left ? 0 : 2), ey + 3, 1, 1, '#9ad8ff'); if (left) { P(e0, ey - 1, 1, 1, hd); P(e0 + 1, ey - 2, 2, 1, hd); } else { P(e0 + 2, ey - 1, 1, 1, hd); P(e0, ey - 2, 2, 1, hd); } break;
      case 'surprise': P(e0, ey - 1, 3, 1, LINE); P(e0, ey, 3, 4, '#ffffff'); P(e0 + 1, ey + 1, 1, 2, eye); P(e0 + 1, ey + 1, 1, 1, LINE); P(e0, ey + 3, 3, 1, LINE); brow(-3, -4, -3); break;
      case 'love': { const hcol = '#ff3a7a'; P(e0, ey, 1, 1, hcol); P(e0 + 2, ey, 1, 1, hcol); P(e0, ey + 1, 3, 1, hcol); P(e0 + 1, ey + 2, 1, 1, hcol); P(e0 + 1, ey, 1, 1, '#ffd0e0'); brow(-2, -3, -2); break; }
      case 'think': open(e0, left ? 1 : 1); P(e0 + 1, ey + 1, 2, 1, eye); P(e0 + 1, ey + 2, 2, 1, '#ffffff'); if (left) { P(e0, ey - 3, 1, 1, hd); P(e0 + 1, ey - 3, 2, 1, hd); } else { P(e0, ey - 2, 3, 1, hd); } break;
      default: open(e0, io); if (ex === 'talk') brow(-2, -3, -2); else brow(-2, -2, -2);
    }
    if (app.lash && ex !== 'angry') P(left ? e0 - 1 : e0 + 3, ey, 1, 1, LINE);
  }
  P(hx - 1 + e2 * 0.5, ey + 3, 1, 1, skinD); // nose
  if (app.blush || ex === 'happy' || ex === 'laugh' || ex === 'love' || ex === 'surprise' && false) { const bc = ex === 'love' ? '#ff6a9a' : '#ff9aa8'; P(ex1 - 1, ey + 3, 2, 1, bc); P(ex2 + 2, ey + 3, 2, 1, bc); }
  if (app.beard) { P(hx - 4, ey + 4, 8, 2, U.shade(hc, -0.1)); P(hx - 3, ey + 6, 6, 1, U.shade(hc, -0.1)); }
  switch (ex) { // mouth
    case 'happy': P(mx - 1, ey + 5, 1, 1, mc); P(mx, ey + 6, 2, 1, mc); P(mx + 2, ey + 5, 1, 1, mc); break;
    case 'laugh': P(mx - 1, ey + 5, 4, 1, mc); P(mx - 1, ey + 6, 4, 1, MOUTH_IN); P(mx, ey + 7, 2, 1, '#ff7a8a'); P(mx - 1, ey + 5, 4, 1, '#ffffff'); break;
    case 'love': P(mx - 1, ey + 5, 1, 1, mc); P(mx, ey + 6, 2, 1, mc); P(mx + 2, ey + 5, 1, 1, mc); break;
    case 'sad': case 'worry': P(mx, ey + 5, 2, 1, mc); P(mx - 1, ey + 6, 1, 1, mc); P(mx + 2, ey + 6, 1, 1, mc); break;
    case 'annoyed': P(mx - 1, ey + 6, 4, 1, mc); break;
    case 'angry': P(mx - 1, ey + 5, 4, 1, '#ffffff'); P(mx - 1, ey + 6, 4, 1, mc); P(mx, ey + 5, 1, 1, mc); P(mx + 2, ey + 5, 1, 1, mc); break;
    case 'surprise': P(mx, ey + 5, 2, 2, MOUTH_IN); P(mx - 1, ey + 5, 1, 2, mc); P(mx + 2, ey + 5, 1, 2, mc); break;
    case 'yawn': P(mx - 1, ey + 5, 4, 3, mc); P(mx, ey + 5, 2, 3, MOUTH_IN); P(mx, ey + 7, 2, 1, '#ff7a8a'); break;
    case 'talk': P(mx, ey + 5, 2, 2, MOUTH_IN); P(mx - 1, ey + 5, 1, 1, mc); P(mx + 2, ey + 5, 1, 1, mc); P(mx, ey + 7, 2, 1, mc); break;
    case 'think': P(mx + 1, ey + 5, 2, 1, mc); P(mx, ey + 6, 1, 1, mc); break;
    case 'closed': P(mx, ey + 5, 2, 1, mc); break;
    default: P(mx, ey + 5, 2, 1, U.shade(skin, -0.38));
  }
  P(hx - 6, ey, 1, 3, skinD); P(hx + 5, ey, 1, 3, skinD);
}
function drawFaceSide(x, ox, oy, app, cx, ey, f, eye, skin, skinD, hd, hc) {
  const P = (px, py, w, h, c) => { x.fillStyle = c; x.fillRect(ox + Math.round(px), oy + Math.round(py), w, h); };
  const ex = app.expr || 'neutral', e0 = cx + f * 3 - 1, mc = U.shade(skin, -0.42), mx = cx + f * 4 - (f > 0 ? 0 : 1);
  switch (ex) {
    case 'happy': case 'laugh': P(e0, ey + 2, 1, 1, LINE); P(e0 + 1, ey + 1, 1, 1, LINE); P(e0 + 2, ey + 2, 1, 1, LINE); P(e0, ey - 3, 3, 1, hd); break;
    case 'closed': P(e0, ey + 1, 2, 1, LINE); P(e0, ey - 2, 3, 1, hd); break;
    case 'yawn': P(e0, ey + 1, 2, 1, LINE); P(e0, ey - 3, 3, 1, hd); break;
    case 'angry': P(e0, ey + 1, 2, 1, LINE); P(e0, ey + 2, 2, 1, '#ffffff'); P(e0 + (f > 0 ? 1 : 0), ey + 2, 1, 1, eye); P(e0 + (f > 0 ? 0 : 0), ey - 1, 1, 1, hd); P(e0 + 1, ey - 1, 2, 1, hd); P(e0 + (f > 0 ? 2 : -1), ey, 1, 1, hd); break;
    case 'annoyed': P(e0, ey + 1, 2, 1, LINE); P(e0, ey + 2, 2, 1, '#ffffff'); P(e0 + (f > 0 ? 1 : 0), ey + 2, 1, 1, eye); P(e0, ey, 2, 1, U.shade(skin, -0.12)); P(e0, ey - 1, 3, 1, hd); break;
    case 'sad': case 'worry': P(e0, ey, 2, 1, LINE); P(e0, ey + 1, 2, 2, '#ffffff'); P(e0 + (f > 0 ? 1 : 0), ey + 1, 1, 2, eye); P(e0 + (f > 0 ? 1 : 0), ey + 3, 1, 1, '#9ad8ff'); P(e0, ey - 1, 1, 1, hd); P(e0 + 1, ey - 2, 2, 1, hd); break;
    case 'surprise': P(e0, ey - 1, 2, 1, LINE); P(e0, ey, 2, 4, '#ffffff'); P(e0 + (f > 0 ? 1 : 0), ey + 1, 1, 2, eye); P(e0, ey - 4, 3, 1, hd); break;
    case 'love': P(e0, ey, 1, 1, '#ff3a7a'); P(e0 + 1, ey, 1, 1, '#ff3a7a'); P(e0, ey + 1, 2, 1, '#ff3a7a'); P(e0 + (f > 0 ? 0 : 1), ey + 2, 1, 1, '#ff3a7a'); P(e0, ey - 3, 3, 1, hd); break;
    case 'think': P(e0, ey, 2, 1, LINE); P(e0, ey + 1, 2, 2, '#ffffff'); P(e0 + (f > 0 ? 1 : 0), ey + 1, 1, 1, eye); P(e0, ey - 3, 3, 1, hd); break;
    default: P(e0, ey, 2, 1, LINE); P(e0, ey + 1, 2, 2, '#ffffff'); P(e0 + (f > 0 ? 1 : 0), ey + 1, 1, 2, eye); P(e0 + (f > 0 ? 1 : 0), ey + 1, 1, 1, '#ffffff'); P(e0, ey - 2, 3, 1, hd);
  }
  if (app.lash && ex !== 'angry') P(e0 + (f > 0 ? 2 : -1), ey, 1, 1, LINE);
  if (app.blush || ex === 'happy' || ex === 'laugh' || ex === 'love') P(cx + f * 2 - 1, ey + 3, 2, 1, ex === 'love' ? '#ff6a9a' : '#ff9aa8');
  if (app.beard) P(cx + f * 1 - 2, ey + 4, 6, 3, U.shade(hc, -0.1));
  switch (ex) {
    case 'happy': case 'love': P(mx, ey + 5, 2, 1, mc); P(mx + (f > 0 ? 1 : -1), ey + 4, 1, 1, mc); break;
    case 'laugh': P(mx, ey + 5, 2, 2, MOUTH_IN); P(mx + (f > 0 ? 1 : -1), ey + 4, 1, 1, mc); break;
    case 'sad': case 'worry': P(mx, ey + 5, 2, 1, mc); P(mx + (f > 0 ? 1 : -1), ey + 6, 1, 1, mc); break;
    case 'angry': case 'annoyed': P(mx, ey + 6, 2, 1, mc); break;
    case 'surprise': case 'yawn': case 'talk': P(mx, ey + 5, 2, 2, MOUTH_IN); break;
    default: P(mx, ey + 5, 2, 1, U.shade(skin, -0.38));
  }
}
function randomAppearance(rng = Math.random) {
  const pk = a => a[Math.floor(rng() * a.length)];
  const shirts = ['#d84a4a', '#4a7ad8', '#4ab86a', '#e8c84a', '#8a4ad8', '#e87ab8', '#3a3a4a', '#e8e8e8', '#d8843a', '#3ab8b8', '#6a4a3a', '#a8a8b8', '#1a1a2a', '#f0e0c0', '#5a7a4a', '#c8a0e0', '#2a4a7a'];
  const pants = ['#2a3a6a', '#3a3a3a', '#5a4a3a', '#6a6a7a', '#1a1a2a', '#8a6a4a', '#4a2a4a', '#3a5a8a', '#c8b898', '#4a5a3a'];
  const hairs = ['#1a1414', '#2a1a14', '#3a2418', '#5a3a1a', '#8a5a2a', '#d8b870', '#eeeeee', '#888890', '#c84a3a', '#ff9ec8', '#5a8cff', '#7a4ab0', '#3ac8a8'];
  const eyes = ['#3a2a1a', '#5a3a1a', '#2a4a8a', '#3a6a3a', '#6a4a8a', '#8a2a2a', '#2a2a2a', '#4a8ab8'];
  const r = rng(); const fem = rng() < 0.5; const shirt = pk(shirts);
  const style = fem ? pk(['long', 'long', 'pony', 'bob', 'twin', 'bun', 'side', 'short', 'curly', 'long']) : pk(['short', 'short', 'spiky', 'buzz', 'mohawk', 'side', 'curly', 'short', 'spiky', 'pony']);
  return {
    key: 'p' + Math.floor(rng() * 1e9), skin: pk(SKINS), hair: rng() < 0.72 ? pk(hairs.slice(0, 8)) : pk(hairs), eye: pk(eyes),
    style, shirt, shirt2: U.shade(pk(shirts), 0.1), pattern: pk([0, 0, 0, 1, 2, 2, 3]), pants: pk(pants), shoes: pk(['#1a1a1a', '#e8e8e8', '#8a3a2a', '#2a2a5a', '#d84a4a', '#6a4a2a']),
    acc: r < 0.2 ? 1 : r < 0.36 ? 2 : r < 0.6 ? 3 : 0, cap: pk(['#d84a4a', '#2a2a5a', '#e8c84a', '#3a8a3a', '#1a1a1a']), bag: pk(['#6a4a2a', '#3a3a5a', '#d84a8a', '#2a6a4a']),
    h: fem ? pk([-1, 0, 0, 0, 1]) : pk([0, 0, 1, 1, 2]), b: pk([0, 1, 1, 1, 2]),
    skirt: fem && rng() < 0.35 ? pk(['#2a2a5a', '#8a2a3a', '#3a3a3a', '#d8b0c8', '#5a4a8a']) : null,
    shorts: rng() < 0.12, sleeves: rng() < 0.35,
    jacket: rng() < 0.26 ? pk(['#2a2a3a', '#5a3a2a', '#3a4a6a', '#6a6a2a', '#8a1a2a', '#c8c8d0']) : null,
    scarf: rng() < 0.08 ? pk(['#e84a4a', '#e8c84a', '#4ab8e8']) : null,
    phones: rng() < 0.12 ? pk(['#1a1a1a', '#e8e8e8', '#ff5ad8']) : null,
    blush: fem ? rng() < 0.55 : rng() < 0.12, lash: fem, beard: !fem && rng() < 0.14, tie: pk(['#e84a6a', '#ffd23a', '#5ac8ff', '#ffffff']),
  };
}

// Shopper looks: each kind of visitor gets its own outfit and props on top of a random face and body
function archApp(kind, rng = Math.random) {
  const a = randomAppearance(rng); const pk = arr => arr[Math.floor(rng() * arr.length)]; const fem = !!a.lash;
  const bright = ['#ff8a5a', '#4ad8c8', '#ffd23a', '#ff6ab8', '#5aa8ff', '#8aff7a', '#c07aff', '#ff5a5a'];
  const vivid = ['#ff9ec8', '#5a8cff', '#7a4ab0', '#3ac8a8', '#c84a3a', '#ffd23a', '#9a5aff', '#ff7a3a'];
  const dark = ['#1a1414', '#2a1a14', '#3a2418', '#5a3a1a'];
  const set = o => Object.assign(a, o); a.key += kind[0];
  switch (kind) {
    case 'student': set({ jacket: pk(['#1a2a5a', '#2a2a3a', '#3a2a4a']), shirt: '#f4f4f4', shirt2: '#dcdcdc', pattern: 0, necktie: pk(['#d83a4a', '#3a6ad8', '#e8c84a']), pants: '#2e2e44', skirt: fem ? pk(['#3a3a6a', '#4a2a3a', '#2a3a4a']) : null, shorts: false, sleeves: false, acc: 3, bag: pk(['#2a2a2a', '#3a4a8a', '#8a3a3a', '#d86a9a']), shoes: pk(['#1a1a1a', '#e8e8e8', '#5a3a2a']), hair: pk(dark), scarf: null, phones: rng() < 0.2 ? '#e8e8e8' : null, h: fem ? -1 : 0, style: fem ? pk(['long', 'pony', 'bob', 'twin', 'short']) : pk(['short', 'spiky', 'side', 'buzz']) }); break;
    case 'kid': set({ h: -3, b: 0, lash: false, beard: false, blush: true, jacket: null, sleeves: false, pattern: pk([0, 1, 2, 2]), shirt: pk(bright), shirt2: pk(bright), shorts: rng() < 0.6, skirt: fem && rng() < 0.5 ? pk(['#d86a9a', '#6ab8e8', '#e8c84a']) : null, acc: pk([3, 3, 0]), bag: pk(bright), scarf: null, phones: null, hair: rng() < 0.8 ? pk(dark.concat(['#8a5a2a', '#d8b870'])) : pk(vivid), style: fem ? pk(['twin', 'pony', 'bob', 'short', 'bun']) : pk(['short', 'spiky', 'buzz', 'side']) }); break;
    case 'office': set({ jacket: pk(['#2a2a34', '#3a3a46', '#1a1a28', '#4a4a56']), shirt: '#f4f4f4', shirt2: '#dcdcdc', pattern: 0, necktie: pk(['#d83a4a', '#3a6ad8', '#e8c84a', '#8a3ab8']), pants: '#22222c', skirt: fem ? '#2a2a34' : null, shorts: false, sleeves: false, brief: true, acc: rng() < 0.3 ? 1 : 0, scarf: null, phones: null, hair: pk(dark), shoes: '#1a1a1a', h: pk([0, 1]), b: pk([1, 1, 2]), style: fem ? pk(['bob', 'bun', 'pony', 'long']) : pk(['short', 'side', 'short', 'spiky']) }); break;
    case 'cosplay': {
      const v = Math.floor(rng() * 4);
      if (v === 0) set({ lash: true, beard: false, hair: pk(vivid), style: 'twin', ears: pk(['#f0f0f0', '#ffd0e0', '#2a2a30']), apron: '#f4f4f4', shirt: '#2a2a3a', skirt: '#2a2a3a', jacket: null, sleeves: false, pattern: 0, hat: 'bow', hatCol: '#ff6a9a', shorts: false, acc: 0, blush: true, shoes: '#2a2a2a' });
      else if (v === 1) set({ hair: '#ffd23a', style: 'spiky', hat: 'band', hatCol: '#2a4a9a', jacket: '#e87a2a', shirt: '#2a2a3a', pants: '#2a3a6a', skirt: null, shorts: false, sleeves: true, acc: 0, scarf: null, shoes: '#2a3a6a', cap: null });
      else if (v === 2) set({ cape: pk(['#d82a2a', '#2a4ad8', '#8a2ad8', '#1a1a2a']), shades: true, hair: pk(vivid), style: pk(['spiky', 'side', 'short']), shirt: pk(bright), jacket: null, sleeves: false, pants: '#2a2a3a', skirt: null, shorts: false, shoes: pk(['#d82a2a', '#1a1a1a']), acc: 0 });
      else set({ lash: true, beard: false, hair: pk(vivid), style: 'twin', hat: 'bow', hatCol: pk(['#ff6a9a', '#6ab8ff']), shirt: pk(['#ffd0e8', '#d0e8ff', '#f8f0c8']), jacket: null, sleeves: false, skirt: pk(['#ff9ac8', '#9ac8ff', '#c8a0ff']), shorts: false, shoes: '#f4f4f4', acc: 0, blush: true });
      break;
    }
    case 'tourist': set({ hat: pk(['sun', 'sun', 'bucket']), hatCol: pk(['#e8d098', '#f0e0a8', '#e87a3a', '#4ab8c8']), cam: true, pattern: 2, shirt: pk(bright), shirt2: '#ffffff', jacket: null, sleeves: false, shorts: true, skirt: null, pants: pk(['#c8b898', '#d8d0b0', '#8ab8d8']), shoes: pk(['#e8e8e8', '#c8a878']), acc: 0, b: pk([1, 2, 2]), h: pk([0, 1]) }); break;
    case 'streamer': set({ phones: pk(['#ff5ad8', '#5ad8ff', '#e8e8e8', '#1a1a1a']), jacket: pk(['#2a2a3a', '#6a2ab8', '#2ab8a8', '#d83a6a']), sleeves: true, pattern: 0, shirt: '#e8e8f0', pants: '#2a2a3a', shoes: '#e8e8e8', hair: rng() < 0.6 ? pk(vivid) : a.hair, style: pk(['spiky', 'side', 'short', 'long']), acc: rng() < 0.3 ? 1 : 0, cam: rng() < 0.5, skirt: null }); break;
    case 'reseller': set({ jacket: '#16161e', shirt: '#2a2a34', pattern: 0, shades: true, acc: 2, cap: '#16161e', pants: '#2a2a34', shoes: '#e8e8e8', scarf: null, phones: null, skirt: null, shorts: false, style: pk(['short', 'buzz', 'side']), b: 1 }); break;
    case 'senior': set({ hair: pk(['#eeeeee', '#c8c8d0', '#888890', '#b8b8c0']), style: fem ? pk(['bun', 'bob', 'short', 'curly']) : pk(['short', 'side', 'buzz']), jacket: pk(['#6a5a3a', '#5a6a4a', '#8a5a5a', '#4a5a7a']), shirt: '#f0e8d8', sleeves: false, pattern: 0, pants: pk(['#6a5a4a', '#4a4a56', '#8a7a5a']), skirt: fem && rng() < 0.5 ? '#6a4a5a' : null, shorts: false, cane: true, acc: 1, gcol: '#7a6a5a', h: -1, b: pk([1, 1, 2]), beard: !fem && rng() < 0.3, blush: false, shoes: '#4a3a2a', scarf: null, hat: rng() < 0.3 ? 'beret' : null, hatCol: '#6a3a3a', phones: null }); break;
    case 'wealthy': set({ jacket: '#14141c', shirt: '#f4f4f4', shirt2: '#dcdcdc', pattern: 0, necktie: pk(['#d8b848', '#c82a3a']), pants: '#14141c', skirt: null, shorts: false, sleeves: false, shoes: '#101010', shades: rng() < 0.6, brief: true, acc: 0, scarf: rng() < 0.3 ? '#e8e8e8' : null, phones: null, hair: pk(dark.concat(['#eeeeee'])) }); break;
    case 'hunter': set({ jacket: pk(['#2a2a3a', '#3a2a2a', '#1a2a2a']), acc: 1, gcol: '#2a2a2a', phones: null, scarf: rng() < 0.4 ? '#c82a3a' : null, pattern: 0 }); break;
    case 'tcg': set({ jacket: pk(bright.concat(['#3a3a4a', '#5a4a8a'])), sleeves: true, acc: pk([3, 3, 2]), bag: pk(['#3a3a5a', '#2a6a4a']), pattern: 0, shorts: false }); break;
    case 'enthusiast': set({ pattern: 2, shirt: pk(['#2a2a3a', '#e8e8e8', '#d84a4a', '#4a7ad8']), shirt2: pk(bright), acc: pk([3, 1, 3]), bag: pk(['#d84a8a', '#3a3a5a']), jacket: null }); break;
    case 'figfan': set({ acc: 1, gcol: '#3a3a4a', pattern: pk([0, 3]), bag: '#3a3a5a' }); break;
    case 'parent': set({ acc: 3, bag: pk(['#c8a878', '#d86a9a', '#6a8ab8']), h: pk([0, 1]), b: pk([1, 1, 2]), shorts: false, jacket: rng() < 0.5 ? pk(['#5a6a4a', '#8a6a5a', '#4a5a7a']) : null }); break;
  }
  return a;
}

// ---------- Tiles ----------
const tileCache = {};
function tileTex(kind) {
  if (tileCache[kind]) return tileCache[kind];
  const [cv, x] = mkCanvas(16, 16); const r = mulberry32(hashStr(kind));
  const noise = (base, amt) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { if (r() < 0.25) { x.fillStyle = U.shade(base, (r() - 0.5) * amt); x.fillRect(i, j, 1, 1); } } };
  if (kind === 'wood') { x.fillStyle = '#8a5a34'; x.fillRect(0, 0, 16, 16); for (let j = 0; j < 16; j += 4) { x.fillStyle = '#6a4024'; x.fillRect(0, j + 3, 16, 1); x.fillStyle = '#9a6a40'; x.fillRect(0, j, 16, 1); x.fillStyle = '#6a4024'; x.fillRect(((j * 5) % 16), j, 1, 3); } noise('#8a5a34', 0.12); }
  else if (kind === 'wood2') { x.fillStyle = '#7a4e2e'; x.fillRect(0, 0, 16, 16); for (let j = 0; j < 16; j += 4) { x.fillStyle = '#5a3820'; x.fillRect(0, j + 3, 16, 1); x.fillRect(((j * 7 + 9) % 16), j, 1, 3); } noise('#7a4e2e', 0.12); }
  else if (kind === 'check') { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { x.fillStyle = (i + j) % 2 ? '#2a2a4a' : '#d8d0c0'; x.fillRect(i * 8, j * 8, 8, 8); } noise('#888', 0.1); }
  else if (kind === 'concrete') { x.fillStyle = '#6a6a72'; x.fillRect(0, 0, 16, 16); noise('#6a6a72', 0.15); x.fillStyle = '#5a5a62'; x.fillRect(0, 15, 16, 1); x.fillRect(15, 0, 1, 16); }
  else if (kind === 'walk') { x.fillStyle = '#9a9aa0'; x.fillRect(0, 0, 16, 16); noise('#9a9aa0', 0.12); x.fillStyle = '#7a7a80'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16); }
  else if (kind === 'street') { x.fillStyle = '#3a3a40'; x.fillRect(0, 0, 16, 16); noise('#3a3a40', 0.15); x.fillStyle = '#c8b84a'; x.fillRect(2, 12, 6, 1); }
  else if (kind === 'walltop') { x.fillStyle = '#3a2a4a'; x.fillRect(0, 0, 16, 16); noise('#3a2a4a', 0.08); }
  else if (kind === 'wallface') { ditherRect(x, 0, 0, 16, 16, '#e8d8b8', '#b8a888'); x.fillStyle = '#7a5a3a'; x.fillRect(0, 12, 16, 4); x.fillStyle = '#5a3a2a'; x.fillRect(0, 12, 16, 1); }
  else if (kind === 'wallface2') { ditherRect(x, 0, 0, 16, 16, '#9a9aa8', '#7a7a88'); x.fillStyle = '#4a4a58'; x.fillRect(0, 13, 16, 3); }
  else if (kind === 'void') { x.fillStyle = '#1a1620'; x.fillRect(0, 0, 16, 16); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) if ((i + j) % 8 === 0) { x.fillStyle = '#2a2430'; x.fillRect(i, j, 1, 1); } }
  else if (kind === 'door') { x.fillStyle = '#5a5a62'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#7a7a82'; x.fillRect(0, 7, 16, 2); noise('#5a5a62', 0.1); }
  else if (kind === 'mat') { x.fillStyle = '#7a2a3a'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#9a3a4a'; x.fillRect(1, 1, 14, 14); x.fillStyle = '#7a2a3a'; for (let j = 2; j < 14; j += 2) x.fillRect(2, j, 12, 1); }
  else if (kind === 'pallet') { x.fillStyle = '#6a6a72'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#a8844a'; for (let j = 1; j < 16; j += 5) x.fillRect(1, j, 14, 3); x.fillStyle = '#e8c84a'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 15, 16, 1); }
  tileCache[kind] = cv; return cv;
}
