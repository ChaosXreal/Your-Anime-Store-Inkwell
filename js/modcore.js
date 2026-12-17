// ---------- Mod core: reads and checks a mod, and turns its franchises into cards and figures ----------
// Pure functions only (no game state), so the same file runs in the game and in tools/modcheck.js.
const MODCORE = (() => {
  const API = 1;
  const LIM = { scripts: 8, textRules: 300, startPacks: 10, cssBytes: 200e3, fontBytes: 8e6, customers: 12, furniture: 20, flowNodes: 150, flowEdges: 300, tips: 40, triggers: 30, events: 8, trophies: 30, franchises: 12, chars: 60, cards: 400, figs: 300, packs: 12, imgBytes: 6e6, sndBytes: 6e6, musicBytes: 30e6, scriptBytes: 400e3, names: 400, text: 600 };
  const ID_RE = /^[a-z0-9]{1,16}(-[a-z0-9]{1,16})*$/, MODID_RE = /^[a-z0-9]{2,16}(-[a-z0-9]{1,16})*$/;
  const IMG_EXT = /\.(png|jpe?g|webp|gif)$/i, SND_EXT = /\.(ogg|mp3|wav|m4a|opus)$/i;
  const SLOTS = ['COM', 'UNC', 'RARE', 'HIGH', 'ELITE'];
  const LOOKS_LIKE = ['random', 'student', 'kid', 'office', 'cosplay', 'tourist', 'streamer', 'reseller', 'senior', 'wealthy', 'hunter', 'tcg', 'enthusiast', 'figfan', 'parent'];
  const BASE_CUSTOMERS = ['casual', 'enthusiast', 'tcg', 'collector', 'figfan', 'hunter', 'bargain', 'wealthy', 'student', 'kid', 'parent', 'salaryman', 'cosplayer', 'tourist', 'streamer', 'reseller', 'senior', 'impatient'];
  const UNLOCK_KEYS = ['glass', 'luckycat', 'bench', 'standee', 'crate', 'cards', 'neon', 'tv', 'grading', 'catalog', 'storage1', 'arcade', 'exp1', 'trades', 'rare', 'storage2', 'vault', 'exp2', 'shelf', 'rack', 'plant', 'poster', 'sofa', 'camera', 'photowall', 'trophy'];
  const BASE_LEVELS = [0, 250, 800, 1800, 3500, 6500, 11000, 18000, 28000, 42000, 62000, 90000, 130000];
  const WHEN_ALL = ['start', 'dayStart', 'dayEnd', 'packOpened', 'sale', 'levelUp', 'shopOpen', 'shopClose', 'hour', 'customerEnter'];
  const TESTS = ['level', 'money', 'day', 'everyDays', 'chance', 'var', 'owns', 'packs', 'hour', 'weekend', 'season', 'reputation', 'shopOpen'];
  const ACTS_ALL = ['toast', 'money', 'xp', 'giveCard', 'giveFigure', 'givePacks', 'setVar', 'spawn', 'hype', 'sound', 'trophy', 'shop', 'event'];
  const OPS = ['>=', '<=', '=', '>', '<'];
  const BASE_FURN = ['shelf', 'rack', 'glass', 'cards', 'vault', 'plant', 'standee', 'luckycat', 'bench', 'neon', 'tv', 'arcade', 'poster', 'sofa', 'camera', 'photowall', 'trophy', 'counter', 'storage', 'table', 'sign'];
  const WHEN = ['start', 'dayStart', 'dayEnd', 'packOpened', 'sale', 'levelUp'], ACTIONS = ['toast', 'money', 'xp', 'giveCard', 'giveFigure', 'givePacks'], TROPHY_WHEN = ['collect', 'packsOpened', 'money', 'level', 'owns', 'daysPlayed', 'sales'];
  const EVENTS = ['door', 'step', 'pickup', 'drop', 'stock', 'scan', 'register', 'coin', 'error', 'menu', 'open', 'close', 'tear', 'shake', 'flip', 'reveal', 'truck', 'angry', 'happy', 'levelup', 'buy', 'page', 'tap', 'shutter', 'horn', 'boom', 'sip', 'legendary'];
  const BALANCE = { cardValue: [0.1, 10, 'mul'], figureValue: [0.1, 10, 'mul'], maxStaff: [1, 16, 'last'], timeSpeed: [0.25, 4, 'mul'], startingStorage: [12, 60, 'last'], startingMoney: [0, 100000, 'last'], customerRate: [0.25, 4, 'mul'], customerSpend: [0.5, 2, 'mul'], packCost: [0.25, 4, 'mul'], rent: [0, 5, 'mul'], wages: [0, 5, 'mul'], xp: [0.1, 10, 'mul'], packLuck: [0.5, 3, 'mul'] };
  // how many cards each kind of character gets (the numbers are rarity levels 0 Common … 9 One of a Kind)
  const TIER_CARDS = { 5: [9, 8, 7, 5, 4, 3, 2, 1, 0, 0], 4: [6, 5, 4, 3, 2, 1, 0, 0], 3: [4, 3, 2, 1, 0, 0], 2: [3, 1, 0, 0], 1: [2, 0, 0] };
  const TIER_FIGS = { 5: 4, 4: 3, 3: 2, 2: 1, 1: 1 };
  const defaultTier = rank => rank === 0 ? 5 : rank <= 2 ? 4 : rank <= 5 ? 3 : rank <= 8 ? 2 : 1;

  // text that comes from a mod is cleaned before the game ever shows it
  const clean = (s, max = 80) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/</g, '\u2039').replace(/>/g, '\u203a').replace(/"/g, '\u201d').replace(/`/g, "'").replace(/\\/g, '/').replace(/\s+/g, ' ').trim().slice(0, max);
  const slug = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'x';
  const okColor = c => typeof c === 'string' && /^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(c);
  const okPath = p => typeof p === 'string' && p.length < 160 && !/^([a-zA-Z]:|\/|\\)/.test(p) && !p.includes('\\') && !p.split('/').some(s => s === '..' || s === '' || s === '.') && !/[\u0000-\u001f]/.test(p);

  function rarityOf(v) {
    if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 9) return v;
    if (typeof v === 'string') { const k = v.trim().toLowerCase(); for (let i = 0; i < RAR.length; i++) if (RAR[i].name.toLowerCase() === k || RAR[i].s.toLowerCase() === k) return i; if (/^\d$/.test(k)) return +k; }
    return -1;
  }

  // ===== checking a mod. `files` maps every file path in the mod folder to its size in bytes. =====
  function check(m, files) {
    const E = [], W = [], info = { franchises: 0, characters: 0, cards: 0, figures: 0, packs: 0, sounds: 0, pictures: 0, script: false, music: false, balance: 0, rarities: 0 };
    const err = t => E.push(t), warn = t => W.push(t);
    if (!m || typeof m !== 'object' || Array.isArray(m)) { err('mod.json must be an object like { "id": "my-mod", ... }.'); return { errors: E, warnings: W, info }; }
    const fileOK = (p, what, kinds, max) => {
      if (!okPath(p)) { err(`${what}: "${p}" is not a valid file path. Use a path like images/hero.png (no leading slash, no "..").`); return false; }
      if (!files || !(p in files)) { err(`${what}: the file "${p}" is not in the mod folder.`); return false; }
      if (!kinds.test(p)) { err(`${what}: "${p}" is the wrong kind of file.`); return false; }
      if (files[p] > max) { err(`${what}: "${p}" is ${(files[p] / 1e6).toFixed(1)} MB; the limit is ${(max / 1e6).toFixed(0)} MB.`); return false; }
      return true;
    };
    const known = ['disable', 'changeFurniture', 'text', 'start', 'scripts', 'customers', 'changeCustomers', 'furniture', 'look', 'levels', 'unlocks', 'flow', 'modApi', 'id', 'name', 'version', 'author', 'description', 'icon', 'franchises', 'packs', 'basePacks', 'pictures', 'rarities', 'balance', 'names', 'sounds', 'music', 'script', 'triggers', 'events', 'trophies', 'homepage', 'license', 'maker'];
    for (const k of Object.keys(m)) if (!known.includes(k)) warn(`Unknown setting "${k}" in mod.json (ignored). Check the spelling.`);
    if (m.modApi !== API) err(`"modApi" must be ${API} (this game understands mod format ${API}).`);
    if (typeof m.id !== 'string' || !MODID_RE.test(m.id)) err('"id" is required: 2 to 16 lowercase letters or numbers, with optional dashes between parts (example: "neon-bakery").');
    if (typeof m.name !== 'string' || !clean(m.name, 40)) err('"name" is required (the title shown in the Mods screen).');
    if (typeof m.version !== 'string' || !/^\d+(\.\d+){0,2}$/.test(m.version)) err('"version" is required, like "1.0.0".');
    if (m.author != null && typeof m.author !== 'string') warn('"author" should be text.');
    if (m.icon != null) fileOK(m.icon, '"icon"', IMG_EXT, LIM.imgBytes);
    const used = { fr: new Set(), pk: new Set() };
    // ---- franchises
    if (m.franchises != null) {
      if (!Array.isArray(m.franchises)) err('"franchises" must be a list.');
      else {
        if (m.franchises.length > LIM.franchises) err(`Too many franchises (${m.franchises.length}); one mod can add up to ${LIM.franchises}.`);
        m.franchises.slice(0, LIM.franchises).forEach((f, fi) => {
          const at = `franchises[${fi}]`; if (!f || typeof f !== 'object') { err(`${at} must be an object.`); return; }
          if (typeof f.id !== 'string' || !ID_RE.test(f.id)) { err(`${at}: "id" is required (lowercase letters, numbers and dashes, like "bakery-squad").`); return; }
          if (used.fr.has(f.id)) err(`${at}: the id "${f.id}" is used twice.`); used.fr.add(f.id);
          const nm = `franchise "${f.id}"`;
          for (const k of Object.keys(f)) if (!['id', 'name', 'color', 'popularity', 'unlockLevel', 'characters', 'cards', 'figures', 'pack'].includes(k)) warn(`${nm}: unknown setting "${k}" (ignored). Check the spelling.`);
          if (typeof f.name !== 'string' || !clean(f.name, 48)) err(`${nm}: "name" is required.`);
          if (f.color != null && !okColor(f.color)) err(`${nm}: "color" must look like "#ff8800".`);
          if (f.popularity != null && !(typeof f.popularity === 'number' && f.popularity >= 0.3 && f.popularity <= 1.2)) err(`${nm}: "popularity" must be a number from 0.3 to 1.2 (the big shows in the game are 0.8 to 1.0).`);
          if (f.unlockLevel != null && !(Number.isInteger(f.unlockLevel) && f.unlockLevel >= 1 && f.unlockLevel <= 13)) err(`${nm}: "unlockLevel" must be a whole number from 1 to 13.`);
          const chars = f.characters; if (!Array.isArray(chars) || !chars.length) { err(`${nm}: "characters" is required (a list with at least one character).`); return; }
          if (chars.length > LIM.chars) err(`${nm}: too many characters (${chars.length}); the limit is ${LIM.chars}.`);
          const names = new Set(), cids = new Set(); let t5 = 0;
          chars.slice(0, LIM.chars).forEach((c, ci) => {
            const cat = `${nm}, character ${ci + 1}`; if (!c || typeof c !== 'object') { err(`${cat} must be an object like { "name": "Hero" }.`); return; }
            if (typeof c.name !== 'string' || !clean(c.name, 40)) { err(`${cat}: "name" is required.`); return; }
            for (const k of Object.keys(c)) if (!['id', 'name', 'tier', 'element', 'image', 'figureImage', 'look'].includes(k)) warn(`${nm}, character "${clean(c.name, 40)}": unknown setting "${k}" (ignored).`);
            const cn = clean(c.name, 40); if (names.has(cn.toLowerCase())) err(`${nm}: the character "${cn}" is listed twice.`); names.add(cn.toLowerCase());
            if (c.id != null) { if (typeof c.id !== 'string' || !c.id.trim() || c.id.length > 40) err(`${cat} (${cn}): "id" must be text of 1 to 40 characters.`); else { const k = slug(c.id); if (cids.has(k)) err(`${nm}: two characters share the id "${c.id}".`); cids.add(k); } }
            if (c.tier != null) { if (!(Number.isInteger(c.tier) && c.tier >= 1 && c.tier <= 5)) err(`${cat} (${cn}): "tier" must be 1, 2, 3, 4 or 5.`); else if (c.tier === 5) t5++; }
            if (c.element != null && !ELEMENTS.includes(c.element)) err(`${cat} (${cn}): "element" must be one of ${ELEMENTS.join(', ')}.`);
            if (c.image != null) { if (fileOK(c.image, `${cat} (${cn}) "image"`, IMG_EXT, LIM.imgBytes)) info.pictures++; } else warn(`${cn} has no "image", so the game will draw a designed emblem on its cards.`);
            if (c.figureImage != null) { if (fileOK(c.figureImage, `${cat} (${cn}) "figureImage"`, IMG_EXT, LIM.imgBytes)) info.pictures++; }
            if (c.look != null) { const l = c.look; if (typeof l !== 'object' || (l.hair && !okColor(l.hair)) || (l.eyes && !okColor(l.eyes)) || (l.style && !STYLES.includes(l.style))) err(`${cat} (${cn}): "look" is { "hair": "#ff0000", "style": "${STYLES.join('|')}", "eyes": "#3388ff" }.`); }
          });
          if (t5 > 1) warn(`${nm}: ${t5} characters have tier 5; each one adds a One of a Kind card. One is plenty.`);
          const ids = new Set(), cnames = new Set([...names]);
          const charOK = n => cnames.has(clean(n, 40).toLowerCase());
          if (f.cards != null) {
            if (!Array.isArray(f.cards)) err(`${nm}: "cards" must be a list.`);
            else {
              if (f.cards.length > LIM.cards) err(`${nm}: too many cards (${f.cards.length}); the limit is ${LIM.cards}.`);
              f.cards.slice(0, LIM.cards).forEach((c, k) => {
                const at2 = `${nm}, card ${k + 1}`; if (!c || typeof c !== 'object') { err(`${at2} must be an object.`); return; }
                for (const k of Object.keys(c)) if (!['id', 'character', 'title', 'rarity', 'element', 'attack', 'defense', 'artist', 'description', 'series', 'kind', 'value', 'image'].includes(k)) warn(`${at2}: unknown setting "${k}" (ignored).`);
                if (typeof c.id !== 'string' || !ID_RE.test(c.id)) err(`${at2}: "id" is required (lowercase letters, numbers, dashes).`); else { if (ids.has(c.id)) err(`${at2}: the id "${c.id}" is used twice.`); ids.add(c.id); }
                if (typeof c.character !== 'string' || !charOK(c.character)) err(`${at2}: "character" must be one of the franchise's characters.`);
                if (typeof c.title !== 'string' || !clean(c.title, 40)) err(`${at2}: "title" is required (the name after the dot, like "Midnight Vow").`);
                if (rarityOf(c.rarity) < 0) err(`${at2}: "rarity" must be 0-9 or a name like "Rare".`);
                if (c.element != null && !ELEMENTS.includes(c.element)) err(`${at2}: "element" must be one of ${ELEMENTS.join(', ')}.`);
                for (const k2 of ['attack', 'defense']) if (c[k2] != null && !(Number.isInteger(c[k2]) && c[k2] >= 0 && c[k2] <= 9999)) err(`${at2}: "${k2}" must be a whole number from 0 to 9999.`);
                if (c.value != null && !(typeof c.value === 'number' && c.value > 0 && c.value <= 100000)) err(`${at2}: "value" must be a number above 0.`);
                if (c.image != null && fileOK(c.image, `${at2} "image"`, IMG_EXT, LIM.imgBytes)) info.pictures++;
                info.cards++;
              });
            }
          } else { let cnt = 0; chars.slice(0, LIM.chars).forEach((c, ci) => { cnt += TIER_CARDS[(c && c.tier) || defaultTier(ci)] ? TIER_CARDS[(c && c.tier) || defaultTier(ci)].length : 0; }); info.cards += cnt; if (cnt > LIM.cards) err(`${nm}: its characters would make ${cnt} cards; the limit is ${LIM.cards}. Lower some tiers or list fewer characters.`); }
          const fids = new Set();
          if (f.figures != null) {
            if (!Array.isArray(f.figures)) err(`${nm}: "figures" must be a list.`);
            else {
              if (f.figures.length > LIM.figs) err(`${nm}: too many figures (${f.figures.length}); the limit is ${LIM.figs}.`);
              f.figures.slice(0, LIM.figs).forEach((g, k) => {
                const at2 = `${nm}, figure ${k + 1}`; if (!g || typeof g !== 'object') { err(`${at2} must be an object.`); return; }
                for (const k of Object.keys(g)) if (!['id', 'character', 'type', 'version', 'rarity', 'maker', 'height', 'material', 'series', 'description', 'value', 'image'].includes(k)) warn(`${at2}: unknown setting "${k}" (ignored).`);
                if (typeof g.id !== 'string' || !ID_RE.test(g.id)) err(`${at2}: "id" is required.`); else { if (fids.has(g.id)) err(`${at2}: the id "${g.id}" is used twice.`); fids.add(g.id); }
                if (typeof g.character !== 'string' || !charOK(g.character)) err(`${at2}: "character" must be one of the franchise's characters.`);
                if (rarityOf(g.rarity) < 0) err(`${at2}: "rarity" must be 0-9 or a name like "Rare".`);
                if (g.value != null && !(typeof g.value === 'number' && g.value > 0 && g.value <= 100000)) err(`${at2}: "value" must be a number above 0.`);
                if (g.image != null && fileOK(g.image, `${at2} "image"`, IMG_EXT, LIM.imgBytes)) info.pictures++;
                info.figures++;
              });
            }
          } else { let cnt = 0; chars.slice(0, LIM.chars).forEach((c, ci) => { cnt += TIER_FIGS[(c && c.tier) || defaultTier(ci)] || 1; }); info.figures += cnt; if (cnt > LIM.figs) err(`${nm}: its characters would make ${cnt} figures; the limit is ${LIM.figs}.`); }
          if (f.pack != null) checkPack(f.pack, `${nm} "pack"`, true);
          info.franchises++; info.characters += Math.min(chars.length, LIM.chars);
        });
      }
    }
    function checkPack(p, at, inline) {
      if (!p || typeof p !== 'object') { err(`${at} must be an object.`); return; }
      if (!inline) { if (typeof p.id !== 'string' || !ID_RE.test(p.id)) { err(`${at}: "id" is required (lowercase letters, numbers, dashes).`); return; } if (used.pk.has(p.id)) err(`${at}: the id "${p.id}" is used twice.`); used.pk.add(p.id); if (typeof p.name !== 'string' || !clean(p.name, 40)) err(`${at}: "name" is required.`); }
      for (const k of ['cost', 'msrp']) if (p[k] != null && !(typeof p[k] === 'number' && p[k] >= 0.1 && p[k] <= 5000)) err(`${at}: "${k}" must be a number from 0.1 to 5000.`);
      if (!inline && (p.cost == null || p.msrp == null)) err(`${at}: "cost" (what you pay per pack) and "msrp" (the suggested price) are required.`);
      if (p.cost != null && p.msrp != null && p.msrp < p.cost) warn(`${at}: msrp is lower than cost, so selling at the suggested price loses money.`);
      for (const k of ['foil', 'holo', 'sp']) if (p[k] != null && !(typeof p[k] === 'number' && p[k] >= 0 && p[k] <= 1)) err(`${at}: "${k}" must be a chance from 0 to 1.`);
      if (p.level != null && !(Number.isInteger(p.level) && p.level >= 1 && p.level <= 13)) err(`${at}: "level" must be a whole number from 1 to 13.`);
      if (p.slots != null) { if (!Array.isArray(p.slots) || !p.slots.length || p.slots.length > 12 || p.slots.some(s => !SLOTS.includes(s))) err(`${at}: "slots" is a list of 1 to 12 slot types, each one of ${SLOTS.join(', ')}.`); }
      else if (!inline) err(`${at}: "slots" is required, like ["COM","COM","UNC","RARE"].`);
      for (const k of ['color', 'color2']) if (p[k] != null && !okColor(p[k])) err(`${at}: "${k}" must look like "#ff8800".`);
      if (!inline && p.pool != null && typeof p.pool !== 'string') err(`${at}: "pool" must be text: a franchise id from this mod, a game franchise like "rezero", or "any".`);
    }
    if (m.packs != null) { if (!Array.isArray(m.packs)) err('"packs" must be a list.'); else { if (m.packs.length > LIM.packs) err(`Too many packs (${m.packs.length}); the limit is ${LIM.packs}.`); m.packs.slice(0, LIM.packs).forEach((p, i) => { checkPack(p, `packs[${i}]`, false); if (p && typeof p.pool === 'string' && p.pool !== 'any' && !used.fr.has(p.pool) && !(DB.FRkey && DB.FRkey[p.pool] && !DB.FRkey[p.pool].mod)) err(`packs[${i}]: pool "${p.pool}" is not a franchise in this mod or in the game. Use "any" for every franchise.`); info.packs++; }); } }
    if (m.basePacks != null) { if (typeof m.basePacks !== 'object' || Array.isArray(m.basePacks)) err('"basePacks" must be an object like { "mix": { "cost": 1.5 } }.'); else for (const [k, p] of Object.entries(m.basePacks)) { const sku = basePackSku(k); if (!sku) err(`basePacks: "${k}" is not a pack of the game (use "mix", "premium", "legends", "mythic", "rzdx" or a franchise key like "rezero").`); else checkPack(p, `basePacks "${k}"`, true); } }
    // ---- pictures that replace the game's own
    if (m.pictures != null) {
      if (typeof m.pictures !== 'object' || Array.isArray(m.pictures)) err('"pictures" must be an object like { "rezero": { "Rem": { "card": "images/rem.png" } } }.');
      else for (const [fk, chs] of Object.entries(m.pictures)) {
        if (!DB.FRkey[fk] || DB.FRkey[fk].mod) { if (!/^[a-z0-9-]+_[a-z0-9-]+$/.test(fk)) err(`pictures: "${fk}" is not a franchise of the game.`); continue; }
        if (!chs || typeof chs !== 'object') { err(`pictures "${fk}" must list characters.`); continue; }
        for (const [cn, v] of Object.entries(chs)) {
          if (!DB.FRkey[fk].chars.includes(cn)) { err(`pictures "${fk}": "${cn}" is not a character of ${DB.FRkey[fk].name}.`); continue; }
          if (!v || typeof v !== 'object') { err(`pictures "${fk}" "${cn}" must be { "card": "...", "figure": "..." }.`); continue; }
          for (const w of ['card', 'figure']) if (v[w] != null && fileOK(v[w], `pictures "${fk}" "${cn}" "${w}"`, IMG_EXT, LIM.imgBytes)) info.pictures++;
        }
      }
    }
    // ---- rarities, balance, names
    if (m.rarities != null) {
      if (typeof m.rarities !== 'object' || Array.isArray(m.rarities)) err('"rarities" must be an object keyed by rarity number or name.');
      else for (const [k, r] of Object.entries(m.rarities)) {
        const ri = rarityOf(k); if (ri < 0) { err(`rarities: "${k}" is not a rarity (use 0-9 or a name like "Rare").`); continue; }
        if (!r || typeof r !== 'object') { err(`rarities "${k}" must be an object.`); continue; }
        if (r.name != null && !clean(r.name, 24)) err(`rarities "${k}": "name" is empty.`); if (r.short != null && !clean(r.short, 4)) err(`rarities "${k}": "short" is empty.`);
        if (r.color != null && !okColor(r.color)) err(`rarities "${k}": "color" must look like "#ff8800".`);
        for (const w of ['cardValue', 'figureValue']) if (r[w] != null && !(typeof r[w] === 'number' && r[w] > 0 && r[w] <= 100000)) err(`rarities "${k}": "${w}" must be a number above 0.`);
        info.rarities++;
      }
    }
    if (m.balance != null) {
      if (typeof m.balance !== 'object' || Array.isArray(m.balance)) err('"balance" must be an object like { "startingMoney": 2000 }.');
      else for (const [k, v] of Object.entries(m.balance)) { const b = BALANCE[k]; if (!b) { err(`balance: "${k}" is not a setting. Settings: ${Object.keys(BALANCE).join(', ')}.`); continue; } if (typeof v !== 'number' || !isFinite(v) || v < b[0] || v > b[1]) err(`balance "${k}" must be a number from ${b[0]} to ${b[1]}.`); else info.balance++; }
    }
    if (m.names != null) {
      if (typeof m.names !== 'object' || Array.isArray(m.names)) err('"names" must be an object like { "customers": ["Aiko"], "mode": "add" }.');
      else { if (m.names.customers != null && (!Array.isArray(m.names.customers) || m.names.customers.length > LIM.names || m.names.customers.some(n => typeof n !== 'string' || !clean(n, 20)))) err(`names.customers must be a list of up to ${LIM.names} names.`); if (m.names.mode != null && !['add', 'replace'].includes(m.names.mode)) err('names.mode must be "add" or "replace".'); }
    }

    // ---- rules ("when this happens, do that"), events, trophies
    const frRef = (r, own) => r === 'any' || (typeof r === 'string' && (used.fr.has(r) || (DB.FRkey[r] && !DB.FRkey[r].mod)));
    const packRef = r => typeof r === 'string' && (used.fr.has(r) || used.pk.has(r) || !!basePackSku(r));
    if (m.triggers != null) {
      if (!Array.isArray(m.triggers)) err('"triggers" must be a list.');
      else {
        if (m.triggers.length > LIM.triggers) err(`Too many triggers (${m.triggers.length}); the limit is ${LIM.triggers}.`);
        const tids = new Set();
        m.triggers.slice(0, LIM.triggers).forEach((t, i) => {
          const at = `triggers[${i + 1}]`; if (!t || typeof t !== 'object') { err(`${at} must be an object.`); return; }
          for (const k of Object.keys(t)) if (!['id', 'when', 'every', 'day', 'fromDay', 'levelAtLeast', 'chance', 'rarityAtLeast', 'franchise', 'character', 'totalAtLeast', 'once', 'cooldown', 'do', 'note'].includes(k)) warn(`${at}: unknown setting "${k}" (ignored).`);
          if (!WHEN.includes(t.when)) err(`${at}: "when" must be one of ${WHEN.join(', ')}.`);
          if (t.id != null && (typeof t.id !== 'string' || !ID_RE.test(t.id))) err(`${at}: "id" must be lowercase letters, numbers and dashes.`); else if (t.id) { if (tids.has(t.id)) err(`${at}: the id "${t.id}" is used twice.`); tids.add(t.id); }
          if ((t.once || t.cooldown) && !t.id) err(`${at}: a rule that uses "once" or "cooldown" needs an "id".`);
          for (const k of ['every', 'day', 'fromDay', 'levelAtLeast', 'cooldown']) if (t[k] != null && !(Number.isInteger(t[k]) && t[k] >= 1 && t[k] <= 100000)) err(`${at}: "${k}" must be a whole number of 1 or more.`);
          if (t.chance != null && !(typeof t.chance === 'number' && t.chance > 0 && t.chance <= 1)) err(`${at}: "chance" must be above 0 and at most 1 (0.25 means 25%).`);
          if (t.rarityAtLeast != null && rarityOf(t.rarityAtLeast) < 0) err(`${at}: "rarityAtLeast" must be 0-9 or a rarity name.`);
          if (t.totalAtLeast != null && !(typeof t.totalAtLeast === 'number' && t.totalAtLeast >= 0)) err(`${at}: "totalAtLeast" must be a number.`);
          if (t.franchise != null && !frRef(t.franchise)) err(`${at}: franchise "${t.franchise}" is not a franchise of this mod or of the game.`);
          if (t.when && ['packOpened'].indexOf(t.when) < 0 && (t.rarityAtLeast != null || t.franchise != null || t.character != null)) warn(`${at}: "rarityAtLeast", "franchise" and "character" only work for "packOpened" rules.`);
          if (t.when !== 'sale' && t.totalAtLeast != null) warn(`${at}: "totalAtLeast" only works for "sale" rules.`);
          if (!Array.isArray(t.do) || !t.do.length || t.do.length > 8) { err(`${at}: "do" must be a list of 1 to 8 actions.`); return; }
          t.do.forEach((a, j) => {
            const aa = `${at}, action ${j + 1}`; if (!a || typeof a !== 'object') { err(`${aa} must be an object.`); return; }
            const keys = Object.keys(a).filter(k => k !== 'kind'); if (keys.length !== 1 || !ACTIONS.includes(keys[0])) { err(`${aa}: use exactly one of ${ACTIONS.join(', ')}.`); return; }
            const k = keys[0], v = a[k];
            if (k === 'toast') { if (typeof v !== 'string' || !clean(v, LIM.text)) err(`${aa}: "toast" needs some text.`); if (a.kind != null && !['good', 'bad', 'gold'].includes(a.kind)) err(`${aa}: "kind" must be good, bad or gold.`); }
            else if (k === 'money') { if (typeof v !== 'number' || !isFinite(v) || Math.abs(v) > 1e6 || v === 0) err(`${aa}: "money" must be a number other than 0, up to 1,000,000.`); }
            else if (k === 'xp') { if (typeof v !== 'number' || !isFinite(v) || v < 1 || v > 1e5) err(`${aa}: "xp" must be a number from 1 to 100000.`); }
            else if (k === 'giveCard' || k === 'giveFigure') { if (!v || typeof v !== 'object') err(`${aa}: "${k}" must be like { "franchise": "my-show", "character": "Hero" }.`); else { if (v.franchise != null && !frRef(v.franchise)) err(`${aa}: franchise "${v.franchise}" is not a franchise of this mod or of the game.`); if (v.rarity != null && rarityOf(v.rarity) < 0) err(`${aa}: "rarity" must be 0-9 or a rarity name.`); } }
            else if (k === 'givePacks') { if (!v || typeof v !== 'object' || !packRef(v.pack)) err(`${aa}: "givePacks" needs { "pack": "...", "qty": 2 } where pack is a franchise id or pack id of this mod, or a pack of the game.`); else if (!(Number.isInteger(v.qty) && v.qty >= 1 && v.qty <= 50)) err(`${aa}: "qty" must be a whole number from 1 to 50.`); }
          });
        });
        info.triggers = Math.min(m.triggers.length, LIM.triggers);
      }
    }
    if (m.events != null) {
      if (!Array.isArray(m.events)) err('"events" must be a list.');
      else {
        if (m.events.length > LIM.events) err(`Too many events (${m.events.length}); the limit is ${LIM.events}.`);
        const eids = new Set();
        m.events.slice(0, LIM.events).forEach((e, i) => {
          const at = `events[${i + 1}]`; if (!e || typeof e !== 'object') { err(`${at} must be an object.`); return; }
          for (const k of Object.keys(e)) if (!['id', 'name', 'message', 'chance', 'fromLevel', 'effects'].includes(k)) warn(`${at}: unknown setting "${k}" (ignored).`);
          if (typeof e.id !== 'string' || !ID_RE.test(e.id)) err(`${at}: "id" is required (lowercase letters, numbers, dashes).`); else { if (eids.has(e.id)) err(`${at}: the id "${e.id}" is used twice.`); eids.add(e.id); }
          if (typeof e.name !== 'string' || !clean(e.name, 40)) err(`${at}: "name" is required.`);
          if (e.chance != null && !(typeof e.chance === 'number' && e.chance >= 0.01 && e.chance <= 0.4)) err(`${at}: "chance" must be from 0.01 to 0.4 (the chance each day; 0.1 is about one day in ten).`);
          if (e.fromLevel != null && !(Number.isInteger(e.fromLevel) && e.fromLevel >= 1 && e.fromLevel <= 13)) err(`${at}: "fromLevel" must be 1 to 13.`);
          const fx = e.effects; if (fx != null) {
            if (typeof fx !== 'object' || Array.isArray(fx)) err(`${at}: "effects" must be an object.`);
            else {
              for (const k of Object.keys(fx)) if (!['customers', 'spend', 'luck', 'hype'].includes(k)) warn(`${at}: unknown effect "${k}" (ignored).`);
              for (const [k, lo, hi] of [['customers', 0.25, 4], ['spend', 0.5, 2], ['luck', 0.5, 3]]) if (fx[k] != null && !(typeof fx[k] === 'number' && fx[k] >= lo && fx[k] <= hi)) err(`${at}: effect "${k}" must be a number from ${lo} to ${hi}.`);
              if (fx.hype != null) { const h = fx.hype; if (!h || typeof h !== 'object' || !frRef(h.franchise) || h.franchise === 'any' && false) err(`${at}: "hype" needs { "franchise": "...", "multiplier": 1.3, "days": 2 }.`); else { if (!(typeof h.multiplier === 'number' && h.multiplier >= 0.5 && h.multiplier <= 2)) err(`${at}: hype "multiplier" must be from 0.5 to 2.`); if (h.days != null && !(Number.isInteger(h.days) && h.days >= 1 && h.days <= 5)) err(`${at}: hype "days" must be 1 to 5.`); } }
            }
          }
        });
        info.events = Math.min(m.events.length, LIM.events);
      }
    }
    if (m.trophies != null) {
      if (!Array.isArray(m.trophies)) err('"trophies" must be a list.');
      else {
        if (m.trophies.length > LIM.trophies) err(`Too many trophies (${m.trophies.length}); the limit is ${LIM.trophies}.`);
        const rids = new Set();
        m.trophies.slice(0, LIM.trophies).forEach((t, i) => {
          const at = `trophies[${i + 1}]`; if (!t || typeof t !== 'object') { err(`${at} must be an object.`); return; }
          if (typeof t.id !== 'string' || !ID_RE.test(t.id)) err(`${at}: "id" is required (lowercase letters, numbers, dashes).`); else { if (rids.has(t.id)) err(`${at}: the id "${t.id}" is used twice.`); rids.add(t.id); }
          if (typeof t.name !== 'string' || !clean(t.name, 30)) err(`${at}: "name" is required.`);
          const keys = Object.keys(t).filter(k => !['id', 'name', 'description'].includes(k)); if (keys.length !== 1 || !TROPHY_WHEN.includes(keys[0])) { err(`${at}: give exactly one goal: ${TROPHY_WHEN.join(', ')}.`); return; }
          const k = keys[0], v = t[k];
          if (k === 'collect') { if (!v || typeof v !== 'object' || !frRef(v.franchise) || v.franchise === 'any') err(`${at}: "collect" needs { "franchise": "...", "percent": 100 }.`); else if (!(typeof v.percent === 'number' && v.percent > 0 && v.percent <= 100)) err(`${at}: "percent" must be above 0 and at most 100.`); }
          else if (k === 'owns') { if (!v || typeof v !== 'object') err(`${at}: "owns" must be like { "character": "Hero", "rarityAtLeast": 4 }.`); else { if (v.franchise != null && !frRef(v.franchise)) err(`${at}: franchise "${v.franchise}" is not a franchise of this mod or of the game.`); if (v.rarityAtLeast != null && rarityOf(v.rarityAtLeast) < 0) err(`${at}: "rarityAtLeast" must be 0-9 or a rarity name.`); if (v.count != null && !(Number.isInteger(v.count) && v.count >= 1 && v.count <= 10000)) err(`${at}: "count" must be a whole number of 1 or more.`); } }
          else if (typeof v !== 'number' || !isFinite(v) || v < 1 || v > 1e9) err(`${at}: "${k}" must be a number of 1 or more.`);
        });
        info.trophies = Math.min(m.trophies.length, LIM.trophies);
      }
    }

    // ---- customers, furniture, look, levels, flow
    const frRef2 = r => r === 'any' || (typeof r === 'string' && (used.fr.has(r) || (DB.FRkey[r] && !DB.FRkey[r].mod)));
    const num = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
    if (m.customers != null) {
      if (!Array.isArray(m.customers)) err('"customers" must be a list.');
      else {
        if (m.customers.length > LIM.customers) err(`Too many customers (${m.customers.length}); the limit is ${LIM.customers}.`);
        const cids = new Set();
        m.customers.slice(0, LIM.customers).forEach((c, i) => {
          const at = `customers[${i + 1}]`; if (!c || typeof c !== 'object') { err(`${at} must be an object.`); return; }
          for (const k of Object.keys(c)) if (!['id', 'name', 'looksLike', 'hair', 'shirt', 'pants', 'spawn', 'spendMin', 'spendMax', 'likes', 'willingness', 'patience', 'speed', 'browseMin', 'browseMax', 'itemsMin', 'itemsMax', 'minRarity', 'fromLevel', 'favShow', 'weekendOnly', 'afterHour', 'beforeHour'].includes(k)) warn(`${at}: unknown setting "${k}" (ignored).`);
          if (typeof c.id !== 'string' || !ID_RE.test(c.id)) err(`${at}: "id" is required (lowercase letters, numbers, dashes).`); else { if (cids.has(c.id)) err(`${at}: the id "${c.id}" is used twice.`); cids.add(c.id); }
          if (typeof c.name !== 'string' || !clean(c.name, 30)) err(`${at}: "name" is required.`);
          if (c.looksLike != null && !LOOKS_LIKE.includes(c.looksLike)) err(`${at}: "looksLike" must be one of ${LOOKS_LIKE.join(', ')}.`);
          for (const k of ['hair', 'shirt', 'pants']) if (c[k] != null && !okColor(c[k])) err(`${at}: "${k}" must look like "#ff8800".`);
          if (c.spawn != null && !num(c.spawn, 0, 60)) err(`${at}: "spawn" must be from 0 to 60 (the game's usual shoppers are 2 to 22).`);
          for (const [k, lo, hi] of [['spendMin', 1, 100000], ['spendMax', 1, 100000], ['willingness', 0.5, 2.5], ['patience', 15, 200], ['speed', 15, 60], ['browseMin', 10, 400], ['browseMax', 10, 400]]) if (c[k] != null && !num(c[k], lo, hi)) err(`${at}: "${k}" must be a number from ${lo} to ${hi}.`);
          if (c.spendMin != null && c.spendMax != null && c.spendMin > c.spendMax) err(`${at}: "spendMin" is bigger than "spendMax".`);
          if (c.browseMin != null && c.browseMax != null && c.browseMin > c.browseMax) err(`${at}: "browseMin" is bigger than "browseMax".`);
          for (const k of ['itemsMin', 'itemsMax']) if (c[k] != null && !(Number.isInteger(c[k]) && c[k] >= 1 && c[k] <= 12)) err(`${at}: "${k}" must be a whole number from 1 to 12.`);
          if (c.itemsMin != null && c.itemsMax != null && c.itemsMin > c.itemsMax) err(`${at}: "itemsMin" is bigger than "itemsMax".`);
          if (c.minRarity != null && rarityOf(c.minRarity) < 0) err(`${at}: "minRarity" must be 0-9 or a rarity name.`);
          if (c.fromLevel != null && !(Number.isInteger(c.fromLevel) && c.fromLevel >= 1 && c.fromLevel <= 13)) err(`${at}: "fromLevel" must be 1 to 13.`);
          for (const k of ['afterHour', 'beforeHour']) if (c[k] != null && !(Number.isInteger(c[k]) && c[k] >= 0 && c[k] <= 24)) err(`${at}: "${k}" must be an hour from 0 to 24.`);
          if (c.favShow != null && !frRef2(c.favShow)) err(`${at}: favShow "${c.favShow}" is not a show of this mod or of the game.`);
          if (c.likes != null) { if (!c.likes || typeof c.likes !== 'object' || Array.isArray(c.likes)) err(`${at}: "likes" must be { "packs": 1, "cards": 0.5, "figures": 0.2 }.`); else for (const [k, v] of Object.entries(c.likes)) { if (!['packs', 'cards', 'figures'].includes(k)) err(`${at}: likes "${k}" must be packs, cards or figures.`); else if (!num(v, 0, 3)) err(`${at}: likes "${k}" must be from 0 to 3.`); } }
        });
        info.customers = Math.min(m.customers.length, LIM.customers);
      }
    }
    if (m.changeCustomers != null) {
      if (!m.changeCustomers || typeof m.changeCustomers !== 'object' || Array.isArray(m.changeCustomers)) err('"changeCustomers" must be an object like { "casual": { "spawn": 1.5 } }.');
      else for (const [k, v] of Object.entries(m.changeCustomers)) {
        if (!BASE_CUSTOMERS.includes(k)) { err(`changeCustomers: "${k}" is not a kind of shopper of the game. Kinds: ${BASE_CUSTOMERS.join(', ')}.`); continue; }
        if (!v || typeof v !== 'object') { err(`changeCustomers "${k}" must be an object.`); continue; }
        for (const [kk, vv] of Object.entries(v)) { const r = { spawn: [0, 5], spend: [0.25, 4], willingness: [0.5, 2], patience: [0.25, 3], speed: [0.5, 2] }[kk]; if (!r) err(`changeCustomers "${k}": "${kk}" is not a setting (spawn, spend, willingness, patience, speed).`); else if (!num(vv, r[0], r[1])) err(`changeCustomers "${k}": "${kk}" must be from ${r[0]} to ${r[1]} (1 means no change).`); }
        info.balance++;
      }
    }
    if (m.furniture != null) {
      if (!Array.isArray(m.furniture)) err('"furniture" must be a list.');
      else {
        if (m.furniture.length > LIM.furniture) err(`Too many pieces of furniture (${m.furniture.length}); the limit is ${LIM.furniture}.`);
        const fids = new Set();
        m.furniture.slice(0, LIM.furniture).forEach((f, i) => {
          const at = `furniture[${i + 1}]`; if (!f || typeof f !== 'object') { err(`${at} must be an object.`); return; }
          for (const k of Object.keys(f)) if (!['id', 'name', 'description', 'image', 'color', 'tiles', 'height', 'price', 'level', 'decor', 'patience', 'luck', 'max'].includes(k)) warn(`${at}: unknown setting "${k}" (ignored).`);
          if (typeof f.id !== 'string' || !ID_RE.test(f.id)) err(`${at}: "id" is required (lowercase letters, numbers, dashes).`); else { if (fids.has(f.id)) err(`${at}: the id "${f.id}" is used twice.`); fids.add(f.id); }
          if (typeof f.name !== 'string' || !clean(f.name, 30)) err(`${at}: "name" is required.`);
          if (f.image != null) { if (fileOK(f.image, `${at} "image"`, IMG_EXT, LIM.imgBytes)) info.pictures++; } else warn(`${at} (${clean(f.name, 30)}) has no picture, so it is drawn as a plain block.`);
          if (f.color != null && !okColor(f.color)) err(`${at}: "color" must look like "#ff8800".`);
          if (f.tiles != null && !(Number.isInteger(f.tiles) && f.tiles >= 1 && f.tiles <= 3)) err(`${at}: "tiles" (how wide it is) must be 1, 2 or 3.`);
          if (f.height != null && !(Number.isInteger(f.height) && f.height >= 10 && f.height <= 44)) err(`${at}: "height" must be a whole number from 10 to 44.`);
          if (f.price != null && !num(f.price, 1, 100000)) err(`${at}: "price" must be from 1 to 100000.`);
          if (f.level != null && !(Number.isInteger(f.level) && f.level >= 1 && f.level <= 13)) err(`${at}: "level" must be 1 to 13.`);
          if (f.decor != null && !num(f.decor, 0, 50)) err(`${at}: "decor" must be from 0 to 50 (the game's pieces are 1 to 8).`);
          if (f.patience != null && !num(f.patience, 0, 0.5)) err(`${at}: "patience" must be from 0 to 0.5 (0.12 means customers wait 12% longer).`);
          if (f.luck != null && !num(f.luck, 0, 0.15)) err(`${at}: "luck" must be from 0 to 0.15 (0.05 means +5% pack luck).`);
          if (f.max != null && !(Number.isInteger(f.max) && f.max >= 1 && f.max <= 20)) err(`${at}: "max" must be 1 to 20.`);
        });
        info.furniture = Math.min(m.furniture.length, LIM.furniture);
      }
    }
    if (m.look != null) {
      const L = m.look;
      if (!L || typeof L !== 'object' || Array.isArray(L)) err('"look" must be an object.');
      else {
        for (const k of Object.keys(L)) if (!['colors', 'world', 'titleHue', 'logo', 'tips', 'css', 'font', 'titleImage', 'logoImage', 'currency'].includes(k)) warn(`look: unknown setting "${k}" (ignored).`);
        if (L.colors != null) { if (typeof L.colors !== 'object') err('look.colors must be an object.'); else for (const [k, v] of Object.entries(L.colors)) { if (!['window', 'border', 'button', 'accent', 'text'].includes(k)) warn(`look.colors: unknown colour "${k}" (ignored).`); else if (!okColor(v)) err(`look.colors "${k}" must look like "#ff8800".`); } }
        if (L.world != null) { const w = L.world; if (typeof w !== 'object') err('look.world must be an object.'); else { if (w.hue != null && !num(w.hue, 0, 360)) err('look.world "hue" must be from 0 to 360.'); if (w.saturation != null && !num(w.saturation, 0, 2)) err('look.world "saturation" must be from 0 to 2.'); if (w.brightness != null && !num(w.brightness, 0.5, 1.5)) err('look.world "brightness" must be from 0.5 to 1.5.'); } }
        if (L.titleHue != null && !num(L.titleHue, 0, 360)) err('look "titleHue" must be from 0 to 360.');
        if (L.logo != null) { if (typeof L.logo !== 'object') err('look.logo must be an object.'); else for (const [k, v] of Object.entries(L.logo)) { if (!['line1', 'line2', 'line3', 'tagline', 'copyright', 'pageTitle'].includes(k)) warn(`look.logo: unknown setting "${k}" (ignored).`); else if (typeof v !== 'string' || v.length > 60) err(`look.logo "${k}" must be text of up to 60 characters.`); } }
        if (L.tips != null && (!Array.isArray(L.tips) || L.tips.length > LIM.tips || L.tips.some(t => typeof t !== 'string' || !clean(t, 160)))) err(`look.tips must be a list of up to ${LIM.tips} short sentences.`);
        if (L.css != null) { if (fileOK(L.css, 'look "css"', /\.css$/i, LIM.cssBytes)) info.css = true; }
        if (L.font != null) { if (fileOK(L.font, 'look "font"', /\.(ttf|otf|woff2?)$/i, LIM.fontBytes)) info.font = true; }
        for (const k of ['titleImage', 'logoImage']) if (L[k] != null && fileOK(L[k], `look "${k}"`, IMG_EXT, LIM.imgBytes)) info.pictures++;
        if (L.currency != null && (typeof L.currency !== 'string' || !L.currency.trim() || L.currency.length > 4)) err('look "currency" must be a short symbol of 1 to 4 characters, like "\u00a5".');
        info.look = true;
      }
    }
    // ---- changing the game's own furniture
    if (m.changeFurniture != null) {
      if (!m.changeFurniture || typeof m.changeFurniture !== 'object' || Array.isArray(m.changeFurniture)) err('"changeFurniture" must be an object like { "shelf": { "price": 100 } }.');
      else for (const [k, v] of Object.entries(m.changeFurniture)) {
        if (!BASE_FURN.includes(k)) { err(`changeFurniture: "${k}" is not a piece of furniture of the game. Choose from ${BASE_FURN.join(', ')}.`); continue; }
        if (!v || typeof v !== 'object') { err(`changeFurniture "${k}" must be an object.`); continue; }
        for (const [kk, vv] of Object.entries(v)) {
          if (kk === 'name' || kk === 'description') { if (typeof vv !== 'string' || !clean(vv, 120)) err(`changeFurniture "${k}": "${kk}" must be text.`); }
          else if (kk === 'price') { if (!num(vv, 1, 100000)) err(`changeFurniture "${k}": "price" must be from 1 to 100000.`); }
          else if (kk === 'level') { if (!(Number.isInteger(vv) && vv >= 1 && vv <= 13)) err(`changeFurniture "${k}": "level" must be 1 to 13.`); }
          else if (kk === 'decor') { if (!num(vv, 0, 50)) err(`changeFurniture "${k}": "decor" must be from 0 to 50.`); }
          else if (kk === 'patience') { if (!num(vv, 0, 0.5)) err(`changeFurniture "${k}": "patience" must be from 0 to 0.5.`); }
          else if (kk === 'luck') { if (!num(vv, 0, 0.15)) err(`changeFurniture "${k}": "luck" must be from 0 to 0.15.`); }
          else if (kk === 'max') { if (!(Number.isInteger(vv) && vv >= 1 && vv <= 20)) err(`changeFurniture "${k}": "max" must be 1 to 20.`); }
          else warn(`changeFurniture "${k}": unknown setting "${kk}" (ignored). Use name, description, price, level, decor, patience, luck, max.`);
        }
        info.balance++;
      }
    }
    // ---- turning off the game's own content (a total conversion)
    if (m.disable != null) {
      const D = m.disable;
      if (!D || typeof D !== 'object' || Array.isArray(D)) err('"disable" must be an object like { "shows": true }.');
      else {
        for (const k of Object.keys(D)) if (!['shows', 'shoppers', 'furniture', 'packs', 'collectors'].includes(k)) warn(`disable: unknown setting "${k}" (ignored).`);
        const listOrAll = (k, valid, what) => { const v = D[k]; if (v == null || v === true || v === false) return; if (!Array.isArray(v) || !v.length) { err(`disable "${k}" must be true, or a list of ${what}.`); return; } for (const x of v) if (!valid(x)) err(`disable "${k}": "${x}" is not one of the game's ${what}.`); };
        listOrAll('shows', x => typeof x === 'string' && DB.FRkey[x] && !DB.FRkey[x].mod, 'shows (franchise keys like "rezero")');
        listOrAll('shoppers', x => BASE_CUSTOMERS.includes(x), 'shoppers');
        listOrAll('furniture', x => BASE_FURN.includes(x) && !['counter', 'storage', 'table', 'sign'].includes(x), 'furniture pieces you can buy');
        listOrAll('packs', x => !!basePackSku(x), 'packs');
        if (D.collectors != null && typeof D.collectors !== 'boolean') err('disable "collectors" must be true or false.');
        if (D.shows === true || (Array.isArray(D.shows) && D.shows.length >= DB.FR.filter(f => f.feat && !f.mod).length)) { if (!(m.franchises || []).length) err('You turned off all of the game\'s shows, so your mod needs at least one show of its own (a franchise), or players would have nothing to collect.'); }
        info.disable = true;
      }
    }
    // ---- a different starting point
    if (m.start != null) {
      const S0 = m.start;
      if (!S0 || typeof S0 !== 'object' || Array.isArray(S0)) err('"start" must be an object like { "xp": 300 }.');
      else {
        for (const k of Object.keys(S0)) if (!['xp', 'packs', 'cards', 'shopName'].includes(k)) warn(`start: unknown setting "${k}" (ignored).`);
        if (S0.shopName != null && (typeof S0.shopName !== 'string' || !clean(S0.shopName, 24))) err('start "shopName" must be text of up to 24 characters (it is painted on the shop sign).');
        if (S0.xp != null && !(Number.isInteger(S0.xp) && S0.xp >= 0 && S0.xp <= 1e6)) err('start "xp" must be a whole number from 0 to 1,000,000.');
        if (S0.packs != null) { if (!Array.isArray(S0.packs) || S0.packs.length > LIM.startPacks) err(`start "packs" must be a list of up to ${LIM.startPacks} items like { "pack": "mix", "qty": 8 }.`); else S0.packs.forEach((p, i) => { if (!p || !packRef(p.pack)) err(`start packs[${i + 1}]: choose a pack.`); if (!p || !(Number.isInteger(p.qty) && p.qty >= 1 && p.qty <= 64)) err(`start packs[${i + 1}]: "qty" must be 1 to 64.`); }); }
        if (S0.cards != null) { if (!Array.isArray(S0.cards) || S0.cards.length > 20) err('start "cards" must be a list of up to 20 items.'); else S0.cards.forEach((c, i) => { if (!c || typeof c !== 'object') err(`start cards[${i + 1}] must be an object.`); else { if (c.franchise != null && !frRef2(c.franchise)) err(`start cards[${i + 1}]: show "${c.franchise}" is not a show of this mod or of the game.`); if (c.rarity != null && rarityOf(c.rarity) < 0) err(`start cards[${i + 1}]: "rarity" must be 0-9 or a rarity name.`); } }); }
        info.start = true;
      }
    }
    // ---- words: replace any text the game shows
    if (m.text != null) {
      if (!m.text || typeof m.text !== 'object' || Array.isArray(m.text)) err('"text" must be an object like { "Manage": "Control Room" }.');
      else {
        const es = Object.entries(m.text); if (es.length > LIM.textRules) err(`Too many word changes (${es.length}); the limit is ${LIM.textRules}.`);
        for (const [k, v] of es.slice(0, LIM.textRules)) { if (!k.trim() || k.length > 80) err(`text: the word "${k.slice(0, 30)}" must be 1 to 80 characters.`); else if (typeof v !== 'string' || v.length > 160) err(`text "${k}": the new words must be text of up to 160 characters.`); else if (v.includes(k) && v !== k) warn(`text "${k}": the new words contain the old ones, so it may look doubled in places.`); }
        info.text = Math.min(es.length, LIM.textRules);
      }
    }
    if (m.scripts != null) {
      if (!Array.isArray(m.scripts) || m.scripts.length > LIM.scripts) err(`"scripts" must be a list of up to ${LIM.scripts} .js files.`);
      else { let ok = 0; m.scripts.forEach((p, i) => { if (fileOK(p, `scripts[${i + 1}]`, /\.js$/i, LIM.scriptBytes)) ok++; }); if (ok) info.script = true; }
    }
    if (m.levels != null) {
      if (!m.levels || typeof m.levels !== 'object' || Array.isArray(m.levels)) err('"levels" must be an object keyed by level number, like { "2": { "xp": 100, "title": "Tiny Shop" } }.');
      else {
        const xs = BASE_LEVELS.slice(); let ok = true;
        for (const [k, v] of Object.entries(m.levels)) {
          const n = +k; if (!(Number.isInteger(n) && n >= 1 && n <= 13)) { err(`levels: "${k}" is not a level (1 to 13).`); ok = false; continue; }
          if (!v || typeof v !== 'object') { err(`levels "${k}" must be an object.`); ok = false; continue; }
          if (v.title != null && (typeof v.title !== 'string' || !clean(v.title, 30))) err(`levels "${k}": "title" must be text.`);
          if (v.xp != null) { if (n === 1) err('levels "1": level 1 always starts at 0 experience.'); else if (!(Number.isInteger(v.xp) && v.xp >= 1 && v.xp <= 1e7)) { err(`levels "${k}": "xp" must be a whole number of 1 or more.`); ok = false; } else xs[n - 1] = v.xp; }
        }
        if (ok) for (let i = 1; i < xs.length; i++) if (xs[i] <= xs[i - 1]) { err(`levels: level ${i + 1} needs more experience than level ${i} (${xs[i - 1]}). Check the numbers.`); break; }
        info.levels = Object.keys(m.levels).length;
      }
    }
    if (m.unlocks != null) {
      if (!m.unlocks || typeof m.unlocks !== 'object' || Array.isArray(m.unlocks)) err('"unlocks" must be an object like { "glass": 1 }.');
      else { for (const [k, v] of Object.entries(m.unlocks)) { if (!UNLOCK_KEYS.includes(k)) err(`unlocks: "${k}" is not something the game unlocks. Choose from ${UNLOCK_KEYS.join(', ')}.`); else if (!(Number.isInteger(v) && v >= 1 && v <= 13)) err(`unlocks "${k}": the level must be a whole number from 1 to 13.`); } info.unlocks = Object.keys(m.unlocks).length; }
    }
    if (m.flow != null) {
      const F = m.flow;
      if (!F || typeof F !== 'object' || !Array.isArray(F.nodes) || (F.edges != null && !Array.isArray(F.edges))) err('"flow" must be { "nodes": [ ... ], "edges": [ ... ] }.');
      else {
        const nodes = F.nodes.slice(0, LIM.flowNodes), edges = (F.edges || []).slice(0, LIM.flowEdges), byId = new Map();
        if (F.nodes.length > LIM.flowNodes) err(`The flowchart has too many blocks (${F.nodes.length}); the limit is ${LIM.flowNodes}.`);
        if ((F.edges || []).length > LIM.flowEdges) err(`The flowchart has too many arrows (${F.edges.length}); the limit is ${LIM.flowEdges}.`);
        const label = n => `${({ trigger: 'When', check: 'If', do: 'Do', wait: 'Wait', random: 'Random', end: 'End' })[n.kind] || 'Block'} block "${n.note ? clean(n.note, 20) : n.id}"`;
        for (const n of nodes) {
          if (!n || typeof n !== 'object') { err('A block in the flowchart is broken.'); continue; }
          if (typeof n.id !== 'string' || !/^[a-z0-9-]{1,24}$/.test(n.id)) { err('A flowchart block has no valid id.'); continue; }
          if (byId.has(n.id)) { err(`Two flowchart blocks share the id "${n.id}".`); continue; } byId.set(n.id, n);
          const at = label(n);
          if (!['trigger', 'check', 'do', 'wait', 'random', 'end'].includes(n.kind)) { err(`${at}: unknown kind "${n.kind}".`); continue; }
          if (n.kind === 'trigger') {
            if (!WHEN_ALL.includes(n.when)) err(`${at}: "when" must be one of ${WHEN_ALL.join(', ')}.`);
            for (const k of ['every', 'day', 'fromDay', 'levelAtLeast', 'cooldown']) if (n[k] != null && !(Number.isInteger(n[k]) && n[k] >= 1 && n[k] <= 100000)) err(`${at}: "${k}" must be a whole number of 1 or more.`);
            if (n.chance != null && !(num(n.chance, 0.0001, 1))) err(`${at}: "chance" must be above 0 and at most 1.`);
            if (n.rarityAtLeast != null && rarityOf(n.rarityAtLeast) < 0) err(`${at}: "rarityAtLeast" must be 0-9 or a rarity name.`);
            if (n.franchise != null && !frRef2(n.franchise)) err(`${at}: show "${n.franchise}" is not a show of this mod or of the game.`);
            if (n.hour != null && !(Number.isInteger(n.hour) && n.hour >= 0 && n.hour <= 23)) err(`${at}: "hour" must be 0 to 23.`);
            if (n.totalAtLeast != null && !num(n.totalAtLeast, 0, 1e9)) err(`${at}: "totalAtLeast" must be a number.`);
            if (n.customer != null && typeof n.customer !== 'string') err(`${at}: "customer" must be text.`);
          } else if (n.kind === 'check') {
            if (!TESTS.includes(n.test)) err(`${at}: "test" must be one of ${TESTS.join(', ')}.`);
            if (n.op != null && !OPS.includes(n.op)) err(`${at}: "op" must be one of ${OPS.join(' ')}.`);
            if (['level', 'money', 'day', 'everyDays', 'chance', 'packs', 'hour', 'reputation', 'owns'].includes(n.test) && n.value != null && !num(n.value, 0, 1e12)) err(`${at}: "value" must be a number.`);
            if (n.test === 'var' && (typeof n.name !== 'string' || !/^[A-Za-z0-9_ -]{1,24}$/.test(n.name))) err(`${at}: a variable name (letters, numbers, spaces) is needed.`);
            if (n.test === 'owns') { if (n.franchise != null && !frRef2(n.franchise)) err(`${at}: show "${n.franchise}" is not a show of this mod or of the game.`); if (n.rarity != null && rarityOf(n.rarity) < 0) err(`${at}: "rarity" must be 0-9 or a rarity name.`); }
            if (n.test === 'season' && !(Number.isInteger(n.value) && n.value >= 0 && n.value <= 3)) err(`${at}: pick a season.`);
          } else if (n.kind === 'do') {
            if (!ACTS_ALL.includes(n.act)) { err(`${at}: "act" must be one of ${ACTS_ALL.join(', ')}.`); }
            else if (n.act === 'toast') { if (typeof n.text !== 'string' || !clean(n.text, LIM.text)) err(`${at}: the message is empty.`); if (n.tone != null && !['good', 'bad', 'gold'].includes(n.tone)) err(`${at}: "tone" must be good, bad or gold.`); }
            else if (n.act === 'money') { if (!(typeof n.amount === 'number' && isFinite(n.amount) && n.amount !== 0 && Math.abs(n.amount) <= 1e6)) err(`${at}: the amount of money must be a number other than 0 (up to 1,000,000).`); }
            else if (n.act === 'xp') { if (!num(n.amount, 1, 1e5)) err(`${at}: the experience must be from 1 to 100000.`); }
            else if (n.act === 'giveCard' || n.act === 'giveFigure') { if (n.franchise != null && !frRef2(n.franchise)) err(`${at}: show "${n.franchise}" is not a show of this mod or of the game.`); if (n.rarity != null && rarityOf(n.rarity) < 0) err(`${at}: "rarity" must be 0-9 or a rarity name.`); }
            else if (n.act === 'givePacks') { if (!packRef(n.pack)) err(`${at}: choose a pack.`); if (!(Number.isInteger(n.qty) && n.qty >= 1 && n.qty <= 50)) err(`${at}: how many packs? A whole number from 1 to 50.`); }
            else if (n.act === 'setVar') { if (typeof n.name !== 'string' || !/^[A-Za-z0-9_ -]{1,24}$/.test(n.name)) err(`${at}: a variable name (letters, numbers, spaces) is needed.`); if (!['set', 'add', 'mul'].includes(n.mode || 'set')) err(`${at}: "mode" must be set, add or mul.`); if (!num(n.value == null ? 0 : n.value, -1e9, 1e9)) err(`${at}: "value" must be a number.`); }
            else if (n.act === 'spawn') { if (typeof n.customer !== 'string' || !n.customer) err(`${at}: choose which shoppers come.`); if (!(Number.isInteger(n.count) && n.count >= 1 && n.count <= 12)) err(`${at}: how many shoppers? 1 to 12.`); }
            else if (n.act === 'hype') { if (n.franchise != null && !frRef2(n.franchise)) err(`${at}: show "${n.franchise}" is not a show of this mod or of the game.`); if (!num(n.multiplier, 0.5, 2)) err(`${at}: the price change must be from 0.5 to 2.`); if (n.days != null && !(Number.isInteger(n.days) && n.days >= 1 && n.days <= 5)) err(`${at}: days must be 1 to 5.`); }
            else if (n.act === 'sound') { if (!EVENTS.includes(n.sound)) err(`${at}: choose a game sound.`); }
            else if (n.act === 'trophy') { if (!(m.trophies || []).some(t => t && t.id === n.trophy)) err(`${at}: choose one of this mod's trophies.`); }
            else if (n.act === 'shop') { if (!['open', 'close'].includes(n.state)) err(`${at}: choose open or close.`); }
            else if (n.act === 'event') { if (!(m.events || []).some(t => t && t.id === n.event)) err(`${at}: choose one of this mod's special days.`); }
          } else if (n.kind === 'wait') {
            if (!(Number.isInteger(n.value) && n.value >= 1 && n.value <= 365)) err(`${at}: how long to wait? A whole number from 1 to 365.`); if (n.unit != null && !['days', 'hours'].includes(n.unit)) err(`${at}: unit must be days or hours.`);
          } else if (n.kind === 'random') {
            if (!Array.isArray(n.weights) || n.weights.length < 2 || n.weights.length > 4 || n.weights.some(w => !num(w, 1, 1000))) err(`${at}: needs 2 to 4 ways, each with a weight of 1 or more.`);
          }
        }
        const out = new Map(), inn = new Map();
        for (const e of edges) {
          if (!e || typeof e !== 'object' || !byId.has(e.from) || !byId.has(e.to)) { err('An arrow in the flowchart points at a block that does not exist.'); continue; }
          const a = byId.get(e.from), b = byId.get(e.to);
          const ports = a.kind === 'check' ? ['yes', 'no'] : a.kind === 'random' ? (a.weights || []).map((_, i) => 'b' + i) : a.kind === 'end' ? [] : ['out'];
          if (!ports.includes(e.port || 'out')) { err(`An arrow leaves ${label(a)} from a place that does not exist.`); continue; }
          if (b.kind === 'trigger') { err(`An arrow points into ${label(b)}. "When" blocks only start things; nothing can lead into them.`); continue; }
          (out.get(e.from) || out.set(e.from, []).get(e.from)).push(e.to); inn.set(e.to, (inn.get(e.to) || 0) + 1);
        }
        const trig = nodes.filter(n => n && n.kind === 'trigger');
        for (const t of trig) if (!(out.get(t.id) || []).length) warn(`${label(t)} does nothing yet: connect an arrow from it to a block.`);
        const seen = new Set(), st = trig.map(t => t.id); while (st.length) { const id = st.pop(); if (seen.has(id)) continue; seen.add(id); for (const to of out.get(id) || []) st.push(to); }
        for (const n of nodes) if (n && byId.has(n.id) && !seen.has(n.id) && n.kind !== 'trigger') warn(`${label(n)} is not connected to any "When" block, so it never runs.`);
        // a loop that never waits would run flat out
        const color = new Map(); let cyc = false; const dfs = (id, hasWait) => { if (cyc) return; const c = color.get(id); if (c === 1) { if (!hasWait) cyc = true; return; } if (c === 2) return; color.set(id, 1); const n = byId.get(id); for (const to of out.get(id) || []) dfs(to, hasWait || (n && n.kind === 'wait') || (byId.get(to) && byId.get(to).kind === 'wait')); color.set(id, 2); };
        for (const t of trig) dfs(t.id, false); if (cyc) warn('The flowchart has a loop with no "Wait" block in it. It will stop by itself after a while, but add a Wait to make it a proper repeat.');
        info.flow = nodes.length;
      }
    }
    // ---- sound, music, script
    if (m.sounds != null) {
      if (typeof m.sounds !== 'object' || Array.isArray(m.sounds)) err('"sounds" must be an object like { "register": "sounds/cash.ogg" }.');
      else for (const [k, v] of Object.entries(m.sounds)) {
        const base = k.split(':')[0]; if (!EVENTS.includes(base) || (k.includes(':') && (base !== 'reveal' || !/^:[0-9]$/.test(k.slice(base.length))))) { err(`sounds: "${k}" is not a game sound. Sounds: ${EVENTS.join(', ')} (and "reveal:0" to "reveal:9" for one rarity).`); continue; }
        const file = typeof v === 'string' ? v : v && v.file; if (!fileOK(file, `sounds "${k}"`, SND_EXT, LIM.sndBytes)) continue;
        if (v && typeof v === 'object') { if (v.volume != null && !(typeof v.volume === 'number' && v.volume >= 0 && v.volume <= 2)) err(`sounds "${k}": "volume" must be 0 to 2.`); if (v.mode != null && !['replace', 'layer'].includes(v.mode)) err(`sounds "${k}": "mode" must be "replace" or "layer".`); }
        info.sounds++;
      }
    }
    if (m.music != null) { const file = typeof m.music === 'string' ? m.music : m.music && m.music.file; if (fileOK(file, '"music"', SND_EXT, LIM.musicBytes)) info.music = true; if (m.music && typeof m.music === 'object' && m.music.volume != null && !(typeof m.music.volume === 'number' && m.music.volume >= 0 && m.music.volume <= 2)) err('"music": "volume" must be 0 to 2.'); }
    if (m.script != null) { if (fileOK(m.script, '"script"', /\.js$/i, LIM.scriptBytes)) info.script = true; }
    return { errors: E, warnings: W, info };
  }

  function basePackSku(k) { if (typeof k !== 'string') return null; if (['mix', 'premium', 'rzdx', 'legends', 'mythic'].includes(k)) return k; const f = DB.FRkey[k.replace(/^f:/, '')]; return f && !f.mod ? 'f:' + f.key : null; }

  // ===== turning a franchise into cards and figures =====
  const rank01 = h => ((h >>> 0) % 100000) / 100000;
  function compileFranchise(modId, f) {
    const key = modId + '_' + f.id, pop = f.popularity != null ? f.popularity : 0.75, name = clean(f.name, 48), col = okColor(f.color) ? f.color : '#8a7aff';
    const chars = f.characters.slice(0, LIM.chars).map((c, i) => ({ cid: slug(c.id || c.name), hk: c.id ? String(c.id) : clean(c.name, 40), name: clean(c.name, 40), tier: c.tier || defaultTier(i), element: c.element || null, image: c.image || null, figureImage: c.figureImage || null, look: c.look || null, rank: i }));
    const byName = {}; chars.forEach(c => byName[c.name.toLowerCase()] = c);
    const fm = 0.7 + pop * 0.8; const cards = [], figs = [];
    if (Array.isArray(f.cards)) {
      f.cards.slice(0, LIM.cards).forEach((c, k) => {
        const ch = byName[clean(c.character, 40).toLowerCase()], r = rarityOf(c.rarity), hv = hashStr(key + ':' + c.id), ep = clean(c.title, 40);
        const cm = ch.tier >= 4 ? 1.35 : 1, jit = 0.85 + ((hv >>> 12) % 100) / 333;
        cards.push({ id: c.id, char: ch.name, ep, r, series: clean(c.series, 40) || (r === 9 ? 'Grail Collection' : r === 8 ? 'Limited Print Run' : GEN.series[(k * 7 + (hv >>> 3)) % 4]), el: c.element || ch.element || ELEMENTS[(hv >>> 6) % ELEMENTS.length], kind: clean(c.kind, 20) || ['Character', 'Character', 'Character', 'Scene', 'Duo', 'Alt-Art'][(hv >>> 15) % 6],
          atk: c.attack != null ? c.attack : 200 + ((hv >>> 4) % 9 + r * 2) * 100, def: c.defense != null ? c.defense : 100 + ((hv >>> 9) % 9 + r * 2) * 100, artist: clean(c.artist, 30) || GEN.artists[(hv >>> 18) % GEN.artists.length],
          img: c.image || null, base: c.value != null ? U.r2(c.value) : U.r2(Math.max(0.05, RAR[r].base * fm * cm * jit)), desc: clean(c.description, 200) || `"${ep}" \u2014 ${ch.name} from ${name}. ${GEN.flavor[(hv >>> 20) % GEN.flavor.length]}`, print: r === 9 ? 1 : r === 8 ? 250 + (hv % 4) * 250 : 0 });
      });
    } else {
      chars.forEach(ch => {
        const pat = TIER_CARDS[ch.tier], used = new Set();
        pat.forEach((r, j) => {
          const hv = hashStr(key + ':' + ch.hk + ':' + j); let e = hv % GEN.epithet.length, g = 0; while (used.has(e) && g++ < 70) e = (e + 1) % GEN.epithet.length; used.add(e); const ep = GEN.epithet[e];
          const cm = ch.tier >= 4 ? 1.35 : 1, jit = 0.85 + ((hv >>> 12) % 100) / 333;
          cards.push({ id: ch.cid + '-' + (j + 1), char: ch.name, ep, r, series: r === 9 ? 'Grail Collection' : r === 8 ? 'Limited Print Run' : GEN.series[(j * 7 + (hv >>> 3)) % 4], el: ch.element || ELEMENTS[(hv >>> 6) % ELEMENTS.length], kind: ['Character', 'Character', 'Character', 'Scene', 'Duo', 'Alt-Art'][(hv >>> 15) % 6],
            atk: 200 + ((hv >>> 4) % 9 + r * 2) * 100, def: 100 + ((hv >>> 9) % 9 + r * 2) * 100, artist: GEN.artists[(hv >>> 18) % GEN.artists.length], base: U.r2(Math.max(0.05, RAR[r].base * fm * cm * jit)),
            desc: `"${ep}" \u2014 ${ch.name} from ${name}. ${GEN.flavor[(hv >>> 20) % GEN.flavor.length]}`, print: r === 9 ? 1 : r === 8 ? 250 + (hv % 4) * 250 : 0 });
        });
      });
    }
    if (Array.isArray(f.figures)) {
      f.figures.slice(0, LIM.figs).forEach((g, k) => {
        const ch = byName[clean(g.character, 40).toLowerCase()], r = rarityOf(g.rarity), hv = hashStr('fig:' + key + ':' + g.id), ti = [0, 1, 4, 5, 7, 8][(k + hv) % 6], T = GEN.figTypes[ti];
        const type = clean(g.type, 30) || T[0], ver = clean(g.version, 30) || GEN.figVer[(hv >>> 8) % GEN.figVer.length], maker = clean(g.maker, 30) || GEN.makers[(hv >>> 13) % GEN.makers.length];
        figs.push({ id: g.id, char: ch.name, type, ver, r, maker, height: g.height != null && g.height > 0 && g.height < 200 ? Math.round(g.height) : T[2] + ((hv >>> 3) % 6), mat: clean(g.material, 20) || T[3], series: clean(g.series, 40) || `${name} ${['Pop-Up Line', 'Prize Line', 'Premium Scale Series', 'Masterwork Series', 'Collector Archive'][Math.min(4, Math.floor(r / 2))]}`,
          img: g.image || null, base: g.value != null ? U.r2(g.value) : U.r2(RAR[r].fig * fm * (0.85 + ((hv >>> 16) % 100) / 333)), desc: clean(g.description, 200) || `${ch.name} in a ${ver.toLowerCase()} pose by ${maker}. ${GEN.flavor[(hv >>> 19) % GEN.flavor.length]}` });
      });
    } else {
      chars.forEach(ch => {
        const n = TIER_FIGS[ch.tier] || 1;
        for (let j = 0; j < n; j++) {
          const hv = hashStr('fig:' + key + ':' + ch.hk + ':' + j), ti = [0, 1, 4, 5, 7, 8][(j + hv) % 6], T = GEN.figTypes[ti]; const r = U.clamp(T[1] + ((hv >>> 5) % 3) + (j === 0 && ch.tier >= 4 ? 1 : 0), 0, 8);
          const ver = GEN.figVer[(hv >>> 8) % GEN.figVer.length], maker = GEN.makers[(hv >>> 13) % GEN.makers.length];
          figs.push({ id: ch.cid + '-' + (j + 1), char: ch.name, type: T[0], ver, r, maker, height: T[2] + ((hv >>> 3) % 6), mat: T[3], series: `${name} ${['Pop-Up Line', 'Prize Line', 'Premium Scale Series', 'Masterwork Series', 'Collector Archive'][Math.min(4, Math.floor(r / 2))]}`,
            base: U.r2(RAR[r].fig * fm * (0.85 + ((hv >>> 16) % 100) / 333)), desc: `${ch.name} in a ${ver.toLowerCase()} pose by ${maker}. ${GEN.flavor[(hv >>> 19) % GEN.flavor.length]}` });
        }
      });
    }
    const pk = f.pack || {};
    return { key, id: f.id, mod: modId, name, col, pop, lvl: f.unlockLevel || 2, chars, cards, figs,
      pack: { name: clean(pk.name, 40) || `${name} Booster`, cost: pk.cost != null ? pk.cost : 2.6, msrp: pk.msrp != null ? pk.msrp : 4.99, slots: pk.slots || ['COM', 'COM', 'UNC', 'UNC', 'RARE'], foil: pk.foil != null ? pk.foil : 0.14, holo: pk.holo != null ? pk.holo : 0.04, sp: pk.sp != null ? pk.sp : 0.03, lvl: pk.level || f.unlockLevel || 2, col: okColor(pk.color) ? pk.color : col, col2: okColor(pk.color2) ? pk.color2 : '#ffffff' } };
  }
  const STYLES = ['short', 'spiky', 'long', 'bob', 'twin', 'pony', 'bald'];

  // everything a mod does, in the form the game applies
  function compile(m) {
    const out = { id: m.id, name: clean(m.name, 40), version: m.version, franchises: (m.franchises || []).slice(0, LIM.franchises).map(f => compileFranchise(m.id, f)), packs: [], basePacks: {}, pictures: m.pictures || {}, rarities: {}, balance: m.balance || {}, names: m.names || null, sounds: m.sounds || {}, music: m.music || null, script: m.script || null, disable: m.disable || null, changeFurniture: m.changeFurniture || {}, text: m.text || {}, start: m.start || null, scripts: Array.isArray(m.scripts) ? m.scripts.slice(0, LIM.scripts) : (m.script ? [m.script] : []), customers: (m.customers || []).slice(0, LIM.customers), changeCustomers: m.changeCustomers || {}, furniture: (m.furniture || []).slice(0, LIM.furniture), look: m.look || null, levels: m.levels || {}, unlocks: m.unlocks || {}, flow: m.flow ? { nodes: (m.flow.nodes || []).slice(0, LIM.flowNodes), edges: (m.flow.edges || []).slice(0, LIM.flowEdges) } : null, triggers: (m.triggers || []).slice(0, LIM.triggers), events: (m.events || []).slice(0, LIM.events), trophies: (m.trophies || []).slice(0, LIM.trophies) };
    for (const p of (m.packs || []).slice(0, LIM.packs)) out.packs.push({ sku: 'm:' + m.id + '_' + p.id, id: p.id, name: clean(p.name, 40), cost: p.cost, msrp: p.msrp, slots: p.slots, foil: p.foil != null ? p.foil : 0.15, holo: p.holo != null ? p.holo : 0.05, sp: p.sp != null ? p.sp : 0.03, lvl: p.level || 2, col: okColor(p.color) ? p.color : '#e0408a', col2: okColor(p.color2) ? p.color2 : '#ffd23a', pool: p.pool || 'any', faces: Array.isArray(p.faces) ? p.faces.slice(0, 3) : null, rare: !!p.rare });
    for (const [k, p] of Object.entries(m.basePacks || {})) { const sku = basePackSku(k); if (sku) out.basePacks[sku] = p; }
    for (const [k, r] of Object.entries(m.rarities || {})) out.rarities[rarityOf(k)] = r;
    return out;
  }
  return { BASE_FURN, API, LIM, BALANCE, EVENTS, SLOTS, LOOKS_LIKE, BASE_CUSTOMERS, UNLOCK_KEYS, BASE_LEVELS, WHEN_ALL, TESTS, ACTS_ALL, OPS, check, compile, clean, okPath, rarityOf, IMG_EXT, SND_EXT, basePackSku };
})();
if (typeof module !== 'undefined') module.exports = MODCORE;
