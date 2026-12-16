// ---------- Mod Maker, part 3: Shoppers, Furniture, Levels & unlocks, Look & feel ----------
(() => {
  const X = MAKER, ST = X.ST, esc = U.esc, { fld, inp, sel, rng, chk, btn, box, tabs, confirmBtn } = X;
  const M = () => ST.D.m, slug = X.slug;

  // ===== Shoppers =====
  const KINDS = [['random', 'Anyone (a random look)'], ['student', 'A student'], ['kid', 'A kid'], ['office', 'An office worker'], ['cosplay', 'A cosplayer'], ['tourist', 'A tourist'], ['streamer', 'A streamer'], ['reseller', 'A reseller'], ['senior', 'A retro fan (older)'], ['wealthy', 'A wealthy collector'], ['hunter', 'A rare-item hunter'], ['tcg', 'A card collector'], ['enthusiast', 'An anime enthusiast'], ['figfan', 'A figurine collector'], ['parent', 'A parent']];
  const BASE = [['casual', 'Casual shoppers'], ['enthusiast', 'Anime enthusiasts'], ['tcg', 'Card collectors'], ['collector', 'Serious collectors'], ['figfan', 'Figurine collectors'], ['hunter', 'Rare-item hunters'], ['bargain', 'Bargain hunters'], ['wealthy', 'Wealthy collectors'], ['student', 'Students'], ['kid', 'Kids'], ['parent', 'Parents'], ['salaryman', 'Office workers'], ['cosplayer', 'Cosplayers'], ['tourist', 'Tourists'], ['streamer', 'Streamers'], ['reseller', 'Resellers'], ['senior', 'Retro fans'], ['impatient', 'Impatient shoppers']];
  X.BASE_SHOPPERS = BASE; X.SHOPPER_KINDS = KINDS;
  ST.cu = 0;
  // an optional colour: a tick box that turns it on
  const optCol = (path, val, label, dflt) => `<div class="mmoc"><label class="mmc"><input type="checkbox" data-a="optcol" data-p="${path}" data-d="${dflt}" ${val ? 'checked' : ''}><span>${label}</span></label>${val ? X.color(path, val) : ''}</div>`;
  X.acts.optcol = t => { const p = t.dataset.p; if (t.checked) X.setPath(M(), p, t.dataset.d); else X.setPath(M(), p, null, true); X.touch(); X.render(); };
  X.order.push('shoppers'); X.steps.shoppers = {
    label: 'Shoppers', title: 'Shoppers', intro: 'Invent new kinds of customers: how they look, what they like, how much they spend, and when they come. You can also make the game\u2019s own shoppers come more or less often.',
    html() {
      const m = M(); m.customers = m.customers || []; let h = tabs(m.customers, ST.cu, 'cusel', 'cuadd', (c, i) => c.name || 'Shopper ' + (i + 1), 'New kind of shopper'); const c = m.customers[ST.cu];
      if (!c) h += `<div class="mmempty"><b>No new shoppers yet.</b><br>Press <b>+ New kind of shopper</b> to make one, like a Night Owl who only comes late, or a Rich Fan who spends a lot.</div>`;
      else {
        const b = `customers.${ST.cu}`, lk = c.likes || {};
        h += box('Who are they?', `<div class="mm2">${fld('Name', inp(b + '.name', c.name, { max: 30 }))}${fld('Looks like', sel(b + '.looksLike', c.looksLike || 'random', KINDS, { opt: true }), 'Which of the game\u2019s outfits and bodies they start from.')}</div>
          <div class="mm3">${optCol(b + '.hair', c.hair, 'Hair colour', '#ff66aa')}${optCol(b + '.shirt', c.shirt, 'Shirt colour', '#4488ff')}${optCol(b + '.pants', c.pants, 'Trousers colour', '#333344')}</div>`);
        h += box('When do they come?', `${fld('How often', rng(b + '.spawn', c.spawn != null ? c.spawn : 6, 0, 40, 1, { def: 6, fmt: '' }), 'The game\u2019s regular shoppers range from 2 (rare) to 22 (very common). 6 is a small crowd, 20 is a lot.')}
          <div class="mm3">${fld('Not before shop level', sel(b + '.fromLevel', c.fromLevel || 1, Array.from({ length: 13 }, (_, i) => [i + 1, 'Level ' + (i + 1)]), { k: 'int' }))}${fld('Only after this hour', inp(b + '.afterHour', c.afterHour, { type: 'number', k: 'int', opt: true, min: 0, hi: 24, ph: 'any time' }), 'For example 18 for 6 pm')}${fld('Only before this hour', inp(b + '.beforeHour', c.beforeHour, { type: 'number', k: 'int', opt: true, min: 0, hi: 24, ph: 'any time' }))}</div>
          ${chk(b + '.weekendOnly', c.weekendOnly, 'Only on weekends')}`);
        h += box('What do they want?', `<p class="mmhint">How much they like each kind of thing. 1 is normal, 0 means they ignore it.</p><div class="mm3">${fld('Booster packs', rng(b + '.likes.packs', lk.packs != null ? lk.packs : 1, 0, 3, 0.1, { def: 1, fmt: 'x' }))}${fld('Single cards', rng(b + '.likes.cards', lk.cards != null ? lk.cards : 0.4, 0, 3, 0.1, { def: 0.4, fmt: 'x' }))}${fld('Figurines', rng(b + '.likes.figures', lk.figures != null ? lk.figures : 0.4, 0, 3, 0.1, { def: 0.4, fmt: 'x' }))}</div>
          ${fld('Their favourite show', `<select class="mmi" data-b="${b}.favShow" data-k="text" data-opt="1">${X.frGroups(c.favShow, { anyLabel: 'No favourite (random)' })}</select>`)}
          ${fld('Won\u2019t buy cards below this rarity', sel(b + '.minRarity', c.minRarity == null ? '' : MODCORE.rarityOf(c.minRarity), X.rarOpts(true, 'Any rarity'), { opt: true, k: 'int' }))}`);
        h += box('Money and mood', `<div class="mm2">${fld('Spends at least ($)', inp(b + '.spendMin', c.spendMin, { type: 'number', k: 'num', opt: true, min: 1, ph: '8' }))}${fld('Spends at most ($)', inp(b + '.spendMax', c.spendMax, { type: 'number', k: 'num', opt: true, min: 1, ph: '60' }))}</div>
          ${fld('Willing to pay', rng(b + '.willingness', c.willingness != null ? c.willingness : 1.2, 0.5, 2.5, 0.05, { def: 1.2, fmt: 'x' }), 'Above 1 they accept prices higher than the market price.')}
          <details class="mmadv"><summary>More details</summary><div class="mm3">${fld('Patience in the queue (seconds)', inp(b + '.patience', c.patience, { type: 'number', k: 'num', opt: true, min: 15, hi: 200, ph: '70' }))}${fld('Walking speed', inp(b + '.speed', c.speed, { type: 'number', k: 'num', opt: true, min: 15, hi: 60, ph: '34' }))}${fld('Items they look at (min)', inp(b + '.itemsMin', c.itemsMin, { type: 'number', k: 'int', opt: true, min: 1, hi: 12, ph: '1' }))}${fld('Items they look at (max)', inp(b + '.itemsMax', c.itemsMax, { type: 'number', k: 'int', opt: true, min: 1, hi: 12, ph: '3' }))}${fld('Time in the shop (min seconds)', inp(b + '.browseMin', c.browseMin, { type: 'number', k: 'num', opt: true, min: 10, ph: '60' }))}${fld('Time in the shop (max seconds)', inp(b + '.browseMax', c.browseMax, { type: 'number', k: 'num', opt: true, min: 10, ph: '120' }))}</div></details>`);
        h += `<div class="mmdanger">${confirmBtn('delcu' + ST.cu, 'cudel', 'Delete this shopper')}</div>`;
      }
      // the game's own shoppers
      m.changeCustomers = m.changeCustomers || {};
      h += `<details class="mmadv" ${Object.keys(m.changeCustomers).length ? 'open' : ''}><summary>Change the game\u2019s own shoppers</summary><p class="mmhint">1 means no change. How often they come, and how much they spend.</p>${BASE.map(([k, n]) => { const o = m.changeCustomers[k] || {}; return `<div class="mmbal ${o.spawn == null && o.spend == null ? 'def' : ''}"><span class="mml">${n}</span><span class="mmpair"><span class="mmhint">come</span>${rng(`changeCustomers.${k}.spawn`, o.spawn != null ? o.spawn : 1, 0, 3, 0.1, { def: 1, fmt: 'x' })}</span><span class="mmpair"><span class="mmhint">spend</span>${rng(`changeCustomers.${k}.spend`, o.spend != null ? o.spend : 1, 0.25, 3, 0.05, { def: 1, fmt: 'x' })}</span></div>`; }).join('')}</details>`;
      return h;
    },
  };
  X.acts.cusel = t => { ST.cu = +t.dataset.i; X.render(); };
  X.acts.cuadd = () => { const m = M(); m.customers = m.customers || []; const ids = new Set(m.customers.map(c => c.id)); m.customers.push({ id: X.idFrom('shopper', ids, 16, 'shopper'), name: 'New Shopper', looksLike: 'random', spawn: 6, spendMin: 15, spendMax: 80, likes: { packs: 1, cards: 0.5, figures: 0.3 }, willingness: 1.2 }); ST.cu = m.customers.length - 1; X.touch(); X.render(); };
  X.acts.cudel = () => { const m = M(), id = m.customers[ST.cu].id; m.customers.splice(ST.cu, 1); X.fixRefs && X.fixRefs('customer', id); ST.cu = Math.max(0, ST.cu - 1); ST.confirm = null; X.touch(); X.render(); };

  // ===== Furniture =====
  ST.fu = 0;
  X.order.push('furniture'); X.steps.furniture = {
    label: 'Furniture', title: 'Furniture', intro: 'Add new things players can buy to decorate their shop. They can raise the shop\u2019s charm, make queues more patient, or bring luck.',
    html() {
      const m = M(); m.furniture = m.furniture || []; let h = tabs(m.furniture, ST.fu, 'fusel', 'fuadd', (f, i) => f.name || 'Piece ' + (i + 1), 'New furniture'); const f = m.furniture[ST.fu];
      if (!f) return h + `<div class="mmempty"><b>No furniture yet.</b><br>Press <b>+ New furniture</b>: a statue, a poster wall, a vending machine\u2026</div>`;
      const b = `furniture.${ST.fu}`, u = X.url(f.image), tiles = f.tiles || 1, ht = f.height || 28;
      h += box('The piece', `<div class="mm2">${fld('Name', inp(b + '.name', f.name, { max: 30 }))}${fld('Description', inp(b + '.description', f.description, { opt: true, max: 120, ph: 'A short line for the shop menu' }))}</div>
        <div class="mmpic" data-drop="fupic"><div class="mmthumb furn" style="aspect-ratio:${tiles * 16}/${ht}">${u ? `<img src="${u}" alt="">` : '<span>picture</span>'}</div><div>${btn('fupic', u ? 'Change picture' : 'Choose a picture')}${u ? ' ' + btn('fupicrm', 'Remove') : ''}<small class="mmhint">A picture of the piece on a see-through background works best. The cropper can remove a plain background. Without a picture it is drawn as a coloured block.</small></div></div>
        <div class="mm3">${fld('Width in tiles', sel(b + '.tiles', tiles, [[1, '1 tile'], [2, '2 tiles'], [3, '3 tiles']], { k: 'int', r: 1 }))}${fld('Height', rng(b + '.height', ht, 10, 44, 1, { def: 28, fmt: '' }), 'A person is about 26 tall.')}${fld('Block colour', `<div class="mmcolrow">${X.color(b + '.color', f.color || '#8a6a4a')}</div>`, 'Used when there is no picture')}</div>`);
      h += box('Buying it', `<div class="mm3">${fld('Price ($)', inp(b + '.price', f.price, { type: 'number', k: 'num', min: 1, hi: 100000, ph: '100' }))}${fld('Appears at shop level', sel(b + '.level', f.level || 1, Array.from({ length: 13 }, (_, i) => [i + 1, 'Level ' + (i + 1)]), { k: 'int' }))}${fld('Most a shop can own', inp(b + '.max', f.max, { type: 'number', k: 'int', opt: true, min: 1, hi: 20, ph: 'no limit' }))}</div>`);
      h += box('What it does', `${fld('Charm (decoration score)', rng(b + '.decor', f.decor != null ? f.decor : 2, 0, 20, 1, { def: 2, fmt: '' }), 'More charm brings more visitors. The game\u2019s pieces are 1 to 8.')}${fld('Makes queues more patient', rng(b + '.patience', f.patience || 0, 0, 0.4, 0.01, { def: 0, fmt: 'pct' }), 'A bench gives 12%.')}${fld('Pack luck', rng(b + '.luck', f.luck || 0, 0, 0.1, 0.01, { def: 0, fmt: 'pct' }), 'A lucky cat gives 5%. Several pieces add up (to 30%).')}`);
      h += `<div class="mmdanger">${confirmBtn('delfu' + ST.fu, 'fudel', 'Delete this piece')}</div>`;
      return h;
    },
  };
  X.acts.fusel = t => { ST.fu = +t.dataset.i; X.render(); };
  X.acts.fuadd = () => { const m = M(); m.furniture = m.furniture || []; const ids = new Set(m.furniture.map(c => c.id)); m.furniture.push({ id: X.idFrom('piece', ids, 16, 'piece'), name: 'New Piece', tiles: 1, height: 28, price: 120, level: 1, decor: 3, color: '#8a6a4a' }); ST.fu = m.furniture.length - 1; X.touch(); X.render(); };
  X.acts.fudel = () => { M().furniture.splice(ST.fu, 1); ST.fu = Math.max(0, ST.fu - 1); ST.confirm = null; X.gc(); X.touch(); X.render(); };
  X.acts.fupic = (t, e, file) => { const f = M().furniture[ST.fu], tiles = f.tiles || 1, ht = f.height || 28; X.choosePicture({ w: tiles * 96, h: Math.round(ht * 6), bg: true, alpha: true, title: `Picture for ${f.name}`, name: `${slug(f.id)}`, get: () => f.image, set: p => { f.image = p; } }, file); };
  X.acts.fupicrm = () => { delete M().furniture[ST.fu].image; X.gc(); X.touch(); X.render(); };

  // ===== Levels and unlocks =====
  const TITLES = ['Corner Stall', 'Little Shop', 'Neighborhood Spot', 'Local Favorite', 'Otaku Hangout', 'District Gem', 'Collector Haven', 'City Landmark', 'Famous Retailer', 'Anime Mecca', 'Legendary Retailer', 'Living Legend', 'Shop of Dreams'];
  const UNLOCKS = [['shelf', 'Pack shelf', 1], ['rack', 'Spinner rack', 1], ['plant', 'Potted plant', 1], ['glass', 'Glass cabinet', 2], ['luckycat', 'Lucky cat', 2], ['bench', 'Waiting bench', 2], ['standee', 'Character standee', 2], ['crate', 'Figure crates', 2], ['cards', 'Card showcase', 3], ['neon', 'Neon sign', 3], ['tv', 'Anime TV', 3], ['grading', 'Card grading', 3], ['catalog', 'Figure catalog', 3], ['storage1', 'Bigger storage', 3], ['arcade', 'Arcade cabinet', 4], ['exp1', 'West Hall expansion', 4], ['trades', 'Collector trades', 4], ['rare', 'Rare supplier', 5], ['storage2', 'Warehouse racks', 5], ['vault', 'Vault cabinet', 6], ['exp2', 'East Wing expansion', 6], ['poster', 'Posters', 1], ['sofa', 'Sofa', 1], ['camera', 'Security camera', 1], ['photowall', 'Photo wall', 1], ['trophy', 'Trophy case', 1]];
  X.order.push('progress'); X.steps.progress = {
    label: 'Levels', title: 'Levels and unlocks', intro: 'Change how fast the shop levels up, what each level is called, and the level at which things unlock. Leave a box empty to keep the game\u2019s way.',
    html() {
      const m = M(); m.levels = m.levels || {}; m.unlocks = m.unlocks || {}; const XPS = MODCORE.BASE_LEVELS;
      let h = box('Levels', `<p class="mmhint">Experience needed to reach each level. Each level needs more than the one before.</p><div class="mmlv"><div class="mmlvh"><span>Level</span><span>Name</span><span>Experience needed</span></div>${XPS.map((x, i) => { const n = i + 1, o = m.levels[n] || {}; return `<div class="mmlvr"><b>${n}</b>${inp(`levels.${n}.title`, o.title, { opt: true, max: 30, ph: TITLES[i] })}${n === 1 ? '<span class="mmhint">always 0</span>' : inp(`levels.${n}.xp`, o.xp, { type: 'number', k: 'int', opt: true, min: 1, ph: String(x) })}</div>`; }).join('')}</div>${Object.keys(m.levels).length ? btn('lvreset', 'Reset all levels') : ''}`);
      h += box('Unlock levels', `<p class="mmhint">The shop level at which each thing becomes available.</p><div class="mmun">${UNLOCKS.map(([k, n, d]) => `<div class="mmunr"><span class="mml">${n}</span>${sel(`unlocks.${k}`, m.unlocks[k] || '', [['', `Normal (level ${d})`], ...Array.from({ length: 13 }, (_, i) => [i + 1, 'Level ' + (i + 1)])], { k: 'int', opt: true })}</div>`).join('')}</div>`);
      return h;
    },
  };
  X.acts.lvreset = () => { M().levels = {}; X.touch(); X.render(); };

  // ===== Look and feel =====
  const LOOKC = [['window', 'Windows and menus', '#18217a'], ['border', 'Window edges', '#dfe3f0'], ['button', 'Buttons', '#4a8a3a'], ['accent', 'Headings and money', '#ffe87a'], ['text', 'Text', '#ffffff']];
  X.order.push('look'); X.steps.look = {
    label: 'Look & feel', title: 'Look and feel', intro: 'Change how the whole game looks: the colours of its menus, the tint of the shop, the title screen words and the tips shown while loading.',
    html() {
      const m = M(); m.look = m.look || {}; const L = m.look; L.colors = L.colors || {}; L.world = L.world || {}; L.logo = L.logo || {};
      const win = L.colors.window || '#18217a', bd = L.colors.border || '#dfe3f0', bt = L.colors.button || '#4a8a3a', ac = L.colors.accent || '#ffe87a', tx = L.colors.text || '#ffffff', sh = U.shade;
      let h = box('Menu colours', `<p class="mmhint">Tick the colours you want to change.</p><div class="mmcols">${LOOKC.map(([k, n, d]) => optCol(`look.colors.${k}`, L.colors[k], n, d)).join('')}</div>
        <div class="mmmock" style="--w:${win};--w2:${sh(win, 0.2)};--w3:${sh(win, -0.4)};--bd:${bd};--bt:${bt};--bt2:${sh(bt, -0.3)};--ac:${ac};--tx:${tx}"><div class="mmmockwin"><div class="mmmocktitle">Shop menu</div><div class="mmmockbody">Cards in stock: 128 <b>$1,250.00</b><span class="mmmockbtn">Buy</span></div></div></div>`);
      h += box('Tint of the shop', `${fld('Colour shift', rng('look.world.hue', L.world.hue || 0, 0, 360, 5, { def: 0, fmt: '' }), 'Turns every colour in the shop around the colour wheel.')}<div class="mm2">${fld('Colourfulness', rng('look.world.saturation', L.world.saturation != null ? L.world.saturation : 1, 0, 2, 0.05, { def: 1, fmt: 'x' }))}${fld('Brightness', rng('look.world.brightness', L.world.brightness != null ? L.world.brightness : 1, 0.5, 1.5, 0.05, { def: 1, fmt: 'x' }))}</div>
        <div class="mmtint" style="filter:hue-rotate(${L.world.hue || 0}deg) saturate(${L.world.saturation != null ? L.world.saturation : 1}) brightness(${L.world.brightness != null ? L.world.brightness : 1})"><i style="background:#e0408a"></i><i style="background:#ffd23a"></i><i style="background:#5ad88a"></i><i style="background:#4a8aff"></i><i style="background:#a06aff"></i><i style="background:#f4f0e6"></i></div><small class="mmhint">The colour bar shows the effect.</small>
        ${fld('Colour shift of the title screen', rng('look.titleHue', L.titleHue || 0, 0, 360, 5, { def: 0, fmt: '' }))}<div class="mmrowbtns">${btn('worldreset', 'Reset the tint')}</div>`);
      h += box('Title screen words', `<p class="mmhint">The big name on the title screen and loading screen. Empty keeps the game\u2019s.</p><div class="mm3">${fld('Line 1', inp('look.logo.line1', L.logo.line1, { opt: true, max: 20, ph: 'YOUR' }))}${fld('Line 2', inp('look.logo.line2', L.logo.line2, { opt: true, max: 20, ph: 'ANIME' }))}${fld('Line 3', inp('look.logo.line3', L.logo.line3, { opt: true, max: 20, ph: 'SHOP' }))}</div>
        <div class="mm2">${fld('Small line under the name', inp('look.logo.tagline', L.logo.tagline, { opt: true, max: 60, ph: 'Collectibles \u00b7 Cards \u00b7 Figures' }))}${fld('Copyright line', inp('look.logo.copyright', L.logo.copyright, { opt: true, max: 60, ph: '\u00a9 ChaosXReal' }))}</div>${fld('Name of the browser tab / window', inp('look.logo.pageTitle', L.logo.pageTitle, { opt: true, max: 60, ph: 'Your Anime Shop' }))}`);
      h += box('Loading tips', `${fld('One tip per line', `<textarea class="mmi" rows="5" data-b="look.tips" data-k="lines2" data-opt="1">${esc((L.tips || []).join('\n'))}</textarea>`, 'Shown at random while the game loads. Leave empty to keep the game\u2019s tips.')}`);
      return h;
    },
  };
  X.acts.worldreset = () => { const L = M().look; delete L.world; delete L.titleHue; X.touch(); X.render(); };
  X.afterInput.push(t => {
    const b = t.dataset && t.dataset.b; if (!b || !b.startsWith('look.')) return; const L = M().look || {}, C = L.colors || {}, W = L.world || {}, sh = U.shade;
    const mk = ST.root.querySelector('.mmmock'); if (mk) { const win = C.window || '#18217a', bt = C.button || '#4a8a3a'; const st = mk.style; st.setProperty('--w', win); st.setProperty('--w2', sh(win, 0.2)); st.setProperty('--w3', sh(win, -0.4)); st.setProperty('--bd', C.border || '#dfe3f0'); st.setProperty('--bt', bt); st.setProperty('--bt2', sh(bt, -0.3)); st.setProperty('--ac', C.accent || '#ffe87a'); st.setProperty('--tx', C.text || '#ffffff'); }
    const tn = ST.root.querySelector('.mmtint'); if (tn) tn.style.filter = `hue-rotate(${W.hue || 0}deg) saturate(${W.saturation != null ? W.saturation : 1}) brightness(${W.brightness != null ? W.brightness : 1})`;
  });
})();
