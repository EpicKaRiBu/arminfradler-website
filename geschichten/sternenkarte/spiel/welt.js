'use strict';
// Die Welt im Bild reagiert überall: gemalte Sterne klingen und werden zu Sternbildern,
// Schnee staubt, Pfotenabdrücke bleiben im Schnee, der Himmel funkelt.
// Datengrundlage: window.GEO (werkzeuge/geometrie.py) pro Bild.

const WELT = { kette: [], zuletzt: 0, schritte: 0 };
const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319];

function geoBild() { return document.querySelector('#bild img.da')?.dataset.name; }
function zelle(g, x, y) {
  const row = g.r[Math.max(0, Math.min(g.r.length - 1, Math.floor(y / 100 * g.r.length)))];
  return row ? row[Math.max(0, Math.min(row.length - 1, Math.floor(x / 100 * row.length)))] : 'm';
}
function knirsch(laut = .08) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const n = AC.sampleRate * .18, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2) * (Math.random() < .3 ? 1 : .3);
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 1200; f.Q.value = .8; g.gain.value = laut;
    s.buffer = b; s.connect(f).connect(g).connect(AC.destination); s.start();
  } catch (e) {}
}

// Ebene für Sternbilder und Pfoten
const weltC = el('canvas'); weltC.id = 'weltschicht'; $('#buehne').insertBefore(weltC, $('#funken'));
const WC = weltC.getContext('2d');
const PFOTEN = [];
function weltMalen() {
  const b = $('#buehne').getBoundingClientRect(), W = Math.round(b.width * devicePixelRatio), H = Math.round(b.height * devicePixelRatio);
  if (weltC.width !== W || weltC.height !== H) { weltC.width = W; weltC.height = H; }
  WC.clearRect(0, 0, W, H);
  const t = performance.now();
  // Sternbild-Linien
  const k = WELT.kette; const alt = (t - WELT.zuletzt) / 1000; const a = WELT.fertig ? Math.max(0, 1 - (t - WELT.fertig) / 9000) : Math.max(0, 1 - Math.max(0, alt - 5) / 2);
  if (k.length > 1 && a > 0) {
    WC.save(); WC.globalAlpha = a; WC.strokeStyle = '#fff3c4'; WC.lineWidth = 2.2 * devicePixelRatio; WC.shadowColor = '#ffe9a8'; WC.shadowBlur = 14; WC.setLineDash([6 * devicePixelRatio, 5 * devicePixelRatio]);
    WC.lineDashOffset = -t / 60; WC.beginPath(); k.forEach(([x, y], i) => { const X = x / 100 * W, Y = y / 100 * H; i ? WC.lineTo(X, Y) : WC.moveTo(X, Y); }); WC.stroke(); WC.restore();
  }
  if (a <= 0 && k.length) { WELT.kette = []; WELT.fertig = 0; }
  // Sterne nachglühen
  (WELT.glut || []).forEach(s => { const l = 1 - (t - s.t) / 1600; if (l <= 0) return; const X = s.x / 100 * W, Y = s.y / 100 * H, r = (8 + 26 * l) * devicePixelRatio;
    const g = WC.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(255,250,220,${.9 * l})`); g.addColorStop(1, 'rgba(255,240,180,0)'); WC.fillStyle = g; WC.beginPath(); WC.arc(X, Y, r, 0, 7); WC.fill();
    WC.save(); WC.globalAlpha = l; WC.strokeStyle = '#fff'; WC.lineWidth = 1.5 * devicePixelRatio; WC.beginPath(); WC.moveTo(X - r * 1.4, Y); WC.lineTo(X + r * 1.4, Y); WC.moveTo(X, Y - r * 1.4); WC.lineTo(X, Y + r * 1.4); WC.stroke(); WC.restore(); });
  WELT.glut = (WELT.glut || []).filter(s => t - s.t < 1600);
  // Pfotenabdrücke im Schnee
  for (let i = PFOTEN.length - 1; i >= 0; i--) { const p = PFOTEN[i]; const l = 1 - (t - p.t) / 7000; if (l <= 0) { PFOTEN.splice(i, 1); continue; }
    WC.save(); WC.globalAlpha = .55 * Math.min(1, l * 2); WC.fillStyle = '#5a6b9a'; WC.translate(p.x / 100 * W, p.y / 100 * H); WC.rotate(p.w); const s = (p.s || 1) * H * .012;
    WC.beginPath(); WC.ellipse(0, s * .8, s * 1.1, s * .9, 0, 0, 7); WC.fill();
    [[-1.2, -.6], [-.45, -1.3], [.45, -1.3], [1.2, -.6]].forEach(([x, y]) => { WC.beginPath(); WC.ellipse(x * s, y * s, s * .38, s * .48, 0, 0, 7); WC.fill(); }); WC.restore(); }
  requestAnimationFrame(weltMalen);
}
weltMalen();

const STERNBILDER = ['eine Pfote', 'ein Schlitten', 'ein Wolf', 'eine Laterne', 'ein Hase', 'eine Krone', 'ein Bär', 'eine Mütze'];
function sternTippen(s) {
  const t = performance.now(); if (t - WELT.zuletzt > 7000 || WELT.fertig) { WELT.kette = []; WELT.fertig = 0; }
  WELT.zuletzt = t;
  const schon = WELT.kette.findIndex(([x, y]) => Math.abs(x - s[0]) < .5 && Math.abs(y - s[1]) < .5);
  if (schon >= 0 && schon !== WELT.kette.length - 1 && WELT.kette.length >= 3) {
    // Kreis geschlossen → Sternbild!
    WELT.kette.push([s[0], s[1]]); sternbildFertig(); return;
  }
  if (schon === WELT.kette.length - 1 && schon >= 0) return;
  WELT.kette.push([s[0], s[1]]);
  const n = WELT.kette.length; ton(PENTA[Math.min(PENTA.length - 1, n - 1)], .9, 'sine', .12); ton(PENTA[Math.min(PENTA.length - 1, n - 1)] * 2, .5, 'sine', .03);
  (WELT.glut = WELT.glut || []).push({ x: s[0], y: s[1], t });
  funken(s[0], s[1], 8, '#fff6d8', .5);
  if (n >= 6) sternbildFertig();
}
function sternbildFertig() {
  WELT.fertig = performance.now(); const k = WELT.kette;
  const mx = k.reduce((a, p) => a + p[0], 0) / k.length, my = k.reduce((a, p) => a + p[1], 0) / k.length;
  [0, 1, 2, 3, 4].forEach(i => ton(PENTA[i + 2], .6, 'sine', .08, i * .09));
  k.forEach(([x, y], i) => setTimeout(() => funken(x, y, 14, '#fff3c4', .7), i * 90));
  S.sternbilder = (S.sternbilder || 0) + 1; sichern();
  const wie = STERNBILDER[(S.sternbilder - 1) % STERNBILDER.length];
  const satz = `Ein Sternbild! Es sieht aus wie ${wie}.`;
  meldung('✨ ' + satz, 3500); sag(satz, null, { immer: true });
  if (S.sternbilder === 3) setTimeout(() => { meldung('🌌 Du kennst dich am Himmel richtig aus!', 3500); }, 3800);
}

function schneeFaellt(x, y) {
  for (let i = 0; i < 26; i++) F.teile.push({ x: x + (Math.random() - .5) * 5, y: y + Math.random() * 2, vx: (Math.random() - .5) * .5, vy: Math.random() * .6, l: 1, f: '#ffffff', g: 1.2 + Math.random() * 2.8, stern: false });
  knirsch(.06); setTimeout(() => ton(140, .2, 'sine', .08), 500);
}
function pfote(x, y) {
  WELT.schritte++; const links = WELT.schritte % 2;
  PFOTEN.push({ x: x + (links ? -1.2 : 1.2), y, t: performance.now(), w: (Math.random() - .5) * .5, s: 1 });
  if (PFOTEN.length > 24) PFOTEN.shift();
  knirsch(.07);
  for (let i = 0; i < 6; i++) F.teile.push({ x, y, vx: (Math.random() - .5) * 1.2, vy: -Math.random() * 1.2, l: .6, f: '#eef6ff', g: 1 + Math.random() * 1.5, stern: false });
  if (WELT.schritte === 12) { meldung('🐾 So viele Spuren! Wer war das wohl?', 3000); }
}
function himmelFunkeln(x, y) {
  (WELT.glut = WELT.glut || []).push({ x, y, t: performance.now() }); ton(1568 + Math.random() * 800, .4, 'sine', .05);
  if (Math.random() < .12) { // kleine Sternschnuppe vom Antipp-Punkt
    for (let i = 0; i < 18; i++) F.teile.push({ x: x + i * .9, y: y + i * .35, vx: 1.6, vy: .6, l: 1 - i * .04, f: '#fff6d8', g: 2.2 - i * .1, stern: i === 0 });
    ton(2400, .6, 'sine', .04); ton(1800, .8, 'sine', .03, .1);
  }
}

// Aufgerufen von effekte.js, wenn weder Sternschnuppe noch Wimmel-Ding getroffen wurde
window.weltTipp = (ev, x, y) => {
  if ($('#buehne').classList.contains('spielt') || typeof licht !== 'undefined' && licht) return;
  const bild = geoBild(); const g = (window.GEO || {})[bild]; if (!g) return;
  const [ix, iy] = typeof imBild === 'function' ? imBild(x, y) : [x, y];
  const s = (g.sterne || []).find(s => Math.hypot(ix - s[0], (iy - s[1]) * 2 / 3) < s[2] + 1.8);
  if (s) { const [sx, sy] = typeof aufBuehne === 'function' ? aufBuehne(s[0], s[1]) : s; sternTippen([sx, sy, s[2]]); return; }
  const c = zelle(g, ix, iy);
  if (c === 'h') himmelFunkeln(x, y);
  else if (c === 'k') schneeFaellt(x, y);
  else if (c === 's' && y > 50) pfote(x, y);
  else if (c === 's') { funken(x, y, 10, '#eef6ff', .5); knirsch(.04); }
  else { funken(x, y, 5, '#ffe9a8', .35); ton(900 + Math.random() * 400, .12, 'triangle', .03); }
};

// ---------- Level: Tannen-Klettern (Äste aus dem Bild, Zahlen der Reihe nach) ----------
const WUERFEL = { 1: [[.5, .5]], 2: [[.28, .28], [.72, .72]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.28, .28], [.72, .28], [.28, .72], [.72, .72]],
  5: [[.26, .26], [.74, .26], [.5, .5], [.26, .74], [.74, .74]], 6: [[.28, .22], [.72, .22], [.28, .5], [.72, .5], [.28, .78], [.72, .78]] };
function wuerfelBild(n) { return `<span class="wuerfel">${(WUERFEL[n] || []).map(([x, y]) => `<i style="left:${x * 100}%;top:${y * 100}%"></i>`).join('')}</span>`; }
SPIELE.klettern = async function (sp, tok) {
  const e = $('#ebene'); const nv = niveau('klettern'); const bild = geoBild();
  // Zahlenfolge je nach Niveau
  const kf = window.kletterFolge?.(); const folge = kf ? kf.folge : nv === 1 ? [1, 2, 3, 4] : nv === 2 ? [1, 2, 3, 4, 5] : nv === 3 ? [1, 2, 3, 4, 5, 6] : [2, 4, 6, 8];
  const roh = POS[bild]?.aeste || [[40, 78], [58, 68], [42, 58], [60, 48], [43, 38], [58, 29], [47, 20], [55, 13]];
  const aeste = folge.map((_, i) => roh[Math.round(i * (roh.length - 1) / Math.max(1, folge.length - 1))]);
  const flo = floeckchenFigur(...(POS[bild]?.fuss || [50, 90])); flo.classList.add('kletterer'); e.append(flo);
  // Schilder in gemischter Zuordnung? Nein: die Äste gehen von unten nach oben, die Zahlen stehen der Reihe nach daran.
  // Spannung: zusätzlich Ablenker-Äste mit falschen Zahlen.
  const ablenk = (kf ? kf.falsch.length : nv >= 2 ? nv : 0) ? (POS[bild]?.ablenker || [[30, 64], [70, 56], [32, 34], [68, 24]]).slice(0, kf ? kf.falsch.length : nv) : [];
  const kfFalsch = kf ? [...kf.falsch] : null;
  const falsch = n => { if (kfFalsch?.length) return kfFalsch.shift(); const m = folge.length; let z; do { z = 1 + Math.floor(Math.random() * (nv === 4 ? 9 : m + 2)); } while (folge.includes(z)); return z; };
  const knoepfe = [];
  const schild = ([x, y], n, echt, i) => { const k = el('button', 'astschild' + (echt ? '' : ' ablenker'));
    k.innerHTML = (kf ? Math.max(...folge) <= 6 : nv === 3) && echt && i % 2 ? wuerfelBild(n) : `<b>${n}</b>`; k.style.left = x + '%'; k.style.top = y + '%'; k.dataset.n = n; k.style.animationDelay = (i * .12) + 's';
    e.append(k); knoepfe.push(k); return k; };
  aeste.forEach((p, i) => schild(p, folge[i], true, i)); ablenk.forEach((p, i) => schild(p, falsch(), false, i + aeste.length));
  const h = hinweis(folge[1] - folge[0] === 2 ? `Immer zwei weiter: ${folge[0]}, ${folge[1]}, …` : folge[0] > 1 ? `Fang bei ${folge[0]} an!` : 'Tipp die Äste der Reihe nach!'); setTimeout(() => h.classList.add('weg'), 4000);
  let schritt = 0, fehler = 0, hilfe;
  const hilfeStart = () => { clearTimeout(hilfe); hilfe = setTimeout(() => knoepfe.find(k => +k.dataset.n === folge[schritt] && !k.classList.contains('ablenker'))?.classList.add('hilfe'), 9000); };
  hilfeStart();
  await new Promise(res => knoepfe.forEach(k => k.onclick = ev => {
    ev.stopPropagation(); if (tok !== laeuft) return res();
    const n = +k.dataset.n; const soll = folge[schritt];
    if (n === soll && !k.classList.contains('ablenker')) {
      knoepfe.forEach(x => x.classList.remove('hilfe'));
      const [x, y] = aeste[schritt]; k.classList.add('erreicht'); sag(n + '!', null, { immer: true });
      ton(392 * Math.pow(2, schritt / 5), .35, 'triangle', .12);
      flo.animate([{ left: flo.style.left, top: flo.style.top }, { left: (parseFloat(flo.style.left) + x) / 2 + '%', top: Math.min(parseFloat(flo.style.top), y) - 8 + '%' }, { left: x + '%', top: y - 8 + '%' }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
      flo.style.left = x + '%'; flo.style.top = (y - 8) + '%';
      setTimeout(() => schneeFaellt(x, y + 2), 450);
      schritt++; hilfeStart();
      if (schritt === folge.length) { clearTimeout(hilfe); setTimeout(res, 700); }
    } else {
      fehler++; klang.nein(); k.animate([{ rotate: '0deg' }, { rotate: '-10deg' }, { rotate: '8deg' }, { rotate: '0deg' }], 400);
      const r = k.getBoundingClientRect(), b = B(); schneeFaellt((r.left + r.width / 2 - b.left) / b.width * 100, (r.top - b.top) / b.height * 100);
      sag(schritt ? `Hmm, welche Zahl kommt nach ${folge[schritt - 1]}?` : `Wir fangen mit ${folge[0]} an.`, null, { immer: true });
    }
  }));
  h.remove(); if (tok !== laeuft) return false;
  anpassen('klettern', fehler > 2 ? 2 : fehler ? 1 : 0);
  TOENE.auu(); funken(...aeste[aeste.length - 1], 50, '#ffe9a8', 1.3); await warte(900);
};

// ---------- Besondere Antipp-Wunder (7. Feld in POS[bild].tipp) ----------
function fliege(ic, x, y, bahn, dauer = 1600, cls = 'flieger') {
  const f = el('div', cls, ic); f.style.left = x + '%'; f.style.top = y + '%'; $('#sterne').append(f);
  const a = f.animate(bahn.map(([dx, dy, extra]) => Object.assign({ translate: `${dx}vmin ${dy}vmin` }, extra || {})), { duration: dauer, easing: 'ease-in-out', fill: 'forwards' });
  a.onfinish = () => f.remove(); return f;
}
function rissZeichnen(x, y) {
  const pts = [[x, y]]; let a = Math.random() * 7; for (let i = 0; i < 6; i++) { a += (Math.random() - .5) * 1.4; const l = pts[pts.length - 1]; pts.push([l[0] + Math.cos(a) * 2.2, l[1] + Math.sin(a) * 3]); }
  (WELT.risse = WELT.risse || []).push({ pts, t: performance.now() });
}
const WUNDER_FX = window.WUNDER_FX = {
  nieser(t, n) { if (n % 3) return; klang.nieser(); beben(); funken(t[0], t[1], 110, '#ffffff', 2.4); },
  schneeschwall(t, n) { if (n % 3) return; for (let i = 0; i < 6; i++) setTimeout(() => schneeFaellt(t[0] + (Math.random() - .5) * t[2], t[1] - t[2] + i * 4), i * 120); ton(90, .5, 'sine', .14, .5); },
  biene(t, n) { fliege('🐝', t[0], t[1], [[0, 0], [8, -6], [0, -10], [-8, -6], [0, 0], [6, -16, { opacity: 0 }]], 2200);
    if (n === 5) setTimeout(() => blase(t[0], t[1] - t[2] * 2, 'GUTE NACHT'), 1200); },
  zzz(t, n, z) { const k = n % 6; if (!k) return;
    fliege('💤', t[0] + 2, t[1] - 4, [[0, 0, { scale: .5 + k * .3 }], [4, -8, { scale: .8 + k * .4 }], [8, -16, { scale: 1 + k * .5, opacity: 0 }]], 1800);
    if (k === 5) { setTimeout(() => { beben(); TOENE.brumm(); blase(t[0], t[1] - t[2] * 2.2, 'HONIG?'); }, 700); } },
  blasen(t) { for (let i = 0; i < 3; i++) setTimeout(() => fliege('', t[0] + (Math.random() - .5) * 4, t[1], [[0, 0, { scale: .6 }], [(Math.random() - .5) * 4, -14, { scale: 1.1, opacity: 0 }]], 1500, 'luftblase'), i * 220); },
  riss(t) { rissZeichnen(t[0] + (Math.random() - .5) * t[2], t[1] + (Math.random() - .5) * t[2] * .6); knirsch(.1); },
  nuss(t) { const r = $('#rucksack').getBoundingClientRect(), b = B(); const zx = (r.left + r.width / 2 - b.left) / b.width * 100, zy = (r.top + r.height / 2 - b.top) / b.height * 100;
    const dx = (zx - t[0]) * b.width / Math.min(b.width, b.height), dy = (zy - t[1]) * b.height / Math.min(b.width, b.height);
    fliege('🌰', t[0], t[1], [[0, 0], [dx * .5, dy * .5 - 12], [dx, dy, { scale: .5 }], [dx * .5, dy * .5 - 12], [0, 0]], 1600); },
  zwinkern(t, n) { if (n % 4 === 0) { TOENE.kichern(); blase(t[0], t[1] - t[2] * 2, 'HIHI'); } },
  glocke(t, n) { if (n === 1 || n % 4 === 0) TOENE.klingel(); },
  dampf(t) { for (let i = 0; i < 4; i++) setTimeout(() => fliege('', t[0] + (Math.random() - .5) * 3, t[1], [[0, 0, { scale: .5, opacity: .8 }], [(Math.random() - .5) * 6, -12, { scale: 1.6, opacity: 0 }]], 1700, 'dampfwolke'), i * 200); },
};
// Risse auf der Weltschicht mitzeichnen
const _weltMalenRisse = () => {
  const t = performance.now(); const W = weltC.width, H = weltC.height;
  (WELT.risse || []).forEach(r => { const l = 1 - (t - r.t) / 2500; if (l <= 0) return; WC.save(); WC.globalAlpha = l; WC.strokeStyle = '#f4fbff'; WC.lineWidth = 2 * devicePixelRatio; WC.shadowColor = '#9fd8ff'; WC.shadowBlur = 8;
    WC.beginPath(); r.pts.forEach(([x, y], i) => i ? WC.lineTo(x / 100 * W, y / 100 * H) : WC.moveTo(x / 100 * W, y / 100 * H)); WC.stroke(); WC.restore(); });
  WELT.risse = (WELT.risse || []).filter(r => t - r.t < 2500);
  requestAnimationFrame(_weltMalenRisse);
};
_weltMalenRisse();

// Der kleine Stern als Begleiter: effekte.js / wimmel.js (stern:1)
