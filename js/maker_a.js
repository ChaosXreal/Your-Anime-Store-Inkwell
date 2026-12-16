// ---------- Mod Maker, part 1: Basics, Shows (franchises, characters, cards, figures) and Packs ----------
(() => {
  const X = MAKER, ST = X.ST, esc = U.esc, { fld, inp, sel, rng, chk, area, btn, box } = X;
  const D = () => ST.D, M = () => ST.D.m;
  const confirmBtn = (key, act, label, o = {}) => ST.confirm === key ? `<button class="btn bad" data-a="${act}" ${Object.entries(o.d || {}).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')}>Click again to delete</button>` : `<button class="btn alt" data-a="ask" data-key="${key}" data-then="${act}" ${Object.entries(o.d || {}).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')}>${label}</button>`;
  X.confirmBtn = confirmBtn;
  X.acts.ask = t => { ST.confirm = t.dataset.key; X.render(); setTimeout(() => { if (ST.confirm === t.dataset.key) { ST.confirm = null; X.render(); } }, 4000); };
  const tabs = (items, selIdx, selAct, addAct, label, addLabel) => `<div class="mmtabs">${items.map((it, i) => `<button class="mmtab ${i === selIdx ? 'on' : ''}" data-a="${selAct}" data-i="${i}">${esc(label(it, i))}</button>`).join('')}<button class="mmtab add" data-a="${addAct}">+ ${addLabel}</button></div>`;
  X.tabs = tabs;
  const RAR_OPTS = () => RAR.map((r, i) => [i, `${r.name}`]);
  X.RAR_OPTS = RAR_OPTS;
  const ELEM_OPTS = [['', 'Any (picked for each card)'], ...ELEMENTS.map(e => [e, e])];
  const TIER_OPTS = [[5, 'Star of the show (only one!)'], [4, 'Main character'], [3, 'Supporting character'], [2, 'Side character'], [1, 'Background character']];
  const TIER_INFO = { 5: '10 cards, 4 figures, with a One of a Kind card', 4: '8 cards, 3 figures', 3: '6 cards, 2 figures', 2: '4 cards, 1 figure', 1: '3 cards, 1 figure' };
  const compiled = () => { try { return MODCORE.compile(JSON.parse(JSON.stringify(M()))); } catch (e) { return null; } };
  X.compiled = compiled;

  // ===== 1. Basics =====
  X.order.push('about'); X.steps.about = {
    label: 'Basics', icon: '1', title: 'About your mod', intro: 'Give your mod a name and a few words about it. This is what players see in the Mods screen.',
    html() {
      const m = M(), D0 = D(), icon = X.url(m.icon);
      const c = compiled(), nf = (m.franchises || []).length, cards = c ? c.franchises.reduce((a, f) => a + f.cards.length, 0) : 0, figs = c ? c.franchises.reduce((a, f) => a + f.figs.length, 0) : 0;
      return box('Name and description', fld('Name of your mod', inp('name', m.name, { max: 40 })) + fld('A few words about it', area('description', m.description, { rows: 3, max: 400, opt: true, ph: 'What does your mod add?' })) +
        `<div class="mm2">${fld('Your name', inp('author', m.author, { max: 40, opt: true }))}${fld('Version', inp('version', m.version, { max: 12 }), 'Raise it when you update, like 1.1.0')}</div>`) +
        box('Picture for the Mods list <small>(optional)</small>', `<div class="mmpicrow"><div class="mmthumb sq">${icon ? `<img src="${icon}" alt="">` : '<span>none</span>'}</div><div>${btn('pic', icon ? 'Change picture' : 'Choose a picture', { cls: 'alt', d: { kind: 'icon' } })} ${icon ? btn('picrm', 'Remove', { d: { kind: 'icon' } }) : ''}<small class="mmhint">A small square picture. You can also drop a file onto this area.</small></div></div>`, { cls: 'drop' }) +
        box('What is in your mod right now', `<p>${nf} show${nf === 1 ? '' : 's'} \u00b7 ${cards} card${cards === 1 ? '' : 's'} \u00b7 ${figs} figure${figs === 1 ? '' : 's'} \u00b7 ${(m.packs || []).length} extra pack${(m.packs || []).length === 1 ? '' : 's'}</p><p class="mmhint">Use the steps on the left (or the tabs at the top on a phone) to add more. Everything you do is checked as you go, and saved automatically.</p>`) +
        `<details class="mmadv"><summary>Advanced</summary>${fld('Mod id', inp('id', m.id, { k: 'id', max: 34 }), 'Used inside saves to know which mod something came from. Letters, numbers and dashes. <b>Do not change it after people have played your mod.</b>')}</details>`;
    },
  };
  X.acts.pic = (t, e, file) => {
    const k = t.dataset.kind, m = M();
    if (k === 'icon') return X.choosePicture({ w: 128, h: 128, title: 'Mods list picture', alpha: false, name: 'icon', dir: '', get: () => m.icon, set: p => { m.icon = p; } }, file);
    const f = X.curShow(), c = X.curChar(); if (!c) return;
    if (k === 'card') return X.choosePicture({ w: 400, h: 533, title: `Card picture for ${c.name}`, name: `${slug(c.id || c.name)}-card`, get: () => c.image, set: p => { c.image = p; } }, file);
    if (k === 'figure') return X.choosePicture({ w: 330, h: 480, bg: true, alpha: true, title: `Figure picture for ${c.name}`, name: `${slug(c.id || c.name)}-figure`, get: () => c.figureImage, set: p => { c.figureImage = p; } }, file);
  };
  X.acts.picrm = t => { const k = t.dataset.kind, m = M(), c = X.curChar(); if (k === 'icon') delete m.icon; else if (c) delete c[k === 'card' ? 'image' : 'figureImage']; X.touch(); X.render(); };
  const slug = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'pic';
  X.slug = slug;

  // ===== 2. Shows =====
  const showTabs = () => tabs(M().franchises, ST.fr, 'showsel', 'showadd', (f, i) => f.name || 'Show ' + (i + 1), 'New show');
  X.order.push('shows'); X.steps.shows = {
    label: 'Shows', icon: '2', title: 'Your shows', intro: 'A show is a franchise: a group of characters with their own cards, figures and booster pack. Most mods add one show.',
    badge: () => '',
    html() {
      const m = M(); let h = showTabs();
      const f = X.curShow(); if (!f) return h + `<div class="mmempty"><b>No shows yet.</b><br>Press <b>+ New show</b> to add your first one. A mod can also be only rules, sounds or pictures: then you do not need a show.</div>`;
      h += box('The show', `<div class="mm2">${fld('Name of the show', inp(`franchises.${ST.fr}.name`, f.name, { max: 48 }))}${fld('Colour', `<div class="mmcolrow">${X.color(`franchises.${ST.fr}.color`, f.color)}<small class="mmhint">Used for its pack and name tags</small></div>`)}</div>
        ${fld('How popular is it?', rng(`franchises.${ST.fr}.popularity`, f.popularity != null ? f.popularity : 0.75, 0.3, 1.2, 0.05, { def: 0.75, fmt: '' }), 'A small show is 0.4, a big hit is 1.0. Popular shows bring more customers and their cards are worth more.')}
        ${fld('Booster pack appears at shop level', sel(`franchises.${ST.fr}.unlockLevel`, f.unlockLevel || 2, Array.from({ length: 13 }, (_, i) => [i + 1, 'Level ' + (i + 1)]), { k: 'int' }), 'Level 2 means players see the pack after their first level-up.')}`);
      h += box('Characters', charTiles(f) + charEditor(f));
      h += box('Cards and figures', cardsSection(f));
      const pk = f.pack || {};
      h += box('The booster pack of this show', `<div class="mm3">${fld('Name', inp(`franchises.${ST.fr}.pack.name`, pk.name, { max: 40, opt: true, ph: (f.name || 'Show') + ' Booster' }))}${fld('You pay (per pack)', inp(`franchises.${ST.fr}.pack.cost`, pk.cost, { type: 'number', k: 'num', opt: true, step: '0.05', min: 0.1, hi: 5000, ph: '2.60' }))}${fld('Suggested price', inp(`franchises.${ST.fr}.pack.msrp`, pk.msrp, { type: 'number', k: 'num', opt: true, step: '0.05', min: 0.1, hi: 5000, ph: '4.99' }))}</div><small class="mmhint">Leave these empty to use the standard booster ($2.60 to buy, $4.99 to sell). Each pack has 5 cards.</small>`);
      h += `<div class="mmdanger">${confirmBtn('delshow' + ST.fr, 'showdel', 'Delete this show')}</div>`;
      return h;
    },
  };
  X.acts.showsel = t => { ST.fr = +t.dataset.i; ST.ch = 0; X.render(); };
  X.acts.showadd = () => { const f = X.addShow('New Show', true); X.touch(); X.render(); };
  X.acts.showdel = () => { M().franchises.splice(ST.fr, 1); ST.fr = Math.max(0, ST.fr - 1); ST.ch = 0; ST.confirm = null; X.gcSoon(); X.touch(); X.render(); };
  X.gcSoon = () => { X.gc(); };

  const charTiles = f => `<div class="mmtiles">${f.characters.map((c, j) => { const u = X.url(c.image); const look = c.look ? [c.look.hair || '#222', c.look.style || 'short', c.look.eyes || '#333'].join('|') : '#222|short|#333'; return `<button class="mmtile ${j === ST.ch ? 'on' : ''}" data-a="charsel" data-j="${j}">${u ? `<img src="${u}" alt="">` : `<canvas class="mmtc" width="64" height="64" data-look="${esc(look)}"></canvas>`}<span class="mmtn">${esc(c.name)}</span><span class="mmts">${'*'.repeat(c.tier || 3)}</span></button>`; }).join('')}<button class="mmtile add" data-a="charadd"><span class="mmplus">+</span><span class="mmtn">New character</span></button></div>`;
  X.acts.charsel = t => { ST.ch = +t.dataset.j; X.render(); };
  X.acts.charadd = () => { const f = X.curShow(); const c = X.addChar(f, 'New Character ' + (f.characters.length + 1), 3); ST.ch = f.characters.length - 1; X.touch(); X.render(); };
  X.acts.chardel = () => { const f = X.curShow(); f.characters.splice(ST.ch, 1); ST.ch = Math.max(0, ST.ch - 1); ST.confirm = null; X.gc(); X.touch(); X.render(); };
  X.acts.charmove = t => { const f = X.curShow(), j = ST.ch, k = j + +t.dataset.d; if (k < 0 || k >= f.characters.length) return; [f.characters[j], f.characters[k]] = [f.characters[k], f.characters[j]]; ST.ch = k; X.touch(); X.render(); };
  const charEditor = f => {
    const c = X.curChar(); if (!c) return `<div class="mmempty">No characters yet. Add at least one.</div>`; const base = `franchises.${ST.fr}.characters.${ST.ch}`;
    const cu = X.url(c.image), fu = X.url(c.figureImage), lk = c.look || (c.look = { hair: '#222222', style: 'short', eyes: '#333333' });
    return `<div class="mmchar">
      <div class="mm2">${fld('Name', inp(`${base}.name`, c.name, { max: 40 }))}${fld('How important?', sel(`${base}.tier`, c.tier || 3, TIER_OPTS, { k: 'int', r: 1 }), `This character gets ${TIER_INFO[c.tier || 3]}.`)}</div>
      <div class="mm2">${fld('Element (for Card Night duels)', sel(`${base}.element`, c.element || '', ELEM_OPTS, { opt: true }))}<div class="mmchbtns">${btn('charmove', pi('arrow-left', 14) + ' Earlier', { d: { d: -1 }, title: 'The first character is the face of the show\u2019s pack' })} ${btn('charmove', 'Later ' + pi('arrow-right', 14), { d: { d: 1 } })} ${confirmBtn('delch' + ST.ch, 'chardel', 'Delete character')}</div></div>
      <div class="mm2 mmpics">
        <div class="mmpic" data-drop="pic" data-kind="card"><div class="mmthumb card">${cu ? `<img src="${cu}" alt="">` : '<span>Card<br>picture</span>'}</div><div>${btn('pic', cu ? 'Change card picture' : 'Choose card picture', { d: { kind: 'card' }, cls: 'alt' })}${cu ? ' ' + btn('picrm', 'Remove', { d: { kind: 'card' } }) : ''}<small class="mmhint">Shown on all of this character\u2019s cards. Or drop a file here.</small></div></div>
        <div class="mmpic" data-drop="pic" data-kind="figure"><div class="mmthumb card">${fu ? `<img src="${fu}" alt="">` : '<span>Figure<br>picture</span>'}</div><div>${btn('pic', fu ? 'Change figure picture' : 'Choose figure picture', { d: { kind: 'figure' }, cls: 'alt' })}${fu ? ' ' + btn('picrm', 'Remove', { d: { kind: 'figure' } }) : ''}<small class="mmhint">Best on a see-through background; the cropper can remove a plain one for you.</small></div></div>
      </div>
      <details class="mmadv" ${cu || fu ? '' : 'open'}><summary>Drawn look <small>(used when there is no picture, and for small icons)</small></summary>
        <div class="mmlookrow"><canvas class="mmlook" width="96" height="96" data-look="${esc([lk.hair, lk.style, lk.eyes].join('|'))}"></canvas><div class="mm3">${fld('Hair', `<div class="mmcolrow">${X.color(base + '.look.hair', lk.hair)}</div>`)}${fld('Eyes', `<div class="mmcolrow">${X.color(base + '.look.eyes', lk.eyes)}</div>`)}${fld('Hairstyle', sel(base + '.look.style', lk.style, X.STYLES.map(s => [s, s[0].toUpperCase() + s.slice(1)])).replace('<select', '<select data-live="look"'))}</div></div>
      </details></div>`;
  };

  // ----- cards and figures
  const cardsSection = f => {
    const c = compiled(), cf = c && c.franchises[ST.fr], custom = Array.isArray(f.cards);
    let h = '';
    if (!custom) {
      const by = Array(10).fill(0); if (cf) cf.cards.forEach(x => by[x.r]++);
      h += `<p><b>Automatic.</b> The game makes ${cf ? cf.cards.length : '?'} cards and ${cf ? cf.figs.length : '?'} figures from your characters.</p><div class="mmchips">${RAR.map((r, i) => by[i] ? `<span class="mmchip" style="border-color:${r.col};color:${r.col}">${esc(r.name)} \u00d7${by[i]}</span>` : '').join('')}</div>
        <p class="mmhint">Want to choose every card yourself (names, rarities, stats, prices, even a picture for a single card)? Switch to custom. Your automatic cards are copied over, so nothing changes for people who already own them.</p>${btn('cardmode', 'Edit the cards myself', { d: { to: 'custom' } })}`;
    } else {
      h += `<p><b>Custom.</b> You decide every card and figure. <span class="mmhint">${f.cards.length} cards, ${(f.figures || []).length} figures</span></p><div class="mmrowbtns">${btn('cardadd', '+ Add a card', { cls: 'btn' })} ${btn('figadd', '+ Add a figure')} ${confirmBtn('auto' + ST.fr, 'cardmode', 'Go back to automatic', { d: { to: 'auto' } })}</div>`;
      const chars = f.characters.map(c => [c.name, c.name]);
      h += `<h4 class="mmh4">Cards</h4><div class="mmrows">${(f.cards || []).slice(0, ST.openCards[ST.fr] || 40).map((cd, j) => cardRow(cd, j, chars)).join('')}</div>${(f.cards || []).length > (ST.openCards[ST.fr] || 40) ? btn('cardmore', 'Show more cards') : ''}`;
      h += `<h4 class="mmh4">Figures</h4><div class="mmrows">${(f.figures || []).map((g, j) => figRow(g, j, chars)).join('') || '<p class="mmhint">No figures yet.</p>'}</div>`;
    }
    return h;
  };
  const cardRow = (cd, j, chars) => { const b = `franchises.${ST.fr}.cards.${j}`, u = X.url(cd.image); return `<div class="mmrow"><div class="mmthumb tiny" data-drop="cardpic" data-j="${j}">${u ? `<img src="${u}" alt="">` : '<span>pic</span>'}</div>
    <div class="mmrowf">${sel(b + '.character', cd.character, chars)}${inp(b + '.title', cd.title, { max: 40, ph: 'Card title' })}${sel(b + '.rarity', X.rarityNum(cd.rarity), RAR_OPTS(), { k: 'int' })}${sel(b + '.element', cd.element || '', ELEM_OPTS, { opt: true })}</div>
    <div class="mmrowf">${inp(b + '.attack', cd.attack, { type: 'number', k: 'int', opt: true, min: 0, hi: 9999, ph: 'Attack', w: '74px' })}${inp(b + '.defense', cd.defense, { type: 'number', k: 'int', opt: true, min: 0, hi: 9999, ph: 'Defence', w: '74px' })}${inp(b + '.value', cd.value, { type: 'number', k: 'num', opt: true, step: '0.01', min: 0.01, ph: 'Price $', w: '84px' })}${btn('cardpic', u ? 'Change picture' : 'Picture', { d: { j } })}${u ? btn('cardpicrm', 'No picture', { d: { j } }) : ''}${btn('carddel', 'Delete', { d: { j } })}</div></div>`; };
  const figRow = (g, j, chars) => { const b = `franchises.${ST.fr}.figures.${j}`, u = X.url(g.image); return `<div class="mmrow"><div class="mmthumb tiny" data-drop="figpic" data-j="${j}">${u ? `<img src="${u}" alt="">` : '<span>pic</span>'}</div>
    <div class="mmrowf">${sel(b + '.character', g.character, chars)}${inp(b + '.type', g.type, { max: 30, opt: true, ph: 'Kind of figure, like 1/7 Scale Figure' })}${sel(b + '.rarity', X.rarityNum(g.rarity), RAR_OPTS(), { k: 'int' })}</div>
    <div class="mmrowf">${inp(b + '.version', g.version, { max: 30, opt: true, ph: 'Version, like Summer Ver.' })}${inp(b + '.value', g.value, { type: 'number', k: 'num', opt: true, step: '0.5', min: 0.5, ph: 'Price $', w: '84px' })}${btn('figpic', u ? 'Change picture' : 'Picture', { d: { j } })}${btn('figdel', 'Delete', { d: { j } })}</div></div>`; };
  X.rarityNum = v => { const r = MODCORE.rarityOf(v); return r < 0 ? 0 : r; };
  X.acts.cardmode = t => {
    const f = X.curShow();
    if (t.dataset.to === 'custom') { const cf = compiled().franchises[ST.fr]; f.cards = cf.cards.map(s => ({ id: s.id, character: s.char, title: s.ep, rarity: s.r, element: s.el, attack: s.atk, defense: s.def, value: s.base, artist: s.artist, series: s.series, kind: s.kind, description: s.desc })); f.figures = cf.figs.map(s => ({ id: s.id, character: s.char, type: s.type, version: s.ver, rarity: s.r, maker: s.maker, height: s.height, material: s.mat, series: s.series, value: s.base, description: s.desc })); }
    else { delete f.cards; delete f.figures; ST.confirm = null; X.gc(); }
    X.touch(); X.render();
  };
  X.acts.cardadd = () => { const f = X.curShow(), ids = new Set(f.cards.map(c => c.id)); const ch = (X.curChar() || f.characters[0]); if (!ch) return; f.cards.push({ id: X.idFrom(ch.name + '-card', ids, 30, 'card'), character: ch.name, title: 'New Card', rarity: 2 }); ST.openCards[ST.fr] = f.cards.length + 5; X.touch(); X.render(); };
  X.acts.carddel = t => { const f = X.curShow(); f.cards.splice(+t.dataset.j, 1); X.gc(); X.touch(); X.render(); };
  X.acts.cardmore = () => { ST.openCards[ST.fr] = (ST.openCards[ST.fr] || 40) + 60; X.render(); };
  X.acts.figadd = () => { const f = X.curShow(), ids = new Set(f.figures.map(c => c.id)); const ch = (X.curChar() || f.characters[0]); if (!ch) return; f.figures.push({ id: X.idFrom(ch.name + '-fig', ids, 30, 'fig'), character: ch.name, rarity: 2 }); X.touch(); X.render(); };
  X.acts.figdel = t => { const f = X.curShow(); f.figures.splice(+t.dataset.j, 1); X.gc(); X.touch(); X.render(); };
  X.acts.cardpic = (t, e, file) => { const f = X.curShow(), cd = f.cards[+t.dataset.j]; X.choosePicture({ w: 400, h: 533, title: `Picture for ${cd.title}`, name: `${slug(cd.id)}-card`, get: () => cd.image, set: p => { cd.image = p; } }, file); };
  X.acts.cardpicrm = t => { const cd = X.curShow().cards[+t.dataset.j]; delete cd.image; X.gc(); X.touch(); X.render(); };
  X.acts.figpic = (t, e, file) => { const f = X.curShow(), g = f.figures[+t.dataset.j]; X.choosePicture({ w: 330, h: 480, bg: true, alpha: true, title: `Picture for this figure`, name: `${slug(g.id)}-fig`, get: () => g.image, set: p => { g.image = p; } }, file); };

  // ===== 3. Packs =====
  const packTabs = () => tabs(M().packs || [], ST.pk, 'packsel', 'packadd', (p, i) => p.name || 'Pack ' + (i + 1), 'New pack');
  const SLOT_INFO = { COM: 'Mostly common cards', UNC: 'Uncommon, sometimes rare', RARE: 'Rare, with a chance of something better', HIGH: 'Super Rare or better', ELITE: 'Ultra Rare or better' };
  const oddsLine = slots => { if (!slots || !slots.length) return ''; const out = []; for (const [t, nm] of [[2, 'Rare'], [3, 'Super Rare'], [4, 'Ultra Rare'], [6, 'Legendary']]) { let miss = 1; for (const s of slots) { const w = SLOT[s], sum = w.reduce((a, b) => a + b, 0); miss *= 1 - w.slice(t).reduce((a, b) => a + b, 0) / sum; } out.push(`${RAR[t].name} or better: <b>${(100 * (1 - miss)).toFixed(miss > 0.99 ? 1 : 0)}%</b>`); } return `<p class="mmodds">Chance that a pack has at least one \u2026 ${out.join(' \u00b7 ')}</p>`; };
  X.order.push('packs'); X.steps.packs = {
    label: 'Packs', icon: '3', title: 'Packs', intro: 'Every show already has a booster pack. Here you can add special packs (like a luxury box) and change the game\u2019s own packs.',
    html() {
      const m = M(); m.packs = m.packs || []; let h = packTabs(); const p = m.packs[ST.pk];
      if (!p) h += `<div class="mmempty">No extra packs yet. Press <b>+ New pack</b> to make one.</div>`;
      else {
        const b = `packs.${ST.pk}`, frs = m.franchises.map(f => [f.id, f.name + ' (this mod)']), game = DB.FR.filter(f => f.feat && !f.mod).map(f => [f.key, f.name]);
        const poolSel = `<select class="mmi" data-b="${b}.pool" data-k="text" data-r="1"><option value="any" ${(p.pool || 'any') === 'any' ? 'selected' : ''}>Cards from every show</option><optgroup label="This mod">${frs.map(([v, t]) => `<option value="${esc(v)}" ${p.pool === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</optgroup><optgroup label="The game">${game.map(([v, t]) => `<option value="${esc(v)}" ${p.pool === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</optgroup></select>`;
        h += box('This pack', `<div class="mm2">${fld('Name', inp(b + '.name', p.name, { max: 40 }))}${fld('Cards come from', poolSel)}</div>
          <div class="mm3">${fld('You pay (per pack)', inp(b + '.cost', p.cost, { type: 'number', k: 'num', step: '0.05', min: 0.1, hi: 5000 }))}${fld('Suggested price', inp(b + '.msrp', p.msrp, { type: 'number', k: 'num', step: '0.05', min: 0.1, hi: 5000 }))}${fld('Appears at shop level', sel(b + '.level', p.level || 2, Array.from({ length: 13 }, (_, i) => [i + 1, 'Level ' + (i + 1)]), { k: 'int' }))}</div>
          <div class="mm2">${fld('Colour', `<div class="mmcolrow">${X.color(b + '.color', p.color)}</div>`)}${fld('Accent colour', `<div class="mmcolrow">${X.color(b + '.color2', p.color2)}</div>`)}</div>`);
        h += box('What is inside', `<p class="mmhint">Each slot is one card. Pick how generous each slot is. The shop\u2019s luck makes rare cards a bit more likely.</p><div class="mmslots">${(p.slots || []).map((s, i) => `<span class="mmslot">${sel(`${b}.slots.${i}`, s, X.SLOTS.map(v => [v, `${v} \u2014 ${SLOT_INFO[v]}`]), { r: 1 })}<button class="btn alt" data-a="slotdel" data-i="${i}" title="Remove this slot">\u2715</button></span>`).join('')}</div>${(p.slots || []).length < 12 ? btn('slotadd', '+ Add a card slot') : ''}${oddsLine(p.slots)}
          <div class="mm3">${fld('Chance of a foil card', rng(b + '.foil', p.foil != null ? p.foil : 0.15, 0, 0.6, 0.01, { def: 0.15, fmt: 'pct' }))}${fld('Holographic card', rng(b + '.holo', p.holo != null ? p.holo : 0.05, 0, 0.4, 0.01, { def: 0.05, fmt: 'pct' }))}${fld('Special edition', rng(b + '.sp', p.sp != null ? p.sp : 0.03, 0, 0.3, 0.01, { def: 0.03, fmt: 'pct' }))}</div>`);
        h += `<div class="mmdanger">${confirmBtn('delpack' + ST.pk, 'packdel', 'Delete this pack')}</div>`;
      }
      // the game's own packs
      const BP = [['mix', 'Anime Mix Booster'], ['premium', 'Premium Collector Pack'], ['rzdx', 'Re:Zero Deluxe Pack'], ['legends', 'Legends Vault Pack'], ['mythic', 'Mythic Relic Pack']]; m.basePacks = m.basePacks || {};
      h += `<details class="mmadv"><summary>Change the game\u2019s own packs</summary><p class="mmhint">Leave a box empty to keep the game\u2019s value (shown inside it).</p>${BP.map(([k, n]) => { const o = m.basePacks[k] || {}, b = `basePacks.${k}`, g = PACKS[k] || { cost: '', msrp: '' }; return `<div class="mmbp"><b>${esc(n)}</b><div class="mm3">${inp(b + '.name', o.name, { max: 40, opt: true, ph: n })}${inp(b + '.cost', o.cost, { type: 'number', k: 'num', opt: true, step: '0.05', min: 0.1, hi: 5000, ph: 'cost ' + g.cost })}${inp(b + '.msrp', o.msrp, { type: 'number', k: 'num', opt: true, step: '0.05', min: 0.1, hi: 5000, ph: 'price ' + g.msrp })}</div></div>`; }).join('')}</details>`;
      return h;
    },
  };
  X.SLOTS = MODCORE.SLOTS;
  X.acts.packsel = t => { ST.pk = +t.dataset.i; X.render(); };
  X.acts.packadd = () => { const m = M(); m.packs = m.packs || []; const taken = new Set(m.packs.map(p => p.id)); m.packs.push({ id: X.idFrom('special-pack', taken, 16, 'pack'), name: 'Special Pack', cost: 8, msrp: 12.99, level: 3, slots: ['UNC', 'UNC', 'RARE', 'RARE', 'HIGH'], pool: 'any', foil: 0.2, holo: 0.06, color: '#2a1a4a', color2: '#ff9ac8' }); ST.pk = m.packs.length - 1; X.touch(); X.render(); };
  X.acts.packdel = () => { M().packs.splice(ST.pk, 1); ST.pk = Math.max(0, ST.pk - 1); ST.confirm = null; X.touch(); X.render(); };
  X.acts.slotadd = () => { const p = M().packs[ST.pk]; p.slots.push('UNC'); X.touch(); X.render(); };
  X.acts.slotdel = t => { const p = M().packs[ST.pk]; if (p.slots.length > 1) p.slots.splice(+t.dataset.i, 1); X.touch(); X.render(); };
})();
