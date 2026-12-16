// ---------- Mod Maker, part 2: game rules, pictures, sounds, automatic rules, events, trophies, preview, finish ----------
(() => {
  const X = MAKER, ST = X.ST, esc = U.esc, { fld, inp, sel, rng, chk, area, btn, box, tabs, confirmBtn } = X;
  const M = () => ST.D.m;
  // franchise pickers: this mod's shows, then the game's
  const frGroups = (val, o = {}) => { const m = M(); const mine = (m.franchises || []).map(f => [f.id, f.name]), game = DB.FR.filter(f => f.feat && !f.mod).map(f => [f.key, f.name]); return (o.any === false ? '' : `<option value="any" ${(!val || val === 'any') ? 'selected' : ''}>${o.anyLabel || 'Any show'}</option>`) + (mine.length ? `<optgroup label="This mod">${mine.map(([v, t]) => `<option value="${esc(v)}" ${val === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</optgroup>` : '') + `<optgroup label="The game">${game.map(([v, t]) => `<option value="${esc(v)}" ${val === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</optgroup>`; };
  const frSel = (path, val, o = {}) => `<select class="mmi" data-b="${path}" data-k="text" ${o.r ? 'data-r="1"' : ''} ${o.opt ? 'data-opt="1"' : ''}>${frGroups(val, o)}</select>`;
  const charsOf = ref => { const m = M(), f = (m.franchises || []).find(x => x.id === ref); if (f) return f.characters.map(c => c.name); const g = DB.FRkey[ref]; return g && !g.mod ? g.chars.slice() : []; };
  const charSel = (path, frRef, val, o = {}) => { const cs = charsOf(frRef); return `<select class="mmi" data-b="${path}" data-k="text" data-opt="1">${`<option value="">${o.anyLabel || 'Any character'}</option>`}${cs.map(c => `<option value="${esc(c)}" ${val === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>`; };
  X.frSel = frSel; X.charSel = charSel; X.frGroups = frGroups; X.charsOf = charsOf;
  const rarOpts = (any, anyLabel) => (any ? [['', anyLabel || 'Any rarity']] : []).concat(X.RAR_OPTS());

  // ===== 4. Game rules =====
  const BAL = [
    ['cardValue', 'How much cards are worth', 0.25, 4, 0.05, 1, 'x'], ['figureValue', 'How much figurines are worth', 0.25, 4, 0.05, 1, 'x'], ['maxStaff', 'Most employees you can hire', 2, 16, 1, 8, ''],
    ['timeSpeed', 'How fast the day goes by', 0.25, 4, 0.05, 1, 'x'], ['startingStorage', 'Storage boxes you start with', 12, 60, 4, 12, ''], ['startingMoney', 'Money you start a new game with', 0, 20000, 100, 1000, '$'], ['customerRate', 'How many shoppers come', 0.25, 4, 0.05, 1, 'x'], ['customerSpend', 'How much shoppers are willing to pay', 0.5, 2, 0.05, 1, 'x'],
    ['packCost', 'What the supplier charges for packs', 0.25, 4, 0.05, 1, 'x'], ['rent', 'Rent', 0, 5, 0.05, 1, 'x'], ['wages', 'What your staff are paid', 0, 5, 0.05, 1, 'x'], ['xp', 'How fast the shop levels up', 0.1, 5, 0.1, 1, 'x'], ['packLuck', 'Luck when opening packs', 0.5, 3, 0.05, 1, 'x'],
  ];
  X.order.push('rules'); X.steps.rules = {
    label: 'Game rules', icon: '4', title: 'Game rules', intro: 'Change how the game plays. Anything you leave alone stays as it is in the normal game.',
    html() {
      const m = M(); m.balance = m.balance || {}; m.rarities = m.rarities || {}; m.names = m.names || {};
      let h = box('Balance', `<p class="mmhint">\u00d71 means normal. When several mods change the same thing, the changes multiply.</p>` + BAL.map(([k, label, lo, hi, st, def, fmt]) => { const v = m.balance[k]; return `<div class="mmbal ${v == null ? 'def' : ''}"><span class="mml">${label}</span>${rng('balance.' + k, v, lo, hi, st, { def, fmt, r: 0 })}<button class="btn alt" data-a="balreset" data-k="${k}" ${v == null ? 'disabled' : ''}>Reset</button></div>`; }).join(''));
      h += box('Rarity names and colours', `<p class="mmhint">Rename or recolour the ten rarities. Leave a box empty to keep the normal one.</p><div class="mmrar">${RAR.map((r, i) => { const o = m.rarities[i] || {}, col = o.color || r.col; return `<div class="mmrarrow"><b style="color:${r.col}">${i}</b>${inp(`rarities.${i}.name`, o.name, { opt: true, max: 24, ph: r.name })}${inp(`rarities.${i}.short`, o.short, { opt: true, max: 4, ph: r.s, w: '70px' })}<input class="mmcolor" type="color" data-b="rarities.${i}.color" data-k="text" value="${esc(/^#[0-9a-f]{6}$/i.test(col) ? col : '#888888')}">${o.color ? btn('rarcolreset', 'Reset colour', { d: { i } }) : ''}</div>`; }).join('')}</div>`);
      h += box('Customer names', `${fld('One name per line', X.areaLines('names.customers', (m.names.customers || []).join('\n'), 6), 'These names are given to new shoppers and regulars.')}${fld('What to do with them', sel('names.mode', m.names.mode || 'add', [['add', 'Add to the game\u2019s names'], ['replace', 'Use only my names']], { opt: true }))}`);
      return h;
    },
  };
  X.rarOpts = rarOpts;
  X.areaLines = (path, val, rows) => `<textarea class="mmi" rows="${rows}" data-b="${path}" data-k="lines" data-opt="1">${esc(val)}</textarea>`;
  X.acts.balreset = t => { delete M().balance[t.dataset.k]; X.touch(); X.render(); };
  X.acts.rarcolreset = t => { const r = M().rarities[+t.dataset.i]; if (r) delete r.color; X.touch(); X.render(); };

  // ===== 5. Pictures for the game's own characters =====
  ST.rp = { fr: 'rezero', ch: 'Rem' };
  X.order.push('pics'); X.steps.pics = {
    label: 'Pictures', icon: '5', title: 'New pictures for the game\u2019s characters', intro: 'Replace the picture of a character that is already in the game. (Pictures for your own characters are in the Shows step.)',
    html() {
      const m = M(); m.pictures = m.pictures || {}; const rp = ST.rp, fr = DB.FRkey[rp.fr] || DB.FR[0], chars = fr.chars; if (!chars.includes(rp.ch)) rp.ch = chars[0];
      const cur = (m.pictures[fr.key] || {})[rp.ch] || {}, cu = X.url(cur.card), fu = X.url(cur.figure);
      let h = box('Choose a character', `<div class="mm2">${fld('Show', `<select class="mmi" data-a="rpfr">${DB.FR.filter(f => f.feat && !f.mod).map(f => `<option value="${f.key}" ${f.key === fr.key ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select>`)}${fld('Character', `<select class="mmi" data-a="rpch">${chars.map(c => `<option ${c === rp.ch ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>`)}</div>
        <div class="mm2 mmpics"><div class="mmpic" data-drop="rppic" data-kind="card"><div class="mmthumb card">${cu ? `<img src="${cu}" alt="">` : '<span>Card<br>picture</span>'}</div><div>${btn('rppic', cu ? 'Change card picture' : 'Choose card picture', { d: { kind: 'card' } })}${cu ? ' ' + btn('rprm', 'Remove', { d: { kind: 'card' } }) : ''}</div></div>
        <div class="mmpic" data-drop="rppic" data-kind="figure"><div class="mmthumb card">${fu ? `<img src="${fu}" alt="">` : '<span>Figure<br>picture</span>'}</div><div>${btn('rppic', fu ? 'Change figure picture' : 'Choose figure picture', { d: { kind: 'figure' } })}${fu ? ' ' + btn('rprm', 'Remove', { d: { kind: 'figure' } }) : ''}</div></div></div>`);
      const rows = []; for (const [fk, chs] of Object.entries(m.pictures)) for (const [cn, v] of Object.entries(chs || {})) rows.push([fk, cn, v]);
      h += box('Replaced so far', rows.length ? `<div class="mmrows">${rows.map(([fk, cn, v]) => `<div class="mmrow slim"><div class="mmthumb tiny">${X.url(v.card) ? `<img src="${X.url(v.card)}" alt="">` : ''}</div><div class="mmthumb tiny">${X.url(v.figure) ? `<img src="${X.url(v.figure)}" alt="">` : ''}</div><b>${esc(cn)}</b> <span class="mmhint">${esc((DB.FRkey[fk] || {}).name || fk)}</span><span class="mmgrow"></span>${btn('rpgo', 'Edit', { d: { fk, cn } })}${btn('rpdel', 'Delete', { d: { fk, cn } })}</div>`).join('')}</div>` : '<p class="mmhint">Nothing replaced yet.</p>');
      return h;
    },
  };
  X.acts.rpfr = t => { ST.rp.fr = t.value; ST.rp.ch = (DB.FRkey[t.value] || DB.FR[0]).chars[0]; X.render(); };
  X.acts.rpch = t => { ST.rp.ch = t.value; X.render(); };
  X.acts.rpgo = t => { ST.rp.fr = t.dataset.fk; ST.rp.ch = t.dataset.cn; X.render(); };
  X.acts.rpdel = t => { const m = M(); delete (m.pictures[t.dataset.fk] || {})[t.dataset.cn]; if (m.pictures[t.dataset.fk] && !Object.keys(m.pictures[t.dataset.fk]).length) delete m.pictures[t.dataset.fk]; X.gc(); X.touch(); X.render(); };
  X.acts.rprm = t => { const m = M(), o = (m.pictures[ST.rp.fr] || {})[ST.rp.ch]; if (o) { delete o[t.dataset.kind === 'card' ? 'card' : 'figure']; if (!Object.keys(o).length) { delete m.pictures[ST.rp.fr][ST.rp.ch]; if (!Object.keys(m.pictures[ST.rp.fr]).length) delete m.pictures[ST.rp.fr]; } } X.gc(); X.touch(); X.render(); };
  X.acts.rppic = (t, e, file) => {
    const m = M(), kind = t.dataset.kind, fk = ST.rp.fr, cn = ST.rp.ch; m.pictures = m.pictures || {}; const slot = () => ((m.pictures[fk] = m.pictures[fk] || {})[cn] = m.pictures[fk][cn] || {});
    X.choosePicture(kind === 'card' ? { w: 400, h: 533, title: `Card picture for ${cn}`, name: `${X.slug(fk)}-${X.slug(cn)}-card`, get: () => (slot().card), set: p => { slot().card = p; } } : { w: 330, h: 480, bg: true, alpha: true, title: `Figure picture for ${cn}`, name: `${X.slug(fk)}-${X.slug(cn)}-figure`, get: () => slot().figure, set: p => { slot().figure = p; } }, file);
  };

  // ===== 6. Sounds =====
  const SOUNDS = [['door', 'A customer comes in'], ['register', 'A sale at the register'], ['scan', 'An item is scanned'], ['coin', 'Money in the menus'], ['buy', 'You buy something'], ['pickup', 'A customer picks something up'], ['drop', 'A customer puts it back'], ['stock', 'Stock goes on a shelf'], ['tear', 'A booster is torn open'], ['shake', 'A booster shakes'], ['flip', 'A card is flipped'], ['reveal', 'A card is revealed'], ['legendary', 'Fanfare for a very rare card'], ['happy', 'A happy customer'], ['angry', 'An angry customer'], ['levelup', 'The shop levels up'], ['truck', 'A delivery arrives'], ['menu', 'A menu button'], ['open', 'A window opens'], ['close', 'A window closes'], ['page', 'A page is turned'], ['error', 'Something cannot be done'], ['step', 'Footsteps (plays very often!)'], ['tap', 'Phone taps'], ['shutter', 'Camera'], ['horn', 'Car horn'], ['boom', 'Fireworks'], ['sip', 'Drinking']];
  const EXTRA_ROWS = RAR.map((r, i) => ['reveal:' + i, 'Reveal of a ' + r.name + ' card']);
  const sndRow = (n, label) => { const m = M(), v = (m.sounds || {})[n], file = v && (typeof v === 'string' ? v : v.file), vol = v && typeof v === 'object' && v.volume != null ? v.volume : 1; const b = `sounds.${n}`; return `<div class="mmsnd ${file ? 'on' : ''}"><span class="mml">${esc(label)}</span><span class="mmsndc">${file ? `<span class="mmfile">${esc(file.split('/').pop())}</span>${btn('sndplay', 'Play', { d: { n } })}${btn('sndpick', 'Change', { d: { n } })}${btn('sndrm', 'Remove', { d: { n } })}` : btn('sndpick', 'Choose a sound', { d: { n } })}</span>${file ? `<span class="mmsndo"><span class="mmhint">Volume</span>${rng(b + '.volume', vol, 0, 2, 0.05, { def: 1, fmt: 'x' })}${sel(b + '.mode', (typeof v === 'object' && v.mode) || 'replace', [['replace', 'Instead of the game\u2019s sound'], ['layer', 'On top of the game\u2019s sound']], { opt: true })}</span>` : ''}</div>`; };
  X.order.push('sounds'); X.steps.sounds = {
    label: 'Sounds', icon: '6', title: 'Sounds and music', intro: 'Use your own sound files for things that happen in the game, and your own music. OGG, MP3 or WAV files, under 6 MB (music under 30 MB).',
    html() {
      const m = M(), mu = m.music, mf = mu && (typeof mu === 'string' ? mu : mu.file), mv = mu && typeof mu === 'object' && mu.volume != null ? mu.volume : 1;
      let h = box('Music', `<p class="mmhint">Plays instead of the game\u2019s music and repeats.</p><div class="mmsnd ${mf ? 'on' : ''}"><span class="mml">Background music</span><span class="mmsndc">${mf ? `<span class="mmfile">${esc(mf.split('/').pop())}</span>${btn('musplay', 'Play')}${btn('muspick', 'Change')}${btn('musrm', 'Remove')}` : btn('muspick', 'Choose music')}</span>${mf ? `<span class="mmsndo"><span class="mmhint">Volume</span>${rng('music.volume', mv, 0, 2, 0.05, { def: 1, fmt: 'x' })}</span>` : ''}</div>`);
      h += box('Game sounds', SOUNDS.map(([n, l]) => sndRow(n, l)).join(''));
      h += `<details class="mmadv"><summary>A different sound for each rarity of revealed card</summary>${EXTRA_ROWS.map(([n, l]) => sndRow(n, l)).join('')}</details>`;
      return h;
    },
  };
  let audio = null; const play = path => { try { if (audio) audio.pause(); audio = new Audio(X.url(path)); audio.volume = 0.7; audio.play().catch(() => { }); } catch (e) { } };
  const takeSound = (file, music, done) => {
    const e = (file.name.split('.').pop() || '').toLowerCase(), max = music ? MODCORE.LIM.musicBytes : MODCORE.LIM.sndBytes;
    if (!MODCORE.SND_EXT.test('.' + e)) { ST.msg = { bad: true, text: 'Use an OGG, MP3, WAV, M4A or OPUS sound file.' }; return X.render(); }
    if (file.size > max) { ST.msg = { bad: true, text: `That file is ${(file.size / 1e6).toFixed(1)} MB. The limit is ${(max / 1e6).toFixed(0)} MB. A shorter or smaller file will work.` }; return X.render(); }
    X.readBytes(file).then(b => { done(b, e); X.touch(); X.render(); });
  };
  X.acts.sndpick = t => { const n = t.dataset.n, m = M(); X.pickFile('audio/*', f => takeSound(f, false, (b, e) => { m.sounds = m.sounds || {}; const old = m.sounds[n], p = X.takenFile(`sounds/${n.replace(':', '-')}.${e}`); ST.D.files[p] = b; ST.D.made.add(p); m.sounds[n] = Object.assign(typeof old === 'object' ? old : {}, { file: p }); })); };
  X.acts.sndrm = t => { delete M().sounds[t.dataset.n]; X.gc(); X.touch(); X.render(); };
  X.acts.sndplay = t => { const v = M().sounds[t.dataset.n]; play(typeof v === 'string' ? v : v.file); };
  X.acts.muspick = () => { const m = M(); X.pickFile('audio/*', f => takeSound(f, true, (b, e) => { const p = X.takenFile(`sounds/music.${e}`); ST.D.files[p] = b; ST.D.made.add(p); m.music = Object.assign(typeof m.music === 'object' ? m.music : {}, { file: p }); })); };
  X.acts.musrm = () => { delete M().music; X.gc(); X.touch(); X.render(); };
  X.acts.musplay = () => { const mu = M().music; play(typeof mu === 'string' ? mu : mu.file); };

  // ===== 8. Events =====
  X.order.push('events'); X.steps.events = {
    label: 'Special days', icon: '8', title: 'Special days', intro: 'Invent special days that sometimes happen, like a bake sale or a festival. They change how many shoppers come, how much they spend, or how lucky packs are.',
    html() {
      const m = M(); m.events = m.events || []; let h = tabs(m.events, ST.ev, 'evsel', 'evadd', (e, i) => e.name || 'Event ' + (i + 1), 'New event'); const e = m.events[ST.ev];
      if (!e) return h + `<div class="mmempty">No special days yet. Press <b>+ New event</b>.</div>`;
      const b = `events.${ST.ev}`, fx = e.effects || {}, hy = fx.hype;
      h += box('The day', `<div class="mm2">${fld('Name', inp(b + '.name', e.name, { max: 40 }))}${fld('Shown to the player as', inp(b + '.message', e.message, { opt: true, max: 120, ph: 'Bake sale day! Everyone wants pastries.' }))}</div>
        <div class="mm2">${fld('How often?', rng(b + '.chance', e.chance != null ? e.chance : 0.08, 0.01, 0.4, 0.01, { def: 0.08, fmt: 'pct' }), 'The chance on any day. 8% is about one day in twelve.')}${fld('Not before shop level', sel(b + '.fromLevel', e.fromLevel || 1, Array.from({ length: 13 }, (_, i) => [i + 1, 'Level ' + (i + 1)]), { k: 'int' }))}</div>`);
      h += box('What happens', `<p class="mmhint">Switch on what you want. \u00d71 is normal.</p>
        ${fxRow(b, 'customers', 'More (or fewer) shoppers', fx.customers, 0.25, 4)}${fxRow(b, 'spend', 'Shoppers spend more (or less)', fx.spend, 0.5, 2)}${fxRow(b, 'luck', 'Luckier (or unluckier) packs', fx.luck, 0.5, 3)}
        <div class="mmfx ${hy ? 'on' : ''}"><label class="mmc"><input type="checkbox" data-a="fxhype" ${hy ? 'checked' : ''}><span>A show becomes hot (its cards are worth more for a few days)</span></label>${hy ? `<div class="mm3">${fld('Which show', frSel(b + '.effects.hype.franchise', hy.franchise, { any: true, anyLabel: 'A random show' }))}${fld('Prices', rng(b + '.effects.hype.multiplier', hy.multiplier, 0.5, 2, 0.05, { def: 1.3, fmt: 'x' }))}${fld('For how many days', inp(b + '.effects.hype.days', hy.days || 2, { type: 'number', k: 'int', min: 1, hi: 5, w: '80px' }))}</div>` : ''}</div>`);
      h += `<div class="mmdanger">${confirmBtn('delev' + ST.ev, 'evdel', 'Delete this event')}</div>`;
      return h;
    },
  };
  const fxRow = (b, k, label, v, lo, hi) => `<div class="mmfx ${v != null ? 'on' : ''}"><label class="mmc"><input type="checkbox" data-a="fxtoggle" data-k="${k}" ${v != null ? 'checked' : ''}><span>${label}</span></label>${v != null ? rng(`${b}.effects.${k}`, v, lo, hi, 0.05, { def: 1, fmt: 'x' }) : ''}</div>`;
  X.acts.evsel = t => { ST.ev = +t.dataset.i; X.render(); };
  X.acts.evadd = () => { const m = M(); m.events = m.events || []; const ids = new Set(m.events.map(e => e.id)); m.events.push({ id: X.idFrom('special-day', ids, 16, 'event'), name: 'Special Day', message: 'A special day! Lots of shoppers.', chance: 0.08, effects: { customers: 1.5 } }); ST.ev = m.events.length - 1; X.touch(); X.render(); };
  X.acts.evdel = () => { M().events.splice(ST.ev, 1); ST.ev = Math.max(0, ST.ev - 1); ST.confirm = null; X.touch(); X.render(); };
  X.acts.fxtoggle = t => { const e = M().events[ST.ev]; e.effects = e.effects || {}; if (t.checked) e.effects[t.dataset.k] = 1.25; else delete e.effects[t.dataset.k]; X.touch(); X.render(); };
  X.acts.fxhype = t => { const e = M().events[ST.ev]; e.effects = e.effects || {}; if (t.checked) e.effects.hype = { franchise: (M().franchises[0] || {}).id || 'any', multiplier: 1.3, days: 2 }; else delete e.effects.hype; X.touch(); X.render(); };
  // a checkbox with data-a (not data-b) is handled on change
  const _oc = X.onChange; X.onChange = e => { const t = e.target; if (t.type === 'checkbox' && t.dataset && t.dataset.a && X.acts[t.dataset.a]) return X.acts[t.dataset.a](t, e); _oc(e); };
  // the cropper's own checkbox still uses the click path
  const _ck = X.onClick; X.onClick = e => { const t = e.target; if ((t.type === 'checkbox' && t.dataset && t.dataset.a) || (t.closest && t.closest('select')) || t.type === 'range') return; _ck(e); };

  // ===== 9. Trophies =====
  const GOALS = [['packsOpened', 'Open this many packs'], ['collect', 'Collect part of a show'], ['owns', 'Own a certain card'], ['level', 'Reach a shop level'], ['money', 'Have this much money'], ['daysPlayed', 'Play for this many days'], ['sales', 'Sell this many items']];
  const goalKey = t => Object.keys(t).find(k => !['id', 'name', 'description'].includes(k));
  X.order.push('trophies'); X.steps.trophies = {
    label: 'Trophies', icon: '9', title: 'Trophies', intro: 'Add trophies for players to earn. They show up in the Trophies tab and pop up when earned.',
    html() {
      const m = M(); m.trophies = m.trophies || []; let h = tabs(m.trophies, ST.tp, 'tpsel', 'tpadd', (t, i) => t.name || 'Trophy ' + (i + 1), 'New trophy'); const t = m.trophies[ST.tp];
      if (!t) return h + `<div class="mmempty">No trophies yet. Press <b>+ New trophy</b>.</div>`;
      const b = `trophies.${ST.tp}`, k = goalKey(t), v = t[k]; let g = '';
      if (k === 'collect') g = `<div class="mm2">${fld('Which show', frSel(b + '.collect.franchise', v.franchise, { any: false, r: 0 }))}${fld('How much of its cards (%)', inp(b + '.collect.percent', v.percent, { type: 'number', k: 'num', min: 1, hi: 100, w: '110px' }))}</div>`;
      else if (k === 'owns') g = `<div class="mm3">${fld('From this show', frSel(b + '.owns.franchise', v.franchise, { r: 1, opt: true }))}${fld('Of this character', charSel(b + '.owns.character', v.franchise, v.character))}${fld('Card at least', sel(b + '.owns.rarityAtLeast', v.rarityAtLeast == null ? '' : MODCORE.rarityOf(v.rarityAtLeast), rarOpts(true, 'Any card'), { opt: true, k: 'int' }))}</div>${fld('How many of them', inp(b + '.owns.count', v.count || 1, { type: 'number', k: 'int', min: 1, w: '110px' }))}`;
      else g = fld('How many', inp(`${b}.${k}`, v, { type: 'number', k: 'num', min: 1, w: '160px' }));
      h += box('The trophy', `<div class="mm2">${fld('Name', inp(b + '.name', t.name, { max: 30 }))}${fld('Description', inp(b + '.description', t.description, { opt: true, max: 100, ph: 'Shown under the name' }))}</div>${fld('How is it earned?', `<select class="mmi" data-a="tpgoal">${GOALS.map(([v2, l]) => `<option value="${v2}" ${v2 === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}${g}`);
      h += `<div class="mmdanger">${confirmBtn('deltp' + ST.tp, 'tpdel', 'Delete this trophy')}</div>`;
      return h;
    },
  };
  X.acts.tpsel = t => { ST.tp = +t.dataset.i; X.render(); };
  X.acts.tpadd = () => { const m = M(); m.trophies = m.trophies || []; const ids = new Set(m.trophies.map(t => t.id)); m.trophies.push({ id: X.idFrom('trophy', ids, 16, 'trophy'), name: 'New Trophy', description: 'Open 10 packs', packsOpened: 10 }); ST.tp = m.trophies.length - 1; X.touch(); X.render(); };
  X.acts.tpdel = () => { M().trophies.splice(ST.tp, 1); ST.tp = Math.max(0, ST.tp - 1); ST.confirm = null; X.touch(); X.render(); };
  X.acts.tpgoal = t => { const tr = M().trophies[ST.tp], old = goalKey(tr); delete tr[old]; const first = (M().franchises[0] || {}).id; tr[t.value] = { packsOpened: 10, level: 5, money: 5000, daysPlayed: 30, sales: 100, collect: { franchise: first || 'rezero', percent: 50 }, owns: { rarityAtLeast: 4, count: 1 } }[t.value]; X.touch(); X.render(); };

  // ===== 10. Preview with the real artwork =====
  X.order.push('preview'); X.steps.preview = {
    label: 'Preview', icon: '10', title: 'Preview', intro: 'This is how your cards, figures and packs look in the game, drawn by the game itself.',
    html() {
      const m = M(); if (!m.franchises.length) return '<div class="mmempty">Add a show first.</div>';
      ST.pvFr = Math.min(ST.pvFr, m.franchises.length - 1);
      return tabs(m.franchises, ST.pvFr, 'pvsel', 'pvnone', f => f.name, '').replace(/<button class="mmtab add"[^>]*>[^<]*<\/button>/, '') + `<div id="mmpv" class="mmpv"><p class="mmhint">Drawing\u2026</p></div>`;
    },
    after() { X.drawPreview(); },
  };
  X.acts.pvsel = t => { ST.pvFr = +t.dataset.i; X.render(); };
  X.drawPreview = async () => {
    const box0 = ST.root && ST.root.querySelector('#mmpv'); if (!box0) return; const token = ST.pvTok = (ST.pvTok || 0) + 1;
    X.validate(); if (ST.probs.errors.length) { box0.innerHTML = `<div class="mmempty"><b>Fix the problems first.</b><br>Press the red button at the bottom to see them.</div>`; return; }
    let c; try { c = MODCORE.compile(JSON.parse(JSON.stringify(M()))); } catch (e) { box0.innerHTML = '<div class="mmempty">Could not draw this.</div>'; return; }
    const cf = c.franchises[ST.pvFr]; if (!cf) return;
    // every picture this show uses
    const D = ST.D, charUrl = {}; for (const ch of cf.chars) { charUrl[ch.name] = { card: X.url(ch.image), fig: X.url(ch.figureImage) }; }
    const urls = new Set(); for (const ch of cf.chars) { if (charUrl[ch.name].card) urls.add(charUrl[ch.name].card); if (charUrl[ch.name].fig) urls.add(charUrl[ch.name].fig); } for (const s of [...cf.cards, ...cf.figs]) if (s.img) urls.add(X.url(s.img));
    await Promise.all([...urls].map(u => X.loadPic(u))); if (token !== ST.pvTok || !ST.root) return;
    // the real renderers read the game's lists, so the preview items sit at the end of them for a moment, then leave again
    const b0 = { fr: DB.FR.length, c: DB.CARDS.length, f: DB.FIGS.length }, savedLook = {}, cards = [], figs = [];
    const frObj = { i: b0.fr, key: '__pv', name: cf.name, col: cf.col, pop: cf.pop, chars: cf.chars.map(x => x.name), feat: true, ghost: true, mod: 'pv' };
    let canvases;
    try {
      DB.FR.push(frObj); for (const ch of cf.chars) if (ch.look) { savedLook[ch.name] = LOOKS[ch.name]; LOOKS[ch.name] = [ch.look.hair || '#222', ch.look.style || 'short', ch.look.eyes || '#333']; }
      cf.cards.forEach((s, k) => { const i = b0.c + k, cu = s.img ? X.url(s.img) : charUrl[s.char] && charUrl[s.char].card; const cd = { i, uid: 'C' + U.pad(i + 1, 5), name: `${s.char} \u00b7 ${s.ep}`, char: s.char, ep: s.ep, fr: frObj.i, r: s.r, series: s.series, num: `${U.pad(cf.cards.length - k, 3)}/${U.pad(cf.cards.length, 3)}`, el: s.el, kind: s.kind, atk: s.atk, def: s.def, artist: s.artist, base: s.base, desc: s.desc, print: s.print, img: cu || undefined }; DB.CARDS.push(cd); cards.push(cd); });
      cf.figs.forEach((s, k) => { const i = b0.f + k, fu = s.img ? X.url(s.img) : charUrl[s.char] && charUrl[s.char].fig; const g = { i, uid: 'F' + U.pad(i + 1, 4), name: `${s.char} ${s.type}`, char: s.char, fr: frObj.i, r: s.r, type: s.type, ver: s.ver, series: s.series, maker: s.maker, height: s.height, mat: s.mat, base: s.base, desc: s.desc, img: fu || undefined }; DB.FIGS.push(g); figs.push(g); });
      const mk = (cv, w) => { cv.style.width = w + 'px'; cv.style.height = 'auto'; return cv; };
      const pk = Object.assign({ sku: '__pv', name: cf.pack.name, pool: frObj.i, col: cf.pack.col, col2: cf.pack.col2, faces: [[frObj.i, cf.chars[0].name]] }, {}); PACKS.__pv = pk;
      const first = charUrl[cf.chars[0].name] && charUrl[cf.chars[0].name].card; const packCv = mk(drawPackHi('__pv', [first ? X.PICS.get(first) || null : null]), 150);
      canvases = { pack: packCv, cards: cards.map(cd => ({ cd, cv: mk(drawCardHi(cd.i, cd.img ? X.PICS.get(cd.img) || null : null, 0.9), 150) })), figs: figs.map(g => { const fi = g.img ? X.PICS.get(g.img) : null, ci = charUrl[g.char] && charUrl[g.char].card ? X.PICS.get(charUrl[g.char].card) : null; return { g, cv: mk(drawFigHi(g.i, fi || ci || null, !!fi), 130) }; }) };
    } finally {
      DB.FR.length = b0.fr; DB.CARDS.length = b0.c; DB.FIGS.length = b0.f; delete PACKS.__pv; for (const k of Object.keys(savedLook)) { if (savedLook[k] === undefined) delete LOOKS[k]; else LOOKS[k] = savedLook[k]; }
    }
    if (token !== ST.pvTok || !ST.root) return; const host = ST.root.querySelector('#mmpv'); if (!host) return; host.innerHTML = '';
    const sec = (title, items) => { const s = document.createElement('div'); s.className = 'mmpvsec'; s.innerHTML = `<h4 class="mmh4">${title}</h4>`; const g = document.createElement('div'); g.className = 'mmpvgrid'; for (const [cv, cap] of items) { const w = document.createElement('div'); w.className = 'mmpvitem'; w.appendChild(cv); const p = document.createElement('small'); p.textContent = cap; w.appendChild(p); g.appendChild(w); } s.appendChild(g); host.appendChild(s); };
    sec('Booster pack', [[canvases.pack, cf.pack.name + ` \u00b7 ${U.money(cf.pack.msrp)}`]]);
    sec(`Cards (${canvases.cards.length})`, canvases.cards.map(({ cd, cv }) => [cv, `${RAR[cd.r].name} \u00b7 ${U.money(cd.base)}`]));
    sec(`Figures (${canvases.figs.length})`, canvases.figs.map(({ g, cv }) => [cv, `${RAR[g.r].name} \u00b7 ${U.money(g.base)}`]));
  };

  // ===== 11. Finish =====
  X.order.push('finish'); X.steps.finish = {
    label: 'Finish', icon: '11', title: 'Finish', intro: 'Put your mod in the game, or make a .zip file to send to friends.',
    html() {
      const m = M(), r = X.validate(), c = X.compiled();
      const nf = (m.franchises || []).length, cards = c ? c.franchises.reduce((a, f) => a + f.cards.length, 0) : 0, figs = c ? c.franchises.reduce((a, f) => a + f.figs.length, 0) : 0;
      const fl = (m.flow && m.flow.nodes || []).length, lk = m.look && Object.keys(m.look).length;
      const items = [[nf, 'show', 'shows'], [cards, 'card', 'cards'], [figs, 'figure', 'figures'], [(m.packs || []).length, 'extra pack', 'extra packs'], [(m.customers || []).length, 'new shopper', 'new shoppers'], [(m.furniture || []).length, 'furniture piece', 'furniture pieces'], [Object.keys(m.sounds || {}).length + (m.music ? 1 : 0), 'sound', 'sounds'], [fl, 'flowchart block', 'flowchart blocks'], [(m.events || []).length, 'special day', 'special days'], [(m.trophies || []).length, 'trophy', 'trophies'], [lk ? 1 : 0, 'new look', 'new look']].filter(x => x[0]).map(([n, a, b]) => `${n} ${n === 1 ? a : b}`);
      let h = box('Your mod: ' + esc(m.name), `<p>${items.length ? items.join(' \u00b7 ') : 'Nothing inside yet.'}</p>${r.errors.length ? `<div class="mmprobs"><b>Fix these first</b><ul>${r.errors.map(e => `<li class="bad">${esc(e)}</li>`).join('')}</ul></div>` : '<p class="mmgood">No problems found.</p>'}${r.warnings.length ? `<div class="mmprobs notes"><b>Notes</b><ul>${r.warnings.map(e => `<li class="warn">${esc(e)}</li>`).join('')}</ul></div>` : ''}`);
      h += box('Your work is saved', `<p>Everything is saved automatically as you work, in this program. Come back any time from the start screen: your mod is in <b>My mods</b>.</p>`);
      h += MKH.desktop
        ? box('Put it in the game', `<p>Press <b>Put it in the game</b> (bottom right). The Maker copies the mod into the game\u2019s <b>Mods</b> folder. Next time you open <b>Your Anime Shop</b> it is on the Mods list, switched on, ready to play.</p>${btn('install', 'Put it in the game', { cls: 'btn big' })} ${btn('changedir', 'Choose a different Mods folder')}<p class="mmhint">Pressing it again later updates the mod in the game. Cards players already own are never changed.</p>`)
        : box('Put it in the game', `<p>Press <b>Make a .zip to share</b> (bottom right). Then open <b>Your Anime Shop</b>, choose <b>Mods</b>, then <b>Add a mod (.zip)</b> and pick the file.</p><p class="mmhint">The Windows version of the Mod Maker can also copy the mod straight into the game\u2019s Mods folder.</p>`);
      h += box('Share it', `<p>Press <b>Make a .zip to share</b>. Send the file to anyone. They open the game, choose <b>Mods</b>, then <b>Add a mod (.zip)</b>.</p><p class="mmhint">Only share pictures and sounds you made yourself or have permission to use.</p>`);
      h += box('Updating later', `<p>Open your mod from <b>My mods</b>, make your changes, and raise the version number in <b>Basics</b> when you share a new version. Cards that players already own are never changed.</p>`);
      return h;
    },
  };
  
})();
