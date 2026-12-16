// ---------- Where the Mod Maker keeps things ----------
// Projects (your mods in progress) live in this app's own storage (IndexedDB) and are saved as you type.
// In the Windows app it can also put a finished mod straight into the game's Mods folder.
window.MKH = (() => {
  const H = { desktop: !!window.mmHost };
  let db = null;
  const open = () => db ? Promise.resolve(db) : new Promise((ok, no) => { const r = indexedDB.open('yas-mod-maker', 1); r.onupgradeneeded = () => r.result.createObjectStore('projects', { keyPath: 'pid' }); r.onsuccess = () => { db = r.result; ok(db); }; r.onerror = () => no(r.error); });
  const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const tx = async (mode, fn) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction('projects', mode); let res; Promise.resolve(fn(t.objectStore('projects'))).then(r => res = r); t.oncomplete = () => ok(res); t.onerror = () => no(t.error); t.onabort = () => no(t.error); }); };
  H.all = () => tx('readonly', s => req(s.getAll()));
  H.get = pid => tx('readonly', s => req(s.get(pid)));
  H.put = rec => tx('readwrite', s => req(s.put(rec)));
  H.del = pid => tx('readwrite', s => req(s.delete(pid)));
  H.newPid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  H.takenIds = async exceptPid => new Set((await H.all()).filter(r => r.pid !== exceptPid).map(r => r.m && r.m.id).filter(Boolean));

  // reading a mod that someone gave you: a .zip, or (desktop) a folder
  H.readZip = async file => {
    let files = await ZIP.read(await file.arrayBuffer()); files = ZIP.modRoot(files); if (!files) throw new Error('There is no mod.json in this zip.');
    return H.fromFiles(files);
  };
  H.fromFiles = files => {
    let m; try { m = JSON.parse(new TextDecoder().decode(files['mod.json']).replace(/^\uFEFF/, '')); } catch (e) { throw new Error('mod.json is not valid JSON: ' + e.message); }
    const rest = {}; for (const [p, b] of Object.entries(files)) if (p !== 'mod.json') rest[p] = b; return { m, files: rest };
  };
  H.example = async name => { const b64 = (window.__EXAMPLES || {})[name]; if (!b64) throw new Error('Example not found'); const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); let files = ZIP.modRoot(await ZIP.read(u)); return H.fromFiles(files); };
  H.download = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };

  // the Windows app
  if (H.desktop) {
    const h = window.mmHost;
    H.modsDir = () => h.modsDir();
    H.chooseModsDir = () => h.chooseModsDir();
    H.install = (folder, files) => h.install(folder, files);
    H.uninstall = folder => h.uninstall(folder);
    H.openModsDir = () => h.openModsDir();
    H.openFolder = async () => { const r = await h.openFolder(); if (!r) return null; const files = {}; for (const [p, b] of Object.entries(r.files)) files[p] = new Uint8Array(b); if (!files['mod.json']) throw new Error('There is no mod.json in that folder.'); return H.fromFiles(files); };
    H.guide = () => h.guide();
  } else H.guide = async () => { window.open('GUIDE.html', '_blank'); };
  return H;
})();
