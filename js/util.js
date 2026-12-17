// ---------- Utilities ----------
function hashStr(s) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashN(...n) { let h = 2166136261 >>> 0; for (const v of n) { h ^= (v | 0); h = Math.imul(h, 16777619); h ^= h >>> 13; } return (h >>> 0) / 4294967296; }
const U = {
  clamp: (v, a, b) => v < a ? a : v > b ? b : v,
  lerp: (a, b, t) => a + (b - a) * t,
  ri: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  rf: (a, b) => a + Math.random() * (b - a),
  pick: a => a[Math.floor(Math.random() * a.length)],
  money: v => (v < 0 ? '-$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  money0: v => (v < 0 ? '-$' : '$') + Math.round(Math.abs(v)).toLocaleString('en-US'),
  r2: v => Math.round(v * 100) / 100,
  wpick(weights, r = Math.random()) { let s = 0; for (const w of weights) s += w; let x = r * s; for (let i = 0; i < weights.length; i++) { x -= weights[i]; if (x < 0) return i; } return weights.length - 1; },
  esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  pad: (n, l) => String(n).padStart(l, '0'),
  shuffle(a, rng = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  hsl: (h, s, l) => `hsl(${h},${s}%,${l}%)`,
  shade(hex, amt) { let c = hex.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c, 16); let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; r = U.clamp(Math.round(r + amt * 255), 0, 255); g = U.clamp(Math.round(g + amt * 255), 0, 255); b = U.clamp(Math.round(b + amt * 255), 0, 255); return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); },
  hslToHex(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12; const a = s * Math.min(l, 1 - l); const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join(''); }
};
