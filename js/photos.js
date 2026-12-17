// ---------- Character pictures: full-resolution cards, figures and packs ----------
// Pixel versions (cardArtPx/figArtPx/packArtPx) are still used for the tiny in-shop sprites.
let IMGMAP = { c: {}, f: {} };
const PHOTO = new Map(); // path -> HTMLImageElement (loaded) | 'loading' | 'err'
let photoDirty = false;
// ---- picture bundle: ONE download holds every character picture, all decoded up front so nothing ever pops in late ----
const PACK = { state: 'idle', loaded: 0, total: 0, bytes: 0, size: 0, done: null };
const isPic = p => !!p && typeof p === 'object';
function picsNeeded() { return IMGMAP.pack ? Object.keys(IMGMAP.pack.items) : []; }
async function loadPack(onProgress) {
  const pk = IMGMAP.pack; if (!pk) { PACK.state = 'failed'; return false; }
  PACK.state = 'loading'; PACK.size = pk.size; PACK.total = Object.keys(pk.items).length; PACK.loaded = 0; PACK.bytes = 0;
  const ac = new AbortController(); let last = performance.now(), t0 = last;
  const dog = setInterval(() => { const now = performance.now(); if (now - last > 8000 || now - t0 > 60000) ac.abort(); }, 500); // stalled or too slow: stop and load pictures one by one instead
  try {
    let res;
    if (location.protocol === 'file:') { // opened straight from a folder (offline copy): browsers refuse fetch() there, so the bundle comes as a script holding the same bytes
      await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'img/pack.js'; sc.onload = ok; sc.onerror = () => no(new Error('pack.js missing')); document.head.appendChild(sc); });
      const b = atob(window.__PACKB64); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); window.__PACKB64 = null; res = new Response(u);
    } else res = await fetch(pk.file, { signal: ac.signal });
    if (!res.ok) throw new Error('bundle ' + res.status);
    const reader = res.body && res.body.getReader ? res.body.getReader() : null; let buf;
    if (reader) { const parts = []; let got = 0; for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; PACK.bytes = got; last = performance.now(); onProgress && onProgress(got / pk.size * 0.7); } if (got < pk.size) throw new Error('short bundle'); buf = new Uint8Array(got); let o = 0; for (const p of parts) { buf.set(p, o); o += p.length; } }
    else buf = new Uint8Array(await res.arrayBuffer());
    const entries = Object.entries(pk.items); let next = 0;
    const worker = async () => { while (next < entries.length) { const [path, [off, len]] = entries[next++]; const blob = new Blob([buf.subarray(off, off + len)], { type: 'image/webp' }); const url = URL.createObjectURL(blob); const im = new Image(); im.src = url; try { await im.decode(); PHOTO.set(path, im); } catch (e) { PHOTO.set(path, 'miss'); } PACK.loaded++; if ((PACK.loaded & 15) === 0) onProgress && onProgress(0.7 + 0.3 * PACK.loaded / PACK.total); } };
    await Promise.all(Array.from({ length: 6 }, worker));
    PACK.state = 'ready'; hiClear(); photoDirty = true; onProgress && onProgress(1); return true;
  } catch (e) { console.warn('picture bundle unavailable; loading pictures one by one', e && e.message); PACK.state = 'failed'; for (const [k, v] of PHOTO) if (v === 'loading' || v === 'miss') PHOTO.delete(k); photoDirty = true; return false; }
  finally { clearInterval(dog); }
}
window.IMGMAP_READY = (window.__IMGMAP ? Promise.resolve(window.__IMGMAP) : fetch('img/map.json?v=' + Date.now()).then(r => r.ok ? r.json() : null)).then(m => { if (!m) return; IMGMAP = m; hiClear(); photoDirty = true; }).catch(() => { });
window.PICS_READY = window.IMGMAP_READY.then(() => { window.__picProg = window.__picProg || (() => { }); PACK.done = loadPack(p => window.__picProg(p)); return PACK.done; });
// the picture of one card or figure: its own (a mod can give single cards their own art), else its character's
function cardPic(c) { return (c && c.img) || photoPath('c', c.fr, c.char); }
function photoPath(kind, frIdx, ch) { const f = DB.FR[frIdx]; if (!f || !f.feat) return null; const e = IMGMAP[kind][f.key + '|' + ch]; return e ? e.p : null; }
function pendingPhoto(path) { if (!path) return false; const p = PHOTO.get(path); return !isPic(p) && p !== 'err'; }
// Pictures fetched on their own (while the bundle is still coming, or if it failed): a few at a time, and a failed one is tried again instead of staying blank.
const PQ = { active: 0, max: 10, q: [], tries: new Map(), errAt: new Map() };
function photoPump() {
  while (PQ.active < PQ.max && PQ.q.length) {
    const path = PQ.q.shift(); if (isPic(PHOTO.get(path))) continue; // the bundle delivered it meanwhile
    PQ.active++; const im = new Image(); im.decoding = 'async';
    const fin = ok => {
      PQ.active--;
      if (ok) { PHOTO.set(path, im); PQ.tries.delete(path); hiClear(); photoDirty = true; }
      else { const n = (PQ.tries.get(path) || 0) + 1; PQ.tries.set(path, n); if (n < 3) setTimeout(() => { PQ.q.push(path); photoPump(); }, 700 * n); else { PHOTO.set(path, 'err'); PQ.errAt.set(path, performance.now()); } }
      photoPump();
    };
    im.onload = () => fin(true); im.onerror = () => fin(false);
    im.src = path.replace(/^(img\/[cf]\/.*)\.jpg$/, '$1.webp');
  }
}
function photo(path, urgent) { // urgent: needed on screen right now, so it goes to the front of the line
  if (!path) return null; let p = PHOTO.get(path);
  if (isPic(p)) return p;
  if (PACK.state === 'idle') return null; // the picture map is not loaded yet
  if (p === 'miss' || (p === 'err' && performance.now() - (PQ.errAt.get(path) || 0) > 20000)) { PQ.tries.delete(path); p = undefined; } // one that failed earlier is tried again after a while
  if (!p) { PHOTO.set(path, 'loading'); if (urgent) PQ.q.unshift(path); else PQ.q.push(path); photoPump(); }
  else if (urgent && p === 'loading') { const i = PQ.q.indexOf(path); if (i > 0) { PQ.q.splice(i, 1); PQ.q.unshift(path); } }
  return null;
}
// repaint any visible art once pictures arrive
setInterval(() => { if (!photoDirty) return; photoDirty = false; if (typeof UI !== 'undefined') { UI.paintArt(document); } }, 250);
function hiClear() { hiCache.clear(); hiBytes = 0; }
const hiCache = new Map(); const ART_S = 1.6; let hiBytes = 0; const HI_BUDGET = 220e6;
function hiGet(key, make) { if (hiCache.has(key)) { const v = hiCache.get(key); hiCache.delete(key); hiCache.set(key, v); return v; } const v = make(); if (!v) return null; v.__b = v.width * v.height * 4; hiCache.set(key, v); hiBytes += v.__b; while (hiBytes > HI_BUDGET && hiCache.size > 4) { const k = hiCache.keys().next().value; hiBytes -= hiCache.get(k).__b || 0; hiCache.delete(k); } return v; }
function rr(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
function cover(x, im, X, Y, W, H, yb = 0.15) {
  const ia = im.width / im.height, ba = W / H; let sw, sh, sx, sy;
  if (ia > ba) { sh = im.height; sw = sh * ba; sx = (im.width - sw) / 2; sy = 0; } else { sw = im.width; sh = sw / ba; sx = 0; sy = (im.height - sh) * yb; }
  x.drawImage(im, sx, sy, sw, sh, X, Y, W, H);
}
// show the whole picture (never cropped) over a soft blurred copy of itself
function fitPhoto(x, im, X, Y, W, H) {
  const ar = (im.width / im.height) / (W / H); if (ar > 0.9 && ar < 1.1) { x.drawImage(im, X, Y, W, H); return; }
  const [b, bx] = mkCanvas(6, 8); bx.imageSmoothingEnabled = true; bx.drawImage(im, 0, 0, 6, 8);
  x.save(); x.imageSmoothingEnabled = true; x.drawImage(b, X, Y, W, H); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(X, Y, W, H); x.restore();
  const s = Math.min(W / im.width, H / im.height), w = im.width * s, h = im.height * s;
  x.drawImage(im, X + (W - w) / 2, Y + (H - h) / 2, w, h);
}
function fitText(x, s, maxW, size, weight = 'bold', fam = '"Trebuchet MS",Verdana,sans-serif') { let sz = size; do { x.font = `${weight} ${sz}px ${fam}`; if (x.measureText(s).width <= maxW) break; sz--; } while (sz > 8); return sz; }
function rarGrad(x, r, X, Y, W, H) {
  const R = RAR[r];
  if (r === 9) { const g = x.createLinearGradient(X, Y, X + W, Y + H); ['#ff5a8a', '#ffd23a', '#5aff9a', '#5ac8ff', '#b05aff', '#ff5a8a'].forEach((c, i) => g.addColorStop(i / 5, c)); return g; }
  const g = x.createLinearGradient(X, Y, X + W, Y + H); g.addColorStop(0, U.shade(R.col, 0.35)); g.addColorStop(0.5, R.col); g.addColorStop(1, U.shade(R.col, -0.35)); return g;
}
// ---- cards (250 x 350)
function cardArt(ci) {
  const c = DB.CARDS[ci]; const p = cardPic(c); const im = photo(p);
  return hiGet('c' + ci + (im ? 'p' : ''), () => drawCardHi(ci, im));
}
// ---- card frame system: one family of frames, six finishes by rarity (matte, brushed foil, engraved gold, sunburst, prism, museum)
const TIER = r => r <= 1 ? 0 : r <= 3 ? 1 : r <= 5 ? 2 : r <= 7 ? 3 : r === 8 ? 4 : 5;
function chamf(x, X, Y, W, H, c) { x.beginPath(); x.moveTo(X + c, Y); x.lineTo(X + W - c, Y); x.lineTo(X + W, Y + c); x.lineTo(X + W, Y + H - c); x.lineTo(X + W - c, Y + H); x.lineTo(X + c, Y + H); x.lineTo(X, Y + H - c); x.lineTo(X, Y + c); x.closePath(); }
function hexPath(x, cx, cy, r) { x.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3 - Math.PI / 2 + Math.PI / 6; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); }
function cardBezel(x, W, H, rar, rad, bz) {
  const R = RAR[rar], T = TIER(rar), col = R.col, rnd = mulberry32(hashStr('bz' + rar));
  rr(x, 0, 0, W, H, rad); x.fillStyle = '#0b0912'; x.fill();
  const g = x.createLinearGradient(0, 0, W, H);
  if (T === 5) ['#ffffff', '#c6c6d0', '#ffffff', '#8e8e9c', '#f6f6f6'].forEach((c, i) => g.addColorStop(i / 4, c));
  else if (T === 4) ['#7af5ff', '#ff9ae8', '#ffe98a', '#8affc8', '#9ab0ff', '#7af5ff'].forEach((c, i) => g.addColorStop(i / 5, c));
  else [[0, 0.6], [0.22, 0.25], [0.5, -0.12], [0.72, 0.3], [1, -0.5]].forEach(([p, a]) => g.addColorStop(p, U.shade(col, a)));
  rr(x, 1, 1, W - 2, H - 2, rad - 1); x.fillStyle = g; x.fill();
  x.save(); rr(x, 1, 1, W - 2, H - 2, rad - 1); x.clip();
  if (T === 0) { for (let k = 0; k < 140; k++) { x.fillStyle = k % 2 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.18)'; x.fillRect(rnd() * W, rnd() * H, 1, 1); } }
  else if (T === 1) { x.lineWidth = 1; for (let k = -H; k < W; k += 4) { x.strokeStyle = 'rgba(255,255,255,.17)'; x.beginPath(); x.moveTo(k, 0); x.lineTo(k + H, H); x.stroke(); x.strokeStyle = 'rgba(0,0,0,.08)'; x.beginPath(); x.moveTo(k + 2, 0); x.lineTo(k + 2 + H, H); x.stroke(); } }
  else if (T === 2) { const s = x.createLinearGradient(0, 0, W, H); s.addColorStop(0.3, 'rgba(255,255,255,0)'); s.addColorStop(0.48, 'rgba(255,255,255,.5)'); s.addColorStop(0.52, 'rgba(255,255,255,.5)'); s.addColorStop(0.7, 'rgba(255,255,255,0)'); x.fillStyle = s; x.fillRect(0, 0, W, H);
    x.setLineDash([1.5, 3]); x.lineWidth = 1; x.strokeStyle = 'rgba(40,20,0,.55)'; rr(x, 4, 4, W - 8, H - 8, rad - 4); x.stroke(); x.setLineDash([]); }
  else if (T === 3) { x.fillStyle = 'rgba(255,255,255,.2)'; for (let k = 0; k < 40; k++) { const a0 = k / 40 * 6.283, a1 = (k + 0.5) / 40 * 6.283; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + Math.cos(a0) * 400, H / 2 + Math.sin(a0) * 400); x.lineTo(W / 2 + Math.cos(a1) * 400, H / 2 + Math.sin(a1) * 400); x.fill(); } }
  else if (T === 4) { x.lineWidth = 6; x.strokeStyle = 'rgba(255,255,255,.28)'; for (let k = -H; k < W; k += 16) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + H, H); x.stroke(); } }
  else { x.fillStyle = 'rgba(10,8,18,.92)'; for (let j = 0; j * 5 < H; j++) for (let i = 0; i * 5 < W; i++) if ((i + j) & 1) x.fillRect(i * 5, j * 5, 5, 5); }
  x.restore();
  rr(x, 1, 1, W - 2, H - 2, rad - 1); x.lineWidth = 1; x.strokeStyle = 'rgba(255,255,255,.65)'; x.stroke();
  rr(x, bz - 1, bz - 1, W - 2 * bz + 2, H - 2 * bz + 2, rad - 5); x.lineWidth = 2; x.strokeStyle = '#0b0912'; x.stroke();
}
function cardPanel(x, W, H, rad, bz, tint, top = '#15131f') {
  rr(x, bz, bz, W - 2 * bz, H - 2 * bz, rad - 5); const g = x.createLinearGradient(0, bz, 0, H - bz); g.addColorStop(0, U.shade(tint, -0.7)); g.addColorStop(0.45, top); g.addColorStop(1, '#0d0b16'); x.fillStyle = g; x.fill();
  x.save(); x.clip(); x.lineWidth = 1; x.strokeStyle = 'rgba(255,255,255,.04)'; for (let k = -H; k < W + H; k += 14) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + H, H); x.stroke(); x.beginPath(); x.moveTo(k + H, 0); x.lineTo(k, H); x.stroke(); } x.restore();
}
function elemGem(x, el, cx, cy, r, col) {
  hexPath(x, cx, cy, r + 2); x.fillStyle = '#0b0912'; x.fill();
  hexPath(x, cx, cy, r); const g = x.createLinearGradient(cx, cy - r, cx, cy + r); g.addColorStop(0, U.shade(col, 0.45)); g.addColorStop(1, U.shade(col, -0.3)); x.fillStyle = g; x.fill(); x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,255,255,.9)'; x.stroke();
  x.save(); x.translate(cx, cy); x.scale(r / 15, r / 15); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = 1.7; x.lineCap = 'round'; x.lineJoin = 'round'; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 1.5; x.shadowOffsetY = 1;
  const poly = pts => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
  switch (el) {
    case 'Fire': x.beginPath(); x.moveTo(0, -9); x.bezierCurveTo(2, -5, 7, -2, 6, 3); x.bezierCurveTo(5, 8, -5, 8, -6, 3); x.bezierCurveTo(-7, 0, -4, -1, -3, -4); x.bezierCurveTo(-1, -3, 0, -5, 0, -9); x.fill(); break;
    case 'Water': x.beginPath(); x.moveTo(0, -9); x.bezierCurveTo(3, -4, 7, 0, 7, 4); x.arc(0, 4, 7, 0, Math.PI); x.bezierCurveTo(-7, 0, -3, -4, 0, -9); x.fill(); break;
    case 'Wind': for (const y of [-5, 0, 5]) { x.beginPath(); x.moveTo(-8, y); x.quadraticCurveTo(0, y - 5, 6, y - 1.5); x.stroke(); } break;
    case 'Earth': poly([[-7, 2], [-4, -6], [3, -7], [8, 0], [5, 7], [-4, 7]]); break;
    case 'Light': x.beginPath(); x.arc(0, 0, 4, 0, 6.283); x.fill(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.beginPath(); x.moveTo(Math.cos(a) * 6.5, Math.sin(a) * 6.5); x.lineTo(Math.cos(a) * 9.5, Math.sin(a) * 9.5); x.stroke(); } break;
    case 'Dark': x.beginPath(); x.moveTo(3, -8); x.bezierCurveTo(-8, -6, -8, 6, 3, 8); x.bezierCurveTo(-3, 4, -3, -4, 3, -8); x.fill(); break;
    case 'Thunder': poly([[2, -9], [-5, 1], [-1, 1], [-3, 9], [5, -2], [0.5, -2]]); break;
    default: x.beginPath(); x.arc(0, 0, 7, 0, 6.283); x.stroke(); x.beginPath(); x.arc(0, 0, 2.4, 0, 6.283); x.fill();
  }
  x.restore();
}
function raritySeal(x, cx, cy, r, rar) {
  const R = RAR[rar], T = TIER(rar); x.save();
  x.beginPath(); x.arc(cx, cy, r + 2.5, 0, 6.283); x.fillStyle = '#0b0912'; x.fill();
  x.beginPath(); x.arc(cx, cy, r, 0, 6.283); const g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  if (T === 5) { g.addColorStop(0, '#fff'); g.addColorStop(1, '#8e8e9c'); } else if (T === 4) { ['#7af5ff', '#ff9ae8', '#ffe98a'].forEach((c, i) => g.addColorStop(i / 2, c)); } else { g.addColorStop(0, U.shade(R.col, 0.5)); g.addColorStop(0.55, R.col); g.addColorStop(1, U.shade(R.col, -0.45)); }
  x.fillStyle = g; x.fill(); x.lineWidth = 1.2; x.strokeStyle = 'rgba(255,255,255,.8)'; x.stroke();
  x.beginPath(); x.arc(cx, cy, r - 3.5, 0, 6.283); x.lineWidth = 1; x.strokeStyle = 'rgba(0,0,0,.4)'; x.stroke();
  x.fillStyle = T === 5 ? '#111' : (R.col === '#33ffee' || R.col === '#ffcc33' || R.col === '#6fd36f' || R.col === '#b8b8c0') ? '#1a1228' : '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const sz = fitText(x, R.s, r * 1.45, r * 0.85, 'bold', '"Trebuchet MS",Verdana,sans-serif'); x.fillText(R.s, cx, cy + 0.5); x.textAlign = 'left'; x.restore();
}
function statPlate(x, X, Y, W, label, v, col, kind) {
  chamf(x, X, Y, W, 26, 6); const g = x.createLinearGradient(0, Y, 0, Y + 26); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = '#0b0912'; x.fill(); x.fillStyle = g; x.fill(); x.lineWidth = 1.5; x.strokeStyle = col; x.stroke();
  const ix = kind === 'atk' ? X + 11 : X + W - 11; x.save(); x.translate(ix, Y + 13); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 2; x.lineCap = 'round';
  if (kind === 'atk') { x.beginPath(); x.moveTo(-4, 5); x.lineTo(5, -5); x.stroke(); x.beginPath(); x.moveTo(-5, -1); x.lineTo(1, 5); x.lineWidth = 1.6; x.stroke(); }
  else { x.beginPath(); x.moveTo(0, -6); x.lineTo(5.5, -3.5); x.lineTo(4.5, 2); x.lineTo(0, 6.5); x.lineTo(-4.5, 2); x.lineTo(-5.5, -3.5); x.closePath(); x.fill(); }
  x.restore();
  x.textBaseline = 'middle'; x.font = 'bold 8.5px "Trebuchet MS",sans-serif'; x.letterSpacing = '0.8px'; x.fillStyle = col;
  if (kind === 'atk') { x.fillText(label, X + 21, Y + 14); x.letterSpacing = '0px'; x.fillStyle = '#fff'; x.font = 'bold 15px "Trebuchet MS",sans-serif'; x.textAlign = 'right'; x.fillText(v, X + W - 14, Y + 14); }
  else { x.textAlign = 'right'; x.fillText(label, X + W - 21, Y + 14); x.letterSpacing = '0px'; x.fillStyle = '#fff'; x.font = 'bold 15px "Trebuchet MS",sans-serif'; x.textAlign = 'left'; x.fillText(v, X + 14, Y + 14); }
  x.textAlign = 'left';
}
function cardCorners(x, X, Y, W, H, col) { x.save(); x.strokeStyle = col; x.lineWidth = 2; x.lineCap = 'square'; const L = 14, o = 3; for (const [px, py, dx, dy] of [[X, Y, 1, 1], [X + W, Y, -1, 1], [X, Y + H, 1, -1], [X + W, Y + H, -1, -1]]) { x.beginPath(); x.moveTo(px + dx * (o + L), py + dy * o); x.lineTo(px + dx * o, py + dy * o); x.lineTo(px + dx * o, py + dy * (o + L)); x.stroke(); } x.restore(); }
function drawCardHi(ci, im, SC = ART_S) {
  const c = DB.CARDS[ci], f = DB.FR[c.fr], R = RAR[c.r], T = TIER(c.r); const W = 250, H = 350, rad = 13, bz = 8;
  const [cv, x] = mkCanvas(W * SC, H * SC); x.scale(SC, SC); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; cv.hi = true;
  const ec = ELEM_COL[c.el];
  cardBezel(x, W, H, c.r, rad, bz); cardPanel(x, W, H, rad, bz, f.col);
  // name plate
  const NX = 13, NY = 13, NW = W - 26, NH = 29; chamf(x, NX, NY, NW, NH, 7);
  const nb = x.createLinearGradient(0, NY, 0, NY + NH); nb.addColorStop(0, U.shade(f.col, 0.28)); nb.addColorStop(0.5, f.col); nb.addColorStop(1, U.shade(f.col, -0.42)); x.fillStyle = nb; x.fill(); x.lineWidth = 1.5; x.strokeStyle = '#0b0912'; x.stroke();
  x.save(); chamf(x, NX, NY, NW, NH, 7); x.clip(); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(NX, NY, NW, 2); x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.moveTo(NX + NW * 0.62, NY); x.lineTo(NX + NW, NY); x.lineTo(NX + NW, NY + NH); x.lineTo(NX + NW * 0.62 - 12, NY + NH); x.fill(); x.restore();
  x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.65)'; x.shadowOffsetY = 1; x.shadowBlur = 2; x.textBaseline = 'middle';
  fitText(x, c.char, W - 82, 19, 'bold italic'); x.fillText(c.char, 22, NY + NH / 2 + 0.5); x.shadowColor = 'transparent'; x.shadowOffsetY = 0; x.shadowBlur = 0;
  elemGem(x, c.el, W - 31, NY + NH / 2, 14, ec);
  // art window
  const AX = 14, AY = 48, AW = W - 28, AH = 222;
  x.save(); chamf(x, AX, AY, AW, AH, 6); x.clip();
  const bg = x.createLinearGradient(0, AY, 0, AY + AH); bg.addColorStop(0, U.shade(ec, 0.3)); bg.addColorStop(1, U.shade(ec, -0.45)); x.fillStyle = bg; x.fillRect(AX, AY, AW, AH);
  if (im) { coverVar(x, im, AX, AY, AW, AH, hashStr(c.uid)); x.globalCompositeOperation = 'soft-light'; x.fillStyle = ec; x.globalAlpha = 0.32; x.fillRect(AX, AY, AW, AH); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  else if (!cardPic(c)) emblemArt(x, c.uid, ec, AX, AY, AW, AH, f.name); // made-up show: a designed emblem, not a pixel doll
  if (c.r >= 3) { // holo sheen
    x.globalCompositeOperation = 'overlay'; const g = x.createLinearGradient(AX, AY, AX + AW, AY + AH);
    g.addColorStop(0, 'rgba(255,80,200,0.0)'); g.addColorStop(0.35, 'rgba(120,220,255,0.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0.45)'); g.addColorStop(0.65, 'rgba(255,230,120,0.35)'); g.addColorStop(1, 'rgba(255,80,200,0.0)');
    x.fillStyle = g; x.fillRect(AX, AY, AW, AH); x.globalCompositeOperation = 'source-over';
  }
  if (c.r >= 6) { const h = hashStr(c.uid); x.fillStyle = 'rgba(255,255,230,0.9)'; for (let k = 0; k < 18; k++) { const sx = AX + ((h >>> (k % 24)) * 37 + k * 53) % AW, sy = AY + ((h >>> ((k + 5) % 24)) * 29 + k * 41) % AH, s = 1.5 + (k % 3); x.beginPath(); x.moveTo(sx, sy - s * 2); x.lineTo(sx + s * 0.5, sy - s * 0.5); x.lineTo(sx + s * 2, sy); x.lineTo(sx + s * 0.5, sy + s * 0.5); x.lineTo(sx, sy + s * 2); x.lineTo(sx - s * 0.5, sy + s * 0.5); x.lineTo(sx - s * 2, sy); x.lineTo(sx - s * 0.5, sy - s * 0.5); x.fill(); } }
  // caption ribbon
  { const cg = x.createLinearGradient(0, AY + AH - 54, 0, AY + AH); cg.addColorStop(0, 'rgba(10,6,30,0)'); cg.addColorStop(1, 'rgba(10,6,30,0.86)'); x.fillStyle = cg; x.fillRect(AX, AY + AH - 54, AW, 54); x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.shadowColor = 'rgba(0,0,0,.9)'; x.shadowBlur = 4; fitText(x, `"${c.ep}"`, AW - 24, 16, 'italic'); x.fillText(`"${c.ep}"`, AX + 10, AY + AH - 26); x.fillStyle = '#c8cdf0'; fitText(x, f.name, AW - 24, 12, 'normal'); x.fillText(f.name, AX + 10, AY + AH - 10); x.shadowColor = 'transparent'; x.shadowBlur = 0; }
  if (T >= 2) { x.shadowColor = R.col; x.shadowBlur = 16; x.lineWidth = 5; x.strokeStyle = R.col; x.globalAlpha = 0.55; chamf(x, AX, AY, AW, AH, 6); x.stroke(); x.globalAlpha = 1; x.shadowBlur = 0; x.shadowColor = 'transparent'; }
  x.restore();
  chamf(x, AX, AY, AW, AH, 6); x.lineWidth = 4; x.strokeStyle = '#0b0912'; x.stroke(); chamf(x, AX, AY, AW, AH, 6); x.lineWidth = 1.5; x.strokeStyle = c.r === 9 ? '#fff' : U.shade(R.col, 0.25); x.stroke();
  if (T >= 2) cardCorners(x, AX, AY, AW, AH, c.r === 9 ? '#fff' : U.shade(R.col, 0.55));
  // type line
  const TY = AY + AH + 7; x.textBaseline = 'middle';
  const rt = `${c.kind} · ${c.num}`; x.font = '11px "Trebuchet MS",sans-serif'; const rw = x.measureText(rt).width;
  x.letterSpacing = '1px'; x.fillStyle = R.col === '#b8b8c0' ? '#e4e4ea' : U.shade(R.col, 0.3); fitText(x, R.name.toUpperCase(), W - 32 - rw - 10, 12, 'bold'); x.fillText(R.name.toUpperCase(), 16, TY + 10);
  x.letterSpacing = '0px'; x.fillStyle = '#9ea3c8'; x.font = '11px "Trebuchet MS",sans-serif'; x.textAlign = 'right'; x.fillText(rt, W - 16, TY + 10); x.textAlign = 'left';
  x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(14, TY + 20, W - 28, 1);
  // stats and the rarity seal
  const SY = H - 49; statPlate(x, 15, SY, 94, 'ATK', c.atk, '#ff8a6a', 'atk'); statPlate(x, W - 109, SY, 94, 'DEF', c.def, '#6ac8ff', 'def'); raritySeal(x, W / 2, SY + 13, 20, c.r);
  x.fillStyle = '#6a6e90'; x.font = '8.5px "Trebuchet MS",sans-serif'; x.letterSpacing = '1.4px'; x.textAlign = 'center'; x.fillText(c.series.toUpperCase(), W / 2, H - 15); x.textAlign = 'left'; x.letterSpacing = '0px';
  return cv;
}
let cardBackHi = null;
function cardBack() {
  if (cardBackHi) return cardBackHi; const W = 250, H = 350, rad = 13, bz = 8; const [cv, x] = mkCanvas(W * ART_S, H * ART_S); x.scale(ART_S, ART_S); x.imageSmoothingEnabled = true; cv.hi = true;
  cardBezel(x, W, H, 4, rad, bz); cardPanel(x, W, H, rad, bz, '#6a3aa8', '#1c1238');
  x.save(); rr(x, bz, bz, W - 2 * bz, H - 2 * bz, rad - 5); x.clip(); const g = x.createRadialGradient(W / 2, 160, 6, W / 2, 160, 190); g.addColorStop(0, 'rgba(255,106,213,.4)'); g.addColorStop(0.5, 'rgba(90,60,200,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
  x.strokeStyle = 'rgba(255,210,58,.55)'; x.lineWidth = 1.2; chamf(x, 22, 22, W - 44, H - 44, 14); x.stroke(); x.lineWidth = 1; x.strokeStyle = 'rgba(255,210,58,.25)'; chamf(x, 28, 28, W - 56, H - 56, 11); x.stroke();
  x.save(); x.translate(W / 2, 156);
  for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; x.strokeStyle = k % 2 ? 'rgba(255,255,255,.14)' : 'rgba(255,210,58,.3)'; x.lineWidth = 1; x.beginPath(); x.moveTo(Math.cos(a) * 52, Math.sin(a) * 52); x.lineTo(Math.cos(a) * 88, Math.sin(a) * 88); x.stroke(); }
  for (const [r, w, c] of [[88, 3, '#0b0912'], [88, 1.5, '#ffd23a'], [58, 1.2, 'rgba(255,210,58,.7)']]) { x.beginPath(); x.arc(0, 0, r, 0, 6.283); x.lineWidth = w; x.strokeStyle = c; x.stroke(); }
  x.shadowColor = '#ffd23a'; x.shadowBlur = 16; x.fillStyle = '#ffd23a'; x.beginPath(); for (let k = 0; k < 16; k++) { const a = -Math.PI / 2 + k * Math.PI / 8, r = k % 2 ? 17 : (k % 4 ? 34 : 52); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.shadowBlur = 0;
  x.fillStyle = '#2a1650'; x.beginPath(); x.arc(0, 0, 12, 0, 6.283); x.fill(); x.fillStyle = '#ff6ad5'; x.beginPath(); x.arc(0, 0, 6, 0, 6.283); x.fill(); x.restore();
  x.textAlign = 'center'; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 3; x.font = 'bold 32px "Trebuchet MS",sans-serif'; x.letterSpacing = '9px'; x.fillText('ANIME', W / 2 + 4, 272); x.shadowBlur = 0;
  x.fillStyle = '#ffd23a'; x.font = 'bold 12px "Trebuchet MS",sans-serif'; x.letterSpacing = '4px'; x.fillText('TRADING CARD GAME', W / 2 + 2, 296); x.letterSpacing = '0px'; x.textAlign = 'left';
  for (const [px, py] of [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]]) { x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(px, py - 5); x.lineTo(px + 5, py); x.lineTo(px, py + 5); x.lineTo(px - 5, py); x.fill(); }
  cardBackHi = cv; return cv;
}
// ---- figures (240 x 340)
// 3D renders of characters we have models for (posed from the .pmx): several poses, picked per figure
const MODEL_FIG = { 'rezero|Rem': ['img/models/rem_wave.png', 'img/models/rem_front.png', 'img/models/rem_rest.png', 'img/models/rem_hips.png'] };
function figRealPath(g) { if (g.img) return g.img; const f = DB.FR[g.fr]; if (f && f.feat) { const m = MODEL_FIG[f.key + '|' + g.char]; if (m) return m[g.i % m.length]; } return photoPath('f', g.fr, g.char); }
function figArt(fi) {
  const g = DB.FIGS[fi]; const fp = photo(figRealPath(g)); const im = fp || photo(photoPath('c', g.fr, g.char));
  return hiGet('f' + fi + (fp ? 'P' : im ? 'p' : ''), () => drawFigHi(fi, im, !!fp));
}
// ---- shelf figurines: the photo with its background removed, drawn small on the cabinet
const SPR = new Map();
function makeCutout(im, isModel) {
  const sc = Math.min(1, 150 / Math.max(im.width, im.height)); const w = Math.max(8, Math.round(im.width * sc)), h = Math.max(8, Math.round(im.height * sc));
  const [c, x] = mkCanvas(w, h); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h);
  let d; try { d = x.getImageData(0, 0, w, h); } catch (e) { return { cv: c, box: true }; } const p = d.data;
  if (!isModel) {
    const border = []; for (let i = 0; i < w; i++) { border.push(i * 4, ((h - 1) * w + i) * 4); } for (let j = 0; j < h; j++) { border.push((j * w) * 4, (j * w + w - 1) * 4); }
    const med = ch => { const v = border.map(o => p[o + ch]).sort((a, b) => a - b); return v[v.length >> 1]; }; const br = med(0), bg = med(1), bb = med(2); const light = br + bg + bb > 690;
    const isBg = o => p[o + 3] < 16 || (Math.max(Math.abs(p[o] - br), Math.abs(p[o + 1] - bg), Math.abs(p[o + 2] - bb)) <= 34) || (light && p[o] > 236 && p[o + 1] > 236 && p[o + 2] > 236);
    const seen = new Uint8Array(w * h); const st = [];
    for (const o of border) { const i = o >> 2; if (!seen[i] && isBg(o)) { seen[i] = 1; st.push(i); } }
    while (st.length) { const i = st.pop(), x0 = i % w, y0 = (i / w) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x0 + dx, ny = y0 + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const k = ny * w + nx; if (seen[k]) continue; if (isBg(k * 4)) { seen[k] = 1; st.push(k); } } }
    let opaque = 0; for (let i = 0; i < w * h; i++) { if (seen[i]) p[i * 4 + 3] = 0; else opaque++; }
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; if (!seen[k] && (seen[k - 1] || seen[k + 1] || seen[k - w] || seen[k + w])) p[k * 4 + 3] = 150; }
    const frac = opaque / (w * h); if (frac > 0.86 || frac < 0.04) { return { cv: c, box: true }; }
  }
  x.putImageData(d, 0, 0);
  let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (p[(j * w + i) * 4 + 3] > 30) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  if (x1 < 0) return { cv: c, box: true };
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1; const [o, ox] = mkCanvas(cw, ch); ox.imageSmoothingEnabled = true; ox.drawImage(c, x0, y0, cw, ch, 0, 0, cw, ch); return { cv: o, box: false };
}
function figSprite(fi) {
  if (SPR.has(fi)) return SPR.get(fi);
  const g = DB.FIGS[fi]; const path = figRealPath(g); if (!path) return null; const im = photo(path); if (!im) return null;
  const r = makeCutout(im, path.indexOf('img/models/') === 0); SPR.set(fi, r); return r;
}
function drawShelfFig(ctx, fi, bx, by, w, h) {
  const r = figSprite(fi); if (!r) { const g = DB.FIGS[fi]; if (!figRealPath(g) && !photoPath('c', g.fr, g.char)) tinyEmblem(ctx, g.uid, DB.FR[g.fr].col, bx + w * 0.12, by + h * 0.05, w * 0.76, h * 0.9); return; }
  const s = r.cv, sc = Math.min(w / s.width, h / s.height), dw = s.width * sc, dh = s.height * sc; const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  if (r.box) { ctx.fillStyle = '#f2eef8'; ctx.fillRect(bx + (w - dw) / 2 - 0.5, by + h - dh - 0.5, dw + 1, dh + 1); }
  ctx.drawImage(s, bx + (w - dw) / 2, by + h - dh, dw, dh); ctx.imageSmoothingEnabled = sm;
}
function drawFigHi(fi, im, real) {
  const g = DB.FIGS[fi], R = RAR[g.r], f = DB.FR[g.fr]; const W = 240, H = 340, rad = 12, bz = 7;
  const [cv, x] = mkCanvas(W * ART_S, H * ART_S); x.scale(ART_S, ART_S); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; cv.hi = true;
  cardBezel(x, W, H, g.r, rad, bz);
  rr(x, bz, bz, W - 2 * bz, H - 2 * bz, rad - 5); const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#f6f3fb'); bg.addColorStop(1, '#c4c0d8'); x.fillStyle = bg; x.fill();
  x.save(); rr(x, bz, bz, W - 2 * bz, H - 2 * bz, rad - 5); x.clip(); x.fillStyle = 'rgba(40,30,80,.045)'; for (let j = 0; j < 70; j++) for (let i = 0; i < 50; i++) if (((i + j) & 1) === 0) x.fillRect(i * 5, j * 5, 2, 2); x.restore();
  x.save(); chamf(x, 12, 12, W - 24, 258, 6); x.clip();
  if (im && real) fitPhoto(x, im, 12, 12, W - 24, 258);
  else if (im) cover(x, im, 12, 12, W - 24, 258, 0.04);
  else if (!figRealPath(g) && !photoPath('c', g.fr, g.char)) emblemArt(x, g.uid, f.col, 12, 12, W - 24, 258, f.name);
  const gl = x.createLinearGradient(12, 12, W - 12, 270); gl.addColorStop(0, 'rgba(255,255,255,0.3)'); gl.addColorStop(0.3, 'rgba(255,255,255,0)'); x.fillStyle = gl; x.fillRect(12, 12, W - 24, 258);
  if (TIER(g.r) >= 2) { x.shadowColor = R.col; x.shadowBlur = 14; x.lineWidth = 5; x.strokeStyle = R.col; x.globalAlpha = 0.5; chamf(x, 12, 12, W - 24, 258, 6); x.stroke(); x.globalAlpha = 1; x.shadowBlur = 0; x.shadowColor = 'transparent'; }
  x.restore();
  chamf(x, 12, 12, W - 24, 258, 6); x.lineWidth = 3.5; x.strokeStyle = '#0b0912'; x.stroke(); chamf(x, 12, 12, W - 24, 258, 6); x.lineWidth = 1.2; x.strokeStyle = U.shade(R.col, 0.2); x.stroke();
  // label plate
  const LY = 276, LH = H - 12 - LY; chamf(x, 12, LY, W - 24, LH, 6); const pl = x.createLinearGradient(0, LY, 0, LY + LH); pl.addColorStop(0, '#2c2850'); pl.addColorStop(1, '#13112a'); x.fillStyle = pl; x.fill(); x.lineWidth = 1.5; x.strokeStyle = '#0b0912'; x.stroke();
  x.fillStyle = f.col; x.fillRect(12, LY + 7, 4, LH - 14);
  x.textBaseline = 'middle'; x.fillStyle = '#fff'; fitText(x, g.char, W - 80, 17, 'bold italic'); x.fillText(g.char, 24, LY + 16);
  x.fillStyle = '#b8bcd8'; const sub = `${g.type} · ${g.ver}`; fitText(x, sub, W - 80, 12, 'normal'); x.fillText(sub, 24, LY + 33);
  x.fillStyle = U.shade(R.col, 0.3); x.font = 'bold 10px "Trebuchet MS",sans-serif'; x.letterSpacing = '1.4px'; x.fillText(R.name.toUpperCase(), 24, LY + 48); x.letterSpacing = '0px';
  raritySeal(x, W - 36, LY + LH / 2, 17, g.r);
  return cv;
}
// ---- packs (200 x 300)
function packArt(sku) {
  const p = PACKS[sku]; const chars = packFaces(p); const ims = chars.map(([fr, ch]) => photo(photoPath('c', fr, ch)));
  const ok = ims.filter(Boolean).length;
  return hiGet('p' + sku + ok, () => drawPackHi(sku, ims));
}
function packFaces(p) {
  if (p.faces && p.faces.length) return p.faces;
  if (p.pool >= 0) { const f = DB.FR[p.pool]; return [[p.pool, f.chars[0]]]; }
  return [[0, DB.FR[0].chars[0]], [1, DB.FR[1].chars[0]], [2, DB.FR[2].chars[0]]];
}
function drawPackHi(sku, ims) {
  const p = PACKS[sku]; const W = 200, H = 300; const [cv, x] = mkCanvas(W * ART_S, H * ART_S); x.scale(ART_S, ART_S); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; cv.hi = true;
  // foil body with crimped ends
  const body = x.createLinearGradient(0, 0, W, H); body.addColorStop(0, U.shade(p.col, 0.35)); body.addColorStop(0.45, p.col); body.addColorStop(1, U.shade(p.col, -0.4));
  x.fillStyle = body; x.fillRect(0, 16, W, H - 32);
  x.fillStyle = '#d8d8e4'; for (let i = 0; i < W; i += 8) { x.beginPath(); x.moveTo(i, 16); x.lineTo(i + 4, 2); x.lineTo(i + 8, 16); x.fill(); x.beginPath(); x.moveTo(i, H - 16); x.lineTo(i + 4, H - 2); x.lineTo(i + 8, H - 16); x.fill(); }
  x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, 16, W, 3); x.fillRect(0, H - 19, W, 3);
  // burst rays
  x.save(); x.translate(W / 2, 120); x.fillStyle = U.shade(p.col2, 0) + '55'; for (let k = 0; k < 16; k++) { x.rotate(Math.PI / 8); x.beginPath(); x.moveTo(0, 0); x.lineTo(-10, -160); x.lineTo(10, -160); x.fill(); } x.restore();
  // character window
  const have = ims.filter(Boolean);
  if (have.length) {
    x.save(); x.beginPath(); x.ellipse(W / 2, 122, 82, 96, 0, 0, Math.PI * 2); x.clip();
    x.fillStyle = 'rgba(255,255,255,0.85)'; x.fillRect(0, 0, W, H);
    if (have.length === 1) cover(x, have[0], 18, 26, W - 36, 192, 0.08);
    else { const w = (W - 36) / have.length; have.forEach((im, i) => cover(x, im, 18 + i * w, 26, w, 192, 0.08)); }
    x.restore();
    x.beginPath(); x.ellipse(W / 2, 122, 82, 96, 0, 0, Math.PI * 2); x.lineWidth = 4; x.strokeStyle = p.col2; x.stroke(); x.lineWidth = 1.5; x.strokeStyle = '#fff'; x.stroke();
  } else {
    if (!packFaces(p).some(([fr, ch]) => photoPath('c', fr, ch))) emblemArt(x, sku, p.col, 20, 30, 160, 170, p.name);
  }
  // title plate
  const title = p.pool >= 0 ? DB.FR[p.pool].name : p.name.replace(/ Pack$/, '');
  const ty = 228; x.fillStyle = 'rgba(10,8,24,0.72)'; x.fillRect(0, ty, W, 52);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = p.col2; x.shadowBlur = 8;
  fitText(x, title.toUpperCase(), W - 20, 22); x.fillText(title.toUpperCase(), W / 2, ty + 18); x.shadowBlur = 0;
  x.fillStyle = p.col2; x.font = 'bold 13px "Trebuchet MS",sans-serif'; x.fillText(p.sku === 'mix' ? 'MIXED BOOSTER' : p.pool >= 0 && p.sku !== 'rzdx' ? 'BOOSTER PACK' : p.name.toUpperCase().slice(0, 26), W / 2, ty + 40); x.textAlign = 'left';
  // foil shine
  const sh = x.createLinearGradient(0, 0, W, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.2, 'rgba(255,255,255,0.28)'); sh.addColorStop(0.28, 'rgba(255,255,255,0)'); x.fillStyle = sh; x.fillRect(0, 16, W, H - 32);
  return cv;
}

// a small card for cabinets and shelves: the real picture once it is loaded, a plain frame while it loads
function tinyCard(ctx, ci, x, y, w, h) {
  const c = DB.CARDS[ci], path = cardPic(c);
  if (!path) { tinyEmblem(ctx, c.uid, DB.FR[c.fr].col, x, y, w, h); return; }
  if (photo(path)) { const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(cardArt(ci), x, y, w, h); ctx.imageSmoothingEnabled = sm; }
  else { ctx.fillStyle = RAR[c.r].col; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#15131f'; ctx.fillRect(x + 0.5, y + 0.5, w - 1, h - 1); }
}

// Made-up shows have no real pictures, so their cards, figurines and miniatures get a designed emblem instead of a pixel-art stand-in.
function emblemArt(x, key, col, AX, AY, AW, AH, label) {
  const h = hashStr(key), r = mulberry32(h), cx = AX + AW / 2, cy = AY + AH * 0.52, R = Math.min(AW, AH) * 0.5;
  x.save(); x.beginPath(); x.rect(AX, AY, AW, AH); x.clip();
  const bg = x.createRadialGradient(cx, cy, 4, cx, cy, R * 1.5); bg.addColorStop(0, U.shade(col, 0.55)); bg.addColorStop(0.55, U.shade(col, 0.05)); bg.addColorStop(1, U.shade(col, -0.55)); x.fillStyle = bg; x.fillRect(AX, AY, AW, AH);
  x.globalCompositeOperation = 'lighter'; const n = 14 + (h % 8); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (h % 7); const g = x.createLinearGradient(cx, cy, cx + Math.cos(a) * R * 2, cy + Math.sin(a) * R * 2); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R * 2, a, a + 3.1416 / n * 0.8); x.closePath(); x.fill(); }
  x.globalCompositeOperation = 'source-over';
  const shape = h % 5, sz = R * 0.62; x.lineJoin = 'round'; x.translate(cx, cy - R * 0.06);
  const grad = x.createLinearGradient(0, -sz, 0, sz); grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.5, U.shade(col, 0.35)); grad.addColorStop(1, U.shade(col, -0.35));
  x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = R * 0.12; x.shadowOffsetY = R * 0.05; x.fillStyle = grad; x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = Math.max(2, R * 0.045);
  x.beginPath();
  if (shape === 0) { for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rr = i % 2 ? sz * 0.45 : sz; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); }
  else if (shape === 1) { x.moveTo(0, -sz); x.lineTo(sz * 0.85, -sz * 0.55); x.lineTo(sz * 0.7, sz * 0.3); x.quadraticCurveTo(sz * 0.4, sz * 0.85, 0, sz); x.quadraticCurveTo(-sz * 0.4, sz * 0.85, -sz * 0.7, sz * 0.3); x.lineTo(-sz * 0.85, -sz * 0.55); x.closePath(); }
  else if (shape === 2) { for (let i = 0; i < 6; i++) { const a = i * 1.0472; x.moveTo(0, 0); x.ellipse(Math.cos(a) * sz * 0.5, Math.sin(a) * sz * 0.5, sz * 0.48, sz * 0.3, a, 0, 6.283); } }
  else if (shape === 3) { x.moveTo(0, -sz); x.lineTo(sz * 0.62, 0); x.lineTo(0, sz); x.lineTo(-sz * 0.62, 0); x.closePath(); }
  else { x.arc(0, 0, sz * 0.85, 0, 6.283); }
  x.fill(); x.stroke(); x.shadowColor = 'transparent';
  x.fillStyle = 'rgba(255,255,255,0.55)'; x.beginPath(); x.ellipse(-sz * 0.18, -sz * 0.35, sz * 0.14, sz * 0.3, -0.5, 0, 6.283); x.fill();
  x.setTransform(x.getTransform()); x.restore();
  x.save(); x.beginPath(); x.rect(AX, AY, AW, AH); x.clip(); const ini = (label || '').split(/[\s:]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  x.font = `bold ${Math.round(R * 0.5)}px "Trebuchet MS",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(255,255,255,0.28)'; x.fillText(ini, cx, AY + AH - R * 0.34);
  x.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 9; i++) { const sx = AX + r() * AW, sy = AY + r() * AH, rr = 1.2 + r() * 2.6; x.beginPath(); x.moveTo(sx, sy - rr * 2); x.lineTo(sx + rr * 0.4, sy - rr * 0.4); x.lineTo(sx + rr * 2, sy); x.lineTo(sx + rr * 0.4, sy + rr * 0.4); x.lineTo(sx, sy + rr * 2); x.lineTo(sx - rr * 0.4, sy + rr * 0.4); x.lineTo(sx - rr * 2, sy); x.lineTo(sx - rr * 0.4, sy - rr * 0.4); x.closePath(); x.fill(); }
  x.restore();
}
function tinyEmblem(ctx, key, col, x, y, w, h) { const r = mulberry32(hashStr(key)); ctx.fillStyle = U.shade(col, -0.45); ctx.fillRect(x, y, w, h); const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, U.shade(col, 0.5)); g.addColorStop(1, U.shade(col, -0.2)); ctx.fillStyle = g; ctx.fillRect(x + 0.5, y + 0.5, w - 1, h - 1); ctx.fillStyle = '#fff'; const cx = x + w / 2, cy = y + h / 2, rr = Math.min(w, h) * 0.3; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, q = i % 2 ? rr * 0.45 : rr; ctx.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); }

// extra-sharp version of a card for the zoom view
function cardArtBig(ci) { const c = DB.CARDS[ci]; const im = photo(cardPic(c)); return hiGet('b' + ci + (im ? 'p' : ''), () => drawCardHi(ci, im, 4)); }

// the same character appears on many cards, so every card gets its own crop, zoom, mirroring and colour wash
function coverVar(x, im, X, Y, W, H, h) {
  const ia = im.width / im.height, ba = W / H; let sw, sh, sx, sy;
  if (ia > ba) { sh = im.height; sw = sh * ba; sx = (im.width - sw) / 2; sy = 0; } else { sw = im.width; sh = sw / ba; sx = 0; sy = (im.height - sh) * 0.14; }
  const m = h % 8, z = [1, 1, 1.18, 1.32, 1.1, 1.24, 1, 1.4][m], fx = [0.5, 0.5, 0.45, 0.5, 0.62, 0.38, 0.5, 0.5][m], flip = (h >>> 8) % 3 === 0;
  const w2 = sw / z, h2 = sh / z, x2 = sx + (sw - w2) * fx, y2 = sy + (sh - h2) * (z > 1.3 ? 0.04 : 0.25); // zoom in toward the face (upper part of the picture)
  x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); if (flip) { x.translate(X + W / 2, 0); x.scale(-1, 1); x.translate(-(X + W / 2), 0); } x.drawImage(im, x2, y2, w2, h2, X, Y, W, H); x.restore();
}
