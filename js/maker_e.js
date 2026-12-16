// ---------- Mod Maker, part 5: Replace the game, Words, Code, and extras for Look, Furniture and Rules ----------
(() => {
  const X = MAKER, ST = X.ST, esc = U.esc, { fld, inp, sel, rng, chk, btn, box, tabs, confirmBtn } = X;
  const M = () => ST.D.m, enc = t => new TextEncoder().encode(t), dec = b => new TextDecoder().decode(b);
  X.inputHooks = X.inputHooks || [];
  // text files that live inside the mod (style.css, code/*.js)
  X.setText = (path, text) => { ST.D.files[path] = enc(text); ST.D.made.add(path); };
  X.getText = path => ST.D.files[path] ? dec(ST.D.files[path]) : '';

  // ===================== Replace the game =====================
  const BASE_SHOWS = () => DB.FR.filter(f => f.feat && !f.mod).map(f => [f.key, f.name]);
  const BASE_PACKS = [['mix', 'Anime Mix Booster'], ['premium', 'Premium Collector Pack'], ['rzdx', 'Re:Zero Deluxe Pack'], ['legends', 'Legends Vault Pack'], ['mythic', 'Mythic Relic Pack']];
  const BASE_FURN = [['shelf', 'Pack Shelf'], ['rack', 'Spinner Rack'], ['glass', 'Glass Cabinet'], ['cards', 'Card Showcase'], ['vault', 'Vault Cabinet'], ['plant', 'Potted Plant'], ['standee', 'Character Standee'], ['luckycat', 'Lucky Cat'], ['bench', 'Waiting Bench'], ['neon', 'Neon Sign'], ['tv', 'Anime TV'], ['arcade', 'Arcade Cabinet'], ['poster', 'Poster'], ['sofa', 'Sofa'], ['camera', 'Security Camera'], ['photowall', 'Photo Wall'], ['trophy', 'Trophy Case']];
  const CATS = [['shows', 'The game\u2019s shows', 'Every built-in franchise and its cards and figures.', BASE_SHOWS], ['packs', 'The game\u2019s packs', 'The Mix Booster, Premium pack and so on. (Turning off a show also hides its booster.)', () => BASE_PACKS], ['shoppers', 'The game\u2019s shoppers', 'The built-in kinds of customers.', () => X.BASE_SHOPPERS], ['furniture', 'Furniture players can buy', 'Shelves, cabinets and decorations.', () => BASE_FURN], ['collectors', 'The named regulars', 'Story shoppers like the Kana, Hiroshi and Baron collectors.', null]];
  const dmode = k => { const v = (M().disable || {})[k]; return v === true ? 'all' : Array.isArray(v) ? 'some' : 'none'; };
  const tidy = () => { const d = M().disable; if (d) { for (const k of Object.keys(d)) if (d[k] === false || d[k] == null || (Array.isArray(d[k]) && !d[k].length && dmode(k) !== 'some')) delete d[k]; if (!Object.keys(d).length) delete M().disable; } };
  X.order.push('convert'); X.steps.convert = {
    label: 'Replace the game', title: 'Replace the game', intro: 'By default a mod adds to the game. Here you can switch the game\u2019s own content off, so your mod can become a whole new game. Switched-off things stay safely in old saves.',
    html() {
      const m = M(), D = m.disable || {}; const all = CATS.every(([k]) => dmode(k) === 'all'), none = CATS.every(([k]) => dmode(k) === 'none');
      let h = `<div class="mmpresets"><button class="mmpreset ${none ? 'on' : ''}" data-a="dpreset" data-p="add"><b>Add to the game</b><span>Keep everything. Your shows, shoppers and rules join the game\u2019s own.</span></button><button class="mmpreset ${all ? 'on' : ''}" data-a="dpreset" data-p="all"><b>Total conversion</b><span>Turn off all of the game\u2019s own content. Only what you make is left.</span></button></div>`;
      for (const [k, name, desc, list] of CATS) {
        const mode = dmode(k), L = list ? list() : [];
        h += box(esc(name), `<p class="mmhint">${esc(desc)}</p><div class="mmseg">${[['none', 'Keep'], ['all', 'Turn all off'], ...(list ? [['some', 'Choose which']] : [])].map(([v, t]) => `<button class="${mode === v ? 'on' : ''}" data-a="dmode" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>` +
          (mode === 'some' ? `<div class="mmticks">${L.map(([id, n]) => `<label class="mmc"><input type="checkbox" data-a="dtick" data-k="${k}" data-id="${esc(id)}" ${(D[k] || []).includes(id) ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('')}</div>` : ''));
      }
      const offShows = D.shows === true ? 'all' : Array.isArray(D.shows) ? D.shows.length : 0, mine = (m.franchises || []).length;
      h += box('What you will end up with', `<ul class="mmlist"><li>${offShows === 'all' || offShows >= BASE_SHOWS().length ? `Only <b>your ${mine} show${mine === 1 ? '' : 's'}</b> to collect.` : 'The game\u2019s shows (or the ones you kept) plus your own.'}</li><li>${D.shoppers === true ? `Only <b>your ${(m.customers || []).length} kind${(m.customers || []).length === 1 ? '' : 's'} of shopper</b>${(m.customers || []).length ? '' : ' (add some in <b>Shoppers</b>, or a plain casual shopper will be used)'}.` : 'The game\u2019s shoppers plus yours.'}</li><li>${D.furniture === true ? 'Players can only buy <b>your furniture</b>.' : 'The game\u2019s furniture plus yours.'}</li></ul>${D.shows === true && !mine ? '<p class="mmwarn">You turned off every show but made none. Add one in <b>Shows</b>, or players would have nothing to collect.</p>' : ''}<p class="mmhint">Tip: also change <b>Words</b>, <b>Look &amp; feel</b> and <b>Levels</b> so that nothing of the old game shows through.</p>`);
      return h;
    },
  };
  X.acts.dpreset = t => { const m = M(); if (t.dataset.p === 'add') delete m.disable; else m.disable = { shows: true, packs: true, shoppers: true, furniture: true, collectors: true }; X.touch(); X.render(); };
  X.acts.dmode = t => { const m = M(), k = t.dataset.k, v = t.dataset.v; m.disable = m.disable || {}; if (v === 'none') delete m.disable[k]; else if (v === 'all') m.disable[k] = k === 'collectors' ? true : true; else m.disable[k] = []; if (k === 'collectors' && v === 'some') m.disable[k] = true; if (v === 'some') ST.dsome = ST.dsome || {}; tidy(); if (v === 'some') { m.disable = m.disable || {}; m.disable[k] = m.disable[k] === true ? [] : (m.disable[k] || []); } X.touch(); X.render(); };
  X.acts.dtick = t => { const m = M(), k = t.dataset.k, id = t.dataset.id; m.disable = m.disable || {}; const a = Array.isArray(m.disable[k]) ? m.disable[k] : (m.disable[k] = []); const i = a.indexOf(id); if (t.checked && i < 0) a.push(id); if (!t.checked && i >= 0) a.splice(i, 1); X.touch(); X.paintFoot(); };

  // ===================== Words =====================
  const SUGG = ['Manage', 'Supplier', 'Binder', 'Build', 'Staff', 'Shop', 'Market', 'Finances', 'Prices', 'Goals', 'Trophies', 'Settings', 'Help', 'Start Game', 'Continue', 'New Game', 'Booster Packs', 'Customers', 'Employees', 'Collectors', 'Reviews', 'Messages', 'OPEN', 'CLOSED', 'Level', 'Day'];
  const syncW = () => { const m = M(); if (ST.wrPid !== ST.D.pid) { ST.wr = Object.entries(m.text || {}); ST.wrPid = ST.D.pid; } return ST.wr; };
  const writeW = () => { const m = M(), o = {}; for (const [k, v] of ST.wr) if (k.trim() && v !== '') o[k] = v; if (Object.keys(o).length) m.text = o; else delete m.text; };
  X.order.push('words'); X.steps.words = {
    label: 'Words', title: 'Words and currency', intro: 'Change any word the game shows: menu names, buttons, tips, even the money symbol. This is how a mod can feel like a different game, or a translation.',
    html() {
      const m = M(), rows = syncW(); m.look = m.look || {};
      let h = box('Money symbol', `${fld('Show money with this symbol', inp('look.currency', m.look.currency, { opt: true, max: 4, ph: '$', w: '120px' }), 'For example \u00a5, \u20ac, \u00a3 or \u2605. Prices and totals everywhere use it.')}`);
      h += box('Change words', `<p class="mmhint">Type a word or phrase the game shows on the left, and what to show instead on the right. It is case sensitive and replaces whole words.</p>
        <div class="mmwrows">${rows.map(([k, v], i) => `<div class="mmwrow"><input class="mmi" data-w="k" data-i="${i}" value="${esc(k)}" placeholder="The game says\u2026" maxlength="80"><span class="mmarrow">\u2192</span><input class="mmi" data-w="v" data-i="${i}" value="${esc(v)}" placeholder="Show this instead" maxlength="160"><button class="btn ghost sm" data-a="wdel" data-i="${i}" title="Remove">\u00d7</button></div>`).join('') || '<p class="mmempty small">No word changes yet. Add one below, or tap a suggestion.</p>'}</div>
        <div class="mmrowbtns">${btn('wadd', '+ Add a word', { cls: 'btn' })}${rows.length ? btn('wclear', 'Clear all') : ''}</div>
        <h4 class="mmh4">Quick suggestions</h4><div class="mmchips2">${SUGG.filter(s => !rows.some(r => r[0] === s)).map(s => `<button class="mmchip2" data-a="wsug" data-k="${esc(s)}">${esc(s)}</button>`).join('')}</div>`);
      return h;
    },
  };
  X.inputHooks.push(t => {
    if (!t.dataset || !t.dataset.w) return false; const i = +t.dataset.i, r = ST.wr[i]; if (!r) return true; r[t.dataset.w === 'k' ? 0 : 1] = t.value; writeW(); X.touch(); return true;
  });
  X.acts.wadd = () => { syncW().push(['', '']); X.render(); const e = ST.root.querySelector(`[data-w="k"][data-i="${ST.wr.length - 1}"]`); if (e) e.focus(); };
  X.acts.wsug = t => { syncW().push([t.dataset.k, t.dataset.k]); writeW(); X.touch(); X.render(); const e = ST.root.querySelector(`[data-w="v"][data-i="${ST.wr.length - 1}"]`); if (e) { e.focus(); e.select(); } };
  X.acts.wdel = t => { syncW().splice(+t.dataset.i, 1); writeW(); X.touch(); X.render(); };
  X.acts.wclear = () => { ST.wr = []; writeW(); X.touch(); X.render(); };

  // ===================== Code =====================
  ST.cd = 0;
  const API = [
    ['mod.on(event, fn)', 'Run code when something happens. Events: start, dayStart, dayEnd, hour, tick, shopOpen, shopClose, packOpened, sale, levelUp, customerEnter, draw.'],
    ['mod.toast(text, kind)', 'Show a message. kind: good, bad or gold.'],
    ['mod.money / day / level / time / open', 'Read the cash, the day, shop level, minute of the day and whether the shop is open.'],
    ['mod.addMoney(n), mod.setMoney(n), mod.addXP(n)', 'Change money and experience.'],
    ['mod.giveCard(show, character), mod.giveFigure(\u2026), mod.givePacks(pack, qty)', 'Give things to the player.'],
    ['mod.shop.open(), mod.shop.close()', 'Open or close the shop.'],
    ['mod.spawn(shopper, count), mod.addShopper({...})', 'Send shoppers in, or invent a new kind with code.'],
    ['mod.data', 'An object that is saved with the game. Store anything here.'],
    ['mod.ui.button({label, onClick})', 'Add a button to the top bar.'],
    ['mod.ui.window(title, render)', 'Open a window. render() returns HTML. Use ${mod.ui.action(fn)} inside it for clickable things.'],
    ['mod.ui.tab(label, render)', 'Add a tab to the Manage window.'],
    ['mod.on(\'draw\', ({ctx, toScreen, cam, time}) => ...)', 'Draw on top of the shop, every frame.'],
    ['mod.wrap(\'functionName\', (orig, ...args) => ...)', 'Wrap one of the game\u2019s own functions to change what it does.'],
    ['mod.text({...}), mod.css(\'...\')', 'Change words or add style while the game runs.'],
    ['mod.sound(name), mod.random(), mod.game', 'Play a game sound. A random number. The whole game (state, DB, PACKS, FURN\u2026).'],
  ];
  const SNIPS = [
    ['Top bar button', "mod.ui.button({\n  label: 'Hello',\n  title: 'Says hello',\n  onClick: () => mod.ui.window('Hi!', () =>\n    `<p>It is day ${mod.day}.</p>\n     <button class=\"btn\" ${mod.ui.action(() => { mod.addMoney(25); mod.toast('+25!', 'gold'); mod.ui.close(); })}>Take 25</button>`)\n});\n"],
    ['Every morning', "mod.on('dayStart', ({ day }) => {\n  mod.toast('Good morning! Day ' + day);\n  if (day % 5 === 0) mod.addMoney(50);\n});\n"],
    ['Draw on the shop', "mod.on('draw', ({ ctx, toScreen, time }) => {\n  const [x, y] = toScreen(40, 40);\n  ctx.fillStyle = 'rgba(255, 80, 200, 0.8)';\n  ctx.fillRect(x, y, 24, 12 + Math.sin(time * 3) * 4);\n});\n"],
    ['Count packs', "mod.on('packOpened', ({ cards }) => {\n  mod.data.opened = (mod.data.opened || 0) + 1;\n  if (mod.data.opened % 10 === 0) mod.toast(mod.data.opened + ' packs opened!', 'gold');\n});\n"],
    ['Change a game function', "mod.wrap('closeShop', (orig, ...args) => {\n  mod.toast('See you tomorrow!');\n  return orig(...args);\n});\n"],
    ['A shopper by code', "mod.addShopper({ id: 'ghost', name: 'Ghost', spawn: 12, spendMin: 30, spendMax: 90 });\n"],
  ];
  const scripts = () => { const m = M(); if (!Array.isArray(m.scripts)) m.scripts = []; return m.scripts; };
  X.order.push('code'); X.steps.code = {
    label: 'Code', title: 'Code', intro: 'For people who like to program: write JavaScript that can change almost anything in the game. The flowchart covers most things without code, so you only need this for the rest.',
    html() {
      const sc = scripts(); ST.cd = Math.min(ST.cd, Math.max(0, sc.length - 1)); let h = `<div class="mmnotice"><b>Players decide.</b> Code can do anything, so the game keeps a mod\u2019s code switched off until the player ticks \u201cAllow this mod\u2019s code\u201d.</div>`;
      h += tabs(sc.map(p => ({ name: p.replace(/^code\//, '') })), ST.cd, 'cdsel', 'cdadd', c => c.name, 'New file');
      const p = sc[ST.cd];
      if (!p) { h += `<div class="mmempty"><b>No code yet.</b><br>Press <b>+ New file</b>, then add one of the ready-made pieces below.</div>`; }
      else {
        h += box('code/' + esc(p.replace(/^code\//, '')), `<div class="mmcoderow">${fld('File name', `<input class="mmi" data-cdname="1" value="${esc(p.replace(/^code\//, '').replace(/\.js$/, ''))}" maxlength="30">`)}<div class="mmcodebtns">${btn('cdcheck', 'Check for mistakes')}${confirmBtn('delcd' + ST.cd, 'cddel', 'Delete file')}</div></div>
          <textarea class="mmcode" spellcheck="false" data-code="${ST.cd}" wrap="off">${esc(X.getText(p))}</textarea><div class="mmcodestat" id="mmcodestat"></div>
          <h4 class="mmh4">Insert a ready-made piece</h4><div class="mmchips2">${SNIPS.map((s, i) => `<button class="mmchip2" data-a="cdsnip" data-i="${i}">${esc(s[0])}</button>`).join('')}</div>`);
      }
      h += `<details class="mmadv"><summary>What can the code do? (reference)</summary><div class="mmapi">${API.map(([a, d]) => `<div><code>${esc(a)}</code><span>${esc(d)}</span></div>`).join('')}</div><p class="mmhint">The guide has the full list, with examples. Your code gets one value called <code>mod</code>. Errors never crash the game: after 5 errors a mod\u2019s code is paused.</p></details>`;
      return h;
    },
  };
  X.inputHooks.push(t => {
    if (!t.dataset) return false;
    if (t.dataset.code != null) { const p = scripts()[+t.dataset.code]; if (p) { X.setText(p, t.value); X.touch(); const st = ST.root.querySelector('#mmcodestat'); if (st) st.textContent = ''; } return true; }
    if (t.dataset.cdname) return true; return false;
  });
  const _chg = X.onChange; X.onChange = e => { const t = e.target; if (t.dataset && t.dataset.cdname) { renameCode(t.value); return; } _chg(e); };
  const renameCode = v => { const sc = scripts(), old = sc[ST.cd]; if (!old) return; let base = X.slug(v) || 'code'; let np = `code/${base}.js`, n = 2; while (np !== old && ST.D.files[np]) np = `code/${base}-${n++}.js`; if (np === old) return; ST.D.files[np] = ST.D.files[old]; delete ST.D.files[old]; ST.D.made.delete(old); ST.D.made.add(np); sc[ST.cd] = np; X.touch(); X.render(); };
  X.acts.cdsel = t => { ST.cd = +t.dataset.i; X.render(); };
  X.acts.cdadd = () => { const sc = scripts(); let n = 1, p; do { p = `code/code-${n++}.js`; } while (ST.D.files[p]); X.setText(p, '// Your code. `mod` is how you talk to the game.\n// Press "Insert a ready-made piece" below for ideas.\n\n'); sc.push(p); ST.cd = sc.length - 1; X.touch(); X.render(); };
  X.acts.cddel = () => { const sc = scripts(), p = sc[ST.cd]; sc.splice(ST.cd, 1); if (p) { X.dropFile(p); ST.D.made.delete(p); } if (!sc.length) delete M().scripts; ST.cd = Math.max(0, ST.cd - 1); ST.confirm = null; X.touch(); X.render(); };
  X.acts.cdsnip = t => { const p = scripts()[ST.cd], ta = ST.root.querySelector('textarea.mmcode'); if (!p || !ta) return; const s = SNIPS[+t.dataset.i][1], a = ta.selectionStart; ta.value = ta.value.slice(0, a) + (a && ta.value[a - 1] !== '\n' ? '\n' : '') + s + ta.value.slice(ta.selectionEnd); X.setText(p, ta.value); X.touch(); ta.focus(); };
  X.acts.cdcheck = () => { const p = scripts()[ST.cd], st = ST.root.querySelector('#mmcodestat'); if (!p || !st) return; try { new Function('mod', '"use strict";\n' + X.getText(p)); st.className = 'mmcodestat good'; st.textContent = 'No mistakes found.'; } catch (e) { st.className = 'mmcodestat bad'; st.textContent = 'Mistake: ' + e.message; } };
  // Tab key in the code box types spaces instead of leaving the box
  document.addEventListener('keydown', e => { const t = e.target; if (e.key === 'Tab' && t.classList && t.classList.contains('mmcode') && !e.shiftKey) { e.preventDefault(); const a = t.selectionStart; t.value = t.value.slice(0, a) + '  ' + t.value.slice(t.selectionEnd); t.selectionStart = t.selectionEnd = a + 2; t.dispatchEvent(new Event('input', { bubbles: true })); } });

  // ===================== Look & feel extras (inserted into the Look step) =====================
  const lookHtml = X.steps.look.html;
  X.steps.look.html = function () {
    let h = lookHtml.call(this); const m = M(), L = m.look = m.look || {}, tu = X.url(L.titleImage), lu = X.url(L.logoImage), css = L.css ? X.getText(L.css) : '';
    h += box('Title screen pictures', `<div class="mm2 mmpics"><div class="mmpic" data-drop="lkpic" data-kind="titleImage"><div class="mmthumb wide">${tu ? `<img src="${tu}" alt="">` : '<span>Title<br>background</span>'}</div><div>${btn('lkpic', tu ? 'Change background' : 'Choose a background', { d: { kind: 'titleImage' } })}${tu ? ' ' + btn('lkrm', 'Remove', { d: { kind: 'titleImage' } }) : ''}<small class="mmhint">Fills the title screen behind the buttons.</small></div></div>
      <div class="mmpic" data-drop="lkpic" data-kind="logoImage"><div class="mmthumb wide">${lu ? `<img src="${lu}" alt="" style="object-fit:contain">` : '<span>Your logo</span>'}</div><div>${btn('lkpic', lu ? 'Change logo' : 'Choose a logo', { d: { kind: 'logoImage' } })}${lu ? ' ' + btn('lkrm', 'Remove', { d: { kind: 'logoImage' } }) : ''}<small class="mmhint">Replaces the big name on the title screen. A see-through picture works best.</small></div></div></div>`);
    const fu = L.font; h += box('Font', `<div class="mmpic"><div><b>${fu ? esc(fu.split('/').pop()) : 'The game\u2019s pixel font'}</b><small class="mmhint">Use your own font (a .ttf, .otf or .woff file) for every menu and label.</small></div><div>${btn('lkfont', fu ? 'Change font' : 'Choose a font file')}${fu ? ' ' + btn('lkrm', 'Remove', { d: { kind: 'font' } }) : ''}</div></div>`);
    h += `<details class="mmadv" ${css ? 'open' : ''}><summary>Custom style (CSS, for web designers)</summary><p class="mmhint">Style the whole game with CSS. To use one of the mod\u2019s pictures write <code>url(mod:images/name.png)</code>. Web addresses are removed.</p>
      <textarea class="mmcode" spellcheck="false" data-css="1" rows="9" wrap="off" placeholder="/* Example */\n.win { border-radius: 16px !important; }">${esc(css)}</textarea><div class="mmchips2">${CSSN.map((s, i) => `<button class="mmchip2" data-a="csnip" data-i="${i}">${esc(s[0])}</button>`).join('')}</div></details>`;
    return h;
  };
  const CSSN = [['Rounded windows', '.win { border-radius: 16px !important; }\n'], ['Bigger text', '.win, .hbox, .hbtn { font-size: 22px !important; }\n'], ['Softer shadows', '.win { box-shadow: 0 10px 30px rgba(0,0,0,.45) !important; }\n'], ['No scanlines', 'body.crt #fx { display: none !important; }\n']];
  X.inputHooks.push(t => { if (!t.dataset || !t.dataset.css) return false; const L = M().look = M().look || {}; if (t.value.trim()) { L.css = 'style.css'; X.setText('style.css', t.value); } else { delete L.css; X.dropFile('style.css'); ST.D.made.delete('style.css'); } X.touch(); return true; });
  X.acts.csnip = t => { const ta = ST.root.querySelector('textarea[data-css]'); if (!ta) return; ta.value += (ta.value && !ta.value.endsWith('\n') ? '\n' : '') + CSSN[+t.dataset.i][1]; ta.dispatchEvent(new Event('input', { bubbles: true })); };
  X.acts.lkpic = (t, e, file) => { const L = M().look = M().look || {}, kind = t.dataset.kind; X.choosePicture(kind === 'titleImage' ? { w: 1280, h: 720, title: 'Title screen background', name: 'title-background', get: () => L.titleImage, set: p => { L.titleImage = p; } } : { w: 720, h: 320, bg: true, alpha: true, title: 'Your logo', name: 'logo', get: () => L.logoImage, set: p => { L.logoImage = p; } }, file); };
  X.acts.lkrm = t => { const L = M().look; if (L) { if (t.dataset.kind === 'font') delete L.font; else delete L[t.dataset.kind]; } X.gc(); X.touch(); X.render(); };
  X.acts.lkfont = () => X.pickFile('.ttf,.otf,.woff,.woff2,font/*', f => { if (f.size > 8e6) { ST.msg = { bad: true, text: 'That font file is over 8 MB.' }; return X.render(); } if (!/\.(ttf|otf|woff2?)$/i.test(f.name)) { ST.msg = { bad: true, text: 'Choose a .ttf, .otf or .woff font file.' }; return X.render(); } X.readBytes(f).then(b => { const L = M().look = M().look || {}, p = X.takenFile('fonts/font.' + f.name.split('.').pop().toLowerCase()); ST.D.files[p] = b; ST.D.made.add(p); L.font = p; X.touch(); X.render(); }); });

  // ===================== Furniture extras: change the game's own pieces =====================
  const FURN_DEF = { shelf: [150, 1], rack: [90, 1], glass: [400, 2], cards: [350, 3], vault: [1500, 6], plant: [30, 1], standee: [180, 2], luckycat: [250, 2], bench: [120, 2], neon: [300, 3], tv: [350, 3], arcade: [600, 4] };
  const furnHtml = X.steps.furniture.html;
  X.steps.furniture.html = function () {
    let h = furnHtml.call(this); const m = M(); m.changeFurniture = m.changeFurniture || {};
    h += `<details class="mmadv" ${Object.keys(m.changeFurniture).length ? 'open' : ''}><summary>Change the game\u2019s own furniture</summary><p class="mmhint">Leave a box empty to keep the game\u2019s value (shown inside it).</p>${Object.entries(FURN_DEF).map(([k, [pr, lv]]) => { const o = m.changeFurniture[k] || {}, b = `changeFurniture.${k}`, nm = (BASE_FURN.find(f => f[0] === k) || [0, k])[1]; return `<div class="mmbp"><b>${esc(nm)}</b><div class="mm3">${inp(b + '.name', o.name, { opt: true, max: 40, ph: nm })}${inp(b + '.price', o.price, { type: 'number', k: 'num', opt: true, min: 1, ph: 'price ' + pr })}${inp(b + '.level', o.level, { type: 'number', k: 'int', opt: true, min: 1, hi: 13, ph: 'level ' + lv })}</div><div class="mm3">${inp(b + '.decor', o.decor, { type: 'number', k: 'num', opt: true, min: 0, hi: 50, ph: 'charm' })}${inp(b + '.patience', o.patience, { type: 'number', k: 'num', opt: true, min: 0, hi: 0.5, step: '0.01', ph: 'patience 0 to 0.5' })}${inp(b + '.luck', o.luck, { type: 'number', k: 'num', opt: true, min: 0, hi: 0.15, step: '0.01', ph: 'luck 0 to 0.15' })}</div></div>`; }).join('')}</details>`;
    return h;
  };

  // ===================== Game rules extras: start =====================
  const rulesHtml = X.steps.rules.html;
  X.steps.rules.html = function () {
    let h = rulesHtml.call(this); const m = M(); m.start = m.start || {}; const S0 = m.start; S0.packs = S0.packs || []; S0.cards = S0.cards || [];
    const packOpts = v => `<optgroup label="This mod">${(m.franchises || []).map(f => `<option value="${esc(f.id)}" ${v === f.id ? 'selected' : ''}>${esc((f.pack && f.pack.name) || f.name + ' Booster')}</option>`).join('')}${(m.packs || []).map(p => `<option value="${esc(p.id)}" ${v === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</optgroup><optgroup label="The game">${[['mix', 'Anime Mix Booster'], ['premium', 'Premium Collector Pack'], ['legends', 'Legends Vault Pack'], ['mythic', 'Mythic Relic Pack']].map(([k, n]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${n}</option>`).join('')}</optgroup>`;
    h += box('A new game starts with\u2026', `${fld('Name on the shop sign', inp('start.shopName', S0.shopName, { opt: true, max: 24, ph: 'ANIME SHOP', w: '260px' }), 'Painted above the door.')}${fld('Starting experience', inp('start.xp', S0.xp, { type: 'number', k: 'int', opt: true, min: 0, hi: 1000000, ph: '0', w: '160px' }), 'Start already part-way up the levels.')}
      <h4 class="mmh4">Free packs</h4>${S0.packs.map((p, i) => `<div class="mmrowf"><select class="mmi" data-b="start.packs.${i}.pack" data-k="text">${packOpts(p.pack)}</select>${inp(`start.packs.${i}.qty`, p.qty, { type: 'number', k: 'int', min: 1, hi: 64, w: '90px' })}<button class="btn alt" data-a="stpdel" data-i="${i}">\u00d7</button></div>`).join('')}${btn('stpadd', '+ Add packs')}
      <h4 class="mmh4">Free cards</h4>${S0.cards.map((c, i) => `<div class="mmrowf">${X.frSel(`start.cards.${i}.franchise`, c.franchise, { r: 0, opt: true })}${sel(`start.cards.${i}.rarity`, c.rarity == null ? '' : MODCORE.rarityOf(c.rarity), X.rarOpts(true, 'Any rarity'), { opt: true, k: 'int' })}<button class="btn alt" data-a="stcdel" data-i="${i}">\u00d7</button></div>`).join('')}${btn('stcadd', '+ Add a card')}`);
    return h;
  };
  X.acts.stpadd = () => { const m = M(); m.start = m.start || {}; (m.start.packs = m.start.packs || []).push({ pack: (m.franchises[0] && m.franchises[0].id) || 'mix', qty: 4 }); X.touch(); X.render(); };
  X.acts.stpdel = t => { M().start.packs.splice(+t.dataset.i, 1); X.touch(); X.render(); };
  X.acts.stcadd = () => { const m = M(); m.start = m.start || {}; (m.start.cards = m.start.cards || []).push({ franchise: (m.franchises[0] && m.franchises[0].id) || 'any', rarity: 2 }); X.touch(); X.render(); };
  X.acts.stcdel = t => { M().start.cards.splice(+t.dataset.i, 1); X.touch(); X.render(); };
})();
