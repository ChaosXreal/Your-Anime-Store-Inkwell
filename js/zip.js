// ---------- Minimal ZIP reader (for importing mods). Handles stored and deflated files. ----------
const ZIP = (() => {
  const LIMITS = { files: 800, total: 500e6, one: 60e6 };
  const u16 = (d, o) => d[o] | d[o + 1] << 8, u32 = (d, o) => (d[o] | d[o + 1] << 8 | d[o + 2] << 16 | d[o + 3] << 24) >>> 0;
  async function inflate(raw) {
    const ds = new DecompressionStream('deflate-raw'); const w = ds.writable.getWriter(); w.write(raw); w.close();
    const parts = []; let n = 0; const r = ds.readable.getReader();
    for (;;) { const { done, value } = await r.read(); if (done) break; parts.push(value); n += value.length; if (n > LIMITS.one) throw new Error('A file inside the zip is too big.'); }
    const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
  }
  // returns { "folder/file.png": Uint8Array, ... }
  async function read(buf) {
    const d = buf instanceof Uint8Array ? buf : new Uint8Array(buf); let e = -1;
    for (let i = d.length - 22; i >= Math.max(0, d.length - 70000); i--) if (d[i] === 0x50 && d[i + 1] === 0x4b && d[i + 2] === 5 && d[i + 3] === 6) { e = i; break; }
    if (e < 0) throw new Error('This is not a zip file.');
    const n = u16(d, e + 10); let p = u32(d, e + 16); if (n > LIMITS.files) throw new Error('The zip has too many files.');
    const out = {}; let total = 0; const dec = new TextDecoder();
    for (let k = 0; k < n; k++) {
      if (u32(d, p) !== 0x02014b50) throw new Error('The zip is damaged.');
      const flags = u16(d, p + 8), method = u16(d, p + 10), csize = u32(d, p + 20), usize = u32(d, p + 24), nl = u16(d, p + 28), el = u16(d, p + 30), cl = u16(d, p + 32), lo = u32(d, p + 42);
      const name = dec.decode(d.subarray(p + 46, p + 46 + nl)).replace(/\\/g, '/'); p += 46 + nl + el + cl;
      if (name.endsWith('/') || name.startsWith('__MACOSX/') || /(^|\/)\.DS_Store$/.test(name) || /(^|\/)Thumbs\.db$/i.test(name)) continue;
      if (flags & 1) throw new Error('The zip is password protected.');
      if (name.startsWith('/') || name.split('/').some(s => s === '..')) throw new Error('The zip has an unsafe file name: ' + name);
      if (usize > LIMITS.one) throw new Error(`"${name}" is too big (${(usize / 1e6).toFixed(0)} MB).`);
      total += usize; if (total > LIMITS.total) throw new Error('The zip is too big when unpacked.');
      if (u32(d, lo) !== 0x04034b50) throw new Error('The zip is damaged.');
      const start = lo + 30 + u16(d, lo + 26) + u16(d, lo + 28), raw = d.subarray(start, start + csize);
      if (method === 0) out[name] = raw.slice(); else if (method === 8) out[name] = await inflate(raw); else throw new Error(`"${name}" uses an unsupported zip method.`);
    }
    return out;
  }
  // a zip made on a desktop often has everything inside one folder; find where mod.json is and cut the extra folder off
  function modRoot(files) {
    const hits = Object.keys(files).filter(f => /(^|\/)mod\.json$/.test(f)).sort((a, b) => a.length - b.length); if (!hits.length) return null;
    const pre = hits[0].slice(0, hits[0].length - 'mod.json'.length), out = {};
    for (const [k, v] of Object.entries(files)) if (k.startsWith(pre)) out[k.slice(pre.length)] = v;
    return out;
  }
  // ---- writing a zip: { "path": Uint8Array } -> Blob
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  async function deflate(raw) {
    const cs = new CompressionStream('deflate-raw'); const w = cs.writable.getWriter(); w.write(raw); w.close();
    const parts = []; let n = 0; const r = cs.readable.getReader(); for (;;) { const { done, value } = await r.read(); if (done) break; parts.push(value); n += value.length; }
    const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
  }
  async function write(files, root) {
    const enc = new TextEncoder(), chunks = [], cen = []; let off = 0; const packed = /\.(png|jpe?g|webp|gif|ogg|mp3|m4a|opus|zip)$/i;
    for (const name of Object.keys(files).sort()) {
      const data = files[name], full = (root ? root + '/' : '') + name, nb = enc.encode(full), crc = crc32(data);
      let body = data, method = 0; if (!packed.test(name) && data.length > 64) { const d = await deflate(data); if (d.length < data.length) { body = d; method = 8; } }
      const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, method, true); lh.setUint32(10, 0x00210000, true); lh.setUint32(14, crc, true); lh.setUint32(18, body.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nb.length, true);
      chunks.push(new Uint8Array(lh.buffer), nb, body);
      const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, method, true); ch.setUint32(12, 0x00210000, true); ch.setUint32(16, crc, true); ch.setUint32(20, body.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nb.length, true); ch.setUint32(42, off, true);
      cen.push(new Uint8Array(ch.buffer), nb); off += 30 + nb.length + body.length;
    }
    const csize = cen.reduce((a, b) => a + b.length, 0), end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, cen.length / 2, true); end.setUint16(10, cen.length / 2, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
    return new Blob([...chunks, ...cen, new Uint8Array(end.buffer)], { type: 'application/zip' });
  }
  return { read, write, modRoot, LIMITS };
})();
