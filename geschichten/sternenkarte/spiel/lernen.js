'use strict';
// Lernspiele, Sternenbuch, Sternenpost, Anpassung der Schwierigkeit
const zufall = a => a[Math.floor(Math.random() * a.length)];
const mischen = a => [...a].sort(() => Math.random() - .5);
const lob = () => sag(zufall(LOB), null, { immer: true });
const nochmalSag = () => sag(zufall(NOCHMAL), null, { immer: true });

// ---------- Schwierigkeit ----------
function niveau(f) { S.niveau = S.niveau || {}; return S.niveau[f] || 1; }
function anpassen(f, fehler) {
  S.niveau = S.niveau || {}; const n = niveau(f);
  S.niveau[f] = fehler === 0 ? Math.min(4, n + (S.serie?.[f] >= 1 ? 1 : 0)) : fehler >= 2 ? Math.max(1, n - 1) : n;
  S.serie = S.serie || {}; S.serie[f] = fehler === 0 ? (S.serie[f] || 0) + 1 : 0; if (S.niveau[f] !== n) S.serie[f] = 0;
  sichern();
}

// ---------- Bausteine ----------
function frageZeigen(t) { const f = el('div', 'frage', t); $('#ebene').append(f); return f; }
function bildKarte(wort, groesse = 1) {
  const k = el('button', 'bildk'); k.innerHTML = `<span>${BW[wort] || '❔'}</span>`; if (groesse !== 1) k.style.scale = groesse; k.dataset.wort = wort; return k;
}
// wählt aus Karten; gibt Fehlerzahl zurück. Antippen liest das Wort vor.
function waehle(reihe, richtigFn, tok, { vorlesen = true } = {}) {
  // Hilfe-Stern: nach 10 s ohne Tipp leuchtet die Lösung sanft
  let hilfeT; const hilfe = () => { clearTimeout(hilfeT); hilfeT = setTimeout(() => { if (tok !== laeuft || !reihe.isConnected) return;
    const k = [...reihe.children].find(richtigFn); k?.animate([{ boxShadow: '0 0 0 0 #fff0' }, { boxShadow: '0 0 0 .2em #fff, 0 0 40px #fff' }, { boxShadow: '0 0 0 0 #fff0' }], { duration: 1400, iterations: 2 }); hilfe(); }, 10000); };
  hilfe();
  return new Promise(res => { let fehler = 0; reihe.addEventListener('click', hilfe);
    [...reihe.children].forEach(k => k.onclick = async () => {
      if (tok !== laeuft) return;
      if (vorlesen && k.dataset.wort) sag(sprechW(k.dataset.wort), null, { immer: true });
      if (richtigFn(k)) { klang.ja(); const r = k.getBoundingClientRect(), b = B(); funken((r.left + r.width / 2 - b.left) / b.width * 100, (r.top - b.top) / b.height * 100, 40);
        k.animate([{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], 500); await warte(900); res(fehler); }
      else { klang.nein(); k.classList.add('falsch'); fehler++; await warte(700); nochmalSag(); }
    }); });
}
async function runden(format, n, eine, tok) {
  let gesamt = 0;
  for (let i = 0; i < n; i++) { if (tok !== laeuft) return false; $('#ebene').innerHTML = '';
    const f = await eine(niveau(format), i); if (f === false) return false; gesamt += f; anpassen(format, f);
    if (tok !== laeuft) return false; await lob(); }
  return gesamt;
}
function fortschritt(i, n) { const p = el('div', 'punkte'); for (let k = 0; k < n; k++) p.append(el('i', k < i ? 'an' : '')); $('#ebene').append(p); }

// ---------- Spiele ----------
Object.assign(SPIELE, {
  // Reime (Eule)
  async reim(sp, tok) {
    const r = await runden('reim', sp.n || 2, async (nv, i) => {
      fortschritt(i, sp.n || 2);
      const [a, b] = zufall(REIME); const andere = mischen(Object.keys(BW).filter(w => w !== a && w !== b && !REIME.some(p => p.includes(w) && p.includes(b)))).slice(0, nv === 1 ? 1 : 2);
      // Niveau 3: Ablenker mit gleichem Anfangsbuchstaben
      if (nv === 3) { const gleich = Object.keys(BW).find(w => w[0] === b[0] && w !== b && w !== a); if (gleich) andere[0] = gleich; }
      const oben = el('div', 'schild'); oben.innerHTML = `<span style="font-size:1.4em">${BW[a]}</span>`; oben.onclick = () => sag(sprechW(a), null, { immer: true });
      const reihe = el('div', 'bildwahl'); mischen([b, ...andere]).forEach(w => reihe.append(bildKarte(w)));
      $('#ebene').append(oben, reihe); frageZeigen(`Was reimt sich auf ${sprechW(a)}?`);
      await sag(`Was reimt sich auf ${sprechW(a)}?`, null, { immer: true });
      const f = await waehle(reihe, k => k.dataset.wort === b, tok);
      await sag(`${sprechW(a)}, ${sprechW(b)}!`, null, { immer: true }); return f;
    }, tok);
    if (r === false) return false; if (sp.gib) bekommen(sp.gib);
  },

  // Silben klatschen (Schlaflied für den Bären)
  async silben(sp, tok) {
    const r = await runden('silben', sp.n || 3, async (nv, i) => {
      fortschritt(i, sp.n || 3);
      const pool = nv === 1 ? [...SILBENW[1], ...SILBENW[2]] : nv === 2 ? [...SILBENW[2], ...SILBENW[3]] : nv === 3 ? [...SILBENW[3], ...SILBENW[4], ...SILBENW[2]] : [...SILBENW[3], ...SILBENW[4], ...SILBENW[1]];
      const w = zufall(pool); const soll = (SILBENT[w] || w).split('-').length;
      const bild = el('div', 'schild'); bild.innerHTML = `<span style="font-size:1.3em">${BW[w]}</span>`; bild.style.top = '28%';
      const bogen = el('div', 'klatschbogen'); const trommel = el('button', 'trommel', '🥁');
      $('#ebene').append(bild, bogen, trommel); frageZeigen('Wie viele Silben? Tipp die Trommel!');
      bild.onclick = () => sag(sprechW(w), null, { immer: true });
      await sag('Wie viele Silben hat das Wort? Tipp für jede Silbe einmal auf die Trommel!', null, { immer: true }); await sag(sprechW(w), null, { immer: true });
      let fehler = 0;
      while (true) {
        const n = await new Promise(res => { let z = 0, t; bogen.innerHTML = '';
          trommel.onclick = () => { z++; ton(180 + z * 30, .18, 'triangle', .25); trommel.animate([{ scale: 1 }, { scale: .85 }, { scale: 1 }], 200); bogen.append(el('i'));
            clearTimeout(t); t = setTimeout(() => res(z), 1600); }; });
        if (tok !== laeuft) return false;
        if (n === soll) { klang.ja(); funken(50, 60, 40, '#b56cff'); await sag((SILBENT[w] || sprechW(w)).replace(/-/g, ' – '), null, { immer: true, rate: .7 }); return fehler; }
        fehler++; klang.nein(); bogen.classList.add('falsch'); await warte(500); bogen.classList.remove('falsch');
        await sag((SILBENT[w] || sprechW(w)).replace(/-/g, ' – '), null, { immer: true, rate: .6 }); await nochmalSag();
      }
    }, tok);
    if (r === false) return false;
    const [bx, by] = pos('hoehle', 'baer', [60, 42]); for (let i = 0; i < 4; i++) { const z = el('div', 'zzz', 'z'); z.style.left = bx + '%'; z.style.top = by + '%'; z.style.fontSize = (1 + i * .5) + 'em'; z.style.animationDelay = i * .3 + 's'; $('#ebene').append(z); }
    klang.wiegen(0); await warte(1600);
  },

  // Anlaut
  async anlaut(sp, tok) {
    return runden('anlaut', sp.n || 3, async (nv, i) => {
      fortschritt(i, sp.n || 3);
      const woerter = Object.keys(BW).filter(w => /^[ABDEFGHIKLMNOPRSTUWZ]/.test(w) && !ANLAUT_NICHT.test(w));
      const w = zufall(woerter); const z = w[0];
      const andere = mischen(woerter.filter(x => x[0] !== z && !ANLAUT_NICHT.test(x) && (nv < 3 || x.length === w.length || true))).filter((x, k, a) => a.findIndex(y => y[0] === x[0]) === k).slice(0, nv + 1);
      const b = el('div', 'schild', z); b.style.fontSize = '3.4em'; b.style.top = '27%';
      const reihe = el('div', 'bildwahl'); reihe.style.top = '66%'; mischen([w, ...andere]).forEach(x => reihe.append(bildKarte(x)));
      $('#ebene').append(b, reihe); frageZeigen(`Welches Bild fängt mit ${z} an?`);
      await sag(`Welches Bild fängt mit ${z} an?`, null, { immer: true });
      return waehle(reihe, k => k.dataset.wort === w, tok);
    }, tok);
  },

  // Wort lesen: Bild -> Wort
  async wortlesen(sp, tok) {
    return runden('wort', sp.n || 3, async (nv, i) => {
      fortschritt(i, sp.n || 3);
      if (nv >= 4) return satzRunde(tok);
      const lang = nv === 1 ? 4 : nv === 2 ? 5 : 8;
      const pool = Object.keys(BW).filter(w => w.length <= lang && (nv === 1 ? w.length <= 4 : true));
      const w = zufall(pool);
      let andere = mischen(pool.filter(x => x !== w && (nv === 1 ? x[0] !== w[0] : nv === 3 ? x[0] === w[0] || x.length === w.length : true))).slice(0, 2);
      if (andere.length < 2) andere = mischen(pool.filter(x => x !== w)).slice(0, 2);
      const bild = el('div', 'schild'); bild.innerHTML = `<span style="font-size:1.4em">${BW[w]}</span>`; bild.style.top = '28%';
      const reihe = el('div', 'bildwahl'); reihe.style.top = '64%';
      mischen([w, ...andere]).forEach(x => { const k = el('button', 'wortk'); k.append(lesewort(x)); k.dataset.wort = x; reihe.append(k); });
      $('#ebene').append(bild, reihe); frageZeigen('Welches Wort passt zum Bild?');
      await sag('Welches Wort passt zum Bild?', null, { immer: true });
      return waehle(reihe, k => k.dataset.wort === w, tok, { vorlesen: false });
    }, tok);
  },

  // Zahl erkennen / Sterne zählen
  async zahlen(sp, tok) {
    return runden('zahl', sp.n || 3, async (nv, i) => {
      fortschritt(i, sp.n || 3);
      if (nv >= 4 && i % 2 === 1) return rechenRunde(tok);
      const max = nv === 1 ? 5 : nv === 2 ? 10 : 20;
      if (i % 2 === 0) { // Zahl antippen
        const z = 1 + Math.floor(Math.random() * max); const opts = mischen([z, ...mischen([...Array(max).keys()].map(k => k + 1).filter(k => k !== z)).slice(0, nv === 1 ? 2 : 3)]);
        const box = el('div', 'zahlwahl'); opts.forEach(o => { const k = el('button', 'zahlk', o); k.dataset.z = o; box.append(k); });
        $('#ebene').append(box); frageZeigen(`Tipp auf die ${z}!`); await sag(`Tipp auf die ${z}!`, null, { immer: true });
        return waehle(box, k => +k.dataset.z === z, tok, { vorlesen: false });
      }
      const n = 2 + Math.floor(Math.random() * Math.min(9, max - 1)); // Sterne zählen
      const feld = el('div', 'sternfeld'); for (let k = 0; k < n; k++) { const s = el('span', '', '⭐'); feld.append(s); }
      const box = el('div', 'zahlwahl'); box.style.top = '70%';
      mischen([n, n + 1, Math.max(1, n - 1)]).filter((v, k, a) => a.indexOf(v) === k).forEach(o => { const k = el('button', 'zahlk', o); k.dataset.z = o; box.append(k); });
      $('#ebene').append(feld, box); frageZeigen('Wie viele Sterne sind das?'); await sag('Wie viele Sterne sind das?', null, { immer: true });
      return waehle(box, k => +k.dataset.z === n, tok, { vorlesen: false });
    }, tok);
  },

  // Muster fortsetzen (Girlande)
  async muster(sp, tok) {
    const r = await runden('muster', sp.n || 3, async (nv, i) => {
      fortschritt(i, sp.n || 3);
      const f = mischen(FARB_REIHE).slice(0, 3);
      const vorlage = nv === 1 ? [f[0], f[1]] : nv === 2 ? [f[0], f[1], f[2]] : [f[0], f[0], f[1]];
      const reihe = []; while (reihe.length < (nv === 1 ? 5 : 7)) reihe.push(vorlage[reihe.length % vorlage.length]);
      const soll = vorlage[reihe.length % vorlage.length];
      const g = el('div', 'girlande'); reihe.forEach(c => { const l = el('span', 'lampion'); l.style.color = FARBEN[c].hex; g.append(l); }); g.append(el('span', 'lampion leer', '?'));
      const box = el('div', 'bildwahl'); box.style.top = '68%';
      mischen(nv === 1 ? [f[0], f[1], f[2]] : f).forEach(c => { const k = el('button', 'farbk'); k.style.background = FARBEN[c].hex; k.dataset.f = c; k.onpointerdown = () => sag(FARBNAME[c], null, { immer: true }); box.append(k); });
      $('#ebene').append(g, box); frageZeigen('Was kommt als Nächstes?'); await sag('Was kommt als Nächstes? Tipp auf die richtige Farbe!', null, { immer: true });
      const fe = await waehle(box, k => k.dataset.f === soll, tok, { vorlesen: false });
      const leer = g.querySelector('.leer'); leer.textContent = ''; leer.classList.remove('leer'); leer.style.color = FARBEN[soll].hex; return fe;
    }, tok);
    if (r === false) return false;
  },

  // Labyrinth mit dem Stift über das Eis: echte Risse im Bild (GEO), mit Sackgassen
  async labyrinth(sp, tok) {
    const e = $('#ebene'); const c = el('canvas'); c.id = 'spur'; e.append(c); hinweis('Bleib auf dem hellen Eis!');
    await sag('Fahr mit dem Stift den sicheren Weg zum blauen Schimmer! Bleib auf dem hellen Eis.', null, { immer: true });
    const nv = niveau('labyrinth'); const b = B(); c.width = b.width * devicePixelRatio; c.height = b.height * devicePixelRatio; const ctx = c.getContext('2d');
    const W = c.width, H = c.height, px = ([x, y]) => [x / 100 * W, y / 100 * H];
    const geo = (window.GEO || {})[geoBild?.() || sp.bild]?.eis || (window.GEO || {}).eissee?.eis;
    let roh, abz = [];
    if (geo) { roh = geo.weg; abz = (geo.abzweige || []).slice(0, nv + 1); }
    else {
      const zacken = 3 + nv; roh = [[8, 70]]; for (let k = 1; k <= zacken; k++) roh.push([8 + k * (80 / zacken), k % 2 ? 30 + Math.random() * 10 : 62 + Math.random() * 10]); roh.push([92, 46]);
      roh = glaetten(roh, 1.5);
    }
    const weg = roh.map(px);
    if (!geo) { // Sackgassen: wachsen dorthin, wo am meisten Platz ist
      const abstand = (q, listen) => Math.min(...listen.flatMap(l => l.map(r => Math.hypot(q[0] - r[0], (q[1] - r[1]) * 1.5))));
      for (let n = 0; n < nv + 1; n++) {
        const i = Math.floor((.18 + .64 * (n + .5) / (nv + 1)) * (roh.length - 1)); const [x0, y0] = roh[i]; let best = null, bs = -1;
        for (let w = 0; w < 16; w++) { const a = w / 16 * Math.PI * 2; const pts = [[x0, y0]];
          for (let k = 1; k <= 4 + nv * 2; k++) pts.push([x0 + Math.cos(a) * k * 2.8 + Math.sin(k * 1.7 + n) * 1.2, y0 + Math.sin(a) * k * 2.2]);
          if (pts.some(([x, y]) => x < 5 || x > 95 || y < 20 || y > 86)) continue;
          const sc = abstand(pts[pts.length - 1], [roh, ...abz]) + abstand(pts[3], [roh, ...abz]) * .7; if (sc > bs) { bs = sc; best = pts; } }
        if (best) abz.push(best);
      }
    }
    const zweige = abz.map(z => glaetten(z, 1).map(px)).map(z => ({ pts: z, ab: weg.reduce((bi, p, i) => Math.hypot(p[0] - z[0][0], p[1] - z[0][1]) < Math.hypot(weg[bi][0] - z[0][0], weg[bi][1] - z[0][1]) ? i : bi, 0) }));
    window._weg = weg.map(([x, y]) => [x / W, y / H]); window._zweige = zweige.map(z => ({ ab: z.ab, pts: z.pts.map(([x, y]) => [x / W, y / H]) }));
    const breite = H * (nv === 1 ? .09 : nv === 2 ? .075 : .06);
    let bis = 0, fehler = 0, zieh = false, knacks = [], aufZweig = null, zweigBis = 0, start = performance.now();
    const linie = (pts, lw, farbe, blur) => { ctx.strokeStyle = farbe; ctx.lineWidth = lw; ctx.shadowColor = '#9fd8ff'; ctx.shadowBlur = blur; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
    const mal = () => {
      const t = (performance.now() - start) / 1000;
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#050a1e70'; ctx.fillRect(0, 0, W, H);
      ctx.lineCap = ctx.lineJoin = 'round'; ctx.globalAlpha = .55; [weg, ...zweige.map(z => z.pts)].forEach(p => linie(p, breite, '#cfeaff', 22));
      ctx.globalAlpha = .9; [weg, ...zweige.map(z => z.pts)].forEach(p => linie(p, breite * .16, '#ffffff', 6));
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      linie(weg.slice(0, bis + 1), breite * .3, '#ffd27a', 10); if (aufZweig) linie(aufZweig.pts.slice(0, zweigBis + 1), breite * .3, '#ffd27a', 10);
      ctx.shadowBlur = 0; const ziel = weg[weg.length - 1];
      const g = ctx.createRadialGradient(ziel[0], ziel[1], 0, ziel[0], ziel[1], breite * (1.2 + .2 * Math.sin(t * 3))); g.addColorStop(0, '#9fd8ffcc'); g.addColorStop(1, '#3fa2ff00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ziel[0], ziel[1], breite * 1.5, 0, 7); ctx.fill();
      ctx.font = `${H * .085}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🐟', ziel[0], ziel[1]); const hier = aufZweig ? aufZweig.pts[zweigBis] : weg[bis]; ctx.fillText('🐾', hier[0], hier[1]);
      ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 2 * devicePixelRatio; knacks.forEach(k => { ctx.beginPath(); k.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); });
      if (c.isConnected && tok === laeuft) requestAnimationFrame(mal);
    }; mal();
    const knack = p => { const k = [p]; for (let i = 0; i < 5; i++) k.push([p[0] + (Math.random() - .5) * 50 * devicePixelRatio, p[1] + (Math.random() - .5) * 50 * devicePixelRatio]); knacks.push(k); };
    const pt = ev => { const r = c.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H]; };
    const naechster = (pts, p, von, bis2) => { let best = -1, bd = 1e9; for (let k = Math.max(0, von); k < Math.min(pts.length, bis2); k++) { const d = Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]); if (d < bd) { bd = d; best = k; } } return [best, bd]; };
    const ok = await new Promise(res => {
      c.onpointerdown = ev => { const p = pt(ev); const hier = aufZweig ? aufZweig.pts[zweigBis] : weg[bis]; if (Math.hypot(p[0] - hier[0], p[1] - hier[1]) < breite * 1.3) { zieh = true; c.setPointerCapture(ev.pointerId); } };
      c.onpointerup = () => zieh = false;
      c.onpointermove = ev => { if (!zieh) return; for (const e2 of (ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev])) { const p = pt(e2);
        if (aufZweig) {
          const [zb, zd] = naechster(aufZweig.pts, p, 0, aufZweig.pts.length); const [wb, wd] = naechster(weg, p, aufZweig.ab - 3, aufZweig.ab + 4);
          if (zb <= 1 && wd < breite * .6) { const ab = aufZweig.ab; aufZweig = null; bis = Math.max(bis, Math.min(wb, ab)); continue; }
          if (zd > breite * .62) { zieh = false; fehler++; knack(p); ton(120, .3, 'square', .12); beben(); sag('Knacks! Da ist das Eis zu dünn. Nochmal ab hier!', null, { immer: true }); return; }
          zweigBis = Math.max(zweigBis, zb);
          if (zweigBis >= aufZweig.pts.length - 2) { zieh = false; fehler++; const ende = aufZweig.pts[aufZweig.pts.length - 1]; knack(ende); TOENE.blubb(); funken(ende[0] / W * 100, ende[1] / H * 100, 20, '#cfeaff', .6);
            sag('Sackgasse! Hier geht es nicht weiter. Zurück zur Abzweigung!', null, { immer: true }); bis = aufZweig.ab; aufZweig = null; return; }
          continue;
        }
        const [best, bd] = naechster(weg, p, bis - 5, bis + 25);
        // Abzweigung betreten?
        const z = zweige.find(z => Math.abs(z.ab - bis) < 6 && Math.hypot(p[0] - z.pts[2][0], p[1] - z.pts[2][1]) < bd && naechster(z.pts, p, 0, 5)[1] < breite * .5);
        if (z) { aufZweig = z; zweigBis = 0; continue; }
        if (bd > breite * .62) { zieh = false; fehler++; knack(p); ton(120, .3, 'square', .12); beben(); sag('Knacks! Da ist das Eis zu dünn. Nochmal ab hier!', null, { immer: true }); return; }
        if (best > bis) { bis = best; if (Math.random() < .3) funken(weg[bis][0] / W * 100, weg[bis][1] / H * 100, 2, '#cfeaff', .4); if (Math.random() < .04) ton(1800 + Math.random() * 600, .08, 'sine', .03); }
        if (bis >= weg.length - 3) { res(true); return; } } };
      window._lab = () => ({ bis, fehler, zieh, auf: !!aufZweig, zweigBis });
    });
    if (!ok || tok !== laeuft) return false; anpassen('labyrinth', fehler > 2 ? 2 : fehler ? 1 : 0); klang.ja(); const z = weg[weg.length - 1]; funken(z[0] / W * 100, z[1] / H * 100, 60, '#9fd8ff', 1.5); await warte(800);
  },

  // Gefühle erkennen und mutig atmen
  async gefuehl(sp, tok) {
    const e = $('#ebene'); frageZeigen('Wie fühlt sich Flöckchen?');
    const reihe = el('div', 'bildwahl'); GEFUEHLE.forEach(([g, n]) => { const k = el('button', 'bildk', g); k.dataset.g = n; k.onpointerdown = () => sag(sprechW(n.toUpperCase()), null, { immer: true }); reihe.append(k); }); e.append(reihe);
    await new Promise(res => [...reihe.children].forEach(k => k.onclick = async () => {
      if (k.dataset.g === 'ängstlich') { klang.ja(); res(); } else { k.classList.add('falsch'); await warte(800); sag('Hmm, schau mal genau. Flöckchens Ohren sind ganz flach, und es zittert ein bisschen.', null, { immer: true }); } }));
    if (tok !== laeuft) return false; e.innerHTML = '';
    await erzaehle('Ja! Flöckchen hat ein bisschen Angst. Das ist ganz normal. Weißt du, was hilft? Ganz tief atmen. Atme mit Flöckchen!');
    const ball = el('div', 'atemball'); const wort = el('div', 'atemwort'); e.append(ball, wort);
    for (let k = 0; k < 3; k++) { if (tok !== laeuft) return false;
      wort.textContent = 'ein …'; ball.animate([{ scale: .5 }, { scale: 1.3 }], { duration: 3500, fill: 'forwards', easing: 'ease-in-out' }); sag('Einatmen …', null, { immer: true }); await warte(3800);
      wort.textContent = 'aus …'; ball.animate([{ scale: 1.3 }, { scale: .5 }], { duration: 3500, fill: 'forwards', easing: 'ease-in-out' }); sag('Ausatmen …', null, { immer: true }); await warte(3800); }
    S.mutig = true; sichern(); klang.ja(); funken(50, 50, 60, '#ffd27a');
  },

  // Wissenskarte (Sammelkarte)
});

// ---------- Profi-Stufe ----------
const satzSprech = z => z.charAt(0) + z.slice(1).toLowerCase().replace(/\b(mond|fisch|eule|laterne|eis|biene|bär|stern|maus|haus|wolf|auto|igel|katze|hunger)\b/g, w => w[0].toUpperCase() + w.slice(1));
async function satzRunde(tok) {
  const [satz, bild] = zufall(SAETZE); const andere = mischen(SAETZE.filter(x => x[0] !== satz)).slice(0, 2);
  const schild = el('div', 'schild satz'); satz.split(' ').forEach((w, k) => { if (k) schild.append(' '); schild.append(lesewort(w.replace('.', ''))); }); schild.append('.');
  schild.onclick = () => sag(satzSprech(satz), [...schild.querySelectorAll('.bu > *')], { immer: true });
  const reihe = el('div', 'bildwahl'); reihe.style.top = '66%';
  mischen([[satz, bild], ...andere]).forEach(([z, b]) => { const k = el('button', 'bildk', b); k.dataset.s = z; reihe.append(k); });
  $('#ebene').append(schild, reihe); frageZeigen('Welcher Satz passt? Lies und tipp auf das Bild!');
  await sag('Welcher Satz passt? Lies und tipp auf das Bild!', null, { immer: true });
  return waehle(reihe, k => k.dataset.s === satz, tok, { vorlesen: false });
}
async function rechenRunde(tok) {
  const plus = Math.random() < .6; let a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 4); if (!plus && b >= a) [a, b] = [b + 1, a];
  const erg = plus ? a + b : a - b;
  const feld = el('div', 'sternfeld rechnen');
  feld.innerHTML = plus ? `<span>${'⭐'.repeat(a)}</span><b>+</b><span>${'⭐'.repeat(b)}</span>` : `<span>${'⭐'.repeat(a - b)}<s>${'⭐'.repeat(b)}</s></span>`;
  const zeile = el('div', 'rechenzeile', plus ? `${a} + ${b} = ?` : `${a} − ${b} = ?`);
  const box = el('div', 'zahlwahl'); box.style.top = '74%';
  mischen([...new Set([erg, erg + 1, Math.max(0, erg - 1), erg + 2])].slice(0, 3).concat(erg).filter((v, k, x) => x.indexOf(v) === k)).slice(0, 3).forEach(o => { const k = el('button', 'zahlk', o); k.dataset.z = o; box.append(k); });
  if (![...box.children].some(k => +k.dataset.z === erg)) { box.lastChild.textContent = erg; box.lastChild.dataset.z = erg; }
  $('#ebene').append(feld, zeile, box); const fr = plus ? 'Wie viele Sterne sind es zusammen?' : 'Wie viele Sterne bleiben übrig?'; frageZeigen(fr); await sag(fr, null, { immer: true });
  if (!plus) feld.querySelector('s')?.animate([{ opacity: 1 }, { opacity: .15, transform: 'translateY(-30%)' }], { duration: 1200, fill: 'forwards', delay: 400 });
  return waehle(box, k => +k.dataset.z === erg, tok, { vorlesen: false });
}
// Wort legen: Buchstaben in die richtige Reihenfolge tippen
SPIELE.legen = async function (sp, tok) {
  return runden('legen', sp.n || 3, async (nv, i) => {
    fortschritt(i, sp.n || 3);
    const pool = Object.keys(BW).filter(w => nv === 1 ? w.length === 3 : nv === 2 ? w.length === 4 : nv === 3 ? w.length === 5 : w.length >= 5 && w.length <= 7);
    const w = zufall(pool.length ? pool : Object.keys(BW)); const extra = nv >= 3 ? 'AEIOUMNRST'.split('').filter(z => !w.includes(z)).slice(0, nv - 1) : [];
    const bild = el('div', 'schild'); bild.innerHTML = `<span style="font-size:1.3em">${BW[w]}</span>`; bild.style.top = '24%'; bild.onclick = () => sag(sprechW(w), null, { immer: true });
    const zeile = el('div', 'legezeile'); [...w].forEach(() => zeile.append(el('span', 'feld')));
    const steine = el('div', 'legesteine'); mischen([...w, ...extra]).forEach(z => { const k = el('button', 'taste', z); k.dataset.z = z; steine.append(k); });
    $('#ebene').append(bild, zeile, steine); frageZeigen('Leg das Wort mit den Buchstaben!');
    await sag('Leg das Wort mit den Buchstaben!', null, { immer: true }); await sag(sprechW(w), null, { immer: true });
    let pos = 0, fehler = 0;
    await new Promise(res => [...steine.children].forEach(k => k.onclick = () => {
      if (k.disabled) return;
      if (k.dataset.z === w[pos]) { klang.hops(pos * 2); zeile.children[pos].textContent = k.dataset.z; zeile.children[pos].classList.add('voll'); k.disabled = true; k.style.opacity = .25; pos++;
        sag(k.dataset.z, null, { immer: true }); if (pos === w.length) { klang.ja(); funken(50, 45, 50); setTimeout(res, 700); } }
      else { fehler++; klang.nein(); k.animate([{ translate: '0' }, { translate: '-8px' }, { translate: '8px' }, { translate: '0' }], 300);
        if (fehler % 2 === 0) { const h = [...steine.children].find(x => !x.disabled && x.dataset.z === w[pos]); h?.animate([{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], { duration: 500, iterations: 2 }); } }
    }));
    if (tok !== laeuft) return false;
    await sag(sprechW(w) + '!', null, { immer: true }); return fehler > 2 ? 2 : fehler ? 1 : 0;
  }, tok);
};

// ---------- Wissenskarten ----------
function wissenKnopf(id) {
  const t = WISSEN[id]; if (!t) return;
  const b = el('button', 'wissenknopf' + (S.wissen?.includes(id) ? ' gesammelt' : ''), '💡'); b.setAttribute('aria-label', 'Wusstest du?');
  b.onclick = async () => { klang.stern(); S.wissen = S.wissen || []; const neu = !S.wissen.includes(id); if (neu) { S.wissen.push(id); sichern(); }
    const k = el('div', 'wissenkarte'); k.innerHTML = `<div class="wk-kopf">💡 Wusstest du?</div><div class="wk-text">${t.replace('Wusstest du? ', '')}</div>${neu ? '<div class="wk-neu">Neue Karte für dein Sternenbuch!</div>' : ''}`;
    k.onclick = () => { verstummen(); k.remove(); }; $('#buehne').append(k); b.classList.add('gesammelt'); await sag(t, null, { immer: true }); };
  $('#sterne').append(b);
}

// ---------- Sticker ----------
function stickerGeben(id) {
  if (!STICKER[id]) return; S.sticker = S.sticker || []; if (S.sticker.includes(id)) return;
  S.sticker.push(id); sichern();
  const s = el('div', 'stickerflug', STICKER[id]); $('#buehne').append(s);
  s.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(-30deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.6) rotate(8deg)', opacity: 1, offset: .35 },
    { transform: 'translate(-50%,-50%) scale(1.4) rotate(0)', opacity: 1, offset: .7 }, { left: '96%', top: '5%', transform: 'translate(-50%,-50%) scale(.3)', opacity: .2 }], { duration: 2200, easing: 'ease-in-out', fill: 'forwards' });
  setTimeout(() => s.remove(), 2300); klang.stern(); const bb = $('#buchknopf'); bb?.animate([{ scale: 1 }, { scale: 1.5 }, { scale: 1 }], { duration: 500, delay: 1900 });
}

// ---------- Sternenbuch ----------
function sternenbuch() {
  verstummen(); const alt = $('#buch'); if (alt) alt.remove();
  const b = el('div'); b.id = 'buch';
  const st = S.sticker || [], wi = S.wissen || [];
  b.innerHTML = `<h2>📖 Flöckchens Sternenbuch</h2>
    <div class="buchteil"><h3>Sticker <small>${st.length} von ${Object.keys(STICKER).length + (S.post?.tage || 0)}</small></h3><div class="stickerraster">${Object.entries(STICKER).map(([id, s]) => `<span class="${st.includes(id) ? 'hat' : ''}">${st.includes(id) ? s : '?'}</span>`).join('')}${Array.from({ length: S.post?.tage || 0 }, () => '<span class="hat">📬</span>').join('')}</div></div>
    <div class="buchteil"><h3>Wissenskarten <small>${wi.length} von ${Object.keys(WISSEN).length}</small></h3><div class="karteraster">${Object.keys(WISSEN).map(id => `<button class="wk ${wi.includes(id) ? 'hat' : ''}" data-id="${id}">${wi.includes(id) ? '💡' : '?'}</button>`).join('')}</div></div>
    <div class="buchteil"><h3>Enden <small>${S.enden.size} von 3</small></h3><div class="stickerraster">${Object.keys(ENDEN).map(x => `<span class="${S.enden.has(x) ? 'hat' : ''}">${S.enden.has(x) ? ENDEN[x][0] : '?'}</span>`).join('')}</div>
    <h3 style="margin-top:.6em">Sternchen <small>${S.sterne.size} von ${GESAMT_STERNE}</small></h3></div>
    <button class="knopf gross" id="buchzu">Zuklappen</button>`;
  $('#buehne').append(b);
  b.querySelectorAll('.wk.hat').forEach(k => k.onclick = () => sag(WISSEN[k.dataset.id], null, { immer: true }));
  $('#buchzu').onclick = () => { verstummen(); b.remove(); };
  sag('Dein Sternenbuch', null, { immer: true });
}

// ---------- Sternenpost (einmal am Tag ein Rätsel) ----------
const heute = () => new Date().toISOString().slice(0, 10);
function postDa() { return (S.post?.letzter || '') !== heute(); }
async function sternenpost() {
  const tok = ++laeuft; verstummen(); aufraeumen(); $('#titel').hidden = true; $('#text').innerHTML = '';
  bildZeigen('gutenacht'); rucksackZeigen();
  const e = $('#ebene'); const brief = el('div', 'briefblatt'); brief.innerHTML = `<div style="font-size:3em">📬</div><div class="klein">Liebes Flöckchen,<br>ich hab ein Rätsel für dich und deine Freundin!</div><div class="unterschrift">Dein ${NAME || 'kleiner Stern'} ★</div>`;
  e.append(brief);
  await sag('Sternenpost! Ein Brief vom kleinen Stern.', null, { immer: true }); await sag('Liebes Flöckchen, ich hab ein Rätsel für dich und deine Freundin!', null, { immer: true });
  await warte(600); if (tok !== laeuft) return;
  const formate = ['anlaut', 'wortlesen', 'zahlen', 'legen', 'reim', 'silben', 'muster'];
  S.post = S.post || { tage: 0, nr: 0 }; const fmt = formate[S.post.nr % formate.length];
  $('#tafel').style.visibility = 'hidden';
  const ok = await SPIELE[fmt]({ n: 3 }, tok); $('#tafel').style.visibility = '';
  if (ok === false || tok !== laeuft) return;
  e.innerHTML = '';
  if (postDa()) { S.post.letzter = heute(); S.post.tage++; S.post.nr++; sichern();
    const s = el('div', 'stickerflug', '📬'); $('#buehne').append(s); s.animate([{ transform: 'translate(-50%,-50%) scale(.2)' }, { transform: 'translate(-50%,-50%) scale(1.6)' }], { duration: 700, fill: 'forwards' }); setTimeout(() => s.remove(), 1800);
    await sag('Ein neuer Sticker für dein Sternenbuch!', null, { immer: true }); }
  else { S.post.nr++; sichern(); }
  const w = $('#wahl'); w.innerHTML = '';
  const k1 = el('button', 'wahlk'); k1.append(el('span', 'ic', '📬'), lesewort('NOCHMAL')); k1.onclick = () => sternenpost();
  const k2 = el('button', 'wahlk'); k2.append(el('span', 'ic', '🗺️'), lesewort('KARTE')); k2.onclick = () => geheZu(S.gesehen.has('karte') ? 'karte' : 'brief');
  w.append(k1, k2); textSetzen('Noch ein Rätsel?'); sag('Noch ein Rätsel?', null, { immer: true });
}

// ---------- Flöckchen-Figur auf der Karte (mit Geschenken) ----------
function floeckchenFigur(x, y) {
  const f = el('div', 'floeckchen'); f.style.left = x + '%'; f.style.top = y + '%';
  f.innerHTML = `<img class="kopf" src="bilder/flocke.webp" alt="Flöckchen">${S.dinge.has('schal') ? '<span class="acc schal">🧣</span>' : ''}${S.dinge.has('laterne') ? '<span class="acc lat">🏮</span>' : ''}${S.enden.has('himmel') ? '<span class="acc krone">👑</span>' : ''}`;
  f.onclick = () => { klang.tipp(); sag('Auuuuuuu! Flöckchen heult vor Freude.', null, { immer: true }); f.animate([{ rotate: '0deg' }, { rotate: '-12deg' }, { rotate: '12deg' }, { rotate: '0deg' }], 600); };
  return f;
}

titel();

// ---------- Antipp-Wunder: Figuren und Dinge im Bild reagieren ----------
const TOENE = {
  uhu() { ton(420, .35, 'sine', .16); ton(380, .5, 'sine', .14, .4); },
  kichern() { for (let i = 0; i < 5; i++) ton(900 + Math.random() * 300, .08, 'triangle', .1, i * .09); },
  brumm() { ton(70, .8, 'sawtooth', .1); ton(90, .6, 'sawtooth', .06, .2); },
  blubb() { for (let i = 0; i < 3; i++) ton(300 + i * 160, .1, 'sine', .14, i * .15); },
  klingel() { [1568, 2093, 1568, 2637].forEach((f, i) => ton(f, .4, 'sine', .07, i * .12)); },
  auu() { try { AC = AC || new AudioContext(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = 'triangle';
    o.frequency.setValueAtTime(500, t); o.frequency.linearRampToValueAtTime(900, t + .4); o.frequency.linearRampToValueAtTime(700, t + 1.3);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .1); g.gain.linearRampToValueAtTime(0, t + 1.4); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + 1.5); } catch (e) {} },
  summ() { ton(220, .6, 'sawtooth', .04); ton(225, .6, 'sawtooth', .04, .05); },
  hatschi() { klang.nieser(); },
  funkel() { klang.stern(); },
  ho() { ton(160, .25, 'triangle', .15); ton(150, .25, 'triangle', .15, .3); ton(140, .35, 'triangle', .15, .6); },
  maeh() { [380, 360, 380, 340].forEach((f, i) => ton(f, .15, 'sawtooth', .05, i * .12)); },
  knister() { for (let i = 0; i < 6; i++) ton(2000 + Math.random() * 2000, .03, 'square', .03, i * .07); },
};
function tippWunder(bild) {
  const liste = POS[bild]?.tipp; if (!liste) return;
  liste.forEach(t => {
    const z = el('button', 'wunder'); Object.assign(z.style, { left: t[0] + '%', top: t[1] + '%', width: t[2] * 2 + '%' });
    z.setAttribute('aria-label', t[3]);
    let n = 0;
    z.onclick = ev => { ev.stopPropagation(); if ($('#ebene .ziel, #ebene #spur, #ebene .schleicher')) return;
      n++; (TOENE[t[4]] || klang.tipp)(); funken(t[0], t[1], 18, t[5] || '#fff6d8', .9); beben2(z);
      const worte = t[3].split('|'); blase(t[0], t[1] - t[2] * 1.2, worte[(n - 1) % worte.length]); if (t[6] && window.WUNDER_FX?.[t[6]]) WUNDER_FX[t[6]](t, n, z); };
    $('#sterne').append(z);
  });
}
function beben2(z) { z.animate([{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], 380); }
function blase(x, y, wort) {
  const b = el('div', 'sprechblase'); b.append(lesewort(wort)); b.style.left = Math.max(8, Math.min(92, x)) + '%'; b.style.top = Math.max(12, y) + '%';
  b.onclick = e => { e.stopPropagation(); sag(sprechbar(wort.replace(/[!?.]/g, '')), [...b.querySelectorAll('.bu > *')], { immer: true }); };
  $('#sterne').append(b); setTimeout(() => b.classList.add('weg'), 2600); setTimeout(() => b.remove(), 3200);
}

// Stimmung (Schnee, Neigen, Licht): effekte.js
