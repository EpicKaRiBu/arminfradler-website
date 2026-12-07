'use strict';
// Erkunden: mit der Laterne leuchten, Waldbewohner finden, Überraschungen

// ---------- Laterne / Lichtkegel ----------
// Papier-Figuren aus dem Sprite-Blatt (bilder/funde/<datei>.webp); fehlt eine, bleibt das Emoji
const FUND_DATEI = { MAUS:'maus', SOCKE:'socke', HASE:'hase', EULE:'eule', PILZ:'pilz', NUSS:'nuss', REH:'reh', IGEL:'igel', KÄFER:'kaefer', FISCH:'fisch', FROSCH:'frosch', KRISTALL:'kristall',
  PINGUIN:'pinguin', FLEDERMAUS:'fledermaus', SCHLÜSSEL:'schluessel', SCHNECKE:'schnecke', ADLER:'adler', BUCH:'buch', FUCHS:'fuchs', ROBOTER:'roboter', TEDDY:'teddy' };
window.FUNDBILDER = true;
const fundBild = (w, ic) => window.FUNDBILDER && FUND_DATEI[w] ? `<img class="fundimg" src="bilder/funde/${FUND_DATEI[w]}.webp" alt="${ic}" draggable="false" onerror="this.replaceWith('${ic}')">` : ic;
let licht = null;
function leuchtKnopf(bild, sz) {
  if (!DUNKEL.includes(bild) || !FUNDE[bild]) return;
  const offen = FUNDE[bild].filter(f => !(S.funde || []).includes(bild + ':' + f[0]));
  const b = el('button', 'leuchtknopf' + (offen.length ? ' lockt' : ''), S.dinge.has('laterne') ? '🏮' : '🔦');
  b.setAttribute('aria-label', 'Leuchten'); b.title = 'Leuchten';
  b.onclick = e => { e.stopPropagation(); licht ? lichtAus() : lichtAn(bild); };
  $('#sterne').append(b);
}
function lichtAn(bild) {
  klang.tipp(); verstummen();
  const c = el('canvas', 'lichtschicht'); $('#buehne').append(c); const bb = B();
  c.width = bb.width * devicePixelRatio; c.height = bb.height * devicePixelRatio; const ctx = c.getContext('2d');
  const gross = S.dinge.has('laterne') ? .2 : .14; let px = .5, py = .45, zeigt = false;
  const funde = (FUNDE[bild] || []).map(([w, ic, x, y]) => ({ w, ic, x, y, id: bild + ':' + w, da: (S.funde || []).includes(bild + ':' + w) }));
  const schicht = el('div', 'fundschicht'); $('#buehne').append(schicht);
  funde.forEach(f => { const d = el('div', 'fund' + (f.da ? ' gefunden' : ''), fundBild(f.w, f.ic)); d.style.left = f.x + '%'; d.style.top = f.y + '%'; f.el = d; schicht.append(d); });
  const zu = el('button', 'knopf lichtzu', '✕'); zu.onclick = e => { e.stopPropagation(); lichtAus(); }; $('#buehne').append(zu);
  licht = { c, schicht, zu, lauf: true };
  sag('Leuchte mit dem Finger herum! Was versteckt sich hier?', null, { immer: true });
  const mal = () => {
    if (!licht || licht.c !== c) return;
    const W = c.width, H = c.height, t = performance.now() / 1000, r = gross * H * (1 + .04 * Math.sin(t * 7) + .02 * Math.sin(t * 17));
    ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H); ctx.fillStyle = 'rgba(3,6,18,.88)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'destination-out';
    const g = ctx.createRadialGradient(px * W, py * H, r * .2, px * W, py * H, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.7, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px * W, py * H, r, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    const g2 = ctx.createRadialGradient(px * W, py * H, 0, px * W, py * H, r); g2.addColorStop(0, 'rgba(255,200,110,.18)'); g2.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
    // Funde sichtbar machen, wenn im Licht
    funde.forEach(f => { const d = Math.hypot((f.x / 100 - px) * W, (f.y / 100 - py) * H); const im = d < r * .75;
      f.el.style.opacity = f.da ? (im ? 1 : .0) : im ? Math.min(1, (r * .75 - d) / (r * .3)) : 0;
      if (im && !f.da && zeigt) { f.halten = (f.halten || 0) + 1; if (f.halten > 18) gefunden(f); } else if (!im) f.halten = 0; });
    requestAnimationFrame(mal);
  };
  mal();
  const pos = e => { const r = c.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; py = (e.clientY - r.top) / r.height; };
  c.onpointerdown = e => { zeigt = true; c.setPointerCapture(e.pointerId); pos(e); };
  c.onpointermove = e => { if (e.pointerType === 'mouse' || zeigt) { zeigt = true; pos(e); } };
  c.onpointerup = () => { zeigt = false; };
}
function gefunden(f) {
  f.da = true; S.funde = S.funde || []; if (!S.funde.includes(f.id)) S.funde.push(f.id); sichern();
  f.el.classList.add('gefunden', 'neu'); klang.ja(); funken(f.x, f.y, 40, '#ffe9a8', 1.2);
  blase(f.x, f.y - 6, f.w);
  if (f.w === 'SOCKE') { const n = S.funde.filter(x => x.endsWith(':SOCKE')).length; sag(n >= ALLE_SOCKEN ? 'Alle Socken gefunden! Der Nikolaus wird sich freuen!' : 'Eine Socke vom Nikolaus!', null, { immer: true }); meldung(`🧦 ${n} von ${ALLE_SOCKEN} Socken`); }
  else { sag(sprechW(f.w), null, { immer: true }); meldung(`${f.ic} entdeckt! (${S.funde.length} von ${ALLE_FUNDE})`); }
  $('#sterne .leuchtknopf')?.classList.toggle('lockt', (FUNDE[S.szeneBild] || []).some(x => !S.funde.includes(S.szeneBild + ':' + x[0])));
}
function lichtAus() { if (!licht) return; licht.c.remove(); licht.schicht.remove(); licht.zu.remove(); licht = null; }
const ALLE_FUNDE = Object.entries(FUNDE).reduce((a, [, l]) => a + l.length, 0);
const ALLE_SOCKEN = Object.values(FUNDE).flat().filter(f => f[0] === 'SOCKE').length;

// ---------- Überraschungen ----------
const DRINNEN = ['werkstatt-grau', 'koenigin', 'hoehle', 'baer-wach', 'fabrik', 'schlafen'];
const UEBERRASCHUNGEN = {
  fuchs: { wo: 'draussen', los() { laeufer('🦊', 'unten', 'Husch!', 'FUCHS'); } },
  hase: { wo: 'draussen', los() { laeufer('🐇', 'hops', 'Husch!', 'HASE'); } },
  eule: { wo: 'draussen', los() { laeufer('🦉', 'oben', null, 'UHU'); TOENE.uhu(); } },
  schneeball: { wo: 'draussen', los() {
    const s = el('button', 'schneeball'); s.style.left = (25 + Math.random() * 50) + '%'; s.style.top = (20 + Math.random() * 30) + '%'; $('#sterne').append(s);
    ton(90, .15, 'square', .2); beben(); sag('Platsch! Ein Schneeball!', null, { immer: true });
    s.onclick = e => { e.stopPropagation(); s.classList.add('weg'); klang.wusch(); funken(parseFloat(s.style.left), parseFloat(s.style.top), 30, '#fff'); setTimeout(() => s.remove(), 600); };
    setTimeout(() => { s.classList.add('weg'); setTimeout(() => s.remove(), 600); }, 9000); } },
  wichtel: { wo: 'alle', los() {
    const w = el('button', 'wichtel', '🧝'); const rechts = Math.random() < .5; w.style[rechts ? 'right' : 'left'] = '-4%'; w.style.top = (35 + Math.random() * 30) + '%'; if (!rechts) w.style.transform = 'scaleX(-1)';
    $('#sterne').append(w); w.animate([{ translate: '0 0' }, { translate: `${rechts ? '-' : ''}70% 0` }], { duration: 700, fill: 'forwards', easing: 'ease-out' });
    w.onclick = e => { e.stopPropagation(); TOENE.kichern(); blase(rechts ? 92 : 8, parseFloat(w.style.top) - 6, 'HIHI'); w.animate([{ translate: `${rechts ? '-' : ''}70% 0` }, { translate: '0 0' }], { duration: 400, fill: 'forwards' }); setTimeout(() => w.remove(), 500); };
    setTimeout(() => { if (w.isConnected) { w.animate([{ translate: `${rechts ? '-' : ''}70% 0` }, { translate: '0 0' }], { duration: 600, fill: 'forwards' }); setTimeout(() => w.remove(), 700); } }, 6000); } },
  maus: { wo: 'drinnen', los() { laeufer('🐭', 'unten', 'Psst!', 'MAUS'); } },
  fledermaus: { wo: 'hoehle', los() { laeufer('🦇', 'flatter', null, 'FLATTER'); } },
  geschenk: { wo: 'draussen', los() {
    const g = el('button', 'geschenkfall', '🎁'); g.style.left = (20 + Math.random() * 60) + '%'; $('#sterne').append(g); sag('Ein Geschenk fällt vom Himmel!', null, { immer: true });
    g.animate([{ top: '-10%', rotate: '-10deg' }, { top: '30%', rotate: '10deg' }, { top: '55%', rotate: '0deg' }], { duration: 4000, fill: 'forwards', easing: 'ease-out' });
    g.onclick = e => { e.stopPropagation(); const inhalt = ['⭐', '🍪', '🧸', '🎈', '🍬', '🔔'][Math.floor(Math.random() * 6)]; g.textContent = inhalt; klang.ja();
      funken(parseFloat(g.style.left), 55, 60, '#ffd27a', 1.4); g.animate([{ scale: 1 }, { scale: 2 }, { scale: 0 }], { duration: 1600, fill: 'forwards' }); setTimeout(() => g.remove(), 1700); }; } },
  wind: { wo: 'draussen', los() { for (let i = 0; i < 40; i++) setTimeout(() => funken(-2, Math.random() * 90, 2, '#fff', 0), i * 30);
    const tf = $('#tafel'); tf.animate([{ rotate: '0deg' }, { rotate: '-1.5deg' }, { rotate: '1deg' }, { rotate: '0deg' }], 900); ton(200, 1.2, 'sawtooth', .02);
    F.teile.push(...Array.from({ length: 60 }, () => ({ x: -5, y: Math.random() * 90, vx: 3 + Math.random() * 3, vy: (Math.random() - .5) * .3, l: 1, f: '#ffffff', g: 1 + Math.random() * 2, stern: false }))); } },
};
function laeufer(ic, art, satz, wort) {
  const l = el('button', 'laeufer ' + art, ic); $('#sterne').append(l);
  const bahn = art === 'oben' ? [{ left: '105%', top: '10%' }, { left: '50%', top: '16%' }, { left: '-8%', top: '8%' }]
    : art === 'flatter' ? [{ left: '-8%', top: '20%' }, { left: '30%', top: '10%' }, { left: '55%', top: '28%' }, { left: '80%', top: '12%' }, { left: '108%', top: '22%' }]
    : art === 'hops' ? [{ left: '-8%', top: '76%' }, { left: '15%', top: '68%' }, { left: '30%', top: '76%' }, { left: '45%', top: '68%' }, { left: '60%', top: '76%' }, { left: '80%', top: '68%' }, { left: '108%', top: '76%' }]
    : [{ left: '-8%', top: '78%' }, { left: '108%', top: '76%' }];
  const a = l.animate(bahn, { duration: art === 'unten' ? 3200 : 6000, easing: 'ease-in-out' }); a.onfinish = () => l.remove();
  if (satz) setTimeout(() => sag(satz, null, { immer: true }), 300);
  l.onclick = e => { e.stopPropagation(); a.pause(); (TOENE[{ '🦊': 'kichern', '🐇': 'hops', '🦉': 'uhu', '🐭': 'kichern', '🦇': 'knister' }[ic]] || klang.tipp)?.call?.(null, 3);
    const r = l.getBoundingClientRect(), b = B(); blase((r.left + r.width / 2 - b.left) / b.width * 100, (r.top - b.top) / b.height * 100, wort);
    setTimeout(() => a.play(), 1200); };
}
function ueberraschung(bild) {
  S.besuchZahl = S.besuchZahl || {}; const n = S.besuchZahl[bild] = (S.besuchZahl[bild] || 0) + 1; sichern();
  const drinnen = DRINNEN.includes(bild);
  const passt = Object.entries(UEBERRASCHUNGEN).filter(([k, u]) => u.wo === 'alle' || (u.wo === 'drinnen' && drinnen) || (u.wo === 'draussen' && !drinnen) || (u.wo === bild));
  const chance = Math.min(.75, .3 + n * .12); // je öfter man wiederkommt, desto mehr passiert
  if (Math.random() > chance || !passt.length) return;
  let wahl; do { wahl = passt[Math.floor(Math.random() * passt.length)]; } while (wahl[0] === S.letzteUeber && passt.length > 1);
  S.letzteUeber = wahl[0];
  setTimeout(() => { if ($('#buehne').classList.contains('spielt') || licht) return; wahl[1].los(); }, 2500 + Math.random() * 6000);
}

// ---------- Einhängen in den Szenenablauf ----------
const _wahlZeigen = wahlZeigen;
wahlZeigen = function (sz, tok) {
  _wahlZeigen(sz, tok);
  S.szeneBild = sz.bild;
  if (!$('#sterne .leuchtknopf')) leuchtKnopf(sz.bild, sz);
  if (!wahlZeigen._letzte || wahlZeigen._letzte !== tok) { wahlZeigen._letzte = tok; ueberraschung(sz.bild); }
};
// Licht schließen beim Szenenwechsel
const _geheZuE = geheZu; geheZu = function (id) { lichtAus(); return _geheZuE(id); };

// ---------- Kristallgrotte: Töne nachspielen ----------
SPIELE.kristalle = async function (sp, tok) {
  const e = $('#ebene'); const noten = [523, 587, 659, 784, 880]; // C D E G A
  const farben = ['#9fd8ff', '#b56cff', '#4cd96b', '#ffd23a', '#ff8ad8'];
  const echt = $('#bild img.da')?.dataset.name === 'grotte' && POS.grotte?.kristalle;
  const orte = echt || [[18, 52], [34, 38], [50, 30], [66, 38], [82, 52]];
  const ks = orte.map(([x, y, w, hh], i) => { const k = el('button', echt ? 'kristall echt' : 'kristall'); k.style.left = x + '%'; k.style.top = y + '%';
    if (echt) { k.style.width = w + '%'; k.style.height = hh + '%'; k.style.animationDelay = (i * .35) + 's'; }
    k.setAttribute('aria-label', 'Kristall ' + (i + 1)); k.style.setProperty('--f', farben[i]); e.append(k); return k; });
  const spiele = (i, dauer = .5) => { ton(noten[i], dauer + .4, 'sine', .16); ton(noten[i] * 2, dauer, 'sine', .04); const k = ks[i]; k.classList.add('klingt'); setTimeout(() => k.classList.remove('klingt'), 380); funken(orte[i][0], orte[i][1], 14, farben[i], .8); };
  // Flöckchens Lied (Anfang von „Pfote drauf und Nase vor“): E E D C | D E E
  const lied = [2, 2, 1, 0, 1, 2, 2];
  const h = hinweis('Hör zu …');
  for (let n = 2; n <= 5; n++) {
    const folge = lied.slice(0, n + (n === 5 ? 2 : 0));
    let ok = false;
    while (!ok) {
      h.textContent = 'Hör zu …'; await warte(700);
      for (const i of folge) { if (tok !== laeuft) return false; spiele(i); await warte(520); }
      h.textContent = 'Jetzt du!';
      ok = await new Promise(res => { let p = 0; ks.forEach((k, i) => k.onclick = () => { spiele(i, .3); if (i === folge[p]) { p++; if (p === folge.length) { ks.forEach(x => x.onclick = null); setTimeout(() => res(true), 500); } } else { ks.forEach(x => x.onclick = null); klang.nein(); setTimeout(() => res(false), 600); } }); });
      if (tok !== laeuft) return false;
      if (!ok) await nochmalSag();
    }
    klang.ja(); await lob();
  }
  h.remove(); for (let r = 0; r < 2; r++) for (const i of lied) { spiele(i); await warte(330); }
  // danach: freies Spielen
  ks.forEach((k, i) => k.onclick = () => spiele(i, .4));
};

// ---------- Wunschwolke: frei malen mit Sternenstaub ----------
SPIELE.staubmalen = async function (sp, tok) {
  const e = $('#ebene'); const c = el('canvas'); c.id = 'spur'; e.append(c); const b = B(); c.width = b.width * devicePixelRatio; c.height = b.height * devicePixelRatio;
  const ctx = c.getContext('2d'); ctx.fillStyle = 'rgba(11,20,48,.55)'; ctx.fillRect(0, 0, c.width, c.height);
  const leiste = el('div', 'malleiste'); let farbe = '#ffd27a', regenbogen = false, stempel = null;
  [['#ffd27a'], ['#ff4a3d'], ['#4cd96b'], ['#3fa2ff'], ['#b56cff'], ['#ffffff'], ['🌈'], ['⭐'], ['❄️'], ['💗']].forEach(([f]) => {
    const k = el('button', 'malfarbe'); if (f.startsWith('#')) k.style.background = f; else k.textContent = f;
    k.onclick = () => { leiste.querySelectorAll('.malfarbe').forEach(x => x.classList.remove('an')); k.classList.add('an'); regenbogen = f === '🌈'; stempel = ['⭐', '❄️', '💗'].includes(f) ? f : null; if (f.startsWith('#')) farbe = f; klang.tipp(); };
    leiste.append(k); });
  leiste.firstChild.classList.add('an');
  const fertig = el('button', 'knopf gross malfertig', '✨ Fertig'); e.append(leiste, fertig);
  let zieh = false, last = null, hue = 0;
  const pt = ev => { const r = c.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * c.width, (ev.clientY - r.top) / r.height * c.height]; };
  const punkt = (x, y, druck) => { hue = (hue + 3) % 360; const f = regenbogen ? `hsl(${hue},95%,65%)` : farbe; const r = (6 + 10 * druck) * devicePixelRatio;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2); g.addColorStop(0, f); g.addColorStop(.35, f + ''); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = .35; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * .35, 0, 7); ctx.fill();
    if (Math.random() < .3) { ctx.fillStyle = f; ctx.beginPath(); ctx.arc(x + (Math.random() - .5) * r * 4, y + (Math.random() - .5) * r * 4, devicePixelRatio * 1.5, 0, 7); ctx.fill(); }
    ctx.restore(); };
  c.onpointerdown = ev => { zieh = true; c.setPointerCapture(ev.pointerId); const [x, y] = pt(ev);
    if (stempel) { ctx.font = `${c.height * .08}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(stempel, x, y); klang.stern(); zieh = false; return; }
    last = [x, y]; punkt(x, y, ev.pressure || .5); ton(400 + Math.random() * 400, .2, 'sine', .04); };
  c.onpointermove = ev => { if (!zieh || stempel) return; for (const e2 of (ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev])) { const [x, y] = pt(e2);
    const d = Math.hypot(x - last[0], y - last[1]); const n = Math.max(1, Math.floor(d / (3 * devicePixelRatio)));
    for (let k = 1; k <= n; k++) punkt(last[0] + (x - last[0]) * k / n, last[1] + (y - last[1]) * k / n, e2.pressure || .5); last = [x, y]; } };
  c.onpointerup = () => { zieh = false; };
  await new Promise(res => fertig.onclick = res); if (tok !== laeuft) return false;
  // Bild klein speichern (bleibt nur auf diesem Gerät)
  const k = el('canvas'); k.width = 300; k.height = 200; k.getContext('2d').drawImage(c, 0, 0, 300, 200);
  S.wunschbilder = (S.wunschbilder || []).slice(-7); S.wunschbilder.push(k.toDataURL('image/jpeg', .7)); sichern();
  c.animate([{ transform: 'scale(1) translateY(0)', opacity: 1 }, { transform: 'scale(.2) translateY(-200%)', opacity: 0 }], { duration: 1800, easing: 'ease-in', fill: 'forwards' });
  klang.wusch(); for (let i = 0; i < 6; i++) setTimeout(() => klang.stern(), 300 + i * 200); await warte(1900);
};

// ---------- Sternenbuch erweitern: Entdeckt, Geheimorte, Wunschbilder ----------
const _sternenbuch = sternenbuch;
sternenbuch = function () {
  _sternenbuch(); const b = $('#buch'); if (!b) return;
  const funde = S.funde || []; const alle = Object.entries(FUNDE).flatMap(([bild, l]) => l.map(f => [bild + ':' + f[0], f[1]]));
  const teil = el('div', 'buchteil');
  teil.innerHTML = `<h3>Entdeckt mit der Laterne <small>${funde.length} von ${ALLE_FUNDE}</small></h3><div class="stickerraster">${alle.map(([id, ic]) => `<span class="${funde.includes(id) ? 'hat' : ''}">${funde.includes(id) ? fundBild(id.split(':')[1], ic) : '?'}</span>`).join('')}</div>
    <h3 style="margin-top:.6em">Geheimorte <small>${(S.geheim || []).length + (S.enden.has('geheim') ? 1 : 0)} von 3</small></h3>
    <div class="stickerraster"><span class="${(S.geheim || []).includes('grotte') ? 'hat' : ''}">${(S.geheim || []).includes('grotte') ? '💎' : '?'}</span><span class="${(S.geheim || []).includes('wunschwolke') ? 'hat' : ''}">${(S.geheim || []).includes('wunschwolke') ? '☁️' : '?'}</span><span class="${S.enden.has('geheim') ? 'hat' : ''}">${S.enden.has('geheim') ? '🔑' : '?'}</span></div>
    ${(S.wunschbilder || []).length ? `<h3 style="margin-top:.6em">Wunschbilder</h3><div class="wunschbilder">${S.wunschbilder.map(u => `<img src="${u}" alt="Wunschbild">`).join('')}</div>` : ''}
    <p class="s" style="margin-top:.6em">🌠 Gefangene Sternschnuppen: ${S.wuensche || 0}</p>`;
  b.insertBefore(teil, $('#buchzu'));
};
