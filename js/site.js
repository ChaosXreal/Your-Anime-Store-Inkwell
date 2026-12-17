// ---------- The website: splash, navigation, landing page, guide, toasts, confetti and motion ----------
window.SITE = (() => {
  const S = { desktop: !!window.mmHost, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = () => document.getElementById('app');

  // ===== toasts =====
  S.toast = (text, kind = 'good', ms = 4200) => {
    let box = document.getElementById('toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'stoast ' + kind; t.innerHTML = `<i>${kind === 'bad' ? '!' : kind === 'info' ? 'i' : '\u2713'}</i><span>${esc(text)}</span>`; box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 380); }, ms);
  };
  // ===== confetti =====
  S.confetti = (n = 140) => {
    if (S.reduced) return; let c = document.getElementById('confetti'); if (!c) { c = document.createElement('canvas'); c.id = 'confetti'; document.body.appendChild(c); }
    const dpr = devicePixelRatio || 1, w = c.width = innerWidth * dpr, h = c.height = innerHeight * dpr, x = c.getContext('2d'); x.scale(dpr, dpr);
    const cols = ['#6d4dff', '#ff4fa0', '#ffd24a', '#38d9ff', '#4ade80', '#fff'], P = Array.from({ length: n }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 220, y: innerHeight * .62, vx: (Math.random() - .5) * 15, vy: -Math.random() * 17 - 6, r: Math.random() * 7 + 4, a: Math.random() * 6.28, va: (Math.random() - .5) * .4, c: cols[Math.floor(Math.random() * cols.length)], life: 1 }));
    let t0 = performance.now(); const tick = now => { const dt = Math.min(2, (now - t0) / 16.7); t0 = now; x.clearRect(0, 0, innerWidth, innerHeight); let alive = 0; for (const p of P) { p.vy += .42 * dt; p.vx *= .992; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; p.life -= .006 * dt; if (p.life > 0 && p.y < innerHeight + 30) { alive++; x.save(); x.globalAlpha = Math.min(1, p.life * 2); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); } } if (alive) requestAnimationFrame(tick); else c.remove(); }; requestAnimationFrame(tick);
  };
  // ===== ripple on buttons =====
  document.addEventListener('pointerdown', e => { if (S.reduced) return; const b = e.target.closest && e.target.closest('.btn,.mmtab,.mmchip2,.bigbtn,.hbig,.navcta,.mmpreset'); if (!b || b.disabled) return; const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, s = document.createElement('span'); s.className = 'rip'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`; if (getComputedStyle(b).position === 'static') b.style.position = 'relative'; b.style.overflow = 'hidden'; b.appendChild(s); setTimeout(() => s.remove(), 650); }, true);
  // animated numbers
  S.count = (el, to, ms = 1400) => { if (S.reduced) { el.textContent = to; return; } const t0 = performance.now(); const f = n => { const k = Math.min(1, (n - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };

  // ===== navigation bar =====
  const nav = document.createElement('nav'); nav.id = 'sitenav';
  nav.innerHTML = `<a class="navbrand" data-go="${S.desktop ? '/app' : '/'}"><i>I</i>Inkwell</a>${S.desktop ? '' : '<button class="navlink hm" data-go="/">Home</button>'}<button class="navlink" data-go="/app">My mods</button><button class="navlink" data-go="/guide">Guide</button>${S.desktop ? '' : '<button class="navlink hm" data-scroll="examples">Examples</button><button class="navlink hm" data-scroll="download">Download</button>'}<span class="navgrow"></span><button class="navcta" data-go="/app">${S.desktop ? 'New mod' : 'Open the editor'}</button>`;
  nav.addEventListener('click', e => { const g = e.target.closest('[data-go]'), sc = e.target.closest('[data-scroll]'); if (g) S.go(g.dataset.go); else if (sc) { S.go('/'); setTimeout(() => { const el = document.getElementById(sc.dataset.scroll); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 80); } });
  const setNav = (route, solid, dark) => { nav.classList.toggle('hide', route === 'edit'); $$('.navlink', nav).forEach(b => b.classList.toggle('on', b.dataset.go === route)); };

  // ===== views =====
  S.showView = id => { for (const v of $$('.view', app())) v.classList.remove('show'); const el = typeof id === 'string' ? document.getElementById(id) : id; if (el) { el.classList.add('show'); el.scrollTop = 0; } };
  const ensureView = (id, cls = '') => { let v = document.getElementById(id); if (!v) { v = document.createElement('div'); v.id = id; v.className = 'view ' + cls; app().appendChild(v); } return v; };
  S.setNav = setNav; S.go = r => { const h = '#' + r; if (location.hash === h) route(); else location.hash = h; };
  let routing = false;
  async function route() {
    if (routing) return; routing = true;
    try {
      let h = location.hash.replace(/^#/, ''); if (!h) h = S.desktop ? '/app' : '/';
      if (window.MAKER && MAKER.ST.root && h !== '/app/edit') { await MAKER.close(); history.replaceState(null, '', '#' + h); }
      if (h === '/app/edit' && !(window.MAKER && MAKER.ST.root)) h = '/app';
      if (h === '/app') { await HOME.show(); setNav('/app', true); history.replaceState(null, '', '#/app'); }
      else if (h === '/app/edit') { setNav('edit'); }
      else if (h === '/guide') { const v = ensureView('guideview', 'guideview'); if (!v.firstChild) v.innerHTML = '<iframe src="GUIDE.html" title="Modding guide"></iframe>'; S.showView(v); setNav('/guide', true); }
      else { const v = buildLanding(); S.showView(v); setNav('/', v.scrollTop > 30, v.scrollTop <= 30); startHero(); }
      document.body.dataset.route = h;
    } finally { routing = false; }
  }
  window.addEventListener('hashchange', route);
  S.editing = () => { setNav('edit'); history.replaceState(null, '', '#/app/edit'); };

  // ===== landing page =====
  let landing = null, heroTimer = 0, convTimer = 0;
  const ic = (k, n) => pi(k, n || 26);
  const FEATS = [
    ['television-simple', 'Shows, cards and figures', 'Invent whole franchises: characters, hundreds of cards, figurines and booster packs. Your own pictures, cropped in the editor.', '#ffd2e0'],
    ['users-three', 'Shoppers with minds of their own', 'Invent customers: how they look, what they love, what they spend, and when they walk through the door.', '#cfe0ff'],
    ['armchair', 'Furniture and decor', 'New things to buy for the shop, with your own art, prices, charm, patience and luck.', '#fff0b0'],
    ['paint-brush', 'A whole new look', 'Recolour every menu, tint the shop, swap the logo and title screen, pick a font, write CSS.', '#c9f3de'],
    ['flow-arrow', 'Flowchart logic', 'Draw "when this happens, do that" as blocks and arrows. If, wait, random, counters. No code.', '#ffd9b8'],
    ['code', 'Code, if you want it', 'Buttons, windows, drawing on the shop, wrapping the game\u2019s own functions. A full scripting API.', '#e0d4ff'],
  ];
  const CONV = [['Replace the shows', 'Switch off every built-in franchise and ship your own.'], ['Replace the shoppers', 'A whole town of customers that you invented.'], ['Rename everything', 'Change any word the game says, and the money symbol.'], ['Restyle the menus', 'Colours, fonts, logo, title screen and custom CSS.'], ['Rewrite the rules', 'Levels, unlocks, economy, special days.']];
  const THEMES = [{ t: 'ANIME SHOP', cur: '$', w: ['#3446b0', '#18217a', '#0b1250'], b: '#dfe3f0', a: '#ffe87a', bt: '#5a8a3a', items: ['Manage', 'Supplier', 'Binder'], rows: [['Booster Pack', '$4.99'], ['Premium Pack', '$24.99']] },
    { t: 'SPACE BAKERY', cur: '\u00a5', w: ['#8a3a2a', '#5a1a1a', '#2a0a0a'], b: '#ffd27a', a: '#ffb86b', bt: '#c2552a', items: ['Control Room', 'Wholesaler', 'Pantry'], rows: [['Moon Muffin', '\u00a5499'], ['Comet Cake', '\u00a52,499']] },
    { t: 'DINO CARDS', cur: '\u00a3', w: ['#2a8a4a', '#14532d', '#052e16'], b: '#bbf7d0', a: '#bef264', bt: '#16a34a', items: ['Cave', 'Fossil Dealer', 'Collection'], rows: [['Raptor Pack', '\u00a3 5'], ['T-Rex Pack', '\u00a3 25']] }];
  function buildLanding() {
    if (landing) return landing;
    const v = ensureView('landing'); landing = v;
    const words = ['shop', 'shows', 'shoppers', 'packs', 'rules', 'world'];
    const tick = ['Shows', 'Shoppers', 'Furniture', 'Booster packs', 'Flowcharts', 'Sounds', 'New looks', 'Total conversions', 'Code'];
    v.innerHTML = `
    <header class="lh" id="top"><div class="wrapx">
      <div><span class="lkick kick">Free toolkit for Your Anime Shop</span>
        <h1>Remake the <span class="hl"><span class="rot" id="rot"><span>shop</span></span></span>.</h1>
        <p class="lead">Build new franchises, customers, furniture and rules with forms, pictures and a flowchart. No code needed. Or go all the way and replace the whole game.</p>
        <div class="lcta"><button class="bigbtn" data-go="/app">Start making ${pi('arrow-right', 20).replace('class="pi"', 'class="pi arr"')}</button><button class="bigbtn s" data-scroll="download">Get the app</button></div>
        <div class="lmini kick"><span>No code</span><span>Runs in your browser</span><span>Free</span></div></div>
      <div class="stage" id="stage"></div></div>
      <div class="ticker" aria-hidden="true"><div>${[...tick, ...tick, ...tick, ...tick].map(t => `<span>${t}</span>`).join('')}</div></div></header>
    <section class="sec"><div class="wrapx"><div class="sh rv"><span class="no">01 / THE TOOLBOX</span><h2>If you can imagine it, you can mod it.</h2><p>Six toolboxes in one editor. Use one, mix them, or build something enormous.</p></div>
      <div class="tools rv">${FEATS.map((f, i) => `<div class="tool" style="--c:${f[3]}"><span class="n">0${i + 1}</span><h3>${f[1]}</h3><p>${f[2]}</p><span class="ti">${ic(f[0], 34)}</span></div>`).join('')}</div></div></section>
    <section class="sec flowsec"><div class="wrapx"><div class="sh rv"><span class="no">02 / FLOWCHART</span><h2>Draw how your game behaves.</h2><p>Drag blocks, join them with arrows, watch your idea run. Daily bonuses, rare-pull celebrations, shopper rushes. No code.</p></div>
      <div class="flowdemo rv" id="fd"><div id="fdst">
        <svg viewBox="0 0 900 340"><path d="M220,170 L270,170"/><path d="M420,155 C480,155 480,80 540,80"/><path d="M420,195 C480,195 480,260 540,260"/><path d="M690,80 L730,80"/></svg>
        <div class="tok" style="offset-path:path('M220,170 L270,170 L330,170 L420,155 C480,155 480,80 540,80 L690,80 L730,80 L850,80')"></div>
        <div class="dn t" style="left:30px;top:146px;--t:0s"><small>When</small>A new day begins</div><div class="dn c" style="left:270px;top:130px;--t:1.2s"><small>If</small>Level is 3 or more?</div>
        <div class="dn d" style="left:540px;top:52px;--t:3s"><small>Do</small>Give $200</div><div class="dn d" style="left:540px;top:232px;--t:30s"><small>Do</small>Say "Keep going!"</div><div class="dn w" style="left:730px;top:52px;--t:5s"><small>Wait</small>2 days</div></div></div></div></section>
    <section class="sec conv"><div class="wrapx"><div class="convgrid"><div><div class="sh rv"><span class="no">03 / TOTAL CONVERSION</span><h2>Remake the whole game.</h2></div>
      <ul class="cvlist rv" id="cvl">${CONV.map((c, i) => `<li class="${i ? '' : 'on'}"><span>${c[0]}<small>${c[1]}</small></span></li>`).join('')}</ul></div>
      <div class="mock rv" id="mock"><div class="mt"><b id="mkT">ANIME SHOP</b><span id="mkM">$1,250.00</span></div><div class="mrow" id="mkB"></div><div id="mkR"></div></div></div></div></section>
    <section class="sec"><div class="wrapx"><div class="sh rv"><span class="no">04 / HOW IT WORKS</span><h2>Idea to playing in minutes.</h2></div>
      <div class="how rv"><div><b>1</b><h3>Make it</h3><p>Fill in the steps. Preview your cards and packs drawn by the game itself.</p></div><div><b>2</b><h3>Save a .zip</h3><p>One file with everything inside. Send it anywhere.</p></div><div><b>3</b><h3>Play it</h3><p>In Your Anime Shop pick Mods, add the zip, start a game.</p></div></div>
      <div class="stats"><div class="stat rv"><b data-n="16">0</b><span>editor steps</span></div><div class="stat rv" style="--d:.08s"><b data-n="6">0</b><span>kinds of blocks</span></div><div class="stat rv" style="--d:.16s"><b data-n="28">0</b><span>sounds to swap</span></div><div class="stat rv" style="--d:.24s"><b data-n="13">0</b><span>levels to reshape</span></div></div></div></section>
    <section class="sec exsec" id="examples"><div class="wrapx"><div class="sh rv"><span class="no">05 / EXAMPLES</span><h2>Start from something finished.</h2><p>Open a copy in the editor, or download the zip and add it to the game as it is.</p></div><div class="exgrid" id="exg"></div></div></section>
    <section class="sec dl" id="download"><div class="wrapx"><div class="sh rv"><span class="no">06 / DOWNLOAD</span><h2>Use it your way.</h2><p>It all works right here in your browser. The Windows app adds one-click "Put it in the game".</p></div>
      <div class="dlrow rv"><button class="bigbtn" data-go="/app">Open in the browser ${pi('arrow-right', 20).replace('class="pi"', 'class="pi arr"')}</button><a class="bigbtn s" href="downloads/YourAnimeShopInkwell.exe" download>${pi('windows-logo', 22)} Windows app</a><a class="bigbtn s" href="downloads/YourAnimeShop-Inkwell-web.zip" download>${pi('file-zip', 22)} Offline copy</a></div><small>Mods are made for Your Anime Shop, which you play separately.</small></div></section>
    <section class="sec"><div class="wrapx"><div class="sh rv"><span class="no">07 / QUESTIONS</span><h2>Good to know.</h2></div><div class="faq rv">
      <details><summary>Do I need to code?</summary><p>No. Everything has forms, sliders and pictures, and logic is a flowchart. If you like code, there is a Code step with a full scripting reference.</p></details>
      <details><summary>Where are my mods saved?</summary><p>Automatically, inside this app (your browser or the Windows app). Make a .zip any time to keep a copy or share it.</p></details>
      <details><summary>Will a mod break players\u2019 saves?</summary><p>No. Cards, figures and packs from a mod are remembered by the save. Switch a mod off and what players own is kept; it returns when the mod does.</p></details>
      <details><summary>Can a mod really replace the whole game?</summary><p>Yes. Turn off the built-in shows, packs, shoppers and furniture, then add your own, rename every word, restyle the menus and write your own rules.</p></details>
      <details><summary>Is a mod\u2019s code safe?</summary><p>Players must allow a mod\u2019s code before it runs. Everything else runs without code and cannot reach outside the game.</p></details>
      <details><summary>Can I use pictures from anime?</summary><p>Only art you made or have permission to use.</p></details></div></div></section>
    <footer class="foot"><div><b>Inkwell</b></div><div><a data-go="/app">Open the editor</a><a data-go="/guide">Guide</a><a data-scroll="examples">Examples</a><a data-scroll="download">Download</a></div><div>For Your Anime Shop \u00b7 \u00a9 ChaosXReal</div></footer>`;
    v.addEventListener('click', e => { const g = e.target.closest('[data-go]'), sc = e.target.closest('[data-scroll]'); if (g && !g.href) S.go(g.dataset.go); else if (sc) { const el = document.getElementById(sc.dataset.scroll); if (el) el.scrollIntoView({ behavior: 'smooth' }); } });
    const io = new IntersectionObserver(es => { for (const en of es) if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); if (en.target.classList.contains('stat')) S.count(en.target.querySelector('b'), +en.target.querySelector('b').dataset.n); } }, { root: v, threshold: .12 });
    $$('.rv', v).forEach(el => io.observe(el));
    const fit = () => { const f = document.getElementById('fd'), st = document.getElementById('fdst'); if (f && st) st.style.transform = `translate(-50%,-50%) scale(${Math.min(1, (f.clientWidth - 30) / 900)})`; }; window.addEventListener('resize', fit); setTimeout(fit, 50);
    // hide a download button when its file is not on this host (e.g. plain GitHub Pages), so nothing is a dead link
    if (location.protocol !== 'file:') $$('a[href^="downloads/"]', v).forEach(a => { fetch(a.getAttribute('href'), { method: 'HEAD' }).then(r => { if (!r.ok) a.remove(); }).catch(() => a.remove()); });
    if (location.protocol === 'file:') { for (const el of $$('#download', v)) el.remove(); for (const el of $$('[data-scroll="download"]', v)) el.remove(); for (const el of $$('[data-scroll="download"]', nav)) el.remove(); }
    fillExamples(v); heroCards(v);
    const hero = $('.lh', v); hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; $$('.gcard', hero).forEach((c, i) => { const k = 10 + i * 5; c.style.setProperty('--px', -x * k + 'px'); c.style.setProperty('--py', -y * k + 'px'); }); });
    v.addEventListener('scroll', () => { }, { passive: true });
    return v;
  }
  function startHero() {
    clearInterval(heroTimer); clearInterval(convTimer); const words = ['shop', 'shows', 'shoppers', 'packs', 'rules', 'world'], rot = document.getElementById('rot'); let i = 0;
    if (rot) heroTimer = setInterval(() => { if (document.body.dataset.route !== '/') return; i = (i + 1) % words.length; rot.innerHTML = `<span>${words[i]}</span>`; }, 2200);
    const li = $$('#cvl li'); let k = 0, th = 0; const mk = document.getElementById('mock'); if (!mk) return;
    const paint = (first) => { const T = THEMES[th % THEMES.length]; const sw = (id, html) => { const el = document.getElementById(id); if (!el) return; if (first) { el.innerHTML = html; return; } el.firstElementChild && el.firstElementChild.classList.add('o'); setTimeout(() => { el.innerHTML = html; }, 220); };
      mk.style.setProperty('--mw2', T.w[0]); mk.style.setProperty('--mw', T.w[1]); mk.style.setProperty('--mw3', T.w[2]); mk.style.setProperty('--mb', T.b); mk.style.setProperty('--ma', T.a); mk.style.setProperty('--mbt', T.bt);
      sw('mkT', `<span class="sw" style="background:none;padding:0;color:inherit;font-size:inherit">${T.t}</span>`); document.getElementById('mkM').textContent = T.cur + '1,250.00';
      sw('mkB', T.items.map(x => `<span class="mbtn sw">${x}</span>`).join('')); sw('mkR', T.rows.map(r => `<div class="mli sw"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')); };
    paint(true);
    convTimer = setInterval(() => { if (document.body.dataset.route !== '/') return; k = (k + 1) % CONV.length; li.forEach((l, j) => l.classList.toggle('on', j === k)); if (k % 2 === 0 || k === 1) { th++; paint(false); } }, 2400);
  }
  // example mods as cards, straight from the built-in examples
  async function fillExamples(v) {
    const g = $('#exg', v); const names = Object.keys(window.__EXAMPLES || {}); let n = 0;
    for (const name of names) {
      try {
        const r = await MKH.example(name), m = r.m, c = (() => { try { return MODCORE.compile(JSON.parse(JSON.stringify(m))); } catch (e) { return null; } })(); let ico = '';
        if (m.icon && r.files[m.icon]) ico = `<img src="${URL.createObjectURL(new Blob([r.files[m.icon]]))}" alt="">`;
        const bits = [c && c.franchises.length ? `${c.franchises.reduce((a, f) => a + f.cards.length, 0)} cards` : '', (m.customers || []).length ? 'shoppers' : '', (m.furniture || []).length ? 'furniture' : '', m.flow ? 'flowchart' : '', m.look ? 'new look' : '', m.scripts || m.script ? 'code' : '', m.sounds || m.music ? 'sounds' : ''].filter(Boolean);
        const el = document.createElement('div'); el.className = 'excard rv'; el.style.setProperty('--d', n++ * .08 + 's');
        el.innerHTML = `<div class="exh"><div class="exic">${ico || esc(m.name[0])}</div><div><b>${esc(m.name)}</b><small>v${esc(m.version)}${bits.length ? ' \u00b7 ' + bits.join(', ') : ''}</small></div></div><p>${esc(m.description || '')}</p><div class="exb"><button class="btn" data-ex="open">Open a copy</button><button class="btn alt" data-ex="zip">Download .zip</button></div>`;
        el.addEventListener('click', async e => { const b = e.target.closest('[data-ex]'); if (!b) return; if (b.dataset.ex === 'zip') { const u = Uint8Array.from(atob(window.__EXAMPLES[name]), ch => ch.charCodeAt(0)); MKH.download(new Blob([u], { type: 'application/zip' }), name); S.toast('Downloaded ' + name, 'good'); } else { S.go('/app'); await HOME.show(); const rr = await MKH.example(name); HOME.go({ m: rr.m, files: rr.files }); } });
        g.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
      } catch (e) { }
    }
  }
  // the floating cards in the hero use the pictures from the Neon Bakery example
  const HC = [['Croissant', '#ffb347', '#ff3d7f', 'FIRE', 'UR', -190, 70, -11], ['Baguette', '#9fc3ff', '#2a3cff', 'WIND', 'SR', 190, 80, 10], ['Tiramisu', '#d6b6ff', '#2a3cff', 'DARK', 'SEC', -100, -100, -5], ['Eclair', '#9ff0ff', '#ff3d7f', 'WATER', 'R', 108, -104, 6], ['Mochi', '#ffe27a', '#ff3d7f', 'LIGHT', '1/1', 0, 10, -1]];
  async function heroCards(v) {
    const stage = $('#stage', v); let imgs = {};
    try { const r = await MKH.example(Object.keys(window.__EXAMPLES).find(n => /neon/.test(n))); for (const c of HC) { const k = Object.keys(r.files).find(p => p.toLowerCase().includes(c[0].toLowerCase() + '-card')); if (k) imgs[c[0]] = URL.createObjectURL(new Blob([r.files[k]])); } } catch (e) { }
    stage.innerHTML = HC.map((c, i) => `<div class="gcard" style="--c1:${c[1]};--c2:${c[2]};--x:${c[5]}px;--y:${c[6]}px;--r:${c[7]}deg;--i:${i};z-index:${i === 4 ? 5 : i}"><div class="gin"><div class="gname">${c[0]}<small>${c[3]}</small></div><div class="gart">${imgs[c[0]] ? `<img src="${imgs[c[0]]}" alt="">` : ''}</div><div class="gfoot"><span>${c[4]}</span><span>Neon Bakery</span></div></div></div>`).join('') +
      `<div class="sticker" style="right:6%;top:2%">No code<br>needed</div><div class="fchip" style="--c:#ff3d7f;--d:-1s;left:-2%;top:-1%">When a day begins</div><div class="fchip" style="--c:#2a3cff;--d:-2.4s;right:-2%;top:50%">Give 2 free packs</div><div class="fchip" style="--c:#ffd23f;--d:-3.6s;left:30%;bottom:-2%">Wait 3 days</div>`;
  }

  // ===== start up =====
  document.body.insertBefore(nav, document.body.firstChild);
  const sp = document.createElement('div'); sp.id = 'splash'; sp.innerHTML = '<div class="sp"><b><span>Mod</span> <span>Mak</span><span>er</span></b><i></i></div>'; document.body.appendChild(sp);
  S.start = async () => { await HOME.ready(); await route(); setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 600); }, S.reduced ? 0 : 500); };
  return S;
})();
