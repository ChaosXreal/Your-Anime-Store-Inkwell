// ---------- Mod Maker, part 4: the flowchart ----------
// Blocks you place on a big canvas and join with arrows. "When" blocks start things; "If", "Wait" and "Random" steer them; "Do" blocks make things happen.
(() => {
  const X = MAKER, ST = X.ST, esc = U.esc, { fld, inp, sel, rng, chk, btn, box } = X;
  const M = () => ST.D.m, W = 224, PORT0 = 22, PORTD = 28;
  const FC = ST.fc = { x: 40, y: 30, z: 1, sel: null, edge: null, undo: [], tmp: null, menu: null, ideas: false };
  const KINDS = { trigger: ['When', 'Starts a chain when something happens'], check: ['If', 'Chooses a path: yes or no'], do: ['Do', 'Makes something happen'], wait: ['Wait', 'Pauses, then goes on'], random: ['Random', 'Picks one path by chance'] };
  const WHEN = [['start', 'The game starts'], ['dayStart', 'A new day begins'], ['dayEnd', 'A day ends'], ['shopOpen', 'The shop opens'], ['shopClose', 'The shop closes'], ['hour', 'A new hour starts'], ['packOpened', 'A pack is opened'], ['sale', 'A customer pays'], ['customerEnter', 'A shopper walks in'], ['levelUp', 'The shop levels up']];
  const TESTS = [['level', 'Shop level is\u2026'], ['money', 'Money is\u2026'], ['day', 'The day number is\u2026'], ['everyDays', 'It is every N days'], ['chance', 'A random chance (%)'], ['var', 'A counter is\u2026'], ['owns', 'I own cards\u2026'], ['packs', 'Packs opened is\u2026'], ['hour', 'The hour is\u2026'], ['weekend', 'It is the weekend'], ['season', 'The season is\u2026'], ['reputation', 'Reputation is\u2026'], ['shopOpen', 'The shop is open']];
  const OPS = [['>=', 'at least'], ['<=', 'at most'], ['=', 'exactly'], ['>', 'more than'], ['<', 'less than']];
  const ACTS = [['toast', 'Show a message'], ['money', 'Give or take money'], ['xp', 'Give shop experience'], ['giveCard', 'Give a card'], ['giveFigure', 'Give a figure'], ['givePacks', 'Give packs'], ['setVar', 'Change a counter'], ['spawn', 'Send shoppers in'], ['hype', 'Make a show hot'], ['sound', 'Play a sound'], ['trophy', 'Award a trophy'], ['shop', 'Open or close the shop'], ['event', 'Start a special day']];
  const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
  const GAME_SOUNDS = ['door', 'register', 'coin', 'buy', 'levelup', 'happy', 'angry', 'truck', 'flip', 'tear', 'legendary', 'boom', 'error'];
  const SOUND_NAMES = { door: 'Door chime', register: 'Cash register', coin: 'Coin', buy: 'Buy', levelup: 'Level-up jingle', happy: 'Happy', angry: 'Angry', truck: 'Delivery truck', flip: 'Card flip', tear: 'Pack tear', legendary: 'Rare fanfare', boom: 'Fireworks', error: 'Error' };
  const flow = () => { const m = M(); if (!m.flow || !Array.isArray(m.flow.nodes)) m.flow = { nodes: [], edges: [] }; if (!Array.isArray(m.flow.edges)) m.flow.edges = []; return m.flow; };
  const node = id => flow().nodes.find(n => n.id === id), idx = id => flow().nodes.findIndex(n => n.id === id);
  const ports = n => n.kind === 'check' ? [['yes', 'Yes'], ['no', 'No']] : n.kind === 'random' ? (n.weights || [1, 1]).map((_, i) => ['b' + i, String.fromCharCode(65 + i)]) : [['out', '']];
  const pb = n => ports(n).length > 1 ? 46 : PORT0;
  const nodeH = n => Math.max(54, pb(n) + (ports(n).length - 1) * PORTD + 24);
  const portY = (n, p) => n.y + pb(n) + Math.max(0, ports(n).findIndex(q => q[0] === p)) * PORTD;
  const showName = r => { if (!r || r === 'any') return 'any show'; const f = (M().franchises || []).find(x => x.id === r); if (f) return f.name; const g = DB.FRkey[r]; return g ? g.name : r; };
  const rarName = r => { const i = MODCORE.rarityOf(r); return i >= 0 ? RAR[i].name : String(r); };
  const packName = r => { const f = (M().franchises || []).find(x => x.id === r); if (f) return (f.pack && f.pack.name) || f.name + ' Booster'; const p = (M().packs || []).find(x => x.id === r); if (p) return p.name; const g = DB.FRkey[r]; if (g) return g.name + ' Booster'; return ({ mix: 'Anime Mix Booster', premium: 'Premium Collector Pack', legends: 'Legends Vault Pack', mythic: 'Mythic Relic Pack' })[r] || r || 'a pack'; };
  const shopperName = k => { const c = (M().customers || []).find(x => x.id === k); if (c) return c.name; const b = X.BASE_SHOPPERS.find(x => x[0] === k); return b ? b[1] : k || 'shoppers'; };
  const money = v => (v < 0 ? '-$' : '$') + Math.abs(v).toLocaleString('en-US');

  // ----- what a block says on its face
  X.fcSummary = n => {
    const t = [];
    if (n.kind === 'trigger') {
      t.push((WHEN.find(w => w[0] === n.when) || [0, 'Pick when'])[1]);
      if (n.every) t.push('every ' + n.every + ' days'); if (n.day) t.push('on day ' + n.day); if (n.fromDay) t.push('from day ' + n.fromDay); if (n.when === 'hour' && n.hour != null) t.push('at ' + n.hour + ':00'); if (n.rarityAtLeast != null) t.push('a card of ' + rarName(n.rarityAtLeast) + '+'); if (n.franchise && n.franchise !== 'any') t.push('from ' + showName(n.franchise)); if (n.character) t.push(n.character); if (n.totalAtLeast) t.push('paying ' + money(n.totalAtLeast) + '+'); if (n.customer) t.push(shopperName(n.customer)); if (n.levelAtLeast) t.push('level ' + n.levelAtLeast + '+'); if (n.chance != null) t.push(Math.round(n.chance * 100) + '% chance'); if (n.once) t.push('once'); if (n.cooldown) t.push('wait ' + n.cooldown + ' days between');
      return t[0] + (t.length > 1 ? ' \u00b7 ' + t.slice(1).join(', ') : '');
    }
    if (n.kind === 'check') {
      const op = (OPS.find(o => o[0] === (n.op || '>=')) || [0, ''])[1], v = n.value != null ? n.value : 0;
      switch (n.test) { case 'level': return `Shop level is ${op} ${v}`; case 'money': return `Money is ${op} ${money(v)}`; case 'day': return `Day is ${op} ${v}`; case 'everyDays': return `Every ${v} days`; case 'chance': return `${v}% chance`; case 'var': return `${n.name || 'counter'} is ${op} ${v}`; case 'owns': return `I own ${op} ${v} ${n.character || 'cards'}${n.franchise && n.franchise !== 'any' ? ' of ' + showName(n.franchise) : ''}${n.rarity != null ? ' (' + rarName(n.rarity) + '+)' : ''}`; case 'packs': return `Packs opened is ${op} ${v}`; case 'hour': return `The hour is ${op} ${v}`; case 'weekend': return 'It is the weekend'; case 'season': return `It is ${SEASONS[n.value] || 'a season'}`; case 'reputation': return `Reputation is ${op} ${v}`; case 'shopOpen': return 'The shop is open'; }
      return 'Pick a question';
    }
    if (n.kind === 'do') {
      switch (n.act) {
        case 'toast': return `Say \u201c${(n.text || '').slice(0, 60)}\u201d`; case 'money': return (n.amount < 0 ? 'Take ' : 'Give ') + money(Math.abs(n.amount || 0)); case 'xp': return `Give ${n.amount || 0} experience`;
        case 'giveCard': return `Give a ${n.rarity != null ? rarName(n.rarity) + ' ' : ''}card${n.character ? ' of ' + n.character : n.franchise && n.franchise !== 'any' ? ' of ' + showName(n.franchise) : ''}`;
        case 'giveFigure': return `Give a figure${n.character ? ' of ' + n.character : n.franchise && n.franchise !== 'any' ? ' of ' + showName(n.franchise) : ''}`;
        case 'givePacks': return `Give ${n.qty || 1} \u00d7 ${packName(n.pack)}`;
        case 'setVar': return `${({ set: 'Set', add: 'Add to', mul: 'Multiply' })[n.mode || 'set']} counter \u201c${n.name || '?'}\u201d ${n.mode === 'add' ? 'by' : n.mode === 'mul' ? 'by' : 'to'} ${n.value != null ? n.value : 0}`;
        case 'spawn': return `Send in ${n.count || 1} \u00d7 ${shopperName(n.customer)}`; case 'hype': return `${showName(n.franchise)} prices \u00d7${n.multiplier || 1} for ${n.days || 2} days`;
        case 'sound': return `Play: ${SOUND_NAMES[n.sound] || n.sound || '?'}`; case 'trophy': { const t = (M().trophies || []).find(x => x.id === n.trophy); return `Award trophy \u201c${t ? t.name : '?'}\u201d`; } case 'shop': return n.state === 'close' ? 'Close the shop' : 'Open the shop';
        case 'event': { const e = (M().events || []).find(x => x.id === n.event); return `Start special day \u201c${e ? e.name : '?'}\u201d`; }
      }
      return 'Pick what to do';
    }
    if (n.kind === 'wait') return `Wait ${n.value || 1} ${n.unit === 'hours' ? 'hour' : 'day'}${(n.value || 1) === 1 ? '' : 's'}, then go on`;
    if (n.kind === 'random') { const w = n.weights || [1, 1], s = w.reduce((a, b) => a + b, 0); return 'Pick one: ' + w.map((x, i) => `${String.fromCharCode(65 + i)} ${Math.round(x / s * 100)}%`).join(' \u00b7 '); }
    return '';
  };

  // ----- undo
  const snap = () => { FC.undo.push(JSON.stringify(flow())); if (FC.undo.length > 40) FC.undo.shift(); };
  X.acts.fcundo = () => { if (!FC.undo.length) return; M().flow = JSON.parse(FC.undo.pop()); FC.sel = FC.sel && node(FC.sel) ? FC.sel : null; FC.edge = null; X.touch(); X.fcDraw(); X.fcInspect(); };

  // ----- creating blocks
  const newId = () => { const ids = new Set(flow().nodes.map(n => n.id)); let i = flow().nodes.length + 1, id; do { id = 'b' + (i++).toString(36); } while (ids.has(id)); return id; };
  const DEF = { trigger: () => ({ when: 'dayStart' }), check: () => ({ test: 'level', op: '>=', value: 2 }), do: () => ({ act: 'toast', text: 'Hello!', tone: 'gold' }), wait: () => ({ value: 1, unit: 'days' }), random: () => ({ weights: [1, 1] }) };
  X.fcViewCenter = () => { const v = ST.root && ST.root.querySelector('.fcview'); const r = v ? v.getBoundingClientRect() : { width: 800, height: 500 }; return [(r.width / 2 - FC.x) / FC.z, (r.height / 2 - FC.y) / FC.z]; };
  const freePort = n => { const used = new Set(flow().edges.filter(e => e.from === n.id).map(e => e.port || 'out')); for (const [p] of ports(n)) if (!used.has(p)) return p; return ports(n)[0] ? ports(n)[0][0] : null; };
  X.fcAdd = (kind, at, from) => {
    snap(); const f = flow(), s = from || (FC.sel && node(FC.sel)), n = Object.assign({ id: newId(), kind }, DEF[kind]());
    if (at) { n.x = Math.round(at[0] - W / 2); n.y = Math.round(at[1] - 20); }
    else if (s && kind !== 'trigger') { n.x = (s.x || 0) + W + 70; n.y = s.y || 0; while (f.nodes.some(o => Math.abs(o.x - n.x) < 60 && Math.abs(o.y - n.y) < 70)) n.y += 90; }
    else { const c = X.fcViewCenter(); n.x = Math.round(c[0] - W / 2); n.y = Math.round(c[1] - 40); while (f.nodes.some(o => Math.abs(o.x - n.x) < 60 && Math.abs(o.y - n.y) < 60)) { n.x += 30; n.y += 30; } }
    f.nodes.push(n); FC.pop = n.id;
    if (kind !== 'trigger' && s && s.id !== n.id) { const p = from && from._port || freePort(s); if (p) { const ed = { from: s.id, port: p, to: n.id }; f.edges.push(ed); FC.fresh = ed; } }
    FC.sel = n.id; FC.edge = null; X.touch(); X.fcReveal(n); X.fcDraw(); X.fcInspect(); return n;
  };
  // keep a new block inside the visible canvas
  X.fcReveal = n => { const v = ST.root && ST.root.querySelector('.fcview'); if (!v) return; const r = v.getBoundingClientRect(), m = 30; const l = n.x * FC.z + FC.x, t = n.y * FC.z + FC.y, rr = l + (W + 20) * FC.z, bb = t + (nodeH(n) + 20) * FC.z; if (rr > r.width - m) FC.x -= rr - (r.width - m); if (l < m) FC.x += m - l; if (bb > r.height - m) FC.y -= bb - (r.height - m); if (t < m) FC.y += m - t; };
  X.acts.fcadd = t => { FC.menu = null; if (FC.ideas) { FC.ideas = false; X.fcPartial(); } X.fcAdd(t.dataset.kind); };
  X.acts.fcdel = () => { const id = FC.sel; if (!id) return; snap(); const f = flow(); f.nodes = f.nodes.filter(n => n.id !== id); f.edges = f.edges.filter(e => e.from !== id && e.to !== id); FC.sel = null; X.touch(); X.fcDraw(); X.fcInspect(); };
  X.acts.fcedgedel = () => { if (FC.edge == null) return; snap(); flow().edges.splice(FC.edge, 1); FC.edge = null; X.touch(); X.fcDraw(); };
  X.acts.fcfit = () => X.fcFit();
  X.acts.fczoom = t => { X.fcZoomBy(+t.dataset.d); };
  X.acts.fcideas = () => { FC.ideas = !FC.ideas; X.fcPartial(); };
  X.acts.fcidea = t => { FC.ideas = false; X.fcIdea(t.dataset.k); X.fcPartial(); };
  X.acts.fcclear = () => { if (ST.confirm !== 'fcclear') { ST.confirm = 'fcclear'; X.fcPartial(); setTimeout(() => { if (ST.confirm === 'fcclear') { ST.confirm = null; if (ST.step === 'flow') X.fcPartial(); } }, 4000); return; } snap(); M().flow = { nodes: [], edges: [] }; FC.sel = null; ST.confirm = null; X.touch(); X.fcPartial(); };
  X.acts.rwadd = () => { const n = node(FC.sel); if (n && n.weights.length < 4) { snap(); n.weights.push(1); X.touch(); X.fcDraw(); X.fcInspect(); } };
  X.acts.rwdel = t => { const n = node(FC.sel), i = +t.dataset.i; if (!n || n.weights.length <= 2) return; snap(); n.weights.splice(i, 1); const f = flow(); f.edges = f.edges.filter(e => !(e.from === n.id && e.port === 'b' + i)); f.edges.forEach(e => { if (e.from === n.id) { const k = +String(e.port).slice(1); if (k > i) e.port = 'b' + (k - 1); } }); X.touch(); X.fcDraw(); X.fcInspect(); };

  // ----- ideas that build a few blocks for you
  const IDEAS = [
    ['daily', 'A bonus every 5 days', 'Money and a message every fifth day.', (y, g) => [{ k: 'trigger', when: 'dayStart', every: 5, note: 'Daily bonus', x: 40, y }, { k: 'do', act: 'money', amount: 50, x: 330, y }, { k: 'do', act: 'toast', text: 'Day {day}: here is your bonus!', tone: 'gold', x: 620, y }]],
    ['welcome', 'A welcome gift', 'Two free packs when a new game starts.', (y, g) => [{ k: 'trigger', when: 'start', once: true, note: 'Welcome gift', x: 40, y }, { k: 'do', act: 'givePacks', pack: g.pack, qty: 2, x: 330, y }, { k: 'do', act: 'toast', text: 'Welcome! Two free packs are in your storage.', tone: 'gold', x: 620, y }]],
    ['rare', 'Celebrate a rare pull', 'A message and bonus experience when a rare card turns up.', (y, g) => [{ k: 'trigger', when: 'packOpened', rarityAtLeast: 6, note: 'Rare pull', x: 40, y }, { k: 'do', act: 'toast', text: 'Wow! You pulled {card}', tone: 'gold', x: 330, y }, { k: 'do', act: 'xp', amount: 25, x: 620, y }]],
    ['luck', 'Lucky or not', 'Each morning, 30% of the time a surprise happens.', (y, g) => [{ k: 'trigger', when: 'dayStart', note: 'Morning luck', x: 40, y }, { k: 'random', weights: [3, 7], x: 330, y }, { k: 'do', act: 'money', amount: 80, x: 620, y: y - 40 }, { k: 'do', act: 'toast', text: 'A lucky morning! +$80', tone: 'gold', x: 910, y: y - 40 }], [[0, 'out', 1], [1, 'b0', 2], [2, 'out', 3]]],
    ['owls', 'Late-night crowd', 'At 8 pm a group of shoppers comes in.', (y, g) => [{ k: 'trigger', when: 'hour', hour: 20, note: 'Night crowd', x: 40, y }, { k: 'do', act: 'spawn', customer: g.customer, count: 3, x: 330, y }, { k: 'do', act: 'toast', text: 'A crowd arrives for the night!', x: 620, y }]],
    ['counter', 'Reward after 3 days', 'Counts the days and gives a reward on the third.', (y, g) => [{ k: 'trigger', when: 'dayStart', note: 'Count days', x: 40, y }, { k: 'do', act: 'setVar', name: 'days', mode: 'add', value: 1, x: 330, y }, { k: 'check', test: 'var', name: 'days', op: '>=', value: 3, x: 620, y }, { k: 'do', act: 'money', amount: 200, x: 910, y: y - 30 }, { k: 'do', act: 'setVar', name: 'days', mode: 'set', value: 0, x: 1200, y: y - 30 }], [[0, 'out', 1], [1, 'out', 2], [2, 'yes', 3], [3, 'out', 4]]],
  ];
  X.fcIdea = key => {
    const d = IDEAS.find(i => i[0] === key); if (!d) return; snap(); const f = flow(), m = M(); const y = f.nodes.length ? Math.max(...f.nodes.map(n => (n.y || 0) + 110)) + 40 : 60;
    const g = { pack: (m.franchises[0] && m.franchises[0].id) || 'mix', customer: (m.customers && m.customers[0] && m.customers[0].id) || 'tcg' }; const specs = d[3](y, g), ids = [];
    specs.forEach(s => { const n = Object.assign({ id: newId(), kind: s.k }, s); delete n.k; f.nodes.push(n); ids.push(n.id); });
    const links = d[4] || specs.slice(1).map((_, i) => [i, 'out', i + 1]); for (const [a, p, b] of links) if (b != null) f.edges.push({ from: ids[a], port: p, to: ids[b] });
    FC.sel = ids[0]; X.touch(); X.fcFit(); X.fcInspect();
  };

  // ----- layout for blocks that have no place yet
  X.fcLayout = () => {
    const f = flow(); const need = f.nodes.filter(n => typeof n.x !== 'number' || typeof n.y !== 'number'); if (!need.length) return;
    const depth = new Map(), out = new Map(); for (const e of f.edges) (out.get(e.from) || out.set(e.from, []).get(e.from)).push(e.to);
    const q = f.nodes.filter(n => n.kind === 'trigger').map(n => [n.id, 0]); const seen = new Set(); while (q.length) { const [id, d] = q.shift(); if (seen.has(id)) continue; seen.add(id); depth.set(id, d); for (const to of out.get(id) || []) q.push([to, d + 1]); }
    const rows = new Map(); let free = 0;
    for (const n of f.nodes) { if (typeof n.x === 'number') continue; const d = depth.has(n.id) ? depth.get(n.id) : 0, r = rows.get(d) || 0; rows.set(d, r + 1); n.x = 40 + d * (W + 70); n.y = 40 + r * 120 + (depth.has(n.id) ? 0 : 0); }
  };

  // ===== the step =====
  X.order.push('flow'); X.steps.flow = {
    label: 'Flowchart', full: true, title: 'Flowchart',
    html() {
      FC.ideas = !!FC.ideas; X.fcLayout(); const f = flow(), none = !f.nodes.length;
      return `<div class="fcbar"><div class="fcpal"><span class="fcpl0">Add a block</span>${Object.entries(KINDS).map(([k, [n, d]]) => `<button class="fcadd k-${k}" data-a="fcadd" data-kind="${k}" title="${esc(d)}"><i></i>${n}</button>`).join('')}</div>
        <div class="fcpal"><button class="btn ghost" data-a="fcideas">Start from an idea <span class="fccv"></span></button>${FC.ideas ? `<div class="fcideas">${IDEAS.map(i => `<button data-a="fcidea" data-k="${i[0]}"><b>${esc(i[1])}</b><span>${esc(i[2])}</span></button>`).join('')}</div>` : ''}
          <button class="btn ghost" data-a="fcundo" ${FC.undo.length ? '' : 'disabled'} title="Undo (Ctrl+Z)">Undo</button><button class="btn ghost" data-a="fcfit">Fit</button><button class="btn ghost sq" data-a="fczoom" data-d="1.25" title="Zoom in">+</button><button class="btn ghost sq" data-a="fczoom" data-d="0.8" title="Zoom out">\u2212</button>${f.nodes.length ? (ST.confirm === 'fcclear' ? '<button class="btn danger" data-a="fcclear">Click again to clear</button>' : '<button class="btn ghost" data-a="fcclear">Clear all</button>') : ''}</div></div>
        <div class="fcwrap"><div class="fcview"><div class="fcworld"><svg class="fcsvg" width="1" height="1"></svg><div class="fcnodes"></div></div>${none ? `<div class="fchint"><b>Your flowchart is empty</b><br>Press <b>When</b> above to place the first block, then add <b>Do</b> blocks and drag from the dot on a block\u2019s right edge to the next one.<br><span>Or pick <b>Start from an idea</b>.</span></div>` : ''}<div class="fcpop"></div></div>
        <aside class="fcside"></aside></div>`;
    },
    after() { X.fcMount(); },
  };
  X.fcPartial = () => { // redraw only the toolbar's state and the canvas, never the whole window
    const bar = ST.root.querySelector('.fcbar'); if (!bar) return X.render(); const tmp = document.createElement('div'); tmp.innerHTML = X.steps.flow.html(); bar.replaceWith(tmp.querySelector('.fcbar')); X.fcDraw(); X.fcInspect();
  };

  // ----- drawing
  const faceHtml = n => { const [kn] = KINDS[n.kind] || ['?'], ps = ports(n);
    return `<div class="fcn k-${n.kind} ${FC.sel === n.id ? 'sel' : ''} ${FC.pop === n.id ? 'pop' : ''}" data-id="${n.id}" style="left:${n.x}px;top:${n.y}px;width:${W}px;min-height:${nodeH(n)}px">
      <div class="fch"><i></i><b>${kn}</b>${n.note ? `<span class="fcnote">${esc(n.note)}</span>` : ''}<button class="fcx" data-fc="del" title="Delete this block">\u00d7</button></div>
      <div class="fcb">${esc(X.fcSummary(n))}</div>
      ${n.kind === 'trigger' ? '' : '<span class="fcin" title="Drop an arrow here"></span>'}
      ${ps.map(([p, l], i) => `<span class="fcout" data-port="${p}" style="top:${pb(n) + i * PORTD - 7}px" title="Drag from here to another block"></span>${l ? `<span class="fcpl" style="top:${pb(n) + i * PORTD - 8}px">${l}</span>` : ''}`).join('')}</div>`; };
  const edgePath = (a, b, p) => {
    const x1 = a.x + W + 8, y1 = portY(a, p), x2 = b.x - 8, y2 = b.y + PORT0, R = 12;
    if (x2 - x1 >= 36) { const mx = Math.round((x1 + x2) / 2); if (Math.abs(y2 - y1) < 2) return `M${x1},${y1} L${x2},${y2}`; const d = y2 > y1 ? 1 : -1, r = Math.min(R, Math.abs(y2 - y1) / 2, (x2 - x1) / 4); return `M${x1},${y1} L${mx - r},${y1} Q${mx},${y1} ${mx},${y1 + d * r} L${mx},${y2 - d * r} Q${mx},${y2} ${mx + r},${y2} L${x2},${y2}`; }
    // going backwards: loop under both blocks
    const yb = Math.max(a.y + nodeH(a), b.y + nodeH(b)) + 34, xo = x1 + 26, xi = x2 - 26;
    return `M${x1},${y1} L${xo - R},${y1} Q${xo},${y1} ${xo},${y1 + R} L${xo},${yb - R} Q${xo},${yb} ${xo - R},${yb} L${xi + R},${yb} Q${xi},${yb} ${xi},${yb - R} L${xi},${y2 + R} Q${xi},${y2} ${xi + R},${y2} L${x2},${y2}`;
  };
  X.fcDraw = () => {
    const v = ST.root && ST.root.querySelector('.fcview'); if (!v) return; const f = flow(), w = v.querySelector('.fcworld');
    w.style.transform = `translate(${FC.x}px,${FC.y}px) scale(${FC.z})`;
    v.querySelector('.fcnodes').innerHTML = f.nodes.map(faceHtml).join('');
    FC.pop = null; X.fcEdges(); const h = v.querySelector('.fchint'); if (h) h.style.display = f.nodes.length ? 'none' : '';
  };
  X.fcEdges = () => {
    const v = ST.root && ST.root.querySelector('.fcview'); if (!v) return; const f = flow(), by = new Map(f.nodes.map(n => [n.id, n])); let h = '';
    f.edges.forEach((e, i) => { const a = by.get(e.from), b = by.get(e.to); if (!a || !b) return; const d = edgePath(a, b, e.port || 'out'), on = FC.edge === i, k = e.port === 'yes' ? 'yes' : e.port === 'no' ? 'no' : 'n', col = k === 'yes' ? '#16a34a' : k === 'no' ? '#dc2626' : '#2c4a5c';
      h += `<path class="fce ${on ? 'sel' : ''} ${FC.fresh === e ? 'fresh' : ''}" d="${d}" style="stroke:${col}" marker-end="url(#fca-${k})"/><path class="fchit" d="${d}" data-e="${i}"/>`;
      if (on) { const mx = Math.max(a.x + W + 20, (a.x + W + b.x) / 2), my = (portY(a, e.port || 'out') + b.y + PORT0) / 2; h += `<g class="fcxg" data-e="${i}" transform="translate(${mx},${my})"><circle r="11"/><path d="M-4,-4L4,4M4,-4L-4,4"/></g>`; } });
    if (FC.tmp) h += `<path class="fce tmp" d="${FC.tmp.d || ''}" marker-end="url(#fca-n)"/>`;
    const defs = ['n:#2c4a5c', 'yes:#16a34a', 'no:#dc2626'].map(q => { const [k, c] = q.split(':'); return `<marker id="fca-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="${c}"/></marker>`; }).join('');
    const s = v.querySelector('.fcsvg'); s.innerHTML = `<defs>${defs}</defs>` + h; for (const p of s.querySelectorAll('.fce.fresh')) p.style.setProperty('--len', p.getTotalLength() + 4); if (FC.fresh) { const fe = FC.fresh; setTimeout(() => { if (FC.fresh === fe) { FC.fresh = null; const el = ST.root && ST.root.querySelector('.fce.fresh'); if (el) el.classList.remove('fresh'); } }, 600); }
  };
  X.fcRefreshNode = id => { const n = node(id), el = ST.root.querySelector(`.fcn[data-id="${id}"]`); if (!n || !el) return; const tmp = document.createElement('div'); tmp.innerHTML = faceHtml(n); el.replaceWith(tmp.firstChild); X.fcEdges(); };
  X.fcFit = () => { const v = ST.root.querySelector('.fcview'), f = flow(); if (!v || !f.nodes.length) { FC.x = 40; FC.y = 30; FC.z = 1; return X.fcDraw(); } const r = v.getBoundingClientRect(); const x0 = Math.min(...f.nodes.map(n => n.x)), y0 = Math.min(...f.nodes.map(n => n.y)), x1 = Math.max(...f.nodes.map(n => n.x + W)), y1 = Math.max(...f.nodes.map(n => n.y + nodeH(n))); const z = Math.max(0.3, Math.min(1.0, Math.min((r.width - 60) / (x1 - x0), (r.height - 60) / (y1 - y0)))); FC.z = z; FC.x = (r.width - (x1 - x0) * z) / 2 - x0 * z; FC.y = Math.max(20, (r.height - (y1 - y0) * z) / 2 - y0 * z); if (x1 - x0 > (r.width - 60) / 0.62) { FC.z = z = Math.max(z, 0.62); FC.x = 30 - x0 * z; FC.y = 30 - y0 * z; } X.fcDraw(); };
  X.fcZoomBy = (k, cx, cy) => { const v = ST.root.querySelector('.fcview'), r = v.getBoundingClientRect(); const px = cx != null ? cx - r.left : r.width / 2, py = cy != null ? cy - r.top : r.height / 2; const z = Math.max(0.25, Math.min(1.8, FC.z * k)); const wx = (px - FC.x) / FC.z, wy = (py - FC.y) / FC.z; FC.z = z; FC.x = px - wx * z; FC.y = py - wy * z; X.fcDraw(); };

  // ----- pointer: pan, drag blocks, draw arrows
  // clicking anywhere else closes the ideas menu
  document.addEventListener('pointerdown', e => { if (FC.ideas && ST.root && !e.target.closest('.fcideas') && !e.target.closest('[data-a="fcideas"]')) { FC.ideas = false; if (ST.step === 'flow') X.fcPartial(); } }, true);
  X.fcMount = () => {
    const v = ST.root.querySelector('.fcview'); if (!v) return; if (FC.fitNext) { FC.fitNext = false; X.fcFit(); } else X.fcDraw(); X.fcInspect();
    const toWorld = (cx, cy) => { const r = v.getBoundingClientRect(); return [(cx - r.left - FC.x) / FC.z, (cy - r.top - FC.y) / FC.z]; };
    let drag = null;
    v.addEventListener('pointerdown', e => {
      if (e.button != null && e.button > 0) return; const pop = e.target.closest('.fcpop'); if (pop) return;
      FC.menu = null; v.querySelector('.fcpop').style.display = 'none';
      const port = e.target.closest('.fcout'), nd = e.target.closest('.fcn'), eh = e.target.closest('.fchit'), xg = e.target.closest('.fcxg');
      if (xg) { X.acts.fcedgedel(); return; }
      if (e.target.closest('.fcx')) { FC.sel = nd.dataset.id; X.acts.fcdel(); return; }
      v.setPointerCapture(e.pointerId);
      if (port && nd) { const n = node(nd.dataset.id); snap(); FC.undo.pop(); drag = { t: 'link', from: n, port: port.dataset.port, moved: false }; FC.tmp = { d: '' }; e.preventDefault(); return; }
      if (nd) { const n = node(nd.dataset.id); FC.sel = n.id; FC.edge = null; nd.classList.remove('ping'); void nd.offsetWidth; nd.classList.add('ping'); drag = { t: 'move', n, sx: e.clientX, sy: e.clientY, ox: n.x, oy: n.y, moved: false, saved: false }; v.querySelectorAll('.fcn.sel').forEach(x => x.classList.remove('sel')); nd.classList.add('sel'); X.fcInspect(); X.fcEdges(); return; }
      if (eh) { FC.edge = +eh.dataset.e; FC.sel = null; X.fcDraw(); X.fcInspect(); drag = null; return; }
      drag = { t: 'pan', sx: e.clientX, sy: e.clientY, ox: FC.x, oy: FC.y, moved: false };
    });
    v.addEventListener('pointermove', e => {
      if (!drag) return; const dx = e.clientX - drag.sx, dy = e.clientY - (drag.sy != null ? drag.sy : 0);
      if (drag.t === 'pan') { if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; FC.x = drag.ox + dx; FC.y = drag.oy + dy; v.querySelector('.fcworld').style.transform = `translate(${FC.x}px,${FC.y}px) scale(${FC.z})`; }
      else if (drag.t === 'move') { if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return; if (!drag.saved) { snap(); drag.saved = true; } drag.moved = true; drag.n.x = Math.round(drag.ox + dx / FC.z); drag.n.y = Math.round(drag.oy + dy / FC.z); const el = v.querySelector(`.fcn[data-id="${drag.n.id}"]`); if (el) { el.style.left = drag.n.x + 'px'; el.style.top = drag.n.y + 'px'; } X.fcEdges(); }
      else if (drag.t === 'link') { drag.moved = true; const [wx, wy] = toWorld(e.clientX, e.clientY), a = drag.from, x1 = a.x + W, y1 = portY(a, drag.port), dd = Math.max(50, Math.abs(wx - x1) / 2); FC.tmp.d = `M${x1},${y1} C${x1 + dd},${y1} ${wx - dd},${wy} ${wx},${wy}`; const t = document.elementFromPoint(e.clientX, e.clientY), tn = t && t.closest && t.closest('.fcn'); v.querySelectorAll('.fcn.drop').forEach(x => x.classList.remove('drop')); if (tn && tn.dataset.id !== a.id && !tn.classList.contains('k-trigger')) tn.classList.add('drop'); X.fcEdges(); }
    });
    const up = e => {
      if (!drag) return; const d = drag; drag = null;
      if (d.t === 'move' && d.moved) { X.touch(); }
      if (d.t === 'pan' && !d.moved) { FC.sel = null; FC.edge = null; X.fcDraw(); X.fcInspect(); }
      if (d.t === 'link') {
        FC.tmp = null; v.querySelectorAll('.fcn.drop').forEach(x => x.classList.remove('drop')); const t = document.elementFromPoint(e.clientX, e.clientY), tn = t && t.closest && t.closest('.fcn'), f = flow();
        if (tn && tn.dataset.id !== d.from.id && !tn.classList.contains('k-trigger')) { const ex = f.edges.some(q => q.from === d.from.id && (q.port || 'out') === d.port && q.to === tn.dataset.id); if (!ex) { snap(); const ed = { from: d.from.id, port: d.port, to: tn.dataset.id }; f.edges.push(ed); FC.fresh = ed; X.touch(); } X.fcEdges(); }
        else if (d.moved) { // let go on empty space: offer to make a block right there
          const [wx, wy] = toWorld(e.clientX, e.clientY), r = v.getBoundingClientRect(); FC.menu = { from: d.from, port: d.port, at: [wx, wy] }; const pop = v.querySelector('.fcpop'); pop.innerHTML = `<div class="fcpoph">Add a block here</div>${['do', 'check', 'wait', 'random'].map(k => `<button data-a="fcpopadd" data-kind="${k}"><i class="k-${k}"></i>${KINDS[k][0]}<span>${KINDS[k][1]}</span></button>`).join('')}`; pop.style.left = Math.min(r.width - 230, Math.max(6, e.clientX - r.left)) + 'px'; pop.style.top = Math.min(r.height - 200, Math.max(6, e.clientY - r.top)) + 'px'; pop.style.display = 'block'; X.fcEdges();
        } else X.fcEdges();
      }
    };
    v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
    v.addEventListener('wheel', e => { e.preventDefault(); X.fcZoomBy(e.deltaY < 0 ? 1.12 : 0.89, e.clientX, e.clientY); }, { passive: false });
  };
  X.acts.fcpopadd = t => { const m = FC.menu; FC.menu = null; const pop = ST.root.querySelector('.fcpop'); if (pop) pop.style.display = 'none'; if (!m) return; X.fcAdd(t.dataset.kind, m.at, Object.assign({}, m.from, { _port: m.port })); };
  // keyboard: Delete removes the chosen block or arrow, Ctrl+Z undoes
  window.addEventListener('keydown', e => {
    if (!ST.root || ST.step !== 'flow' || ST.crop) return; const tag = (e.target.tagName || '').toLowerCase(); if (['input', 'textarea', 'select'].includes(tag)) return;
    if ((e.key === 'Delete' || e.key === 'Backspace')) { if (FC.edge != null) { e.preventDefault(); X.acts.fcedgedel(); } else if (FC.sel) { e.preventDefault(); X.acts.fcdel(); } }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); X.acts.fcundo(); }
  });

  // ===== the inspector: the form for the chosen block =====
  const optInt = (path, v, label, ph, o = {}) => fld(label, inp(path, v, Object.assign({ type: 'number', k: 'int', opt: true, min: 1, ph }, o)));
  const hourSel = (path, v, anyLabel) => sel(path, v == null ? '' : v, [['', anyLabel], ...Array.from({ length: 24 }, (_, i) => [i, `${i}:00`])], { k: 'int', opt: true });
  const pct = (path, v, label) => fld(label, inp(path, v != null ? Math.round(v * 100) : '', { type: 'number', k: 'pct', opt: true, min: 1, hi: 100, ph: 'always' }));
  const shopSel = (path, val, o = {}) => `<select class="mmi" data-b="${path}" data-k="text" data-opt="1" ${o.r ? 'data-r="1"' : ''}>${X.frGroups(val, { anyLabel: o.any || 'Any show' })}</select>`;
  const packOptions = val => { const m = M(); return `<optgroup label="This mod">${(m.franchises || []).map(f => `<option value="${esc(f.id)}" ${val === f.id ? 'selected' : ''}>${esc((f.pack && f.pack.name) || f.name + ' Booster')}</option>`).join('')}${(m.packs || []).map(p => `<option value="${esc(p.id)}" ${val === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</optgroup><optgroup label="The game">${[['mix', 'Anime Mix Booster'], ['premium', 'Premium Collector Pack'], ['legends', 'Legends Vault Pack'], ['mythic', 'Mythic Relic Pack']].map(([v, t]) => `<option value="${v}" ${val === v ? 'selected' : ''}>${t}</option>`).join('')}${DB.FR.filter(f => f.feat && !f.mod).map(f => `<option value="${f.key}" ${val === f.key ? 'selected' : ''}>${esc(f.name)} Booster</option>`).join('')}</optgroup>`; };
  const shopperOptions = val => { const m = M(); return `${(m.customers || []).length ? `<optgroup label="This mod">${m.customers.map(c => `<option value="${esc(c.id)}" ${val === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</optgroup>` : ''}<optgroup label="The game">${X.BASE_SHOPPERS.map(([k, n]) => `<option value="${k}" ${val === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>`; };
  X.fcInspect = () => {
    const side = ST.root && ST.root.querySelector('.fcside'); if (!side) return; const n = node(FC.sel), f = flow();
    if (FC.edge != null && f.edges[FC.edge]) { side.innerHTML = `<div class="fcsh"><b>Arrow</b></div><p class="mmhint">An arrow decides what runs next. Click the \u00d7 on the arrow, or press the button, to remove it.</p><button class="btn danger" data-a="fcedgedel">Remove this arrow</button>`; return; }
    if (!n) { side.innerHTML = `<div class="fcsh"><b>How it works</b></div><ol class="fchow"><li><b>When</b> blocks start things: a new day, a sale, a pack opened\u2026</li><li><b>Do</b> blocks make something happen: money, a message, a gift, shoppers\u2026</li><li><b>If</b>, <b>Wait</b> and <b>Random</b> steer the chain.</li><li>Drag from the <span class="fcdot"></span> dot on a block\u2019s right edge onto the next block. Let go on empty space to make a new block there.</li></ol><p class="mmhint">Click a block to change its settings. Drag blocks by their top bar. Scroll to zoom, drag the background to move around. Press Delete to remove the chosen block.</p>`; return; }
    const i = idx(n.id), b = `flow.nodes.${i}`; let h = `<div class="fcsh k-${n.kind}"><i></i><b>${KINDS[n.kind][0]} block</b><button class="btn danger sm" data-a="fcdel">Delete</button></div>`;
    if (n.kind === 'trigger') {
      h += fld('Name (just for you)', inp(b + '.note', n.note, { opt: true, max: 40, ph: 'Daily bonus' })) + fld('This starts when\u2026', sel(b + '.when', n.when, WHEN, { r: 1 }));
      const w = n.when;
      if (w === 'dayStart' || w === 'dayEnd') h += optInt(b + '.every', n.every, 'Every how many days?', 'every day') + optInt(b + '.day', n.day, 'Only on day', 'any day') + optInt(b + '.fromDay', n.fromDay, 'Not before day', '1');
      if (w === 'hour') h += fld('At which hour?', hourSel(b + '.hour', n.hour, 'Every hour'));
      if (w === 'packOpened') h += fld('Pack has a card at least', sel(b + '.rarityAtLeast', n.rarityAtLeast == null ? '' : MODCORE.rarityOf(n.rarityAtLeast), X.rarOpts(true, 'Any card'), { opt: true, k: 'int' })) + fld('From this show', shopSel(b + '.franchise', n.franchise, { r: 1 })) + fld('Of this character', X.charSel(b + '.character', n.franchise, n.character));
      if (w === 'sale') h += fld('Customer pays at least ($)', inp(b + '.totalAtLeast', n.totalAtLeast, { type: 'number', k: 'num', opt: true, min: 0, ph: 'any amount' }));
      if (w === 'customerEnter') h += fld('Which shoppers?', `<select class="mmi" data-b="${b}.customer" data-k="text" data-opt="1"><option value="">Any shopper</option>${shopperOptions(n.customer)}</select>`);
      h += `<details class="mmadv" ${n.levelAtLeast || n.chance != null || n.cooldown || n.once ? 'open' : ''}><summary>More conditions</summary>${optInt(b + '.levelAtLeast', n.levelAtLeast, 'Only if shop level is at least', 'any level', { hi: 13 })}${pct(b + '.chance', n.chance, 'Chance it happens (%)')}${optInt(b + '.cooldown', n.cooldown, 'Wait at least this many days between times', 'no waiting')}${chk(b + '.once', n.once, 'Only ever once per save')}</details>`;
      h += `<p class="mmhint">Draw an arrow from this block\u2019s dot to the first thing that should happen.</p>`;
    } else if (n.kind === 'check') {
      h += fld('Question', sel(b + '.test', n.test, TESTS, { r: 1 }));
      const t = n.test, num = ['level', 'money', 'day', 'everyDays', 'packs', 'hour', 'reputation', 'var', 'owns'].includes(t);
      if (t === 'var') h += fld('Counter name', inp(b + '.name', n.name, { max: 24, ph: 'visits' }), 'You change counters with a "Change a counter" Do block.');
      if (t === 'owns') h += fld('From this show', shopSel(b + '.franchise', n.franchise, { r: 1 })) + fld('Of this character', X.charSel(b + '.character', n.franchise, n.character)) + fld('Card at least', sel(b + '.rarity', n.rarity == null ? '' : MODCORE.rarityOf(n.rarity), X.rarOpts(true, 'Any card'), { opt: true, k: 'int' }));
      if (['level', 'money', 'day', 'packs', 'hour', 'reputation', 'var', 'owns'].includes(t)) h += fld('Is\u2026', sel(b + '.op', n.op || '>=', OPS));
      if (t === 'season') h += fld('Season', sel(b + '.value', n.value == null ? 0 : n.value, SEASONS.map((s, k) => [k, s]), { k: 'int' }));
      else if (t === 'chance') h += fld('Chance (%)', inp(b + '.value', n.value, { type: 'number', k: 'num', min: 0, hi: 100, ph: '25' }));
      else if (num) h += fld(t === 'everyDays' ? 'Every how many days' : t === 'owns' ? 'How many' : 'Number', inp(b + '.value', n.value, { type: 'number', k: 'num', min: 0 }));
      h += `<p class="mmhint">This block has two arrows: <b class="good">Yes</b> (top) when it is true, <b class="bad">No</b> (bottom) when it is not.</p>`;
    } else if (n.kind === 'do') {
      h += fld('What happens', sel(b + '.act', n.act, ACTS, { r: 1 })); const a = n.act;
      if (a === 'toast') h += fld('Message', X.area(b + '.text', n.text, { rows: 3, max: 160 }), 'You can put {day}, {level}, {money}, {total} (a sale), {card} (a card), {customer} or the name of one of your counters in {braces}.') + fld('Colour', sel(b + '.tone', n.tone || '', [['', 'Normal'], ['good', 'Good (green)'], ['bad', 'Bad (red)'], ['gold', 'Special (gold)']], { opt: true }));
      else if (a === 'money') h += fld('Amount ($)', inp(b + '.amount', n.amount, { type: 'number', k: 'num', step: '1' }), 'A negative number takes money away.');
      else if (a === 'xp') h += fld('Experience', inp(b + '.amount', n.amount, { type: 'number', k: 'num', min: 1 }));
      else if (a === 'giveCard' || a === 'giveFigure') h += fld('From this show', shopSel(b + '.franchise', n.franchise, { r: 1 })) + fld('Of this character', X.charSel(b + '.character', n.franchise, n.character)) + fld('Rarity', sel(b + '.rarity', n.rarity == null ? '' : MODCORE.rarityOf(n.rarity), X.rarOpts(true, 'Any'), { opt: true, k: 'int' }));
      else if (a === 'givePacks') h += fld('Which pack', `<select class="mmi" data-b="${b}.pack" data-k="text">${packOptions(n.pack)}</select>`) + fld('How many', inp(b + '.qty', n.qty, { type: 'number', k: 'int', min: 1, hi: 50 }));
      else if (a === 'setVar') h += fld('Counter name', inp(b + '.name', n.name, { max: 24, ph: 'visits' })) + fld('What to do', sel(b + '.mode', n.mode || 'set', [['set', 'Set it to'], ['add', 'Add'], ['mul', 'Multiply by']])) + fld('Number', inp(b + '.value', n.value, { type: 'number', k: 'num' }));
      else if (a === 'spawn') h += fld('Which shoppers', `<select class="mmi" data-b="${b}.customer" data-k="text">${shopperOptions(n.customer)}</select>`) + fld('How many', inp(b + '.count', n.count, { type: 'number', k: 'int', min: 1, hi: 12 }), 'They only come while the shop is open.');
      else if (a === 'hype') h += fld('Which show', shopSel(b + '.franchise', n.franchise, { any: 'A random show' })) + fld('Prices', rng(b + '.multiplier', n.multiplier != null ? n.multiplier : 1.3, 0.5, 2, 0.05, { def: 1.3, fmt: 'x' })) + fld('For how many days', inp(b + '.days', n.days || 2, { type: 'number', k: 'int', min: 1, hi: 5 }));
      else if (a === 'sound') h += fld('Which sound', sel(b + '.sound', n.sound, [['', 'Choose\u2026'], ...GAME_SOUNDS.map(s => [s, SOUND_NAMES[s]])]));
      else if (a === 'trophy') { const ts = M().trophies || []; h += ts.length ? fld('Which trophy', sel(b + '.trophy', n.trophy || '', [['', 'Choose\u2026'], ...ts.map(t => [t.id, t.name])])) : '<p class="mmhint">Make a trophy in the Trophies step first.</p>'; }
      else if (a === 'event') { const es = M().events || []; h += es.length ? fld('Which special day', sel(b + '.event', n.event || '', [['', 'Choose\u2026'], ...es.map(t => [t.id, t.name])])) : '<p class="mmhint">Make a special day in the Special days step first.</p>'; }
      else if (a === 'shop') h += fld('Do what', sel(b + '.state', n.state || 'open', [['open', 'Open the shop'], ['close', 'Close the shop']]));
    } else if (n.kind === 'wait') {
      h += `<div class="mm2">${fld('How long', inp(b + '.value', n.value, { type: 'number', k: 'int', min: 1, hi: 365 }))}${fld('In', sel(b + '.unit', n.unit || 'days', [['days', 'days'], ['hours', 'hours']]))}</div><p class="mmhint">The rest of the chain waits, even if the game is closed and opened again.</p>`;
    } else if (n.kind === 'random') {
      const w = n.weights || [1, 1], s = w.reduce((q, r) => q + r, 0);
      h += `<p class="mmhint">Each way gets a share. Bigger numbers happen more often.</p>${w.map((x, k) => `<div class="mmrw"><b>${String.fromCharCode(65 + k)}</b>${inp(`${b}.weights.${k}`, x, { type: 'number', k: 'num', min: 1, hi: 1000, w: '90px' })}<span class="mmhint">${Math.round(x / s * 100)}%</span>${w.length > 2 ? `<button class="btn ghost sm" data-a="rwdel" data-i="${k}" title="Remove">\u00d7</button>` : ''}</div>`).join('')}${w.length < 4 ? btn('rwadd', '+ Another way') : ''}`;
    }
    side.innerHTML = h;
  };
  const DEFACT = { toast: { text: 'Hello!', tone: 'gold' }, money: { amount: 50 }, xp: { amount: 20 }, giveCard: {}, giveFigure: {}, givePacks: () => ({ pack: (M().franchises[0] && M().franchises[0].id) || 'mix', qty: 1 }), setVar: { name: 'counter', mode: 'add', value: 1 }, spawn: () => ({ customer: (M().customers && M().customers[0] && M().customers[0].id) || 'tcg', count: 3 }), hype: { multiplier: 1.3, days: 2 }, sound: { sound: 'door' }, trophy: () => ({ trophy: ((M().trophies || [])[0] || {}).id }), shop: { state: 'open' }, event: () => ({ event: ((M().events || [])[0] || {}).id }) };
  const DEFTEST = { level: { value: 2 }, money: { value: 1000 }, day: { value: 5 }, everyDays: { value: 5 }, chance: { value: 25 }, var: { name: 'counter', value: 3 }, owns: { value: 1 }, packs: { value: 10 }, hour: { value: 18 }, weekend: {}, season: { value: 0 }, reputation: { value: 4 }, shopOpen: {} };
  X.fcApplyDefaults = t => {
    const n = node(FC.sel), b = t.dataset.b || ''; if (!n) return;
    if (b.endsWith('.act')) { for (const k of ['text', 'tone', 'amount', 'franchise', 'character', 'rarity', 'pack', 'qty', 'name', 'mode', 'value', 'customer', 'count', 'multiplier', 'days', 'sound', 'trophy', 'state', 'event']) delete n[k]; const d = DEFACT[n.act]; Object.assign(n, typeof d === 'function' ? d() : d || {}); }
    else if (b.endsWith('.test')) { for (const k of ['name', 'value', 'op', 'franchise', 'character', 'rarity']) delete n[k]; Object.assign(n, DEFTEST[n.test] || {}); if (['level', 'money', 'day', 'packs', 'hour', 'reputation', 'var', 'owns'].includes(n.test)) n.op = '>='; }
    else if (b.endsWith('.when')) { for (const k of ['every', 'day', 'fromDay', 'hour', 'rarityAtLeast', 'franchise', 'character', 'totalAtLeast', 'customer']) delete n[k]; }
    X.touch();
  };
  // typing in the form updates the block's face at once
  X.afterInput.push(t => { if (ST.step !== 'flow' || !FC.sel) return; const b = t.dataset && t.dataset.b; if (b && b.startsWith('flow.nodes.')) X.fcRefreshNode(FC.sel); });
  // choosing in a form that changes the form's shape
  X.flowPartial = () => { X.fcRefreshNode(FC.sel); X.fcInspect(); };
  X.fixRefs = () => { };
})();
