'use strict';
// Flöckchens Sternenkarte – lebendige Bühne:
// Atmosphäre (Schnee, Goldstaub, Blasen, Nordlicht, Laternenlicht, Sternschnuppen zum Wünschen),
// Wimmel-Entdeckungen (jedes Bild hat Dinge zum Antippen, die wackeln, klingen und sprechen),
// der kleine Stern als Begleiter mit Tipps, Neigen und Schütteln (Schneekugel), Mikrofon-Spiele,
// Spieluhr-Musik, Übergänge aus dem Fingerpunkt, Farb-Feiern. Alles bleibt auf dem Gerät.

// ================= Bühnen-Transform (Atmen + Neigen) =================
const T = { s: 1.02, tx: 0, ty: 0, nx: 0, ny: 0, wind: 0, ruhe: matchMedia('(prefers-reduced-motion: reduce)').matches };
(() => { const st = document.createElement('style'); st.textContent = `#bild img.da{animation:none}`; document.head.append(st); })();
function buehneTakt(t) {
  const a = T.ruhe ? 0 : Math.sin(t / 4200) * .5 + .5;
  T.s = 1.025 + a * .03;
  const zx = T.ruhe ? 0 : T.nx * 1.4, zy = T.ruhe ? 0 : T.ny * 1.0;
  T.tx += ((-a * .5 + zx) - T.tx) * .06; T.ty += ((-a * .35 + zy) - T.ty) * .06;
  $('#bild').style.transform = `translate(${T.tx}%, ${T.ty}%) scale(${T.s})`;
}
// Stage-Prozent → Bild-Prozent (Transform herausrechnen)
function imBild(x, y) { return [50 + (x - 50 - T.tx) / T.s, 50 + (y - 50 - T.ty) / T.s]; }
function aufBuehne(x, y) { return [50 + (x - 50) * T.s + T.tx, 50 + (y - 50) * T.s + T.ty]; }
const aktName = () => { const n = document.querySelector('#bild img.da')?.dataset.name || ''; return n === 'werkstatt-grau' && $('#bunt')?.style.opacity === '1' ? 'werkstatt-bunt' : n; };

// Zeiger und Neigung
let letzterTipp = [50, 50], zeigerUnten = false, ruheSeit = performance.now(), zeiger = null;
$('#buehne').addEventListener('pointerdown', ev => { letzterTipp = proz(ev); zeigerUnten = true; ruheSeit = performance.now(); zeiger = proz(ev); }, true);
addEventListener('pointerup', () => { zeigerUnten = false; zeiger = null; });
$('#buehne').addEventListener('pointermove', ev => {
  const p = proz(ev); if (ev.pointerType === 'mouse' && !T.gyro) { T.nx = (p[0] - 50) / 50 * -.6; T.ny = (p[1] - 50) / 50 * -.5; }
  if (!zeigerUnten) return; zeiger = p; ruheSeit = performance.now();
  if (ev.target.id === 'spur' || ev.target.closest('.tasten')) return;
  if (Math.random() < .55) { const f = S.farben.size ? FARBEN[[...S.farben][Math.floor(Math.random() * S.farben.size)]].hex : '#ffe7a8'; funken(p[0], p[1], 1, f, .25); }
});
let schuettelT = 0, gx = 0, gy = 0;
function bewegungAn() {
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; T.gyro = true;
    const quer = Math.abs(screen.orientation?.angle ?? window.orientation ?? 0) === 90;
    const g = quer ? e.beta : e.gamma, b = quer ? e.gamma : e.beta;
    T.nx = Math.max(-1, Math.min(1, g / 25)) * (quer && (screen.orientation?.angle ?? window.orientation) < 0 ? 1 : -1) * -1;
    T.ny = Math.max(-1, Math.min(1, ((b || 0) - (quer ? 0 : 40)) / 25)) * -.6; T.wind = T.nx * -1.2; });
  addEventListener('devicemotion', e => { const a = e.acceleration || {}; const k = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    if (k > 18 && performance.now() - schuettelT > 2500) { schuettelT = performance.now(); schneekugel(); } });
}
function bewegungErlauben() {
  const D = window.DeviceOrientationEvent, M = window.DeviceMotionEvent;
  if (D?.requestPermission) { D.requestPermission().then(r => { if (r === 'granted') { M?.requestPermission?.().catch(() => {}); bewegungAn(); } }).catch(() => {}); }
  else bewegungAn();
}
['#los', '#weiter', '#post'].forEach(s => $(s)?.addEventListener('click', () => { if (!T.erlaubt) { T.erlaubt = true; bewegungErlauben(); } musik.start(); }, true));

// ================= Atmosphäre-Leinwand =================
const atmo = el('canvas'); atmo.id = 'atmo'; atmo.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';
$('#bild').after(atmo);
const A = { ctx: atmo.getContext('2d'), flocken: [], gold: [], blasen: [], schnuppe: null, naechsteSchnuppe: performance.now() + 5000, cfg: {}, wirbel: 0, glanz: [] };
function atmoGroesse() { const b = B(); atmo.width = b.width * Math.min(2, devicePixelRatio); atmo.height = b.height * Math.min(2, devicePixelRatio); }
addEventListener('resize', atmoGroesse); atmoGroesse();
// weiche Punkt-Sprites
function sprite(farbe, r = 32) { const c = el('canvas'); c.width = c.height = r * 2; const x = c.getContext('2d'); const g = x.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, farbe); g.addColorStop(.35, farbe + 'cc'); g.addColorStop(1, farbe + '00'); x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); return c; }
const SPR = { schnee: sprite('#ffffff'), gold: sprite('#ffd27a'), blau: sprite('#bfe6ff'), lila: sprite('#d9c8ff'), gruen: sprite('#c8ffb0') };

function atmoSetzen(name) {
  const c = ATMO[name] || {}; A.cfg = c;
  const n = T.ruhe ? Math.round((c.schnee || 0) / 3) : (c.schnee || 0);
  while (A.flocken.length < n) A.flocken.push(neueFlocke(true)); A.flocken.length = n;
  const g = c.gold || 0; while (A.gold.length < g) A.gold.push(neuesGold(true)); A.gold.length = g;
  A.blasen.length = 0;
}
function neueFlocke(irgendwo) { const z = .35 + Math.random() * .65; return { x: Math.random() * 100, y: irgendwo ? Math.random() * 100 : -3, z, ph: Math.random() * 7, vx: 0, vy: 0 }; }
function neuesGold(irgendwo) { const f = A.cfg.goldFarbe || 'gold'; return { x: Math.random() * 100, y: irgendwo ? Math.random() * 100 : 102, z: .4 + Math.random() * .6, ph: Math.random() * 7, f }; }
function schneekugel() {
  A.wirbel = 1; klang.glocken(); beben();
  if (!A.flocken.length) for (let i = 0; i < 160; i++) A.flocken.push(neueFlocke(true));
  A.flocken.forEach(f => { f.vx += (Math.random() - .5) * 3; f.vy -= Math.random() * 2.5; });
  if (!S.schneekugel) { S.schneekugel = true; sichern(); meldung('❄️ Schneekugel! Du hast den Wald geschüttelt.', 3000); sag('Huiii! Lauter Schnee!', null, { immer: true }); }
}
function atmoTakt(t) {
  const ctx = A.ctx, W = atmo.width, H = atmo.height, c = A.cfg; ctx.clearRect(0, 0, W, H);
  const P = (x, y) => { const [sx, sy] = aufBuehne(x, y); return [sx / 100 * W, sy / 100 * H]; };
  // Nordlicht
  if (c.nordlicht && !T.ruhe) { ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let k = 0; k < 3; k++) { const g = ctx.createLinearGradient(0, 0, 0, H * .5); const col = ['#3cffb4', '#7a6bff', '#38d4ff'][k];
      g.addColorStop(0, col + '00'); g.addColorStop(.5, col + '2a'); g.addColorStop(1, col + '00'); ctx.fillStyle = g; ctx.beginPath();
      for (let x = 0; x <= 1.001; x += .02) { const y = .12 + .06 * Math.sin(x * 5 + t / 2600 + k * 2) + .03 * Math.sin(x * 13 - t / 1700 + k); ctx.lineTo(x * W, y * H); }
      for (let x = 1; x >= -.001; x -= .02) { const y = .30 + .06 * Math.sin(x * 4 + t / 3000 + k * 1.3) + .04 * Math.sin(x * 9 + t / 1900); ctx.lineTo(x * W, y * H); }
      ctx.fill(); } ctx.restore(); }
  // Laternen- und Fensterlicht (flackert)
  if (c.licht) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
    c.licht.forEach(([x, y, r, f = '#ffb347'], i) => { const fl = .55 + .25 * Math.sin(t / 170 + i * 3) * Math.sin(t / 470 + i) + .2 * Math.sin(t / 1300 + i);
      const [X, Y] = P(x, y); const R = r / 100 * W * (1 + .06 * fl); const g = ctx.createRadialGradient(X, Y, 0, X, Y, R);
      g.addColorStop(0, f + Math.round(70 * fl).toString(16).padStart(2, '0')); g.addColorStop(1, f + '00'); ctx.fillStyle = g; ctx.fillRect(X - R, Y - R, R * 2, R * 2); });
    ctx.restore(); }
  // Funkeln an hellen Stellen (Sterne im Bild)
  if (c.funkeln && !T.ruhe) { if (Math.random() < .08) A.glanz.push({ x: 4 + Math.random() * 92, y: 2 + Math.random() * (c.funkeln), l: 1 });
    A.glanz = A.glanz.filter(g => (g.l -= .02) > 0); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    A.glanz.forEach(g => { const [X, Y] = P(g.x, g.y); const r = Math.sin(g.l * Math.PI) * W * .008; ctx.strokeStyle = `rgba(255,240,200,${g.l})`; ctx.lineWidth = W * .0012;
      ctx.beginPath(); ctx.moveTo(X - r * 2, Y); ctx.lineTo(X + r * 2, Y); ctx.moveTo(X, Y - r * 2); ctx.lineTo(X, Y + r * 2); ctx.stroke(); ctx.drawImage(SPR.gold, X - r, Y - r, r * 2, r * 2); }); ctx.restore(); }
  // Schnee (drei Tiefen, Wind aus der Neigung, Finger schiebt Flocken weg)
  A.wirbel *= .985; const wind = T.wind + Math.sin(t / 5000) * .25;
  for (const f of A.flocken) {
    f.ph += .02; const sw = Math.sin(f.ph) * .05 * f.z;
    f.vx += (wind * .03 * f.z - f.vx) * .02; f.vy += ((.06 + .1 * f.z) - f.vy) * .02 * (1 - A.wirbel);
    if (A.wirbel > .05) { const dx = f.x - 50, dy = f.y - 50; f.vx += -dy * .002 * A.wirbel; f.vy += dx * .002 * A.wirbel; }
    if (zeiger) { const dx = f.x - zeiger[0], dy = (f.y - zeiger[1]) / 1.5, d = Math.hypot(dx, dy); if (d < 9) { f.vx += dx / (d + 1) * .25; f.vy += dy / (d + 1) * .25; } }
    f.x += f.vx + sw; f.y += f.vy;
    if (f.y > 103 || f.x < -5 || f.x > 105 || f.y < -20) Object.assign(f, neueFlocke(false), { x: f.x < -5 ? 104 : f.x > 105 ? -4 : Math.random() * 100 });
    const X = f.x / 100 * W, Y = f.y / 100 * H, r = W * .0045 * f.z * f.z;
    ctx.globalAlpha = .35 + .55 * f.z; ctx.drawImage(SPR.schnee, X - r, Y - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
  // Goldstaub / Glühwürmchen
  for (const g of A.gold) { g.ph += .015; g.y -= .03 * g.z; g.x += Math.sin(g.ph) * .04;
    if (g.y < -3) Object.assign(g, neuesGold(false));
    const [X, Y] = P(g.x, g.y); const r = W * .006 * g.z * (1 + .5 * Math.sin(g.ph * 3)); ctx.globalAlpha = .4 + .4 * Math.sin(g.ph * 2) ** 2; ctx.drawImage(SPR[g.f] || SPR.gold, X - r, Y - r, r * 2, r * 2); }
  ctx.globalAlpha = 1;
  // Blasen unter dem Eis
  if (c.blasen) { if (Math.random() < .03) A.blasen.push({ x: c.blasen[0] + (Math.random() - .5) * c.blasen[2], y: c.blasen[1], r: .4 + Math.random() * .8, ph: Math.random() * 7 });
    A.blasen = A.blasen.filter(b => b.y > c.blasen[1] - 22); ctx.strokeStyle = '#d8f2ff99'; ctx.lineWidth = W * .0012;
    for (const b of A.blasen) { b.y -= .06; b.ph += .08; const [X, Y] = P(b.x + Math.sin(b.ph) * .5, b.y); const r = b.r / 100 * W; ctx.globalAlpha = Math.min(1, (b.y - c.blasen[1] + 22) / 6);
      ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.stroke(); ctx.fillStyle = '#ffffffaa'; ctx.beginPath(); ctx.arc(X - r * .35, Y - r * .35, r * .25, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; }
  // Sternschnuppe (antippen = Wunsch)
  if (c.schnuppen && !T.ruhe) {
    if (!A.schnuppe && t > A.naechsteSchnuppe) { const x = 15 + Math.random() * 60; A.schnuppe = { x, y: 4 + Math.random() * 14, vx: 1.1 + Math.random() * .6, vy: .45 + Math.random() * .3, l: 1, spur: [] }; }
    const s = A.schnuppe;
    if (s) { s.x += s.vx * .55; s.y += s.vy * .55; s.l -= .005; s.spur.push([s.x, s.y]); if (s.spur.length > 26) s.spur.shift();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      s.spur.forEach(([x, y], i) => { if (!i) return; const [ax, ay] = P(...s.spur[i - 1]), [bx, by] = P(x, y); ctx.strokeStyle = `rgba(255,236,190,${i / s.spur.length * s.l})`; ctx.lineWidth = W * .004 * i / s.spur.length; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); });
      const [X, Y] = P(s.x, s.y); const r = W * .012; ctx.globalAlpha = s.l; ctx.drawImage(SPR.gold, X - r, Y - r, r * 2, r * 2); ctx.restore();
      if (s.l <= 0 || s.x > 105) { A.schnuppe = null; A.naechsteSchnuppe = t + 7000 + Math.random() * 9000; } }
  }
}
function wunsch(x, y) {
  const s = A.schnuppe; if (!s) return false; const [sx, sy] = aufBuehne(s.x, s.y);
  if (Math.hypot(x - sx, (y - sy) / 1.5) > 12) return false;
  A.schnuppe = null; A.naechsteSchnuppe = performance.now() + 9000;
  S.wuensche = (S.wuensche || 0) + 1; sichern(); klang.wunsch(); funken(sx, sy, 70, '#fff3c4', 1.8);
  for (let i = 0; i < 5; i++) setTimeout(() => funken(sx + (Math.random() - .5) * 20, sy + Math.random() * 10, 14, '#ffd27a', .8), i * 120);
  const t = S.wuensche === 1 ? 'Eine Sternschnuppe! Schnell, wünsch dir was! Aber pssst, nicht verraten.' : zufall(['Wünsch dir was!', 'Pssst, nicht verraten!', 'Noch ein Wunsch!']);
  meldung(`🌠 ${S.wuensche === 1 ? 'Wünsch dir was!' : S.wuensche + ' Wünsche'}`, 2600); sag(t, null, { immer: true }); return true;
}

// ================= Wimmel: Dinge im Bild zum Antippen =================
function entdeckte() { S.entdeckt = S.entdeckt || []; return S.entdeckt; }
const ALLE_WIMMEL = () => Object.values(WIMMEL).reduce((a, l) => a + l.length, 0);
function wackeln(name, w, staerke = 1) {
  const src = `bilder/${name}.webp`; const d = el('div', 'wimmel');
  const rx = w.r, ry = w.r * 1.5;
  d.style.cssText = `position:absolute;inset:0;background:url(${src}) center/100% 100%;clip-path:ellipse(${rx}% ${ry}% at ${w.x}% ${w.y}%);transform-origin:${w.x}% ${w.y + ry * .6}%;pointer-events:none;z-index:2`;
  $('#bild').append(d);
  const art = w.bew || 'hupf';
  const K = {
    hupf: [{ transform: 'scale(1)' }, { transform: 'scale(1.08,.94)' }, { transform: 'translateY(-4%) scale(.96,1.08)' }, { transform: 'translateY(0) scale(1.04,.97)' }, { transform: 'scale(1)' }],
    wackel: [{ transform: 'rotate(0)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(0)' }],
    gross: [{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(1.14)', filter: 'brightness(1.35)' }, { transform: 'scale(1)', filter: 'brightness(1)' }],
    schwing: [{ transform: 'rotate(0)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(1.5deg)' }, { transform: 'rotate(0)' }],
    leucht: [{ filter: 'brightness(1)' }, { filter: 'brightness(1.8) saturate(1.3)' }, { filter: 'brightness(1)' }],
  }[art];
  d.animate(K, { duration: 900 * staerke, easing: 'cubic-bezier(.3,1.5,.5,1)' }).onfinish = () => d.remove();
}
const WIRKUNG = {
  schnee(x, y) { klang.plopp(); for (let i = 0; i < 26; i++) A.flocken.push(Object.assign(neueFlocke(true), { x: x + (Math.random() - .5) * 8, y: y + Math.random() * 4, z: .8 + Math.random() * .2, vx: (Math.random() - .5) * .3, vy: .2 + Math.random() * .3 })); setTimeout(() => { A.flocken.length = Math.max((A.cfg.schnee || 0), A.flocken.length - 26); }, 9000); funken(x, y, 18, '#ffffff', .7); },
  gold(x, y) { funken(x, y, 40, '#ffd27a', 1.1); },
  herz(x, y) { for (let i = 0; i < 5; i++) { const h = el('div', 'herzchen', '♥'); h.style.left = (x + (Math.random() - .5) * 6) + '%'; h.style.top = y + '%'; h.style.animationDelay = i * .12 + 's'; $('#ebene').append(h); setTimeout(() => h.remove(), 2600); } },
  noten(x, y) { for (let i = 0; i < 4; i++) { const h = el('div', 'herzchen', ['♪', '♫', '♩', '♬'][i]); h.style.left = (x + (Math.random() - .5) * 8) + '%'; h.style.top = y + '%'; h.style.animationDelay = i * .2 + 's'; h.style.color = '#ffe7a8'; $('#ebene').append(h); setTimeout(() => h.remove(), 2800); } },
  blasen(x, y) { for (let i = 0; i < 6; i++) setTimeout(() => { const b = el('div', 'blase'); b.style.left = (x + (Math.random() - .5) * 4) + '%'; b.style.top = y + '%'; $('#ebene').append(b); setTimeout(() => b.remove(), 2700); ton(500 + i * 90, .12, 'sine', .1); }, i * 160); },
  zzz(x, y) { for (let i = 0; i < 3; i++) setTimeout(() => { const z = el('div', 'zzz', 'z'); z.style.left = x + '%'; z.style.top = y + '%'; z.style.fontSize = (1 + i * .4) + 'em'; $('#ebene').append(z); setTimeout(() => z.remove(), 3000); }, i * 350); },
  dampf(x, y) { for (let i = 0; i < 8; i++) setTimeout(() => funken(x + (Math.random() - .5) * 3, y, 2, '#ffffff', .25), i * 90); },
  regenbogen(x, y) { FARB_REIHE.forEach((f, i) => setTimeout(() => funken(x, y, 12, FARBEN[f].hex, 1), i * 90)); },
};
function wimmelTipp(x, y) {
  const name = aktName(); const liste = WIMMEL[name]; if (!liste) return false;
  const [ix, iy] = imBild(x, y);
  const i = liste.findIndex(w => Math.hypot(ix - w.x, (iy - w.y) / 1.5) < w.r * 1.15); if (i < 0) return false;
  const w = liste[i]; ruheSeit = performance.now();
  wackeln(name, w);
  if (w.ton && klang[w.ton]) klang[w.ton](); else klang.tipp();
  const [bx, by] = aufBuehne(w.x, w.y);
  if (w.fx && WIRKUNG[w.fx]) WIRKUNG[w.fx](bx, by); else funken(bx, by, 14, '#fff3c4', .6);
  if (w.wort) { w._w = (w._w || 0) + 1; const worte = w.wort.split('|'); blase(bx, by - w.r * 1.7, worte[(w._w - 1) % worte.length]);
    if (w.wfx && window.WUNDER_FX?.[w.wfx]) WUNDER_FX[w.wfx]([bx, by, w.r * 1.2], w._w, $('#ebene')); }
  if (w.stern) { sternSpricht(); }
  else if (w.sag) { const t = Array.isArray(w.sag) ? w.sag[(w._n = ((w._n ?? -1) + 1)) % w.sag.length] : w.sag; sag(t, null, { immer: true }); }
  const id = name + ':' + i, E = entdeckte();
  if (!E.includes(id)) { E.push(id); sichern();
    const hier = liste.filter((_, k) => E.includes(name + ':' + k)).length;
    if (hier === liste.length) { setTimeout(() => { meldung('👀 Alles entdeckt in diesem Bild!', 3200); klang.ja(); for (let k = 0; k < 6; k++) setTimeout(() => funken(10 + Math.random() * 80, 10 + Math.random() * 30, 20, '#ffd27a', 1), k * 150); }, 700); }
    else meldung(`👀 Entdeckt! ${hier} von ${liste.length}`, 1600);
  }
  return true;
}
// Klicks auf freie Bildfläche
$('#buehne').addEventListener('click', ev => {
  const t = ev.target; if (!(t === $('#ebene') || t === $('#buehne') || t.closest('#bild') || t === atmo)) return;
  if (!$('#titel').hidden || $('#buch') || !$('#menuefeld').hidden) return;
  const [x, y] = proz(ev);
  if (wunsch(x, y)) return;
  if (wimmelTipp(x, y)) return;
  window.weltTipp?.(ev, x, y);
});

// ================= Der kleine Stern als Begleiter =================
function sternSpricht() {
  const sz = S.szene; let t = TIPPS[sz]; if (typeof t === 'function') t = t(S);
  klang.kicher();
  if (t) sag(t, null, { immer: true }); else sag(zufall(STERN_SAGT), null, { immer: true });
}
// Nichts passiert? Der Stern und die Knöpfe melden sich sanft.
setInterval(() => {
  if (!$('#titel').hidden || document.hidden) return; const still = performance.now() - ruheSeit;
  if (still > 22000 && $('#wahl').children.length) { ruheSeit = performance.now();
    const w = WIMMEL[aktName()]?.find(x => x.stern);
    if (w) { const [x, y] = aufBuehne(w.x, w.y); const r = ringAn(x, y, w.r * 1.3); $('#ebene').append(r); setTimeout(() => r.remove(), 4000); }
    [...$('#wahl').children].forEach((k, i) => k.animate([{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '0deg' }], { duration: 500, delay: i * 150 })); }
}, 2000);
['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => ruheSeit = performance.now()));

// ================= Übergänge: neues Bild öffnet sich vom Fingerpunkt =================
const _bildZeigen2 = bildZeigen;
bildZeigen = function (name, sofort) {
  const r = _bildZeigen2(name, sofort);
  const img = [...document.querySelectorAll('#bild img')].find(i => i.dataset.name === name && !i.classList.contains('da'));
  if (img && !T.ruhe) { const [x, y] = imBild(...letzterTipp);
    const los = () => img.animate([{ clipPath: `circle(0% at ${x}% ${y}%)`, filter: 'brightness(2.2)' }, { clipPath: `circle(75% at ${x}% ${y}%)`, filter: 'brightness(1.15)', offset: .7 }, { clipPath: `circle(120% at ${x}% ${y}%)`, filter: 'brightness(1)' }], { duration: 1100, easing: 'cubic-bezier(.5,0,.2,1)' });
    if (img.complete && img.naturalWidth) los(); else img.addEventListener('load', los, { once: true }); }
  if (name !== 'werkstatt-grau' && $('#bahnfarben')) $('#bahnfarben').style.opacity = 0;
  atmoSetzen(name); musik.ort(name);
  return r;
};

// ================= Farben feiern =================
const _bekommen = bekommen;
bekommen = function (g) {
  const neu = FARBEN[g] && !S.farben.has(g);
  _bekommen(g);
  if (!neu) return;
  const f = FARBEN[g].hex;
  const welle = el('div', 'farbwelle'); welle.style.setProperty('--f', f); $('#buehne').append(welle); setTimeout(() => welle.remove(), 1600);
  const kugel = el('div', 'farbkugel'); kugel.style.setProperty('--f', f); $('#buehne').append(kugel);
  setTimeout(() => { const ziel = [...document.querySelectorAll('#rucksack .farbe')][FARB_REIHE.indexOf(g)]; const b = B();
    const r = ziel?.getBoundingClientRect(); const zx = r ? (r.left + r.width / 2 - b.left) / b.width * 100 : 10, zy = r ? (r.top + r.height / 2 - b.top) / b.height * 100 : 5;
    kugel.animate([{ left: '50%', top: '45%', scale: 1.4 }, { left: (zx + 50) / 2 + '%', top: '8%', scale: 1, offset: .5 }, { left: zx + '%', top: zy + '%', scale: .3 }], { duration: 1100, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
      kugel.remove(); ziel?.animate([{ scale: 1 }, { scale: 2.2 }, { scale: 1 }], 600); funken(zx, zy, 30, f, .9); ton(1568, .4, 'sine', .1); }; }, 700);
  for (let i = 0; i < 40; i++) setTimeout(() => funken(Math.random() * 100, -2, 2, f, .9), i * 25);
  if (S.farben.size === 5) setTimeout(() => { meldung('🌈 Alle fünf Farben!', 3000); regenbogenBogen(); }, 1900);
};
function regenbogenBogen() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 100 66'); svg.classList.add('bogen');
  svg.innerHTML = FARB_REIHE.map((f, i) => `<path d="M ${8 + i * 2.2} 64 A ${42 - i * 2.2} ${46 - i * 2.2} 0 0 1 ${92 - i * 2.2} 64" fill="none" stroke="${FARBEN[f].hex}" stroke-width="2.2" stroke-linecap="round" pathLength="1"/>`).join('');
  $('#buehne').append(svg); [0, 1, 2, 3, 4].forEach(i => ton([523, 659, 784, 988, 1175][i], .6, 'triangle', .1, i * .12)); setTimeout(() => svg.remove(), 4200);
}

// ================= Mikrofon-Spiele (rufen, pusten) – nur auf dem Gerät, nichts wird gespeichert =================
let MIK = null;
async function mikrofon() {
  if (MIK) return MIK;
  try { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const q = AC.createMediaStreamSource(s), an = AC.createAnalyser(); an.fftSize = 1024; q.connect(an);
    const d = new Float32Array(an.fftSize); MIK = { s, pegel() { an.getFloatTimeDomainData(d); let x = 0; for (const v of d) x += v * v; return Math.sqrt(x / d.length); }, aus() { s.getTracks().forEach(t => t.stop()); MIK = null; } };
    return MIK; } catch (e) { return null; }
}
// Lautstärke-Spiel: füllt einen Balken. Mikrofon wenn erlaubt, sonst Knopf schnell antippen.
function lautSpiel(tok, { titel, knopf, bild, beiPegel }) {
  return new Promise(async res => {
    const e = $('#ebene'); const box = el('div', 'lautbox');
    box.innerHTML = `<div class="lt-titel">${titel}</div><div class="lt-balken"><i></i></div><div class="lt-knoepfe"><button class="knopf gross lt-mik">🎤 Mit Mikrofon</button><button class="knopf lt-tipp">${knopf}</button></div>`;
    e.append(box); let voll = 0, aktiv = true, mik = null; const balken = box.querySelector('i');
    const fertig = () => { if (!aktiv) return; aktiv = false; mik?.aus(); box.classList.add('voll'); setTimeout(() => { box.remove(); res(true); }, 700); };
    const setze = (zuwachs) => { voll = Math.min(1, Math.max(0, voll + zuwachs)); balken.style.width = voll * 100 + '%'; beiPegel(voll, zuwachs); if (voll >= 1) fertig(); };
    box.querySelector('.lt-tipp').onclick = () => { klang.tipp(); setze(.12); };
    box.querySelector('.lt-mik').onclick = async ev => { ev.target.disabled = true; ev.target.textContent = '🎤 …'; mik = await mikrofon();
      if (!mik) { ev.target.textContent = '🎤 geht nicht'; return; } ev.target.textContent = '🎤 Ich höre zu!'; ev.target.classList.add('hoert');
      const t0 = performance.now(); let ruhe = 0, n = 0; // erst kurz die Stille messen, dann zählt nur, was deutlich lauter ist
      const lauf = () => { if (!aktiv || tok !== laeuft) { mik?.aus(); return; } const p = mik.pegel();
        if (performance.now() - t0 < 600) { ruhe += p; n++; } else { const schwelle = Math.max(.03, Math.min(.12, (ruhe / Math.max(1, n)) * 3)); if (p > schwelle) setze(Math.min(.03, (p - schwelle * .8) * .3)); else setze(-.002); }
        requestAnimationFrame(lauf); }; lauf(); };
    const iv = setInterval(() => { if (tok !== laeuft) { clearInterval(iv); aktiv = false; mik?.aus(); box.remove(); res(false); } if (!aktiv) clearInterval(iv); }, 300);
  });
}
Object.assign(SPIELE, {
  async rufen(sp, tok, sz) {
    const [fx, fy] = aufBuehne(...(POS.rufen?.floeckchen || [40, 62]));
    let letzte = 0;
    const ok = await lautSpiel(tok, { titel: 'Ruf ganz laut: HALLOOO!', knopf: '📣 Hallo!', beiPegel: (v, z) => {
      if (z > 0 && performance.now() - letzte > 160) { letzte = performance.now(); const w = el('div', 'schallwelle'); w.style.left = fx + '%'; w.style.top = (fy - 6) + '%'; $('#ebene').append(w); setTimeout(() => w.remove(), 1200);
        if (Math.random() < .5) WIRKUNG.schnee(60 + Math.random() * 30, 10 + Math.random() * 20); }
      const h = $('#ebene .hallo') || (() => { const x = el('div', 'hallo', 'HALLOOO!'); $('#ebene').append(x); return x; })(); h.style.scale = .5 + v * 1.2; h.style.opacity = .3 + v; } });
    $('#ebene .hallo')?.remove(); if (!ok || tok !== laeuft) return false;
    klang.ja(); WIRKUNG.schnee(80, 15); beben();
  },
  async pusten(sp, tok, sz) {
    const [x, y] = aufBuehne(...(POS.honigtee?.tasse || [28, 58]));
    const thermo = el('div', 'thermo', '🌡️'); $('#ebene').append(thermo);
    const ok = await lautSpiel(tok, { titel: 'Puste den Tee kühl!', knopf: '💨 Pusten', beiPegel: (v, z) => {
      if (z > 0) for (let i = 0; i < 3; i++) funken(x + Math.random() * 3, y - 4 - Math.random() * 4, 1, '#ffffff', .4 + v);
      thermo.style.setProperty('--k', v); } });
    thermo.remove(); if (!ok || tok !== laeuft) return false;
    klang.ja(); $('#tafel').style.visibility = ''; await erzaehle(sp.dann); if (tok !== laeuft) return false;
    return SPIELE.tippen(sp.tippen, tok, sz);
  },
});

// ================= Spieluhr-Musik (WebAudio) =================
const musik = (() => {
  let an = false, gain, timer, wind, ort = 'wald';
  const SKALEN = { wald: [0, 2, 4, 7, 9], bienen: [0, 2, 4, 5, 7, 9], mond: [0, 3, 5, 7, 10], eis: [0, 2, 7, 9, 11], baer: [0, 3, 5, 7, 8], himmel: [0, 4, 7, 11, 14], werkstatt: [0, 2, 4, 5, 7, 9, 11] };
  const GRUND = { wald: 523, bienen: 587, mond: 494, eis: 659, baer: 392, himmel: 698, werkstatt: 523 };
  const zuOrt = n => ({ wald: 'wald', eule: 'wald', rufen: 'wald', eichhoernchen: 'wald', bienenhaus: 'bienen', koenigin: 'bienen', mondberg: 'mond', honigtee: 'mond', hatschi: 'mond', eissee: 'eis', fisch: 'eis', rutschen: 'eis', hoehle: 'baer', 'baer-wach': 'baer', himmel: 'himmel', wolke: 'himmel', gutenacht: 'himmel', schlafen: 'himmel', fahrt: 'himmel', titel: 'himmel', brief: 'wald' })[n] || 'werkstatt';
  function note() {
    if (!an || !AC) return; const sk = SKALEN[ort], f0 = GRUND[ort];
    const st = sk[Math.floor(Math.random() * sk.length)] + (Math.random() < .3 ? 12 : 0); const f = f0 * Math.pow(2, st / 12);
    const spricht = (typeof audioJetzt !== 'undefined' && audioJetzt && !audioJetzt.paused) || window.speechSynthesis?.speaking;
    const t = AC.currentTime, o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 4.01;
    const l = spricht ? .012 : .035; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(l, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + 2.4);
    const g2 = AC.createGain(); g2.gain.value = .15; o.connect(g); o2.connect(g2).connect(g); g.connect(gain); o.start(t); o2.start(t); o.stop(t + 2.5); o2.stop(t + 2.5);
    timer = setTimeout(note, 700 + Math.random() * 1600);
  }
  function hall() { const d = AC.createDelay(), fb = AC.createGain(), lp = AC.createBiquadFilter(); d.delayTime.value = .33; fb.gain.value = .38; lp.type = 'lowpass'; lp.frequency.value = 2200; gain.connect(d); d.connect(lp).connect(fb).connect(d); lp.connect(AC.destination); }
  function windAn() { const n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate * 4, AC.sampleRate), d = b.getChannelData(0); let l = 0;
    for (let i = 0; i < d.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; } n.buffer = b; n.loop = true;
    const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = .6; const g = AC.createGain(); g.gain.value = .0;
    const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = .07; lg.gain.value = 250; lfo.connect(lg).connect(f.frequency); lfo.start();
    n.connect(f).connect(g).connect(AC.destination); n.start(); wind = g; }
  return {
    start() { if (an || S.musik === false) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); gain = AC.createGain(); gain.gain.value = 1; gain.connect(AC.destination); hall(); windAn(); an = true; note(); this.ort(aktName()); } catch (e) {} },
    stop() { an = false; clearTimeout(timer); if (wind) wind.gain.value = 0; },
    ort(n) { ort = zuOrt(n); if (wind && AC) wind.gain.setTargetAtTime(an && (ATMO[n]?.schnee || 0) > 40 ? .05 : .012 * an, AC.currentTime, 1.5); },
    get an() { return an; },
  };
})();
// Menü: Musik-Schalter
(() => { const z = $('#stimme').parentElement; const k = el('button', 'knopf klein', 'Musik an'); k.id = 'musik'; z.append(k);
  const auf = () => { k.textContent = S.musik === false ? 'Musik aus' : 'Musik an'; k.classList.toggle('an', S.musik !== false); };
  k.onclick = () => { S.musik = S.musik === false; sichern(); if (S.musik) musik.start(); else musik.stop(); auf(); }; auf(); })();

// ================= Klänge dazu =================
Object.assign(klang, {
  plopp() { ton(320, .12, 'sine', .14); ton(180, .18, 'sine', .1, .05); rauschen(.15, 3000, .08); },
  schuhu() { [[392, 0], [349, .35], [392, .75]].forEach(([f, w]) => { ton(f, .3, 'sine', .14, w); }); },
  summ() { try { const t = AC.currentTime, o = AC.createOscillator(), l = AC.createOscillator(), lg = AC.createGain(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = 210; l.frequency.value = 18; lg.gain.value = 12; l.connect(lg).connect(o.frequency);
    const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.06, t + .1); g.gain.linearRampToValueAtTime(0, t + .9); o.connect(f).connect(g).connect(AC.destination); o.start(t); l.start(t); o.stop(t + 1); l.stop(t + 1); } catch (e) {} },
  brumm() { ton(65, .7, 'sawtooth', .08); ton(98, .6, 'triangle', .07, .1); },
  blubb() { try { const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(900, t + .12); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .15); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .2); } catch (e) {} ; setTimeout(() => klang.tipp(), 140); },
  kicher() { [1568, 1760, 1568, 1976, 2093].forEach((f, i) => ton(f, .09, 'triangle', .07, i * .07)); },
  glocken() { [1047, 1319, 1568, 2093, 1568, 1319].forEach((f, i) => ton(f, .9, 'sine', .07, i * .09)); },
  wunsch() { [784, 988, 1175, 1568, 1976, 2349].forEach((f, i) => ton(f, 1.2, 'sine', .08, i * .08)); },
  knirsch() { rauschen(.12, 1800, .1); rauschen(.1, 2500, .08, .16); },
  quiek() { ton(1200, .08, 'square', .03); ton(1500, .1, 'square', .03, .08); },
  ding() { ton(1760, 1.2, 'sine', .1); ton(2637, 1, 'sine', .05, .02); },
});
function rauschen(dauer, freq, laut, wann = 0) { try { AC = AC || new AudioContext(); const n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate * dauer, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); n.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; const g = AC.createGain(); g.gain.value = laut;
  n.connect(f).connect(g).connect(AC.destination); n.start(AC.currentTime + wann); } catch (e) {} }

// ================= Sternenbuch: Entdeckungen und Wünsche =================
const _sternenbuchE = sternenbuch;
sternenbuch = function () { _sternenbuchE(); const b = $('#buch'); const zu = $('#buchzu');
  const t = el('div', 'buchteil'); t.innerHTML = `<h3>Entdeckungen <small>${entdeckte().length} von ${ALLE_WIMMEL()}</small></h3><div class="entdeckbalken"><i style="width:${entdeckte().length / ALLE_WIMMEL() * 100}%"></i></div>
    <p style="margin:.3em 0 0">🌠 Wünsche: ${S.wuensche || 0} ${S.schneekugel ? ' · ❄️ Schneekugel gefunden' : ''}</p>`; b.insertBefore(t, zu); };

// ================= Takt =================
function takt(t) { buehneTakt(t); atmoTakt(t); requestAnimationFrame(takt); }
requestAnimationFrame(takt);
atmoSetzen(aktName() || 'titel');

// ================= Werkstatt: gemalte Farben leuchten schon auf der grauen Bahn =================
const _werkstattBild = werkstattBild; let buntGefeiert = false;
werkstattBild = function () {
  _werkstattBild();
  let svg = $('#bahnfarben');
  if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'bahnfarben'; svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen;transition:opacity 1s'; $('#bild').append(svg); }
  const zeigen = ['werkstatt', 'fabrik', 'girlande'].includes(S.szene) && S.gemalt.size > 0 && S.gemalt.size < 5;
  const d = 'M82,14 C70,14 52,22 49,33 C47,42 78,45 82,58 C84,66 78,72 70,74';
  svg.innerHTML = FARB_REIHE.filter(f => S.gemalt.has(f)).map((f, i) => `<path d="${d}" transform="translate(${(i - 2) * .9} ${(i - 2) * .6})" fill="none" stroke="${FARBEN[f].hex}" stroke-width="7" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity=".75" style="filter:blur(1.5px)"><animate attributeName="opacity" values=".45;.9;.45" dur="${2 + i * .3}s" repeatCount="indefinite"/></path>`).join('');
  svg.style.opacity = zeigen ? 1 : 0;
  if (S.gemalt.size === 5 && ['werkstatt', 'girlande'].includes(S.szene) && !buntGefeiert && !S.buntGefeiert) {
    buntGefeiert = true; S.buntGefeiert = true; sichern();
    setTimeout(() => { klang.glocken(); regenbogenBogen(); for (let i = 0; i < 10; i++) setTimeout(() => funken(50 + Math.random() * 40, 15 + Math.random() * 50, 25, FARBEN[FARB_REIHE[i % 5]].hex, 1.3), i * 120); }, 600);
  }
};
