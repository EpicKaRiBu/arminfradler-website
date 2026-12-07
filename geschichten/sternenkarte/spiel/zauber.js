'use strict';
// Zauber-Ebene: eigene Effekte pro Bild. Läuft auf #zauber (zwischen Bild und Spielen).
// Positionen kommen aus POS[bild].fx (Prozent).
const Z = { c: null, ctx: null, bild: null, t0: 0, teile: [], spur: [] };
(function anlegen() {
  const c = document.createElement('canvas'); c.id = 'zauber'; document.querySelector('#bild').after(c); Z.c = c; Z.ctx = c.getContext('2d');
  const passe = () => { const b = document.querySelector('#buehne').getBoundingClientRect(); c.width = b.width * devicePixelRatio; c.height = b.height * devicePixelRatio; };
  addEventListener('resize', passe); passe();
})();
const fx = (b, k, std) => (POS[b]?.fx && POS[b].fx[k]) || std;
const R = () => Math.random();

const EFFEKTE = {
  // Sternschnuppen von Zeit zu Zeit
  schnuppen(ctx, W, H, t, b) {
    if (R() < .006) Z.teile.push({ art: 'schnuppe', x: R() * .7 * W, y: R() * .25 * H, vx: W * (.006 + R() * .004), vy: H * .004, l: 1 });
  },
  // Nordlicht: weiche Bänder
  nordlicht(ctx, W, H, t) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let k = 0; k < 3; k++) {
      const g = ctx.createLinearGradient(0, 0, 0, H * .5); const farbe = ['72,255,170', '120,160,255', '200,120,255'][k];
      g.addColorStop(0, `rgba(${farbe},0)`); g.addColorStop(.5, `rgba(${farbe},${.16 - k * .03})`); g.addColorStop(1, `rgba(${farbe},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H * .05);
      for (let x = 0; x <= W; x += W / 40) ctx.lineTo(x, H * (.12 + k * .06) + Math.sin(x / W * 6 + t * (.3 + k * .1) + k) * H * .05 + Math.sin(x / W * 13 - t * .5) * H * .02);
      for (let x = W; x >= 0; x -= W / 40) ctx.lineTo(x, H * (.34 + k * .05) + Math.sin(x / W * 5 + t * .25 + k * 2) * H * .06);
      ctx.fill();
    }
    ctx.restore();
  },
  // Funkelnde Himmelssterne
  funkelhimmel(ctx, W, H, t, b) {
    if (!Z.himmel || Z.himmel.b !== b) Z.himmel = { b, s: Array.from({ length: 60 }, () => ({ x: R(), y: R() * fx(b, 'himmelbis', .45), r: .5 + R() * 1.6, p: R() * 7, v: .5 + R() * 2 })) };
    ctx.save(); ctx.fillStyle = '#fff8e0'; ctx.shadowColor = '#ffe9a8';
    for (const s of Z.himmel.s) { const a = .25 + .75 * Math.max(0, Math.sin(t * s.v + s.p)); ctx.globalAlpha = a; ctx.shadowBlur = 8 * a;
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r * devicePixelRatio * (a > .9 ? 1.6 : 1), 0, 7); ctx.fill(); }
    ctx.restore();
  },
  // Goldener Staub in warmem Licht (Werkstatt, Höhle)
  staub(ctx, W, H, t, b) {
    if (Z.teile.filter(p => p.art === 'staub').length < 45 && R() < .4) Z.teile.push({ art: 'staub', x: R() * W, y: H * (.3 + R() * .7), vx: (R() - .5) * .3, vy: -.2 - R() * .4, l: 1, r: .8 + R() * 2 });
  },
  // Lichtflackern von Laternen / Feuer
  flackern(ctx, W, H, t, b) {
    for (const [x, y, r] of fx(b, 'lichter', [])) { const f = .55 + .25 * Math.sin(t * 9 + x) + .15 * Math.sin(t * 23 + y) + R() * .08;
      const g = ctx.createRadialGradient(x / 100 * W, y / 100 * H, 0, x / 100 * W, y / 100 * H, r / 100 * W); g.addColorStop(0, `rgba(255,190,90,${.35 * f})`); g.addColorStop(1, 'rgba(255,160,60,0)');
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  },
  // Bienen schwirren um einen Punkt
  bienen(ctx, W, H, t, b) {
    const [cx, cy] = fx(b, 'bienen', [55, 45]);
    ctx.save(); ctx.font = `${H * .035}px sans-serif`; ctx.textAlign = 'center';
    for (let k = 0; k < 5; k++) { const a = t * (1.2 + k * .2) + k * 1.3; const x = cx / 100 * W + Math.cos(a) * W * (.05 + k * .012) + Math.sin(a * 3) * W * .01;
      const y = cy / 100 * H + Math.sin(a * 1.4) * H * (.05 + k * .01); ctx.save(); ctx.translate(x, y); ctx.scale(Math.cos(a) > 0 ? -1 : 1, 1); ctx.fillText('🐝', 0, 0); ctx.restore(); }
    ctx.restore();
  },
  // Blasen steigen auf
  blasen(ctx, W, H, t, b) {
    const [cx, cy] = fx(b, 'blasen', [50, 70]);
    if (R() < .05) Z.teile.push({ art: 'blase', x: (cx + (R() - .5) * 8) / 100 * W, y: cy / 100 * H, vx: 0, vy: -.6 - R() * .6, l: 1, r: 2 + R() * 5, p: R() * 6 });
  },
  // Schimmer über das Eis
  eisglanz(ctx, W, H, t, b) {
    const y0 = fx(b, 'eis', [55, 90]); const x = ((t * .12) % 1.6 - .3) * W;
    const g = ctx.createLinearGradient(x - W * .15, 0, x + W * .15, 0); g.addColorStop(0, 'rgba(200,235,255,0)'); g.addColorStop(.5, 'rgba(200,235,255,.22)'); g.addColorStop(1, 'rgba(200,235,255,0)');
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, y0[0] / 100 * H, W, (y0[1] - y0[0]) / 100 * H); ctx.restore();
    const [bx, by, br] = fx(b, 'tief', [50, 72, 10]); const p = .5 + .5 * Math.sin(t * 1.7);
    const g2 = ctx.createRadialGradient(bx / 100 * W, by / 100 * H, 0, bx / 100 * W, by / 100 * H, br / 100 * W); g2.addColorStop(0, `rgba(63,162,255,${.35 * p})`); g2.addColorStop(1, 'rgba(63,162,255,0)');
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H); ctx.restore();
  },
  // Leuchten eines Dings (Farbe, die im Bild steckt)
  leuchten(ctx, W, H, t, b) {
    for (const [x, y, r, farbe] of fx(b, 'leuchten', [])) { const p = .55 + .45 * Math.sin(t * 2.2 + x);
      const g = ctx.createRadialGradient(x / 100 * W, y / 100 * H, 0, x / 100 * W, y / 100 * H, r / 100 * W); g.addColorStop(0, farbe + Math.round(110 * p).toString(16).padStart(2, '0')); g.addColorStop(1, farbe + '00');
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
      if (R() < .08) Z.teile.push({ art: 'staub', x: (x + (R() - .5) * r) / 100 * W, y: (y + (R() - .5) * r * .6) / 100 * H, vx: (R() - .5) * .4, vy: -.3 - R() * .4, l: 1, r: 1 + R() * 2, f: farbe }); }
  },
  // Schnarch-Zzz
  zzz(ctx, W, H, t, b) {
    const [x, y] = fx(b, 'zzz', [60, 40]); if (R() < .015) Z.teile.push({ art: 'z', x: x / 100 * W, y: y / 100 * H, vx: .5, vy: -.5, l: 1, r: 1 + R() });
  },
  // Buchstaben steigen wie Dampf auf (Lesemaschine)
  buchstabendampf(ctx, W, H, t, b) {
    const [x, y] = fx(b, 'dampf', [50, 40]); if (R() < .05) Z.teile.push({ art: 'buchstabe', z: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(R() * 26)], x: x / 100 * W, y: y / 100 * H, vx: (R() - .5) * 1.2, vy: -.8 - R(), l: 1, r: 1, rot: (R() - .5) * .1, w: 0 });
  },
  // Wind-/Tempo-Linien
  tempo(ctx, W, H, t) {
    if (R() < .4) Z.teile.push({ art: 'linie', x: W * (1 + R() * .1), y: R() * H, vx: -W * (.02 + R() * .02), vy: 0, l: 1, r: W * (.05 + R() * .1) });
  },
  // Wolken ziehen
  wolken(ctx, W, H, t) {
    ctx.save(); ctx.globalAlpha = .12; ctx.fillStyle = '#dfe8ff';
    for (let k = 0; k < 4; k++) { const x = ((t * (.01 + k * .006) + k * .3) % 1.4 - .2) * W, y = H * (.15 + k * .17);
      for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.ellipse(x + j * W * .035, y + Math.sin(j) * H * .015, W * .05, H * .04, 0, 0, 7); ctx.fill(); } }
    ctx.restore();
  },
};

// Welche Effekte in welchem Bild
const BILD_FX = { // Schnee, Licht, Funkeln, Nordlicht, Schnuppen, Blasen: effekte.js (ATMO). Hier nur, was es dort nicht gibt.
  bienenhaus: ['bienen'], koenigin: ['bienen'], eissee: ['eisglanz'], fisch: ['eisglanz'], rutschen: ['tempo', 'eisglanz'],
  hoehle: ['zzz'], schlafen: ['zzz'], fahrt: ['tempo'], karte: ['wolken'], wolke: ['wolken'], fabrik: ['buchstabendampf'],
};

function zauberSchleife(ms) {
  const t = ms / 1000, ctx = Z.ctx, W = Z.c.width, H = Z.c.height;
  ctx.clearRect(0, 0, W, H);
  const b = document.querySelector('#bild img.da')?.dataset.name;
  if (b !== Z.bild) { Z.bild = b; Z.teile = Z.teile.filter(p => p.art === 'spur'); }
  for (const e of BILD_FX[b] || []) EFFEKTE[e](ctx, W, H, t, b);
  // Teilchen
  Z.teile = Z.teile.filter(p => p.l > 0);
  for (const p of Z.teile) {
    p.x += p.vx * devicePixelRatio; p.y += p.vy * devicePixelRatio;
    if (p.art === 'schnuppe') { p.l -= .012; const g = ctx.createLinearGradient(p.x, p.y, p.x - p.vx * 22, p.y - p.vy * 22); g.addColorStop(0, `rgba(255,248,220,${p.l})`); g.addColorStop(1, 'rgba(255,248,220,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 2.2 * devicePixelRatio; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 22, p.y - p.vy * 22); ctx.stroke(); }
    else if (p.art === 'staub') { p.l -= .004; p.vx += (R() - .5) * .05; ctx.globalAlpha = Math.min(1, p.l * 2) * .8; ctx.fillStyle = p.f || '#ffd98a'; ctx.shadowColor = p.f || '#ffb93a'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * devicePixelRatio, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.shadowBlur = 0; }
    else if (p.art === 'blase') { p.l -= .006; p.p += .08; ctx.strokeStyle = `rgba(200,235,255,${p.l * .8})`; ctx.lineWidth = 1.2 * devicePixelRatio;
      ctx.beginPath(); ctx.arc(p.x + Math.sin(p.p) * 3, p.y, p.r * devicePixelRatio, 0, 7); ctx.stroke(); }
    else if (p.art === 'z') { p.l -= .006; ctx.globalAlpha = Math.min(1, p.l * 1.5); ctx.fillStyle = '#e4d8ff'; ctx.shadowColor = '#b56cff'; ctx.shadowBlur = 10;
      ctx.font = `bold ${H * .04 * (2 - p.l)}px Andika, sans-serif`; ctx.fillText('z', p.x, p.y); ctx.globalAlpha = 1; ctx.shadowBlur = 0; }
    else if (p.art === 'buchstabe') { p.l -= .005; p.w += p.rot; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.w); ctx.globalAlpha = Math.min(1, p.l * 1.5) * .85;
      ctx.fillStyle = '#ffe7a8'; ctx.shadowColor = '#ffb93a'; ctx.shadowBlur = 10; ctx.font = `bold ${H * .045}px Andika, sans-serif`; ctx.fillText(p.z, 0, 0); ctx.restore(); }
    else if (p.art === 'linie') { p.l -= .05; ctx.strokeStyle = `rgba(255,255,255,${p.l * .35})`; ctx.lineWidth = 1.5 * devicePixelRatio; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.r, p.y); ctx.stroke(); }
    else if (p.art === 'spur') { p.l -= .03; ctx.globalAlpha = p.l; ctx.fillStyle = p.f; ctx.shadowColor = p.f; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0, p.r * p.l) * devicePixelRatio, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.shadowBlur = 0; }
  }
  requestAnimationFrame(zauberSchleife);
}
requestAnimationFrame(zauberSchleife);

// Spur hinter dem Finger und Szenen-Übergang: effekte.js
