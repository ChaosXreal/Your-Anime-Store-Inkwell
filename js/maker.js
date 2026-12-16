// ---------- The Mod Maker: make a mod with forms and pictures, no files or code ----------
// The maker edits the same thing a mod.json holds (D.m) plus the picture and sound files (D.files), checks it with the game's own checker,
// shows the real card artwork, and saves it as a normal mod folder (or a .zip to share).
window.MAKER = (() => {
  const X = { steps: {}, acts: {}, order: [] }, esc = U.esc;
  const ST = X.ST = { root: null, D: null, step: 'about', fr: 0, ch: 0, pk: 0, rl: 0, ev: 0, tp: 0, probs: { errors: [], warnings: [] }, showProbs: false, crop: null, pvFr: 0, msg: null, busy: false, openCards: {}, pvNote: '' };
  const URLS = new Map();   // file path -> object URL (for thumbnails)
  const PICS = new Map();   // object URL -> loaded image (for the real card renderer)

  // ===== small helpers =====
  const slugPart = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  X.idFrom = (text, taken, max = 16, fallback = 'item') => {
    let base = slugPart(text).split('-').filter(Boolean).map(p => p.slice(0, 16)).join('-').slice(0, max).replace(/-+$/, '') || fallback, id = base, n = 2;
    while (taken.has(id)) { const suf = '-' + n++; id = base.slice(0, max - suf.length).replace(/-+$/, '') + suf; } return id;
  };
  X.modIdFrom = (name, taken) => { let id = X.idFrom(name, taken, 16, 'my-mod'); if (id.length < 2) id = 'my-mod'; return id; };
  const ext = p => (p.split('.').pop() || '').toLowerCase();
  const MIMES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', ogg: 'audio/ogg', opus: 'audio/ogg', mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4' };
  X.url = path => { const D = ST.D; if (!path || !D.files[path]) return null; if (!URLS.has(path) || URLS.get(path).bytes !== D.files[path]) { if (URLS.has(path)) URL.revokeObjectURL(URLS.get(path).url); URLS.set(path, { bytes: D.files[path], url: URL.createObjectURL(new Blob([D.files[path]], { type: MIMES[ext(path)] || 'application/octet-stream' })) }); } return URLS.get(path).url; };
  X.PICS = PICS; X.loadPic = url => new Promise(ok => { if (!url) return ok(null); if (PICS.has(url)) return ok(PICS.get(url)); const im = new Image(); im.onload = () => { PICS.set(url, im); ok(im); }; im.onerror = () => ok(null); im.src = url; });
  const getPath = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o);
  const setPath = (o, p, v, del) => { const ks = p.split('.'), last = ks.pop(); const t = ks.reduce((a, k) => a[k] == null ? (a[k] = {}) : a[k], o); if (del) { if (Array.isArray(t)) t.splice(+last, 1); else delete t[last]; } else t[last] = v; };
  X.getPath = getPath; X.setPath = setPath;
  X.takenFile = base => { let p = base, n = 2; const e = '.' + ext(base), stem = base.slice(0, -e.length); while (ST.D.files[p]) p = `${stem}-${n++}${e}`; return p; };
  X.dropFile = path => { if (!path || !ST.D.files[path]) return; if (URLS.has(path)) { URL.revokeObjectURL(URLS.get(path).url); URLS.delete(path); } delete ST.D.files[path]; };
  X.refs = () => { const m = ST.D.m, out = new Set(); const add = p => { if (typeof p === 'string') out.add(p); };
    add(m.icon); add(m.script); for (const p of m.scripts || []) add(p); const L = m.look || {}; add(L.css); add(L.font); add(L.titleImage); add(L.logoImage); for (const f of m.furniture || []) add(f.image); for (const f of m.franchises || []) { for (const c of f.characters || []) { add(c.image); add(c.figureImage); } for (const c of f.cards || []) add(c.image); for (const c of f.figures || []) add(c.image); }
    for (const chs of Object.values(m.pictures || {})) for (const v of Object.values(chs || {})) { add(v.card); add(v.figure); }
    for (const v of Object.values(m.sounds || {})) add(typeof v === 'string' ? v : v && v.file); add(typeof m.music === 'string' ? m.music : m.music && m.music.file); return out; };
  // clean up: files the maker made that nothing points to any more
  X.gc = () => { const used = X.refs(); for (const p of Object.keys(ST.D.files)) if (ST.D.made.has(p) && !used.has(p)) { X.dropFile(p); ST.D.made.delete(p); } };

  // ===== a new, empty, or loaded mod =====
  X.blank = () => {
    const m = { modApi: 1, id: X.modIdFrom('My New Mod', ST.taken), name: 'My New Mod', version: '1.0.0', author: '', description: '', franchises: [] };
    ST.D = { pid: MKH.newPid(), m, files: {}, made: new Set(), idAuto: true, installedAs: null, exported: false };
    X.addShow('My Show', true); return ST.D;
  };
  X.addShow = (name, withChars) => {
    const m = ST.D.m, taken = new Set(m.franchises.map(f => f.id));
    const f = { id: X.idFrom(name, taken, 16, 'show'), name, color: ['#ff5a9a', '#44aaff', '#ffaa33', '#55cc88', '#aa77ff', '#ff6666'][m.franchises.length % 6], popularity: 0.75, unlockLevel: 2, characters: [] };
    m.franchises.push(f); if (withChars) for (const [n, t] of [['First Hero', 5], ['Best Friend', 4], ['The Rival', 3]]) X.addChar(f, n, t); ST.fr = m.franchises.length - 1; ST.ch = 0; return f;
  };
  const HAIR = ['#ff8fc0', '#e8b04a', '#3a3a5a', '#6a3a9a', '#7ad8ff', '#4ac84a', '#c8202a', '#eee', '#222222', '#a8643a'], EYES = ['#3a8cff', '#5a3a1a', '#d83a3a', '#ffd23a', '#3acfa0', '#ff5a9a', '#a64', '#a6f'], STYLES = ['short', 'spiky', 'long', 'bob', 'twin', 'pony', 'bald'];
  X.HAIR = HAIR; X.EYES = EYES; X.STYLES = STYLES;
  X.addChar = (f, name, tier) => {
    const taken = new Set(f.characters.map(c => c.id || '')), n = f.characters.length;
    const c = { id: X.idFrom(name, taken, 16, 'hero'), name, tier: tier || 3, look: { hair: HAIR[n % HAIR.length], style: STYLES[n % 6], eyes: EYES[n % EYES.length] } };
    f.characters.push(c); return c;
  };

  // ===== checking, with the game's own checker =====
  X.validate = () => {
    const D = ST.D, sizes = {}; for (const [p, b] of Object.entries(D.files)) sizes[p] = b.length;
    let r; try { r = MODCORE.check(JSON.parse(JSON.stringify(D.m)), sizes); } catch (e) { r = { errors: ['Something is wrong with this mod: ' + e.message], warnings: [], info: {} }; }
    // a mod id that is already used by a different mod folder
    if (ST.taken.has(D.m.id)) r.errors.push(`Another of your mods already uses the id "${D.m.id}". Open the Basics step, then Advanced, to pick a different one.`);
    ST.probs = r; return r;
  };
  let vt = null, dt = null;
  X.touch = () => { const D = ST.D; D.exported = false; D.touched = true; ST.saveState = 'Saving...'; clearTimeout(vt); vt = setTimeout(() => { X.validate(); X.paintFoot(); X.paintNav(); }, 150); clearTimeout(dt); dt = setTimeout(X.saveProj, 700); X.paintFoot(); };
  X.record = () => { const D = ST.D; return { pid: D.pid, name: D.m.name, m: D.m, files: D.files, made: [...D.made], idAuto: D.idAuto, installedAs: D.installedAs, updated: Date.now() }; };
  X.saveProj = async () => { const D = ST.D; if (!D || !ST.root) return; clearTimeout(dt); try { await MKH.put(X.record()); ST.saveState = 'Saved'; } catch (e) { ST.saveState = 'Could not save here (' + e.message + ')'; } X.paintFoot(); };

  // ===== opening a project, and going back to the start screen =====
  // rec: a saved project; or { m, files } for a mod opened from a zip, a folder or an example; or nothing for a new one
  X.start = async function (rec, mount) {
    ST.animStep = null; ST.taken = await MKH.takenIds(rec && rec.pid); ST.msg = null; ST.step = 'about'; ST.fr = ST.ch = ST.pk = ST.rl = ST.ev = ST.tp = ST.pvFr = 0; ST.showProbs = false; ST.crop = null; ST.confirm = null; ST.saveState = '';
    if (!rec) X.blank();
    else {
      const files = {}; for (const [p, b] of Object.entries(rec.files || {})) files[p] = b instanceof Uint8Array ? b : new Uint8Array(b);
      const made = new Set(rec.made || Object.keys(files).filter(p => /^(images|sounds)\//.test(p)));
      ST.D = { pid: rec.pid || MKH.newPid(), m: JSON.parse(JSON.stringify(rec.m)), files, made, idAuto: rec.idAuto === true, installedAs: rec.installedAs || null, exported: false };
      if (!rec.pid) { const base = ST.D.m.id || 'my-mod'; let id = base, n = 2; while (ST.taken.has(id)) { const suf = '-' + n++; id = base.slice(0, 16 - suf.length) + suf; } if (id !== base) { ST.D.m.id = id; ST.msg = { text: 'You already have a mod with this id, so this copy got a new one.' }; } ST.D.touched = true; }
    }
    X.migrate(ST.D.m); if (ST.fc) { ST.fc.undo = []; ST.fc.sel = null; ST.fc.edge = null; ST.fc.fitNext = true; }
    const mm = ST.D.m; if (!Array.isArray(mm.franchises)) mm.franchises = []; for (const f of mm.franchises) if (!Array.isArray(f.characters)) f.characters = [];
    const root = ST.root = document.createElement('div'); root.id = 'modmaker'; mount.appendChild(root);
    root.addEventListener('input', X.onInput); root.addEventListener('change', X.onChange); root.addEventListener('click', X.onClick);
    root.addEventListener('dragover', e => { e.preventDefault(); }); root.addEventListener('drop', X.onDrop);
    X.validate(); X.render(); if (ST.D.touched) X.saveProj();
  };
  // older mods wrote automatic rules as a list; the Maker now draws every rule as blocks in the flowchart
  X.migrate = m => {
    if (typeof m.script === 'string' && m.script) { m.scripts = m.scripts || []; if (!m.scripts.includes(m.script)) m.scripts.push(m.script); delete m.script; }
    if (!Array.isArray(m.triggers) || !m.triggers.length) { delete m.triggers; return; }
    const F = m.flow = m.flow && Array.isArray(m.flow.nodes) ? m.flow : { nodes: [], edges: [] }; F.edges = F.edges || []; const ids = new Set(F.nodes.map(n => n.id)); const uid = b => { let id = b.slice(0, 24), n = 2; while (ids.has(id)) { const suf = '-' + n++; id = b.slice(0, 24 - suf.length) + suf; } ids.add(id); return id; };
    let row = Math.max(0, ...F.nodes.map(n => (n.y || 0) / 170 + 1));
    for (const t of m.triggers) {
      const y = 40 + row++ * 170, tn = { id: uid((t.id || 'rule').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24) || 'rule'), kind: 'trigger', x: 40, y, when: t.when }; if (t.note) tn.note = t.note;
      for (const k of ['every', 'day', 'fromDay', 'levelAtLeast', 'chance', 'rarityAtLeast', 'franchise', 'character', 'totalAtLeast', 'once', 'cooldown']) if (t[k] != null) tn[k] = t[k];
      F.nodes.push(tn); let prev = tn.id, x = 330;
      for (const a of t.do || []) {
        const k = Object.keys(a).find(q => q !== 'kind'), v = a[k], n = { id: uid('a' + tn.id.slice(0, 18)), kind: 'do', x, y };
        if (k === 'toast') Object.assign(n, { act: 'toast', text: a.toast, tone: a.kind }); else if (k === 'money') Object.assign(n, { act: 'money', amount: v }); else if (k === 'xp') Object.assign(n, { act: 'xp', amount: v });
        else if (k === 'giveCard' || k === 'giveFigure') Object.assign(n, { act: k }, v); else if (k === 'givePacks') Object.assign(n, { act: 'givePacks', pack: v.pack, qty: v.qty }); else continue;
        F.nodes.push(n); F.edges.push({ from: prev, port: 'out', to: n.id }); prev = n.id; x += 290;
      }
    }
    delete m.triggers;
  };
  X.close = async function () {
    const r = ST.root; if (!r) return; clearTimeout(vt); await X.saveProj();
    r.remove(); ST.root = null; for (const { url } of URLS.values()) URL.revokeObjectURL(url); URLS.clear(); if (window.HOME) HOME.show();
  };

  // ===== drawing the window =====
  X.paintNav = () => { const n = ST.root && ST.root.querySelector('.mmnav'); if (n) n.innerHTML = navHtml(); };
  X.paintFoot = () => { const f = ST.root && ST.root.querySelector('.mmfoot'); if (!f) return; const old = f.querySelector('.mmprob'), ot = old && old.textContent; f.innerHTML = footHtml(); const nw = f.querySelector('.mmprob'); if (nw && ot && ot !== nw.textContent) nw.classList.add('pulse'); };
  const stepBadge = id => { const s = X.steps[id]; return s && s.badge ? s.badge() : ''; };
  const ICONS = { about: 'info', shows: 'television-simple', packs: 'package', shoppers: 'users-three', furniture: 'armchair', pics: 'image', convert: 'arrows-clockwise', rules: 'sliders-horizontal', progress: 'chart-line-up', look: 'paint-brush', words: 'text-aa', sounds: 'speaker-high', flow: 'flow-arrow', events: 'calendar-star', trophies: 'trophy', code: 'code', preview: 'eye', finish: 'flag-checkered' };
  const GROUPS = [['Content', ['about', 'shows', 'packs', 'shoppers', 'furniture', 'pics']], ['The game', ['convert', 'rules', 'progress', 'look', 'words', 'sounds']], ['Logic', ['flow', 'events', 'trophies', 'code']], ['Finish', ['preview', 'finish']]];
  X.GROUPS = GROUPS;
  const navHtml = () => GROUPS.map(([g, ids]) => `<div class="mmgroup">${g}</div>` + ids.filter(id => X.steps[id]).map(id => `<button class="mmstep ${ST.step === id ? 'on' : ''}" data-a="step" data-id="${id}">${pi(ICONS[id] || 'info', 20)}<span class="mmsl">${X.steps[id].label}</span>${stepBadge(id)}</button>`).join('')).join('');
  const footHtml = () => {
    const p = ST.probs, ne = p.errors.length, nw = p.warnings.length, D = ST.D;
    return `<button class="mmprob ${ne ? 'bad' : nw ? 'warn' : 'ok'}" data-a="probs">${ne ? `${ne} thing${ne > 1 ? 's' : ''} to fix` : nw ? `Looks good · ${nw} note${nw > 1 ? 's' : ''}` : 'Everything looks good'}</button>
      <span class="mmsaved">${esc(ST.saveState || 'Saved automatically')}</span><span class="mmgrow"></span>
      <button class="btn alt" data-a="zip" ${ne ? 'disabled title="Fix the problems first"' : ''}>Make a .zip to share</button>
      ${MKH.desktop ? `<button class="btn big" data-a="install" ${ne ? 'disabled title="Fix the problems first"' : ''}>${D.exported ? 'Put in the game ✓' : 'Put it in the game'}</button>` : ''}`;
  };
  X.render = () => {
    const r = ST.root; if (!r) return; const st = X.steps[ST.step], sc = r.querySelector('.mmmain'), top = sc ? sc.scrollTop : 0;
    if (ST.msg) { if (window.SITE) SITE.toast(ST.msg.text, ST.msg.bad ? 'bad' : 'good', ST.msg.bad ? 7000 : 5200); ST.msg = null; } let msg = '';
    let probs = ''; if (ST.showProbs) { const p = ST.probs; probs = `<div class="mmprobs"><b>${p.errors.length ? 'Fix these first' : 'No problems'}</b><ul>${p.errors.map(e => `<li class="bad">${esc(e)}</li>`).join('')}${p.warnings.map(e => `<li class="warn">${esc(e)}</li>`).join('')}</ul></div>`; }
    r.innerHTML = `<div class="mmwin"><div class="mmtop"><button class="btn ghost" data-a="close" title="Back to your mods (everything is already saved)">${pi('arrow-left', 15)} My mods</button><b class="mmbrand">Mod Maker</b><span class="mmname">${esc(ST.D.m.name || 'Untitled')}</span><span class="mmgrow"></span><button class="btn ghost" data-a="guide">Guide</button></div>
      <div class="mmbody"><nav class="mmnav">${navHtml()}</nav><main class="mmmain ${st.full ? 'full' : ''}">${msg}${probs}${st.full ? '' : `<h2 class="mmh2">${st.title || st.label}</h2>${st.intro ? `<p class="mmintro">${st.intro}</p>` : ''}`}${st.html()}</main></div>
      <div class="mmfoot">${footHtml()}</div>${ST.crop ? X.cropHtml() : ''}</div>`;
    const m = r.querySelector('.mmmain'); if (m) { m.scrollTop = top; if (ST.animStep !== ST.step) { m.classList.add('mmenter'); ST.animStep = ST.step; m.scrollTop = 0; } }
    if (st.after) st.after(); X.drawLooks(); if (ST.crop) X.cropAfter();
  };
  X.drawLooks = () => { for (const cv of ST.root.querySelectorAll('canvas[data-look]')) X.drawLook(cv); };
  X.drawLook = cv => { const [h, s, e] = cv.dataset.look.split('|'); const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.imageSmoothingEnabled = false; try { drawHead(x, cv.width / 2 - 8 * (cv.width / 32), 2, [h, s, e], SKINS[0], cv.width / 32 * 1, false); } catch (er) { } };

  // ===== form pieces =====
  X.fld = (label, html, hint, cls = '') => `<div class="mmf ${cls}"><span class="mml">${label}</span>${html}${hint ? `<small class="mmhint">${hint}</small>` : ''}</div>`;
  X.inp = (path, val, o = {}) => `<input class="mmi" type="${o.type || 'text'}" data-b="${path}" data-k="${o.k || 'text'}" ${o.r ? 'data-r="1"' : ''} ${o.opt ? 'data-opt="1"' : ''} value="${esc(val == null ? '' : val)}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} ${o.max ? `maxlength="${o.max}"` : ''} ${o.min != null ? `min="${o.min}"` : ''} ${o.hi != null ? `max="${o.hi}"` : ''} ${o.step ? `step="${o.step}"` : ''} ${o.w ? `style="width:${o.w}"` : ''}>`;
  X.area = (path, val, o = {}) => `<textarea class="mmi" rows="${o.rows || 3}" data-b="${path}" data-k="text" ${o.opt ? 'data-opt="1"' : ''} ${o.max ? `maxlength="${o.max}"` : ''} ${o.ph ? `placeholder="${esc(o.ph)}"` : ''}>${esc(val == null ? '' : val)}</textarea>`;
  X.sel = (path, val, opts, o = {}) => `<select class="mmi" data-b="${path}" data-k="${o.k || 'text'}" ${o.r ? 'data-r="1"' : ''} ${o.opt ? 'data-opt="1"' : ''}>${opts.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(val == null ? '' : val) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  X.rng = (path, val, min, max, step, o = {}) => `<span class="mmr"><input type="range" data-b="${path}" data-k="num" ${o.r ? 'data-r="1"' : ''} min="${min}" max="${max}" step="${step}" value="${val == null ? (o.def != null ? o.def : min) : val}"><b data-show="${path}" data-fmt="${o.fmt || ''}">${X.fmt(val == null ? (o.def != null ? o.def : min) : val, o.fmt)}</b></span>`;
  X.fmt = (v, f) => f === 'x' ? '\u00d7' + (+v).toFixed(2).replace(/0$/, '') : f === 'pct' ? Math.round(v * 100) + '%' : f === '$' ? U.money(+v) : f === 'lv' ? 'Level ' + v : String(v);
  X.chk = (path, val, label, o = {}) => `<label class="mmc"><input type="checkbox" data-b="${path}" data-k="bool" ${o.r ? 'data-r="1"' : ''} ${val ? 'checked' : ''}><span>${label}</span></label>`;
  X.color = (path, val) => `<input class="mmcolor" type="color" data-b="${path}" data-k="text" data-live="look" value="${esc(/^#[0-9a-f]{6}$/i.test(val || '') ? val : '#888888')}">`;
  X.btn = (a, label, o = {}) => `<button class="btn ${o.cls || 'alt'}" data-a="${a}" ${Object.entries(o.d || {}).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')} ${o.title ? `title="${esc(o.title)}"` : ''}>${label}</button>`;
  X.box = (title, body, o = {}) => `<section class="mmbox ${o.cls || ''}"><h3>${title}</h3>${body}</section>`;
  const parse = t => {
    const k = t.dataset.k; if (k === 'bool') return t.checked; const v = t.value;
    if (k === 'lines2') return v.split('\n').map(x => x.trim().slice(0, 160)).filter(Boolean).slice(0, 40); if (k === 'pct') return v === '' ? undefined : Math.max(0, Math.min(1, +v / 100)); if (k === 'lines') return v.split('\n').map(x => x.trim().slice(0, 20)).filter(Boolean).slice(0, 400); if (k === 'num') return v === '' ? undefined : +v; if (k === 'int') return v === '' ? undefined : Math.round(+v); if (k === 'id') return v.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 34);
    return v;
  };
  X.onInput = e => {
    const t = e.target; for (const h of X.inputHooks) { if (h(t)) return; } if (!t.dataset || !t.dataset.b) { if (t.dataset && t.dataset.live === 'cropzoom') X.cropZoom(+t.value); return; }
    if (/^franchises\.\d+\.characters\.\d+\.name$/.test(t.dataset.b)) { const ks = t.dataset.b.split('.'), f = ST.D.m.franchises[+ks[1]], c = f.characters[+ks[3]]; X.renameChar(f, c, t.value); X.touch(); return; }
    const v = parse(t); const opt = t.dataset.opt; if (v === undefined || (opt && (v === '' || (Array.isArray(v) && !v.length)))) setPath(ST.D.m, t.dataset.b, null, true); else setPath(ST.D.m, t.dataset.b, v);
    if (t.type === 'range') { const s = ST.root.querySelector(`[data-show="${CSS.escape(t.dataset.b)}"]`); if (s) s.textContent = X.fmt(+t.value, s.dataset.fmt); }
    if (t.dataset.live === 'look') { const cv = ST.root.querySelector('canvas.mmlook'); if (cv) { const c = X.curChar(); if (c && c.look) { cv.dataset.look = [c.look.hair, c.look.style, c.look.eyes].join('|'); X.drawLook(cv); } } }
    if (t.dataset.b === 'name' && ST.D.idAuto) { ST.D.m.id = X.modIdFrom(ST.D.m.name, ST.taken); }
    const nm = ST.root.querySelector('.mmname'); if (t.dataset.b === 'name' && nm) nm.textContent = ST.D.m.name || 'Untitled';
    for (const f of X.afterInput) { try { f(t); } catch (er) { } }
    X.touch();
  };
  X.onChange = e => { const t = e.target; if (t.type === 'file') return X.onFile(t); if (t.dataset && t.dataset.a && t.tagName === 'SELECT' && X.acts[t.dataset.a]) return X.acts[t.dataset.a](t, e); if (!t.dataset || !t.dataset.b) return; X.onInput(e); if (t.dataset.b === 'id') ST.D.idAuto = false; if (t.dataset.r) { if (ST.step === 'flow' && X.fcApplyDefaults) { X.fcApplyDefaults(t); X.flowPartial(); } else X.render(); } };
  X.onClick = e => { const t = e.target.closest('[data-a]'); if (!t) return; const a = X.acts[t.dataset.a]; if (a) { e.preventDefault(); a(t, e); } };
  // a new name for a character: the character keeps its id (so its cards stay the same cards) and everything that points at the name follows it
  X.renameChar = (f, c, name) => {
    const old = c.name; if (name === old) return; if (!c.id) c.id = old;
    c.name = name; const m = ST.D.m, fix = o => { if (o && o.character === old) o.character = name; };
    for (const k of ['cards', 'figures']) for (const x of f[k] || []) fix(x);
    for (const t of m.triggers || []) { fix(t); for (const a of t.do || []) for (const v of [a.giveCard, a.giveFigure]) fix(v); }
    for (const t of m.trophies || []) if (t.owns) fix(t.owns);
    for (const p of m.packs || []) for (const fc of p.faces || []) if (fc.character === old) fc.character = name;
    const nm = ST.root && ST.root.querySelector('.mmtile.on .mmtn'); if (nm) nm.textContent = name;
  };
  X.afterInput = [];
  X.hotkeys = true; window.addEventListener('keydown', e => { if (!ST.root) return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); X.saveProj().then(() => { if (window.SITE) SITE.toast('Saved. It saves by itself too.', 'good', 1800); }); } }); X.inputHooks = X.inputHooks || [];
  X.curShow = () => ST.D.m.franchises[ST.fr] || null;
  X.curChar = () => { const f = X.curShow(); return f && f.characters[ST.ch] || null; };

  // ===== steps and actions =====
  X.acts.close = () => X.close();
  X.acts.step = t => { ST.step = t.dataset.id; ST.msg = null; ST.confirmClose = false; X.render(); const m = ST.root.querySelector('.mmmain'); if (m) m.scrollTop = 0; };
  X.acts.probs = () => { ST.showProbs = !ST.showProbs; X.render(); };
  X.acts.install = () => X.install(); X.acts.zip = () => X.zip(); X.acts.guide = () => MKH.guide();

  // ----- files (pictures and sounds): a hidden input is made on demand
  let fileCb = null;
  X.pickFile = (accept, cb) => { fileCb = cb; let i = ST.root.querySelector('input.mmfile'); if (!i) { i = document.createElement('input'); i.type = 'file'; i.className = 'mmfile'; i.hidden = true; ST.root.appendChild(i); } i.accept = accept; i.value = ''; i.click(); };
  X.onFile = t => { const f = t.files && t.files[0]; t.value = ''; if (f && fileCb) { const cb = fileCb; fileCb = null; cb(f); } };
  X.onDrop = e => { e.preventDefault(); const t = e.target.closest && e.target.closest('[data-drop]'); const f = e.dataTransfer && e.dataTransfer.files[0]; if (t && f && X.acts[t.dataset.drop]) { t.dataset.file = ''; X.acts[t.dataset.drop](t, e, f); } };
  X.readBytes = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(new Uint8Array(r.result)); r.onerror = () => no(r.error); r.readAsArrayBuffer(f); });

  // ===== saving and sharing =====
  X.buildFiles = () => {
    X.gc(); const D = ST.D, m = JSON.parse(JSON.stringify(D.m)); (function clean(o) { if (Array.isArray(o)) { o.forEach(clean); return; } if (o && typeof o === 'object') for (const k of Object.keys(o)) { if (o[k] === undefined || o[k] === null || (typeof o[k] === 'string' && o[k] === '' && !['name', 'title', 'text', 'toast', 'id'].includes(k) && k !== 'version')) delete o[k]; else clean(o[k]); } })(m);
    (function prune(o) { if (Array.isArray(o)) { o.forEach(prune); return; } if (o && typeof o === 'object') for (const k of Object.keys(o)) { if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) { prune(o[k]); if (!Object.keys(o[k]).length) delete o[k]; } else prune(o[k]); } })(m);
    if (m.start) { for (const k of ['packs', 'cards']) if (Array.isArray(m.start[k]) && !m.start[k].length) delete m.start[k]; if (!Object.keys(m.start).length) delete m.start; }
    for (const k of ['franchises', 'packs', 'triggers', 'events', 'trophies', 'scripts']) if (Array.isArray(m[k]) && !m[k].length) delete m[k];
    for (const k of ['pictures', 'rarities', 'balance', 'sounds', 'basePacks']) if (m[k] && !Object.keys(m[k]).length) delete m[k];
    if (m.names && !(m.names.customers || []).length) delete m.names;
    const files = { 'mod.json': new TextEncoder().encode(JSON.stringify(m, null, 2) + '\n') }; for (const [p, b] of Object.entries(D.files)) files[p] = b; return files;
  };
  X.install = async function () {
    const r = X.validate(); if (r.errors.length) { ST.showProbs = true; X.render(); return; } if (ST.busy) return; ST.busy = true;
    try {
      const D = ST.D; let dir = await MKH.modsDir();
      if (!dir) { alert('Next, choose the Mods folder of Your Anime Shop. (It is the folder named "Mods" next to Your Anime Shop.exe.)'); dir = await MKH.chooseModsDir(); if (!dir) { ST.busy = false; return; } }
      const files = X.buildFiles(), folder = D.m.id; await MKH.install(folder, files);
      if (D.installedAs && D.installedAs !== folder) { try { await MKH.uninstall(D.installedAs); } catch (e) { } }
      D.installedAs = folder; D.exported = true; await X.saveProj(); if (window.SITE) SITE.confetti(120);
      ST.msg = { text: `Put "${D.m.name}" in the game's Mods folder. Open the game and choose Start Game or Continue: it is switched on. (Folder: ${dir})` };
    } catch (e) { ST.msg = { bad: true, text: 'Could not put it in the game: ' + e.message }; }
    ST.busy = false; X.render();
  };
  X.acts.changedir = async () => { const d = await MKH.chooseModsDir(); if (d) { ST.msg = { text: 'The game’s Mods folder is now ' + d }; X.render(); } };
  X.zip = async function () {
    const r = X.validate(); if (r.errors.length) { ST.showProbs = true; X.render(); return; }
    try { const files = X.buildFiles(), blob = await ZIP.write(files), name = `${ST.D.m.id}-${ST.D.m.version}.zip`; MKH.download(blob, name); ST.D.exported = true; if (window.SITE) SITE.confetti(90); ST.msg = { text: `Made ${name}. Send it to anyone: in the game they choose Mods, then "Add a mod (.zip)".` }; }
    catch (e) { ST.msg = { bad: true, text: 'Could not make the zip: ' + e.message }; }
    X.render();
  };

  // ===== picture cropper =====
  X.cropHtml = () => { const c = ST.crop; return `<div class="mmcrop"><div class="mmcbox"><h3>${esc(c.title)}</h3><p class="mmintro">Drag the picture to move it. Use the slider to zoom.${c.bg ? ' Turn on \u201cRemove the background\u201d if it has a plain background.' : ''}</p>
    <div class="mmcwrap"><canvas class="mmcv" width="${c.vw}" height="${c.vh}"></canvas></div>
    <div class="mmcrow"><span>Zoom</span><input type="range" min="0" max="100" value="${Math.round(c.zoomPct)}" data-live="cropzoom"></div>
    ${c.bg ? `<div class="mmcrow"><label class="mmc"><input type="checkbox" data-a="cropbg" ${c.rm ? 'checked' : ''}><span>Remove the background</span></label><span>Strength</span><input type="range" min="8" max="90" value="${c.tol}" data-a="croptol"></div>` : ''}
    <div class="mmcrow"><button class="btn alt" data-a="cropfit">Show the whole picture</button><span class="mmgrow"></span><button class="btn alt" data-a="cropcancel">Cancel</button><button class="btn big" data-a="cropok">Use this picture</button></div></div></div>`; };
  X.openCrop = async function (file, o) {
    let bytes; try { bytes = await X.readBytes(file); } catch (e) { ST.msg = { bad: true, text: 'Could not read that file.' }; return X.render(); }
    if (!/^image\//.test(file.type) && !/\.(png|jpe?g|webp|gif)$/i.test(file.name)) { ST.msg = { bad: true, text: 'That is not a picture. Use a PNG, JPG, WebP or GIF file.' }; return X.render(); }
    const url = URL.createObjectURL(new Blob([bytes], { type: file.type || 'image/png' })); const im = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });
    if (!im) { URL.revokeObjectURL(url); ST.msg = { bad: true, text: 'This picture could not be opened.' }; return X.render(); }
    const asp = o.w / o.h, vh = Math.min(420, Math.round(window.innerHeight * 0.42)), vw = Math.round(vh * asp);
    const c = ST.crop = Object.assign({ im, url, vw, vh, bg: false, rm: false, tol: 38, title: 'Crop the picture' }, o); c.cover = Math.max(vw / im.width, vh / im.height); c.contain = Math.min(vw / im.width, vh / im.height);
    c.scale = c.cover; c.zoomPct = 0; c.ox = (vw - im.width * c.scale) / 2; c.oy = (vh - im.height * c.scale) / 2; X.render();
  };
  X.cropAfter = () => {
    const c = ST.crop, cv = ST.root.querySelector('.mmcv'); if (!cv) return; c.cv = cv;
    const clampMove = () => { const w = c.im.width * c.scale, h = c.im.height * c.scale; if (w >= c.vw) c.ox = Math.min(0, Math.max(c.vw - w, c.ox)); else c.ox = Math.max(0, Math.min(c.vw - w, c.ox)); if (h >= c.vh) c.oy = Math.min(0, Math.max(c.vh - h, c.oy)); else c.oy = Math.max(0, Math.min(c.vh - h, c.oy)); };
    c.clamp = clampMove; let drag = null;
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY, c.ox, c.oy]; };
    cv.onpointermove = e => { if (!drag) return; c.ox = drag[2] + (e.clientX - drag[0]); c.oy = drag[3] + (e.clientY - drag[1]); clampMove(); X.cropDraw(); };
    cv.onpointerup = cv.onpointercancel = () => { drag = null; };
    cv.onwheel = e => { e.preventDefault(); const z = Math.max(0, Math.min(100, c.zoomPct - Math.sign(e.deltaY) * 6)); X.cropZoom(z); const s = ST.root.querySelector('[data-live=cropzoom]'); if (s) s.value = z; };
    X.cropDraw();
  };
  X.cropZoom = pct => { const c = ST.crop; if (!c) return; const old = c.scale, base = c.cover; c.zoomPct = pct; c.scale = base * (1 + pct / 100 * 3); const cx = (c.vw / 2 - c.ox) / old, cy = (c.vh / 2 - c.oy) / old; c.ox = c.vw / 2 - cx * c.scale; c.oy = c.vh / 2 - cy * c.scale; c.clamp(); X.cropDraw(); };
  X.cropDraw = () => { const c = ST.crop, x = c.cv.getContext('2d'); x.clearRect(0, 0, c.vw, c.vh); const g = 12; for (let yy = 0; yy < c.vh; yy += g) for (let xx = 0; xx < c.vw; xx += g) { x.fillStyle = ((xx / g + yy / g) & 1) ? '#3a3a52' : '#2a2a40'; x.fillRect(xx, yy, g, g); } x.drawImage(c.im, c.ox, c.oy, c.im.width * c.scale, c.im.height * c.scale); if (c.rm) { const out = X.cropRender(c.vw, c.vh, true); x.clearRect(0, 0, c.vw, c.vh); for (let yy = 0; yy < c.vh; yy += g) for (let xx = 0; xx < c.vw; xx += g) { x.fillStyle = ((xx / g + yy / g) & 1) ? '#3a3a52' : '#2a2a40'; x.fillRect(xx, yy, g, g); } x.drawImage(out, 0, 0); } };
  // draws the chosen part of the picture at w x h; with the background removed when asked
  X.cropRender = (w, h, previewOnly) => {
    const c = ST.crop, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; const k = w / c.vw;
    x.drawImage(c.im, c.ox * k, c.oy * k, c.im.width * c.scale * k, c.im.height * c.scale * k);
    if (c.rm) { const d = x.getImageData(0, 0, w, h), p = d.data, tol = c.tol * 1.6, seen = new Uint8Array(w * h), q = []; const corners = [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]; const ref = [0, 0, 0]; for (const [cx, cy] of corners) { const i = (cy * w + cx) * 4; ref[0] += p[i] / 4; ref[1] += p[i + 1] / 4; ref[2] += p[i + 2] / 4; }
      const far = i => Math.hypot(p[i] - ref[0], p[i + 1] - ref[1], p[i + 2] - ref[2]) > tol;
      const push = (xx, yy) => { if (xx < 0 || yy < 0 || xx >= w || yy >= h) return; const j = yy * w + xx; if (seen[j]) return; seen[j] = 1; if (p[j * 4 + 3] > 0 && far(j * 4)) return; q.push(j); };
      for (let xx = 0; xx < w; xx++) { push(xx, 0); push(xx, h - 1); } for (let yy = 0; yy < h; yy++) { push(0, yy); push(w - 1, yy); }
      while (q.length) { const j = q.pop(), xx = j % w, yy = (j / w) | 0; p[j * 4 + 3] = 0; push(xx + 1, yy); push(xx - 1, yy); push(xx, yy + 1); push(xx, yy - 1); }
      // soften the cut edge a little
      const a0 = new Uint8Array(w * h); for (let j = 0; j < w * h; j++) a0[j] = p[j * 4 + 3]; for (let yy = 1; yy < h - 1; yy++) for (let xx = 1; xx < w - 1; xx++) { const j = yy * w + xx; if (a0[j] && (!a0[j - 1] || !a0[j + 1] || !a0[j - w] || !a0[j + w])) p[j * 4 + 3] = 150; }
      x.putImageData(d, 0, 0); }
    return cv;
  };
  X.acts.cropfit = () => { const c = ST.crop; c.scale = c.contain; c.zoomPct = 0; c.ox = (c.vw - c.im.width * c.scale) / 2; c.oy = (c.vh - c.im.height * c.scale) / 2; const s = ST.root.querySelector('[data-live=cropzoom]'); if (s) s.value = 0; X.cropDraw(); };
  X.acts.cropbg = t => { ST.crop.rm = t.checked; X.cropDraw(); };
  X.acts.croptol = t => { ST.crop.tol = +t.value; X.cropDraw(); }; document.addEventListener('input', e => { if (e.target && e.target.dataset && e.target.dataset.a === 'croptol' && ST.crop) { ST.crop.tol = +e.target.value; X.cropDraw(); } });
  X.acts.cropcancel = () => { const c = ST.crop; URL.revokeObjectURL(c.url); ST.crop = null; X.render(); };
  X.acts.cropok = async () => {
    const c = ST.crop, cv = X.cropRender(c.w, c.h), keepAlpha = c.rm || c.alpha; URL.revokeObjectURL(c.url);
    const blob = await new Promise(ok => cv.toBlob(ok, keepAlpha ? 'image/png' : 'image/webp', 0.92)); let e = keepAlpha ? 'png' : 'webp', b = blob; if (!b || (!keepAlpha && b.type !== 'image/webp')) { b = await new Promise(ok => cv.toBlob(ok, 'image/png')); e = 'png'; }
    const bytes = new Uint8Array(await b.arrayBuffer()); ST.crop = null; c.done(bytes, e); X.touch(); X.render();
  };
  // pick a picture, let the player frame it, and store it as a file of the mod
  X.choosePicture = (o, file) => { const go = f => X.openCrop(f, { w: o.w, h: o.h, bg: !!o.bg, alpha: !!o.alpha, title: o.title, done: (bytes, e) => { const old = o.get(); const dir = o.dir === undefined ? 'images' : o.dir, p = X.takenFile(dir ? `${dir}/${o.name}.${e}` : `${o.name}.${e}`); ST.D.files[p] = bytes; ST.D.made.add(p); o.set(p); if (old && old !== p) { /* the old one is cleaned up when saving */ } } }); if (file) go(file); else X.pickFile('image/*', go); };

  return X;
})();
