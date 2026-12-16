// ---------- The start screen: your mods, new mod, open a mod, examples ----------
window.HOME = (() => {
  const H = {}; const esc = U.esc; let note = null, confirmDel = null, exCache = null; const urls = [];
  const clearUrls = () => { while (urls.length) URL.revokeObjectURL(urls.pop()); };
  const when = t => { const s = Math.round((Date.now() - t) / 1000); if (s < 60) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; return Math.round(s / 86400) + ' days ago'; };
  const counts = m => { let c = 0, f = 0; try { const k = MODCORE.compile(JSON.parse(JSON.stringify(m))); k.franchises.forEach(x => { c += x.cards.length; f += x.figs.length; }); } catch (e) { } return { shows: (m.franchises || []).length, cards: c, figs: f }; };
  const cardHtml = (r, ex) => {
    const m = r.m || {}, n = counts(m); let ic = '';
    if (!ex && m.icon && r.files && r.files[m.icon]) { const u = URL.createObjectURL(new Blob([r.files[m.icon]])); urls.push(u); ic = `<img src="${u}" alt="">`; }
    const bits = [n.shows ? `${n.shows} show${n.shows > 1 ? 's' : ''}` : '', n.cards ? `${n.cards} cards` : '', (m.triggers || []).length ? `${m.triggers.length} rules` : '', (m.sounds || m.music) ? 'sounds' : ''].filter(Boolean).join(' \u00b7 ');
    return `<div class="hcard"><div class="hic">${ic || 'M'}</div><div class="ht"><b>${esc(m.name || 'Untitled')}</b><span class="dim small">v${esc(m.version || '1.0.0')}${bits ? ' \u00b7 ' + bits : ''}${r.updated ? ' \u00b7 ' + when(r.updated) : ''}</span></div>
      <div class="hb">${ex ? `<button class="btn" data-h="exopen" data-n="${esc(r.name)}">Open a copy</button>` : `<button class="btn" data-h="open" data-p="${r.pid}">Open</button>${confirmDel === r.pid ? `<button class="btn bad" data-h="del2" data-p="${r.pid}">Delete for good?</button>` : `<button class="btn alt" data-h="del" data-p="${r.pid}">Delete</button>`}`}</div></div>`;
  };
  H.show = async function () {
    const app = document.getElementById('app'); clearUrls(); let projects = []; try { projects = (await MKH.all()).sort((a, b) => b.updated - a.updated); } catch (e) { note = { bad: true, text: 'Your browser would not let the Mod Maker save things here. You can still make a mod and download it, but it will not be kept.' }; }
    if (!exCache) { exCache = []; for (const name of Object.keys(window.__EXAMPLES || {})) { try { const r = await MKH.example(name); exCache.push({ name, m: r.m }); } catch (e) { } } }
    let home = document.getElementById('home'); if (!home) { home = document.createElement('div'); home.id = 'home'; app.appendChild(home); }
    home.innerHTML = `<div class="hwrap">
      <div class="hhero"><h1 class="hlogo"><small>for Your Anime Shop</small>Mod Maker</h1>
      <p class="hsub">Build your own shows, cards, shoppers, furniture, looks and rules for the game. Draw how things happen as a flowchart. No code needed.</p>
      ${note ? `<div class="hnote ${note.bad ? 'bad' : ''}">${esc(note.text)}</div>` : ''}
      <div class="hrow"><button class="hbig" data-h="new">Make a new mod</button></div>
      <div class="hrow"><button class="btn alt" data-h="importzip">Open a mod (.zip)</button>${MKH.desktop ? '<button class="btn alt" data-h="importdir">Open a mod folder</button>' : ''}<button class="btn alt" data-h="guide">Modding guide</button>${MKH.desktop ? '<button class="btn alt" data-h="modsdir">Open the game\u2019s Mods folder</button>' : ''}</div>
      <input type="file" id="hfile" accept=".zip,application/zip" hidden>
      </div>${''}<h2 class="hh">My mods</h2>
      ${projects.length ? `<div class="hgrid">${projects.map(r => cardHtml(r, false)).join('')}</div>` : `<div class="hempty"><b>Nothing here yet</b><br>Press <b>Make a new mod</b> to start, or open one of the examples below to see how it is done.</div>`}
      <h2 class="hh">Examples to learn from</h2>
      <div class="hgrid">${exCache.map(e => cardHtml({ name: e.name, m: e.m }, true)).join('')}</div>
      <p class="hfoot">Everything you make is saved automatically in this program. When a mod is ready, make a .zip to share it, ${MKH.desktop ? 'or put it straight into the game\u2019s Mods folder' : 'then add it in the game with Mods, Add a mod (.zip)'}.</p>
    </div>`;
    note = null;
    if (!home._wired) { home._wired = true; home.addEventListener('click', H.click); home.addEventListener('change', e => { if (e.target.id === 'hfile') { const f = e.target.files[0]; e.target.value = ''; if (f) H.importZip(f); } }); home.addEventListener('dragover', e => e.preventDefault()); home.addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f && /\.zip$/i.test(f.name)) H.importZip(f); }); }
    home.style.display = '';
  };
  H.go = async rec => { const home = document.getElementById('home'); if (home) home.style.display = 'none'; clearUrls(); await MAKER.start(rec, document.getElementById('app')); };
  H.importZip = async f => { try { const r = await MKH.readZip(f); await H.go({ m: r.m, files: r.files }); } catch (e) { note = { bad: true, text: 'Could not open this mod: ' + e.message }; H.show(); } };
  H.click = async e => {
    const t = e.target.closest('[data-h]'); if (!t) return; const a = t.dataset.h;
    if (a === 'new') return H.go(null);
    if (a === 'open') { const r = await MKH.get(t.dataset.p); if (r) H.go(r); return; }
    if (a === 'del') { confirmDel = t.dataset.p; H.show(); setTimeout(() => { if (confirmDel === t.dataset.p) { confirmDel = null; if (document.getElementById('home').style.display !== 'none') H.show(); } }, 4000); return; }
    if (a === 'del2') { confirmDel = null; await MKH.del(t.dataset.p); note = { text: 'Deleted. (A copy you already put in the game stays there.)' }; return H.show(); }
    if (a === 'importzip') return document.getElementById('hfile').click();
    if (a === 'importdir') { try { const r = await MKH.openFolder(); if (r) await H.go({ m: r.m, files: r.files }); } catch (x) { note = { bad: true, text: 'Could not open this mod: ' + x.message }; H.show(); } return; }
    if (a === 'exopen') { try { const r = await MKH.example(t.dataset.n); await H.go({ m: r.m, files: r.files }); } catch (x) { note = { bad: true, text: x.message }; H.show(); } return; }
    if (a === 'guide') return MKH.guide();
    if (a === 'modsdir') { const d = await MKH.modsDir(); if (!d) { note = { text: 'The Maker does not know the game\u2019s Mods folder yet. It asks the first time you press "Put it in the game".' }; return H.show(); } return MKH.openModsDir(); }
  };
  return H;
})();
(async () => { try { await HOME.show(); } catch (e) { document.getElementById('app').textContent = 'The Mod Maker could not start: ' + e.message; console.error(e); } })();
