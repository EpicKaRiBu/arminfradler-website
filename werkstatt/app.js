{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fein = matchMedia('(pointer: fine)').matches;
const css = (el, p) => getComputedStyle(el).getPropertyValue(p).trim();
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const easeOut = t => 1 - (1 - t) ** 3;
const lerp = (a, b, t) => a + (b - a) * t;
const K = window.KATALOG || [];
const G = { ton: false, hand: null, gewaehlt: [], eigene: 0, linien: 0 };

/* ========== Zufall mit Samen ========== */
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* ========== Formen: eine Linie, normiert ========== */
function dichte(S, schritt) {
  const P = [];
  for (let i = 0; i < S.length - 1; i++) {
    const [a, b] = S[i], [c, d] = S[i + 1], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / schritt));
    for (let j = 0; j < n; j++) P.push([a + (c - a) * j / n, b + (d - b) * j / n]);
  }
  P.push(S[S.length - 1]); return P;
}
const kreis = (cx, cy, r, a0, n = 48, dir = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + dir * i / n * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const FORM = {
  kringel: () => Array.from({ length: 161 }, (_, i) => { const t = -2 * Math.PI + i / 160 * 4 * Math.PI, k = 2.3; return [(t - k * Math.sin(t)) / (2 * Math.PI) * 1.55, -Math.cos(t) * .62 + .05]; }),
  dorf: () => [[-1.7,.55],[-1.3,.55],[-1.3,.05],[-1.1,-.2],[-.9,.05],[-.9,.55],[-.85,.55],[-.85,-.05],[-.62,-.32],[-.4,-.05],[-.4,.55],[-.25,.55],[-.25,-.25],[-.12,-.25],[-.12,-.55],[-.03,-.95],[-.03,-1.12],[-.1,-1.12],[.04,-1.12],[-.03,-1.12],[-.03,-.95],[.06,-.55],[.06,-.25],[.2,-.25],[.2,.55],[.3,.55],[.3,0],[.55,-.28],[.8,0],[.8,.55],[.88,.55],[.88,.1],[.92,-.1],[.92,-.22],[.98,-.22],[.98,-.06],[1.1,-.12],[1.3,.1],[1.3,.55],[1.7,.55]],
  stile: () => [[-1.6, 0], [-1.15, 0], [-1.15, -.6], [.05, -.6], [.05, .6], [-1.15, .6], [-1.15, 0], [-.2, 0], ...kreis(.4, 0, .6, Math.PI, 48, 1), [1.6, 0]],
  apparat: () => [[-1.7,.6],[-1.05,.6],[-1.05,.2],[-.95,.08],[-.95,-.02],[-.85,-.02],[-.85,.08],[-.75,.2],[-.75,.6],[-.15,.6],[-.15,.2],[-.05,.08],[-.05,-.15],[.1,-.2],[-.1,-.28],[.1,-.36],[-.1,-.44],[.1,-.52],[-.05,-.58],[-.05,-.75],[-.38,-1.15],[.38,-1.15],[.05,-.75],[.05,-.6],[.05,.08],[.15,.2],[.15,.6],[.75,.6],[.75,.2],[.85,.08],[.85,-.02],[.95,-.02],[.95,.08],[1.05,.2],[1.05,.6],[1.7,.6]],
  vogel: () => { const P = [[-1.9,.2],[-1.05,.2]]; for (let k = 0; k <= 24; k++) { const t = k / 24; P.push([-1.0 + t * 1.0, -.05 - Math.sin(t * Math.PI) * .55 + t * .25]); } for (let k = 1; k <= 24; k++) { const t = k / 24; P.push([t * 1.0, .2 - Math.sin(t * Math.PI) * .55 - t * .25]); } P.push([1.9, .2]); return P; },
  druck: () => { const P = [], N = 15; for (let k = 0; k < N; k++) { const s = 1 - k / (N - 1), w = s < .2 ? .26 + (.2 - s) * 1.2 : .26 + .78 * Math.sin(Math.PI * (s - .2) / .85) ** .8, y = -.95 + s * 1.9, d = k % 2 ? -1 : 1; P.push([-w * d, y], [w * d, y]); } return P; },
  haken: () => [[-1.6,.7],[-.75,.7],[-.75,-.75],[.75,-.75],[.75,.7],[-.75,.7],[-.42,-.02],[-.08,.36],[1.0,-1.05]],
  zeilen: () => { const P = [[-1.6,-.5],[-.5,-.5]]; for (let i = 0; i <= 40; i++) { const a = Math.PI + i / 40 * Math.PI * 1.45; P.push([Math.cos(a) * .5, -.5 + Math.sin(a) * .5]); } P.push([0, .05], [0, .38]); kreis(0, .7, .08, -Math.PI / 2, 20, 1).forEach(q => P.push(q)); P.push([1.6, .7]); return P; },
  waage: () => [[-1.7,.1],[-1.35,.1],[-1.25,.25],[-.95,.25],[-.85,.1],[-1.1,-.7],[-1.35,.1],[-1.1,-.7],[0,-.7],[0,.62],[-.3,.62],[.3,.62],[0,.62],[0,-.7],[1.1,-.7],[.85,.1],[1.35,.1],[1.1,-.7],[1.35,.1],[1.25,.25],[.95,.25],[.85,.1],[1.7,.1]]
};
const formCache = {};
const form = (name, schritt) => formCache[name + schritt] || (formCache[name + schritt] = dichte(FORM[name](), schritt));

/* eine Variante: Handschrift (Rauschen), Maßstab, Drehung, Spiegelung */
function variante(r) {
  return { amp: .015 + r() ** 1.6 * .24, f1: 1 + r() * 3, f2: 4 + r() * 7, p1: r() * 6.3, p2: r() * 6.3, p3: r() * 6.3, p4: r() * 6.3, sx: (r() < .18 ? -1 : 1) * (.7 + r() * .5), sy: .7 + r() * .55, rot: (r() - .5) * .9 };
}
function lege(F, v, cx, cy, R, gerade) {
  const n = F.length, out = new Float32Array(n * 2), c = Math.cos(gerade ? 0 : v.rot), s = Math.sin(gerade ? 0 : v.rot), sx = gerade ? 1 : v.sx, sy = gerade ? 1 : v.sy, A = gerade ? Math.min(v.amp, .06) : v.amp;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1) * Math.PI * 2;
    const x = (F[i][0] + A * (Math.sin(u * v.f1 + v.p1) * .6 + Math.sin(u * v.f2 + v.p2) * .4)) * sx;
    const y = (F[i][1] + A * (Math.sin(u * v.f1 + v.p3) * .6 + Math.sin(u * v.f2 + v.p4) * .4)) * sy;
    out[i * 2] = cx + (x * c - y * s) * R; out[i * 2 + 1] = cy + (x * s + y * c) * R;
  }
  return out;
}
function strich(ctx, P, frac, dx = 0, dy = 0) {
  const n = P.length / 2; if (frac <= 0 || n < 2) return;
  const m = frac * (n - 1), k = Math.floor(m), t = m - k;
  ctx.moveTo(P[0] + dx, P[1] + dy);
  for (let i = 1; i <= k && i < n; i++) ctx.lineTo(P[i * 2] + dx, P[i * 2 + 1] + dy);
  if (k < n - 1 && t > 0) ctx.lineTo(lerp(P[k * 2], P[k * 2 + 2], t) + dx, lerp(P[k * 2 + 1], P[k * 2 + 3], t) + dy);
}
function spitze(P, frac) { const n = P.length / 2, m = clamp(frac) * (n - 1), k = Math.min(n - 2, Math.floor(m)), t = m - k; return [lerp(P[k * 2], P[k * 2 + 2], t), lerp(P[k * 2 + 1], P[k * 2 + 3], t)]; }
function mische(A, B, t) { const o = new Float32Array(A.length); for (let i = 0; i < A.length; i++) o[i] = A[i] + (B[i] - A[i]) * t; return o; }
function welle(x0, y0, x1, y1, h, n = 60) { const P = new Float32Array((n + 1) * 2); for (let i = 0; i <= n; i++) { const t = i / n, e = t * t * (3 - 2 * t); P[i * 2] = lerp(x0, x1, e) + Math.sin(t * Math.PI * 2.2 + h) * 14 * Math.sin(t * Math.PI); P[i * 2 + 1] = lerp(y0, y1, t); } return P; }

/* ========== Farben je Szene ========== */
const farbCache = {};
function farben(el) {
  const k = [...el.classList].find(c => c.startsWith('sz-')) || 'sz-papier';
  if (farbCache[k]) return farbCache[k];
  const d = document.createElement('div'); d.className = k; d.style.cssText = 'position:absolute;visibility:hidden;background:var(--bg);color:var(--ink);border:1px solid var(--pen);outline:1px solid var(--mute);text-decoration:underline var(--faden)';
  document.body.appendChild(d); const s = getComputedStyle(d);
  const f = { bg: s.backgroundColor, ink: s.color, pen: s.borderTopColor, mute: s.outlineColor, faden: s.textDecorationColor, klasse: k };
  d.remove(); return farbCache[k] = f;
}
const rgb = c => (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
const mischFarbe = (a, b, t) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { for (const k in farbCache) delete farbCache[k]; neuMessen(); });

/* ========== Ton ========== */
const T = { ctx: null, kratz: null, ziel: 0 };
function tonStart() {
  if (T.ctx) return;
  const ctx = T.ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination); T.master = master;
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0);
  let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = .9 * b + .1 * w; d[i] = (w * .6 + b * .4) * (Math.random() < .002 ? 3 : 1); }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3200; bp.Q.value = .7;
  const hs = ctx.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 6000; hs.gain.value = -8;
  const g = ctx.createGain(); g.gain.value = 0; src.connect(bp); bp.connect(hs); hs.connect(g); g.connect(master); src.start();
  T.kratz = g; T.bp = bp;
}
function kratzen(v) { if (!G.ton || !T.ctx) return; T.ziel = Math.min(.22, v); }
function klick() {
  if (!G.ton || !T.ctx) return;
  const ctx = T.ctx, t0 = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(1800, t0); o.frequency.exponentialRampToValueAtTime(600, t0 + .05);
  g.gain.setValueAtTime(.08, t0); g.gain.exponentialRampToValueAtTime(.0005, t0 + .09); o.connect(g); g.connect(T.master); o.start(t0); o.stop(t0 + .1);
}
function akkord() {
  if (!G.ton || !T.ctx) return;
  const ctx = T.ctx, t0 = ctx.currentTime, ziel = 523.25;
  [392, 466.2, 587.3, 698.5, 830.6].forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(ziel * (i === 2 ? 2 : 1), t0 + .55);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.05, t0 + .03); g.gain.exponentialRampToValueAtTime(.0008, t0 + 1.8);
    o.connect(g); g.connect(T.master); o.start(t0); o.stop(t0 + 1.9);
  });
}
$('#tonAlle').addEventListener('click', () => {
  G.ton = !G.ton; if (G.ton) { tonStart(); T.ctx.resume(); }
  $('#tonAlle').setAttribute('aria-pressed', G.ton); $('#tonAlle').classList.toggle('ton-an', G.ton); $('#tonText').textContent = G.ton ? 'Ton aus' : 'Ton an';
  $$('video').forEach(v => { if (!v.dataset.eigen && v.id !== 'nickfilm') { v.muted = !G.ton; } });
  $$('.ton[data-v]').forEach(b => { const v = $('#' + b.dataset.v); b.textContent = v.muted ? 'Ton an' : 'Ton aus'; });
});

/* ========== Linien-Bühnen (Auftakt, Schwellen, Ende) ========== */
const BUEHNEN = [];
function neueBuehne(el, cv, art) {
  const B = { el, cv, ctx: cv.getContext('2d'), art, p: -1, zuletzt: -1, wahlKlang: false, eigen: -1 };
  if (art === 'schwelle') {
    B.motiv = el.dataset.motiv;
    const k = el.querySelector('.klebe');
    k.insertAdjacentHTML('beforeend', `<div class="verb"><span class="nr">Kapitel ${el.dataset.nr}</span><span class="wortgross"><span>${esc(el.dataset.verb)}</span></span><span class="frage">${esc(el.dataset.frage || '')}</span><span class="legende"><span><i class="l-grau"></i> Vorschläge der Maschine</span><span><i class="l-rot"></i> die gewählte Linie</span></span></div><div class="zaehler" aria-hidden="true"><b>0</b><span>Linien</span></div><button type="button" class="wahltaste">Eine andere Linie wählen</button><div class="tipphin" aria-hidden="true">${fein ? 'Klicken' : 'Tippen'} Sie eine an.<br>Dann wählen Sie.</div>`);
    B.verb = k.querySelector('.verb'); B.zahl = k.querySelector('.zaehler'); B.tipp = k.querySelector('.tipphin');
  } else if (art === 'auftakt') {
    B.motiv = 'kringel'; B.zahl = $('#heroZahl'); B.tipp = $('#heroTipp');
  }
  BUEHNEN.push(B);
  return B;
}
function messe(B) {
  const dpr = Math.min(devicePixelRatio || 1, 2), W = B.cv.clientWidth, H = B.cv.clientHeight;
  B.W = W; B.H = H; B.cv.width = Math.round(W * dpr); B.cv.height = Math.round(H * dpr); B.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  B.f = farben(B.el); B.top = B.el.getBoundingClientRect().top + scrollY; B.hoehe = B.el.offsetHeight;
  if (B.art === 'ende') return;
  const klein = W < 700, held = B.art === 'auftakt';
  const N = held ? (klein ? 420 : 1000) : (klein ? 64 : 150);
  B.N = N;
  const R = Math.min(W, H) * (held ? (klein ? .2 : .15) : (klein ? .22 : .16));
  const r = rng(held ? 11 : 97 + B.motiv.length * 13 + (+B.el.dataset.nr || 0) * 31);
  const Flo = form(B.motiv, held ? .12 : .07), Fhi = form(B.motiv, .025);
  let frei = null;
  if (B.verb) { const pad = R * .7 + 16; frei = { x0: B.verb.offsetLeft - pad, y0: B.verb.offsetTop - pad, x1: B.verb.offsetLeft + B.verb.offsetWidth + pad, y1: B.verb.offsetTop + B.verb.offsetHeight + pad }; }
  let cols, rows, cw, ch, zellen;
  for (let extra = 1; ; extra *= 1.12) {
    cols = Math.ceil(Math.sqrt(N * extra * W / H)); rows = Math.ceil(N * extra / cols); cw = W / cols; ch = (H - 40) / rows; zellen = [];
    for (let i = 0; i < cols * rows; i++) { const mx = (i % cols + .5) * cw, my = 40 + (Math.floor(i / cols) + .5) * ch; if (!frei || mx < frei.x0 || mx > frei.x1 || my < frei.y0 || my > frei.y1) zellen.push(i); }
    if (zellen.length >= N || extra > 6) break;
  }
  for (let i = zellen.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [zellen[i], zellen[j]] = [zellen[j], zellen[i]]; }
  B.vars = [];
  for (let i = 0; i < Math.min(N, zellen.length); i++) {
    const z = zellen[i], cx = (z % cols + .15 + r() * .7) * cw, cy = 40 + (Math.floor(z / cols) + .15 + r() * .7) * ch;
    const v = variante(r), rr = R * (held ? .16 + r() * .34 : .26 + r() * .36), zufall = r();
    const m = B.motiv, rad = Math.hypot(cx - W / 2, cy - H / 2) / Math.hypot(W / 2, H / 2);
    const d = m === 'dorf' ? cx / W * .9 + zufall * .1 : m === 'druck' ? (1 - cy / H) * .9 + zufall * .1 : m === 'zeilen' ? cy / H * .8 + zufall * .2 : m === 'apparat' ? z / (cols * rows) : m === 'waage' ? rad * .9 + zufall * .1 : zufall;
    const ox = m === 'stile' ? (cx < W / 2 ? -1 : 1) * W * .4 : m === 'vogel' ? -W * .2 - zufall * W * .2 : 0;
    const oy = m === 'vogel' ? -H * .45 * (.5 + zufall) : m === 'zeilen' ? H * .7 : 0;
    B.vars.push({ v, cx, cy, rr, d, ox, oy, lo: lege(Flo, v, cx, cy, rr) });
  }
  // Mitte für die gewählte
  B.mx = held ? (klein ? W * .5 : W * .7) : W * .5; B.my = held ? (klein ? H * .17 : H * .33) : H * .42; B.R = held && klein ? R * .7 : R;
  if (held) { B.ox = W * .5; B.oy = H * .46; B.orig = lege(Fhi, { amp: B.motiv === 'eigen' ? 0 : .02, f1: 1, f2: 5, p1: 0, p2: 1, p3: 2, p4: 3, sx: 1, sy: 1, rot: 0 }, B.ox, B.oy, R * (klein ? .9 : 1.1), true); }
  if (B.standard == null) {
    let best = 0, bd = 9; B.vars.forEach((x, i) => { const d = Math.abs(x.v.amp - .09) + Math.hypot(x.cx / W - .62, x.cy / H - .38) * .4; if (d < bd) { bd = d; best = i; } }); B.standard = best;
  }
  waehle(B, B.eigen >= 0 ? B.eigen : B.standard, false);
}
function waehle(B, i, eigen) {
  const Fhi = form(B.motiv, .025), x = B.vars[i]; B.wahl = i;
  const v = (G.hand && B.art === 'schwelle' && !eigen) ? { ...G.hand } : x.v;
  B.ausSchar = lege(Fhi, x.v, x.cx, x.cy, x.rr);
  B.mitte = lege(Fhi, v, B.mx, B.my, B.R, true);
  if (B.art === 'schwelle') {
    const a = [B.mitte[0], B.mitte[1]], e = [B.mitte[B.mitte.length - 2], B.mitte[B.mitte.length - 1]];
    const nr = +B.el.dataset.nr || 1, ausX = n => B.W < 700 ? [.9, .96, .93][n % 3] : [.78, .66, .9][n % 3];
    B.rein = welle(B.W * (nr === 1 ? .5 : ausX(nr - 1)), -10, a[0], a[1], nr * 1.7);
    B.raus = welle(e[0], e[1], B.W * ausX(nr), B.H + 10, nr * 2.3);
  }
  const slot = B.art === 'auftakt' ? 0 : +B.el.dataset.nr;
  G.gewaehlt[slot] = { motiv: B.motiv, v };
  emblem(B, v, eigen || B.eigen >= 0);
  if (eigen) { B.eigen = i; G.hand = x.v; }
}
function emblem(B, v, mein) {
  if (B.art !== 'schwelle') return;
  const ziel = B.el.nextElementSibling && B.el.nextElementSibling.querySelector('.kap'); if (!ziel) return;
  const P = lege(form(B.motiv, .05), v, 0, 0, 10, true); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, d = '';
  for (let k = 0; k < P.length; k += 2) { x0 = Math.min(x0, P[k]); x1 = Math.max(x1, P[k]); y0 = Math.min(y0, P[k + 1]); y1 = Math.max(y1, P[k + 1]); d += (k ? 'L' : 'M') + P[k].toFixed(1) + ' ' + P[k + 1].toFixed(1); }
  let e = ziel.querySelector('.emblem'); if (!e) { ziel.insertAdjacentHTML('beforeend', '<span class="emblem"><svg aria-hidden="true"><path/></svg><i></i></span>'); e = ziel.querySelector('.emblem'); }
  const sv = e.querySelector('svg'); sv.setAttribute('viewBox', `${(x0 - 2).toFixed(1)} ${(y0 - 2).toFixed(1)} ${(x1 - x0 + 4).toFixed(1)} ${(y1 - y0 + 4).toFixed(1)}`); sv.querySelector('path').setAttribute('d', d);
  e.querySelector('i').textContent = mein ? 'Ihre Wahl' : '';
}
function fortschritt(B) {
  const vor = B.art === 'schwelle' && !still ? innerHeight * .08 : 0;
  const span = B.hoehe - innerHeight + vor; if (span <= 0) return 1;
  return clamp((scrollY - B.top + vor) / span);
}
function zeichne(B, p) {
  const { ctx, W, H, f } = B; ctx.clearRect(0, 0, W, H);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (B.art === 'ende') return zeichneEnde(B, p);
  const held = B.art === 'auftakt';
  let hand, burst, wahl, raus = 0;
  if (held) { hand = ease(clamp((p - .07) / .2)); burst = clamp((p - .3) / .26); wahl = ease(clamp((p - .6) / .16)); }
  else { hand = ease(clamp(p / .16)); burst = clamp((p - .12) / .32); wahl = easeOut(clamp((p - .5) / .1)); raus = ease(clamp((p - .74) / .2)); }
  // Punkt am Anfang
  if (held && p < .12) {
    const a = 1 - clamp((p - .07) / .05), t = performance.now() / 1000;
    ctx.fillStyle = f.faden; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(B.ox, B.oy, 4.5, 0, 7); ctx.fill();
    ctx.globalAlpha = a * (.25 - (t % 1.6) / 1.6 * .25); ctx.beginPath(); ctx.arc(B.ox, B.oy, 5 + (t % 1.6) / 1.6 * 26, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  // Menschlicher Strich (Auftakt) oder hereinkommende Linie
  if (held) {
    if (hand > 0) {
      const fade = 1 - wahl;
      ctx.strokeStyle = burst > 0 ? mischFarbe(f.faden, f.ink, clamp(burst * 2)) : f.faden; ctx.globalAlpha = (burst > 0 ? lerp(1, .3, clamp(burst * 2)) : 1) * fade;
      ctx.lineWidth = 2.4; ctx.beginPath(); strich(ctx, B.orig, hand); ctx.stroke();
      if (hand < 1) { const [x, y] = spitze(B.orig, hand); ctx.globalAlpha = 1; ctx.fillStyle = f.faden; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill(); }
    }
  } else if (hand > 0) {
    ctx.strokeStyle = f.faden; ctx.globalAlpha = 1 - raus * .6; ctx.lineWidth = 2.2; ctx.beginPath(); strich(ctx, B.rein, hand); ctx.stroke();
    if (hand < 1) { const [x, y] = spitze(B.rein, hand); ctx.fillStyle = f.faden; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill(); }
  }
  // Schar der Maschine
  if (burst > 0) {
    const nAlpha = (held ? .2 : .34) * (1 - wahl * .78) * (1 - raus);
    const qx = held ? B.ox : B.rein[B.rein.length - 2], qy = held ? B.oy : B.rein[B.rein.length - 1];
    if (!held && nAlpha > .01) {
      ctx.strokeStyle = f.ink; ctx.globalAlpha = nAlpha * .22; ctx.lineWidth = .7; ctx.beginPath();
      for (const x of B.vars) { const fr = clamp((burst - x.d * .55) / .2); if (fr <= 0) continue; const w = 1 - easeOut(clamp((burst - x.d * .55) / .45)), ex = lerp(qx, x.lo[0] + x.ox * w, fr), ey = lerp(qy, x.lo[1] + x.oy * w, fr); ctx.moveTo(qx, qy); ctx.quadraticCurveTo((qx + ex) / 2 + (x.d - .5) * 60, (qy + ey) / 2, ex, ey); }
      ctx.stroke();
    }
    if (nAlpha > .005) {
      ctx.strokeStyle = f.ink; ctx.globalAlpha = nAlpha; ctx.lineWidth = held ? .8 : 1; ctx.beginPath();
      B.vars.forEach((x, i) => { if (i === B.wahl && (wahl > 0 || B.eigen >= 0)) return; const fr = clamp((burst - x.d * .55) / .45); if (fr > 0) { const w = 1 - easeOut(fr); strich(ctx, x.lo, fr, x.ox * w, x.oy * w); } });
      ctx.stroke();
    }
    // die Gewählte
    const fr = clamp((burst - B.vars[B.wahl].d * .55) / .45);
    if (fr > 0 || wahl > 0) {
      const P = wahl > 0 ? mische(B.ausSchar, B.mitte, wahl) : B.ausSchar;
      const mein = B.eigen >= 0 ? 1 : 0; ctx.strokeStyle = mein ? f.faden : mischFarbe(f.ink, f.faden, wahl); ctx.globalAlpha = mein ? 1 : lerp(nAlpha || .2, 1, wahl); ctx.lineWidth = mein ? lerp(2, 2.4, wahl) : lerp(1, 2.4, wahl);
      const gl = B.glowT ? clamp(1 - (performance.now() - B.glowT) / 1100) : 0;
      if (gl > 0) { ctx.shadowColor = f.faden; ctx.shadowBlur = 22 * gl; ctx.lineWidth += 1.4 * gl; }
      ctx.beginPath(); strich(ctx, P, wahl > 0 || B.eigen >= 0 ? 1 : fr); ctx.stroke(); ctx.shadowBlur = 0;
      if (wahl > .3) { ctx.globalAlpha = .28 * wahl; ctx.lineWidth = 1; ctx.save(); ctx.translate(.8, .9); ctx.beginPath(); strich(ctx, P, 1); ctx.stroke(); ctx.restore(); }
    }
  }
  if (raus > 0) {
    ctx.strokeStyle = f.faden; ctx.globalAlpha = 1; ctx.lineWidth = 2.2; ctx.beginPath(); strich(ctx, B.raus, raus); ctx.stroke();
    if (raus < 1) { const [x, y] = spitze(B.raus, raus); ctx.fillStyle = f.faden; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  // Text
  const n = Math.round(B.N * clamp(burst * 1.25));
  if (B.zahl) {
    B.zahl.classList.toggle('an', burst > .02 && (held ? p < .8 : p < .95));
    const b = B.zahl.querySelector('b'), s = B.zahl.querySelector('span') || B.zahl.lastChild;
    if (wahl > .5) { b.textContent = '1'; s.textContent = B.eigen >= 0 ? 'Ihre Wahl' : 'gewählt, vom Zufall'; }
    else { b.textContent = n.toLocaleString('de-AT'); s.textContent = 'Linien'; }
  }
  if (B.tipp) B.tipp.classList.toggle('an', burst > .5 && wahl < .9 && (held ? p < .76 : p < .7));
  B.waehlbar = burst > .35 && (held ? p < .78 : p < .72);
  if (B.verb) B.verb.classList.toggle('an', p > .06);
  if (!B.wahlKlang && wahl > .5) { B.wahlKlang = true; B.glowT = performance.now(); akkord(); }
  if (wahl < .2) B.wahlKlang = false;
  if (held) {
    $('#s1').classList.toggle('an', p > .1 && p < .29);
    $('#s2').classList.toggle('an', p > .32 && p < .56);
    $('#s3').classList.toggle('an', p > .6 && p < .78);
    if (!$('#anfang .zeichnen')) $('#s0').classList.toggle('an', p < .075);
    $('#selbstZiehen').style.opacity = p < .04 ? 1 : 0; $('#selbstZiehen').style.pointerEvents = p < .04 ? '' : 'none';
    $('#titel').classList.toggle('an', p > .8 || still);
    $('#scrollhin').style.opacity = p < .04 ? 1 : 0;
  }
}
function zeichneEnde(B, p) {
  const { ctx, W, H, f } = B, liste = G.gewaehlt.filter(Boolean), n = liste.length;
  const zeigen = ease(clamp(p / .22)), zusammen = ease(clamp((p - .42) / .3)), cx = W / 2, cy = H * (W < 700 ? .3 : .34);
  const klein = W < 700, proZeile = klein ? 3 : n, zeilen = Math.ceil(n / proZeile), R = Math.min(W / (proZeile * 4.4), H * .09);
  ctx.strokeStyle = f.faden; ctx.lineWidth = 1.8;
  liste.forEach((g, i) => {
    const zx = i % proZeile, zy = Math.floor(i / proZeile), inZ = Math.min(proZeile, n - zy * proZeile);
    const x = cx + (zx - (inZ - 1) / 2) * R * 4.2, y = cy + (zy - (zeilen - 1) / 2) * R * 3.2;
    const P = lege(form(g.motiv, .04), g.v, x, y, R, true);
    for (let k = 0; k < P.length; k += 2) { P[k] = lerp(P[k], cx, zusammen); P[k + 1] = lerp(P[k + 1], cy, zusammen); }
    ctx.globalAlpha = 1 - clamp((zusammen - .85) / .15); ctx.beginPath(); strich(ctx, P, clamp(zeigen * 1.4 - i * .05)); ctx.stroke();
  });
  if (zusammen > .8) { ctx.globalAlpha = clamp((zusammen - .8) / .2); ctx.fillStyle = f.faden; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill(); const t = performance.now() / 1000; ctx.globalAlpha *= .25 - (t % 1.6) / 1.6 * .25; ctx.beginPath(); ctx.arc(cx, cy, 6 + (t % 1.6) / 1.6 * 30, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  $('#e1').classList.toggle('an', p > .1 && p < .4 || still);
  $('#e2').classList.toggle('an', p > .62 || still);
  const L = $('#bilanz');
  if (L) { L.classList.toggle('an', p > .05); L.querySelector('b').textContent = n; L.querySelector('span').textContent = `gewählt aus ${G.linien.toLocaleString('de-AT')} Linien` + (G.eigene ? `, ${G.eigene} davon von Ihnen` : ''); }
}

/* Schwellen tragen den Titel ihres Kapitels */
$$('.schwelle').forEach(s => { const n = s.nextElementSibling; if (n && n.dataset.titel) s.dataset.titel = n.dataset.titel; });
/* Bühnen anlegen */
newBuehnen();
function newBuehnen() {
  neueBuehne($('#anfang'), $('#heroCv'), 'auftakt');
  $$('.schwelle').forEach(el => { el.insertAdjacentHTML('beforeend', '<div class="klebe"><canvas aria-hidden="true"></canvas></div>'); neueBuehne(el, el.querySelector('canvas'), 'schwelle'); });
  const e = neueBuehne($('#ende'), $('#endeCv'), 'ende');
  $('#ende .klebe').insertAdjacentHTML('beforeend', '<div class="zaehler" id="bilanz"><b>0</b><span></span></div>');
}
/* selbst eine Linie ziehen */
{
  const B0 = BUEHNEN[0], knopf = $('#selbstZiehen'), cv = B0.cv; let zug = null, an = false;
  knopf.addEventListener('click', e => { e.stopPropagation(); an = true; cv.classList.add('zeichnen'); knopf.hidden = true; $('#ziehHinweis').hidden = false; $('#s0').classList.remove('an'); });
  cv.addEventListener('pointerdown', e => { if (!an) return; e.preventDefault(); zug = [[e.offsetX, e.offsetY]]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!zug) return; const l = zug[zug.length - 1]; if (Math.hypot(e.offsetX - l[0], e.offsetY - l[1]) > 3) zug.push([e.offsetX, e.offsetY]); const c = B0.ctx; c.clearRect(0, 0, B0.W, B0.H); c.strokeStyle = B0.f.faden; c.lineWidth = 2.4; c.lineCap = c.lineJoin = 'round'; c.beginPath(); zug.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); });
  const fertig = () => {
    if (!zug) return; const P = zug; zug = null;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; P.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    const sk = 3.2 / Math.max(x1 - x0, (y1 - y0) * 1.4, 1); if (P.length < 8 || Math.max(x1 - x0, y1 - y0) < 30) return;
    FORM.eigen = () => P.map(([x, y]) => [(x - (x0 + x1) / 2) * sk, (y - (y0 + y1) / 2) * sk]);
    for (const k in formCache) if (k.startsWith('eigen')) delete formCache[k];
    B0.motiv = 'eigen'; B0.standard = null; B0.eigen = -1; an = false; cv.classList.remove('zeichnen'); $('#ziehHinweis').hidden = true;
    $('#s1').innerHTML = 'Ein Mensch zieht eine <em>Linie.</em> Diesmal Sie.';
    messe(B0); G.selbstGezogen = true;
    zu(B0.top + (B0.hoehe - innerHeight) * .26, 1.6);
  };
  cv.addEventListener('pointerup', fertig); cv.addEventListener('pointercancel', fertig);
}
/* selbst wählen */
function wahlAn(ev) {
  const B = BUEHNEN.find(b => b.el.contains(ev.target) && b.vars); if (!B || !B.waehlbar) return;
  const r = B.cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
  let best = -1, bd = 1e9; B.vars.forEach((v, i) => { const d = Math.hypot(v.cx - x, v.cy - y); if (d < bd) { bd = d; best = i; } });
  if (best < 0 || bd > Math.max(80, B.R)) return;
  nimm(B, best);
}
function nimm(B, best) {
  if (B.eigen < 0) G.eigene++;
  waehle(B, best, true); akkord(); B.wahlKlang = true; B.glowT = performance.now();
  // weiter zur Wahl scrollen
  const ziel = B.top + (B.hoehe - innerHeight) * (B.art === 'auftakt' ? .7 : .62);
  if (scrollY < ziel - 4) zu(ziel, 1.4);
  zeichne(B, fortschritt(B));
}
document.addEventListener('click', wahlAn);
document.addEventListener('click', e => {
  const t = e.target.closest('.wahltaste'); if (!t) return; e.stopPropagation();
  const B = BUEHNEN.find(b => b.el.contains(t) && b.vars); if (!B) return;
  const mitte = B.vars.map((v, k) => k).filter(k => k !== B.wahl && B.vars[k].cx > B.W * .25 && B.vars[k].cx < B.W * .75 && B.vars[k].cy > B.H * .15 && B.vars[k].cy < B.H * .7);
  const i = mitte.length ? mitte[Math.floor(Math.random() * mitte.length)] : (B.wahl + 1) % B.vars.length;
  nimm(B, i);
  $('#ansage').textContent = `Linie ${i + 1} von ${B.vars.length} gewählt. Sie führt weiter ins Kapitel.`;
}, true);

/* ========== Einteilung: Wörter, Einblenden ========== */
$$('.zeilen').forEach(h => {
  const teile = [...h.childNodes]; h.innerHTML = '';
  teile.forEach(n => {
    const text = n.textContent, istEm = n.nodeName === 'EM';
    text.split(/(\s+)/).forEach(w => {
      if (!w) return; if (/^\s+$/.test(w)) { h.appendChild(document.createTextNode(' ')); return; }
      const o = document.createElement('span'); o.className = 'wort'; const i = document.createElement(istEm ? 'em' : 'span'); i.textContent = w; o.appendChild(i); h.appendChild(o);
    });
  });
  [...h.querySelectorAll('.wort>*')].forEach((s, i) => s.style.transitionDelay = Math.min(i * 45, 400) + 'ms');
});
$$('.wort>em').forEach(e => e.style.display = 'inline-block');
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('an'); io.unobserve(e.target); } }), { threshold: .2, rootMargin: '0px 0px -8% 0px' });
$$('.auf,.zeilen,#formel,.schalter').forEach(el => still ? el.classList.add('an') : io.observe(el));

/* Schreibmaschine im Auftakt */
{
  const h = $('#s0'), t = h.textContent;
  h.innerHTML = [...t].map((c, i) => `<span class="z${i === t.length - 1 ? ' punkt' : ''}" style="animation-delay:${300 + i * 65}ms">${c === ' ' ? ' ' : esc(c)}</span>`).join('');
}
/* Inhaltsverzeichnis und Schiene */
const KAPITEL = $$('section[data-kurz]');
const nrVon = s => { let e = s.previousElementSibling; while (e && !e.classList.contains('schwelle')) e = e.previousElementSibling; return e ? e.dataset.nr : ''; };
$('#inhalt').innerHTML = KAPITEL.map((s, i) => `<a href="#${s.id}"><b>${nrVon(s)}</b>${esc(s.dataset.kurz)}</a>`).join('');
$('#schiene').insertAdjacentHTML('beforeend', KAPITEL.map((s, i) => `<a href="#${s.id}" aria-label="Kapitel ${nrVon(s)}: ${esc(s.dataset.kurz)}"><i></i><span>${nrVon(s)} · ${esc(s.dataset.kurz)}</span></a>`).join(''));
const ticks = $$('#schiene a');

/* ========== Scrollen ========== */
let lenis = null;
if (!still && fein && window.Lenis) { lenis = new Lenis({ lerp: .085, wheelMultiplier: .9 }); }
function zu(y, dauer = 1.2) { if (lenis) lenis.scrollTo(y, { duration: dauer }); else scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' }); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const z = document.querySelector(a.getAttribute('href')); if (!z) return;
  e.preventDefault(); const sw = z.previousElementSibling && z.previousElementSibling.classList.contains('schwelle') ? z.previousElementSibling : z;
  zu(sw.getBoundingClientRect().top + scrollY, 1.8);
});

/* Abschnitte und Farben */
const SEK = $$('main > section');
let MESS = [];
function neuMessen() {
  MESS = SEK.filter(s => !s.hidden).map(s => ({ s, top: s.getBoundingClientRect().top + scrollY, h: s.offsetHeight, f: farben(s) }));
  // Querlauf
  const q = $('#querlauf'), sp = $('#galerie');
  if (innerWidth > 900 && !still) { const ueber = Math.max(0, sp.scrollWidth - innerWidth); q.style.height = (innerHeight + ueber) + 'px'; q.dataset.ueber = ueber; }
  else { q.style.height = ''; q.dataset.ueber = 0; }
  MESS = SEK.filter(s => !s.hidden).map(s => ({ s, top: s.getBoundingClientRect().top + scrollY, h: s.offsetHeight, f: farben(s) }));
  BUEHNEN.forEach(messe);
  G.linien = BUEHNEN.reduce((a, b) => a + (b.N || 0) + (b.vars ? 1 : 0), 0);
  const doc = document.documentElement.scrollHeight - innerHeight;
  KAPITEL.forEach((s, i) => { const sw = s.previousElementSibling, y = (sw && sw.classList.contains('schwelle') ? sw : s).getBoundingClientRect().top + scrollY; ticks[i].style.top = clamp(y / doc) * 100 + '%'; ticks[i].dataset.y = y; });
  letzt = -1; tick(true);
}
let letzt = -1, kopfFarbe = '';
function tick(erzwingen) {
  const y = scrollY;
  if (y === letzt && !erzwingen) return; const dy = Math.abs(y - letzt); letzt = y;
  const vh = innerHeight, mitte = y + vh * .55;
  // Hintergrund
  let i = MESS.findIndex(m => mitte >= m.top && mitte < m.top + m.h); if (i < 0) i = mitte < (MESS[0]?.top || 0) ? 0 : MESS.length - 1;
  const m = MESS[i], vor = MESS[i - 1];
  let bg = m.f.bg, ink = m.f.ink, pen = m.f.faden;
  if (vor && vor.f.klasse !== m.f.klasse) { const t = ease(clamp((mitte - m.top) / (vh * .55))); bg = mischFarbe(vor.f.bg, m.f.bg, t); ink = t < .5 ? vor.f.ink : m.f.ink; pen = t < .5 ? vor.f.faden : m.f.faden; }
  $('#hg').style.background = bg;
  $('#kopf').classList.toggle('fest', y > vh * .6);
  const k = ink + pen + bg;
  if (k !== kopfFarbe) { kopfFarbe = k; const r = document.documentElement.style; r.setProperty('--kink', ink); r.setProperty('--kpen', pen); r.setProperty('--kbg', bg); }
  const titelSek = MESS.slice().reverse().find(x => x.top <= y + vh * .4 && x.s.dataset.titel);
  $('#kopfTitel').textContent = titelSek && y > vh * 3.2 ? titelSek.s.dataset.titel : '';
  // Schiene
  const doc = document.documentElement.scrollHeight - vh;
  const frei = ['#querlauf', '#ende'].some(s => { const r = $(s).getBoundingClientRect(); return r.top < vh * .5 && r.bottom > vh * .5; });
  $('#schiene').classList.toggle('an', !frei && y > (MESS[0]?.h || vh) - vh * .4 && y < doc - vh * 1.5);
  $('#schieneVoll').style.height = clamp(y / doc) * 100 + '%';
  ticks.forEach(t => t.classList.toggle('dran', +t.dataset.y <= y + vh * .5));
  // Bühnen
  let kr = 0;
  for (const B of BUEHNEN) {
    const r = B.el.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) continue;
    const p = still ? (B.art === 'auftakt' ? 1 : B.art === 'ende' ? 1 : .7) : fortschritt(B);
    if (Math.abs(p - B.p) > .0004 || erzwingen || B.art === 'ende' || (B.art === 'auftakt' && p < .12)) { kr += Math.abs(p - B.p); B.p = p; zeichne(B, p); }
  }
  kratzen(dy > 0 && kr > 0 ? Math.min(1, kr * 9) * .2 : 0);
  // Dorf-Rahmen wächst
  { const el = $('#dorfRahmen'), r = el.getBoundingClientRect(), t = still ? 1 : easeOut(clamp((vh - r.top) / (vh * .85))); el.style.transform = `scale(${lerp(.84, 1, t)})`; el.style.borderRadius = lerp(18, 6, t) + 'px'; }
  // Querlauf
  { const q = $('#querlauf'), u = +q.dataset.ueber; if (u > 0) { const r = q.getBoundingClientRect(), t = clamp(-r.top / (q.offsetHeight - vh)); $('#galerie').style.transform = `translate3d(${-t * u}px,0,0)`; } }
  // Abspann rollt
  { const rb = $('#rollbuehne'), r = rb ? rb.getBoundingClientRect() : { bottom: -1, top: 1 }; if (!still && r.bottom > 0 && r.top < vh) { const t = clamp(-r.top / (rb.offsetHeight - vh)), lauf = $('#lauf'), h = lauf.offsetHeight, box = lauf.parentNode.clientHeight; lauf.style.transform = `translateY(${lerp(box * .85, -h + box * .45, t)}px)`; } }
}
function schleife(now) {
  if (lenis) lenis.raf(now);
  tick(false);
  // laufende Animationen (Puls)
  for (const B of BUEHNEN) if ((B.art === 'auftakt' && B.p < .12) || (B.art === 'ende' && B.p > .6) || (B.glowT && performance.now() - B.glowT < 1200)) { const r = B.el.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) zeichne(B, B.p); }
  if (T.kratz) { const g = T.kratz.gain; g.value = lerp(g.value, G.ton ? T.ziel : 0, .12); T.ziel *= .86; }
  zeigerLauf();
  requestAnimationFrame(schleife);
}

/* ========== Zeiger ========== */
const Z = { x: -100, y: -100, zx: -100, zy: -100 }, zeiger = $('#zeiger');
if (fein && !still) {
  addEventListener('pointermove', e => { Z.x = e.clientX; Z.y = e.clientY; zeiger.classList.add('an');
    const t = e.target, B = BUEHNEN.find(b => b.vars && b.el.contains(t));
    zeiger.classList.toggle('wahl', !!(B && B.waehlbar));
    zeiger.classList.toggle('gross', !!(t.closest && t.closest('a,button,.kachel,.stueck,.marke2,input,summary,.spur2')));
    const l = $('#fuehlen'); if (l.contains(t)) { const r = $('#licht').getBoundingClientRect(); $('#licht').style.setProperty('--lx', (e.clientX - r.left) + 'px'); $('#licht').style.setProperty('--ly', (e.clientY - r.top) + 'px'); }
  }, { passive: true });
  document.addEventListener('pointerleave', () => zeiger.classList.remove('an'));
}
function zeigerLauf() { if (!fein || still) return; Z.zx = lerp(Z.zx, Z.x, .22); Z.zy = lerp(Z.zy, Z.y, .22); zeiger.style.transform = `translate3d(${Z.zx}px,${Z.zy}px,0)`; }
/* Licht ohne Maus: wandert langsam */
if (!fein && !still) { let t0 = 0; const w = now => { t0 = now / 1000; const l = $('#licht'); l.style.setProperty('--lx', (50 + Math.sin(t0 * .5) * 35) + '%'); l.style.setProperty('--ly', (50 + Math.cos(t0 * .37) * 30) + '%'); requestAnimationFrame(w); }; requestAnimationFrame(w); }

/* ========== Videos ========== */
const vidIO = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target; if (e.isIntersecting) { if (!v.dataset.eigen) v.muted = !G.ton; if (!still || v.dataset.gestartet) v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); } else v.pause();
}), { threshold: .35 });
['#film', '#regen', '#vogel', '#medusa', '#grundfilm'].forEach(s => { const v = $(s); if (v) vidIO.observe(v); });
$$('.ton[data-v]').forEach(b => b.addEventListener('click', () => { const v = $('#' + b.dataset.v); v.muted = !v.muted; v.dataset.eigen = 1; b.textContent = v.muted ? 'Ton an' : 'Ton aus'; if (!v.muted) { v.dataset.gestartet = 1; v.play().catch(() => {}); } }));
{
  const v = $('#film'), shots = $$('#story .shot'), TT = [...shots.map(s => +s.dataset.t), 15.04];
  shots.forEach(s => s.addEventListener('click', () => { v.currentTime = +s.dataset.t + .05; v.dataset.gestartet = 1; v.play().catch(() => {}); }));
  const lauf = () => { const t = v.currentTime || 0; shots.forEach((s, i) => { const p = clamp((t - TT[i]) / (TT[i + 1] - TT[i])); s.querySelector('i').style.width = p * 100 + '%'; s.classList.toggle('an', t >= TT[i] && t < TT[i + 1]); }); requestAnimationFrame(lauf); };
  v.addEventListener('play', () => requestAnimationFrame(lauf), { once: true });
  $('#prompt').textContent = `SCENE: A snowy winter night in a small village in the rolling hills of eastern Austria, wine terraces under snow, a small church with a slim pointed tower, low white houses with red roofs, a stork's nest on a chimney. Advent evening, deep blue night, warm amber window light. Mood: quiet wonder that turns into a gentle surprise about scale.

SHOT 1 (0.0s-4.0s): Aerial drone glide over the dark snowy hills. A single precise point of warm light moves through the air like a fine pen, drawing the village layer by layer from the ground up: thin glowing horizontal lines stack into walls, roofs and the church tower. Snow falls through the light.

SHOT 2 (4.0s-8.5s): Low street-level tracking shot along the main lane as the last layers close. Houses become solid, one window after another lights up warm, smoke curls from chimneys, an Advent wreath with candles glows in a window. Fine horizontal layer lines remain faintly visible on every wall.

SHOT 3 (8.5s-12.5s): Slow continuous pull back and upward. The village shrinks, the hills turn out to be a sculpted landscape on a dark textured build plate, the point of light is the glowing nozzle of a 3D printer finishing the church tower tip.

SHOT 4 (12.5s-15.0s): Wide shot of a quiet workshop at night: the printer stands on a wooden workbench by a frosted window, the tiny lit village inside it, real snow falling outside the window. The nozzle lifts away and the printer light dims. Hold still.

SOUND: Soft wind and falling snow, a faint rhythmic stepper-motor hum that sounds like a distant lullaby, one by one small glassy chimes as windows light up, church bell far away, ending in the quiet click of the printer finishing and a warm room tone. Instrumental only.`;
}

/* ========== Abgenickt ========== */
{
  const box = $('#nickbox'), v = $('#nickfilm'), bn = $('#banner');
  const start = mitTon => {
    if (!v.src) v.src = hoch() ? 'media/abgenickt-hoch.mp4' : 'media/abgenickt.mp4';
    v.muted = !mitTon; v.currentTime = 0; box.classList.add('laeuft'); v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  };
  const hoch = () => innerWidth < 620 && innerHeight > innerWidth;
  if (hoch()) { box.querySelector('.kino').style.aspectRatio = '9/16'; box.style.maxWidth = '420px'; v.poster = 'media/abgenickt-hoch.jpg'; }
  $('#nickJa').addEventListener('click', () => start(true));
  $('#nickNein').addEventListener('click', () => start(false));
  v.addEventListener('ended', () => { box.classList.remove('laeuft'); bn.querySelector('b').textContent = 'Noch einmal zustimmen?'; bn.querySelector('p').textContent = 'Sie kennen den Inhalt ja schon. Das hat noch nie jemanden aufgehalten.'; });
  new IntersectionObserver(es => { if (!es[0].isIntersecting && !v.paused) v.pause(); }, { threshold: .1 }).observe(box);
  $('#teilen').addEventListener('click', async () => {
    const url = location.href.split('#')[0] + '#abgenickt';
    try { if (navigator.share) { await navigator.share({ title: 'Abgenickt', text: 'Wie oft haben Sie heute schon zugestimmt?', url }); return; } await navigator.clipboard.writeText(url); $('#teilen').textContent = 'Link kopiert ✓'; } catch (e) {}
  });
}

/* ========== Galerie ========== */
function karte(e, i, n) {
  const bild = e.typ === 'video'
    ? `<video src="${esc(e.datei)}" poster="${esc(e.poster || '')}" muted loop playsinline preload="none"></video>`
    : `<img src="${esc(e.datei)}" alt="${esc(e.alt || '')}" loading="lazy" width="800" height="1200">`;
  return `<button type="button" class="stueck${e.format === 'quer' ? ' quer' : ''}" data-id="${esc(e.id)}"><div class="rahmen">${bild}<span class="stempel">KI<span>${esc((e.ki?.werkzeuge || [])[0] || '')} · ${esc(e.ki?.monat || '')}</span></span></div><div class="nr2">${String(i + 1).padStart(2, '0')} / ${String(n.length).padStart(2, '0')}</div><h3>${esc(e.titel)}</h3><p>${esc(e.kurz)}</p></button>`;
}
$('#galerie').innerHTML = K.filter(e => e.kapitel === 'stile').map(karte).join('');
{ const neu = K.filter(e => e.kapitel === 'neu'); if (neu.length) { $('#neuGalerie').innerHTML = neu.map(karte).join(''); $('#neu').hidden = false; } }
const lb = $('#lb');
document.addEventListener('click', ev => {
  const b = ev.target.closest('.stueck[data-id]'); if (!b) return;
  const e = K.find(x => x.id === b.dataset.id); if (!e) return;
  $('#lbImg').src = e.typ === 'video' ? (e.poster || '') : e.datei; $('#lbImg').alt = e.alt || '';
  $('#lbT').textContent = e.titel; $('#lbK').textContent = e.kurz; $('#lbZ').textContent = e.zweiterBlick || '';
  const a = e.anteile || {};
  $('#lbF').innerHTML = [['Idee', a.idee], ['Ausführung', a.ausfuehrung], ['Auswahl', a.auswahl], ['KI', (e.ki?.werkzeuge || []).join(', ') + ', ' + (e.ki?.monat || '')]].filter(r => r[1]).map(r => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('');
  if (lenis) lenis.stop();
  lb.showModal ? lb.showModal() : lb.setAttribute('open', '');
});
const lbZu = () => { lb.close ? lb.close() : lb.removeAttribute('open'); };
$('#lbZu').addEventListener('click', lbZu);
lb.addEventListener('click', e => { if (e.target === lb) lbZu(); });
lb.addEventListener('close', () => { if (lenis) lenis.start(); });

/* Stilzucht-Stammbaum */
$('#zuchtSvg').innerHTML = `<circle cx="60" cy="40" r="22"/><circle cx="150" cy="40" r="22" style="stroke-dasharray:4 4"/><rect x="218" y="18" width="44" height="44" rx="4"/>
  <path d="M60 62 C60 90 105 84 105 104 M150 62 C150 90 105 84 105 104"/><circle cx="105" cy="122" r="16" class="rot"/>
  <path d="M121 122 C170 122 190 70 218 52" class="rot" style="stroke-dasharray:3 5"/><text x="88" y="146" style="font:italic 12px var(--disp);fill:var(--mute);stroke:none">neuer Stil</text>`;

/* ========== Jury ========== */
{
  const J = [
    ['a1-regengeruch-2', 'Regengeruch', 0], ['b1-medusa-2', 'Medusa', 'Die Klötzchen lesen sich als Zensurbalken, nicht als Bildfehler. Und das Gesicht ist das typische KI-Gesicht.'],
    ['c3-marsschleife-1', 'Marsschleife', 0], ['a2-schatten-2', 'Schatten', 0], ['c1-kollision-1', 'Kollision', 'Kein Scherenschnitt aus einem Blatt: Viele Striche hängen lose in der Luft. Das ginge mit Papier nicht.'],
    ['b3-die-jahreszeit-2', 'Winter', 0], ['a3-stille-2', 'Stille', 0], ['b2-der-reiter-2', 'Reiter', 'Die Bordüre ist nicht mitverschoben, und das Pferd hat doppelte Vorderbeine.'], ['c2-der-bienentanz-1', 'Bienentanz', 0]
  ];
  const box = $('#wahl'), btn = $('#aufloesen'), txt = $('#juryText');
  const mal = () => {
    box.innerHTML = J.map(([f, n]) => `<button class="kachel" type="button" aria-pressed="false" aria-label="${n}"><img src="media/wahl/${f}.webp" alt="" loading="lazy"><svg viewBox="0 0 100 150" preserveAspectRatio="none"><path d="M12 20 L88 130 M88 22 L14 128"/></svg></button>`).join('');
    txt.textContent = 'Drei sind durchgefallen. Welche? Tippen Sie drei an.'; btn.disabled = true; btn.hidden = false; $('#nochmal').hidden = true; $('#gruende').hidden = true;
  };
  mal();
  box.addEventListener('click', e => {
    const k = e.target.closest('.kachel'); if (!k || box.dataset.fertig) return;
    const an = k.getAttribute('aria-pressed') === 'true', n = $$('#wahl [aria-pressed=true]').length;
    if (!an && n >= 3) return; k.setAttribute('aria-pressed', String(!an));
    const m = $$('#wahl [aria-pressed=true]').length; btn.disabled = m !== 3; txt.textContent = m === 3 ? 'Sicher? Dann auflösen.' : `Noch ${3 - m} antippen.`;
  });
  btn.addEventListener('click', () => {
    const ks = $$('#wahl .kachel'); let treffer = 0;
    ks.forEach((k, i) => { const raus = !!J[i][2]; if (raus) k.classList.add('raus'); if (raus && k.getAttribute('aria-pressed') === 'true') treffer++; k.setAttribute('aria-pressed', 'false'); });
    box.dataset.fertig = 1; akkord();
    txt.textContent = treffer === 3 ? 'Alle drei getroffen. Sie urteilen wie der Kritiker.' : `${treffer} von 3 wie der Kritiker. Wer hat recht? Das ist die eigentliche Frage.`;
    $('#gruende').innerHTML = J.filter(j => j[2]).map(j => `<div><img src="media/wahl/${j[0]}.webp" alt="${j[1]}, durchgefallen" loading="lazy"><span><b>${j[1]}</b>${esc(j[2])}</span></div>`).join('');
    $('#gruende').hidden = false; btn.hidden = true; $('#nochmal').hidden = false; neuMessen();
  });
  $('#nochmal').addEventListener('click', () => { delete box.dataset.fertig; mal(); neuMessen(); });
}

/* ========== Patent ========== */
if (document.getElementById('patent')) {
  const TT = [
    [1, .45, .225, 'Trichter, nach oben offen. Fängt die Luft der ersten Minuten nach einem Sommerregen.'],
    [7, .19, .435, 'Blasebalg, von Hand zu bedienen. Nicht zu schnell: Der Geruch verträgt keine Hast.'],
    [3, .41, .41, 'Klemmring aus Messing, damit nichts entweicht, was nicht entweichen soll.'],
    [4, .42, .62, 'Kühlschlange. Hier wird der Geruch so lange gekühlt, bis er sich niederschlägt.'],
    [2, .30, .60, 'Dreibein, für unebenen Boden, etwa eine nasse Wiese.'],
    [5, .40, .755, 'Verteiler auf drei Fläschchen: Sommerregen, Landregen, Gewitter.'],
    [8, .77, .525, 'Der Niederschlag: etwa ein Fingerbreit Regengeruch.'],
    [10, .775, .296, 'Ventil im Korken, um im Jänner einmal kurz daran zu riechen.']
  ].sort((a, b) => a[0] - b[0]);
  $('#patent').insertAdjacentHTML('beforeend', TT.map((t, i) => `<span class="ziel" data-i="${i}" style="left:${t[1] * 100}%;top:${t[2] * 100}%"></span>`).join(''));
  $('#teile').innerHTML = TT.map((t, i) => `<li><button type="button" data-i="${i}"><b>${t[0]}</b><span>${esc(t[3])}</span></button></li>`).join('');
  const zeig = i => { $$('#patent .ziel').forEach(z => z.classList.toggle('an', z.dataset.i === String(i))); $$('#teile button').forEach(b => b.classList.toggle('an', b.dataset.i === String(i))); };
  $$('#teile button').forEach(b => { b.addEventListener('mouseenter', () => zeig(b.dataset.i)); b.addEventListener('focus', () => zeig(b.dataset.i)); b.addEventListener('click', () => zeig(b.dataset.i)); });
  $('#teile').addEventListener('mouseleave', () => zeig(-1));
}

/* ========== Vase aus Code ========== */
{
  const cv = $('#vase'), feld = $('#vasefeld'), ctx = cv.getContext('2d');
  const L = 80; let bauch = .38, wellen = 7, dreh = .45, shown = 0, t0 = 0, gestartet = false;
  const col = () => ({ ink: css(feld, 'color') || getComputedStyle(feld).color, pen: farben($('#programm')).pen });
  function radius(h, th, R) { const base = .36 + bauch * 1.25 * Math.sin(Math.PI * (.08 + .8 * h)) + 1.6 * Math.max(0, h - .86) ** 1.6; return R * base * (1 + (wellen ? .075 : 0) * Math.cos(wellen * th + dreh * h * Math.PI * 2)); }
  function draw(now) {
    const dpr = Math.min(devicePixelRatio || 1, 2), W = feld.clientWidth, H = feld.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const ink = getComputedStyle(feld).color, pen = farben($('#programm')).pen, R = Math.min(W * .26, H * .3), cx = W / 2, yb = H * .86, Hv = H * .68, tilt = .24, N = 120;
    ctx.strokeStyle = ink; ctx.globalAlpha = .25; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(cx, yb + 6, R * 1.5, R * 1.5 * tilt, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    const n = Math.floor(shown);
    for (const front of [false, true]) for (let k = 0; k < n; k++) {
      const h = k / (L - 1), y = yb - h * Hv; ctx.beginPath();
      for (let j = 0; j <= N; j++) { const th = (front ? 0 : Math.PI) + j / N * Math.PI, r = radius(h, th, R), x = cx + r * Math.cos(th), yy = y + r * Math.sin(th) * tilt; j ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
      ctx.strokeStyle = k === n - 1 && shown < L ? pen : ink; ctx.globalAlpha = front ? .9 : .22; ctx.lineWidth = front ? 1 : .8; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const hN = Math.max(0, n - 1) / (L - 1), thN = shown < L ? (now / 260) % (Math.PI * 2) : -Math.PI / 2, rN = radius(hN, thN, R), nx = cx + rN * Math.cos(thN), ny = yb - hN * Hv + rN * Math.sin(thN) * tilt - (shown >= L ? 18 : 0);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(nx, ny - 4); ctx.lineTo(nx, ny - 60); ctx.stroke();
    ctx.fillStyle = pen; ctx.beginPath(); ctx.arc(nx, ny, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = .18; ctx.beginPath(); ctx.arc(nx, ny, 9, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  }
  function loop(now) { if (!t0) t0 = now; shown = Math.min(L, (now - t0) / 2600 * L); draw(now); kratzen(.12); if (shown < L) requestAnimationFrame(loop); }
  const druck = () => { if (still) { shown = L; draw(0); return; } t0 = 0; shown = 0; requestAnimationFrame(loop); };
  const quell = () => {
    $('#quell').innerHTML = `// vereinfacht
for (let schicht = 0; schicht &lt; ${L}; schicht++) {
  const h = schicht / ${L};          // 0 unten, 1 oben
  const bauch = 0.36 + <em>${bauch.toFixed(2)}</em> * kurve(h) + kragen(h);
  ring(radius * bauch,
       wellen: <em>${wellen}</em>,
       drehung: <em>${dreh.toFixed(2)}</em> * h);
}`;
    $('#oBauch').textContent = bauch.toFixed(2); $('#oWellen').textContent = wellen; $('#oDreh').textContent = dreh.toFixed(2);
  };
  const lies = () => { bauch = $('#rBauch').value / 100; wellen = +$('#rWellen').value; dreh = $('#rDreh').value / 100; quell(); if (shown >= L) draw(performance.now()); };
  ['#rBauch', '#rWellen', '#rDreh'].forEach(s => $(s).addEventListener('input', lies));
  $('#neuDruck').addEventListener('click', druck);
  quell(); shown = L; draw(0);
  new IntersectionObserver(es => { if (es[0].isIntersecting && !gestartet) { gestartet = true; druck(); } }, { threshold: .2 }).observe(feld);
  new ResizeObserver(() => draw(performance.now())).observe(feld);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => setTimeout(() => draw(performance.now()), 50));
}

/* ========== Ein Gedanke wird Geometrie ========== */
{
  const svg = $('#gedSvg'), cap = $('#gedCap'), cx = 200, cy = 110, r = 32, C = [[0, 0]];
  for (let k = 0; k < 6; k++) C.push([Math.cos(k * Math.PI / 3) * r, Math.sin(k * Math.PI / 3) * r]);
  for (let k = 0; k < 6; k++) C.push([Math.cos(k * Math.PI / 3) * r * 2, Math.sin(k * Math.PI / 3) * r * 2]);
  for (let k = 0; k < 6; k++) C.push([Math.cos(k * Math.PI / 3 + Math.PI / 6) * r * Math.sqrt(3), Math.sin(k * Math.PI / 3 + Math.PI / 6) * r * Math.sqrt(3)]);
  const U = 2 * Math.PI * r;
  svg.innerHTML = `<circle cx="${cx}" cy="${cy}" r="${r * 3}" class="k r" id="gedRand" style="stroke-dasharray:${2 * Math.PI * r * 3};stroke-dashoffset:${2 * Math.PI * r * 3}"/>` +
    '<g id="gedG" style="transform-origin:200px 110px;transition:transform .9s cubic-bezier(.65,0,.35,1)">' + C.map(([x, y], i) => `<circle class="k${i ? '' : ' r'}" cx="${(cx + x).toFixed(1)}" cy="${(cy + y).toFixed(1)}" r="${r}" transform="rotate(-90 ${(cx + x).toFixed(1)} ${(cy + y).toFixed(1)})" style="stroke-dasharray:${U.toFixed(1)};stroke-dashoffset:${U.toFixed(1)}"/>`).join('') +
    '</g>' + `<circle cx="${cx}" cy="${cy}" r="3.6" style="fill:var(--pen)"/>`;
  const ks = [...svg.querySelectorAll('circle.k:not(#gedRand)')], rand = $('#gedRand'), grp = $('#gedG');
  let timers = [], lauf = false;
  const TM = (f, ms) => timers.push(setTimeout(f, ms));
  const zeigen = (el, an, dur, delay) => { el.style.transition = `stroke-dashoffset ${dur}ms cubic-bezier(.65,0,.35,1) ${delay}ms`; el.style.strokeDashoffset = an ? 0 : el.style.strokeDasharray; };
  function szene() {
    timers.forEach(clearTimeout); timers = [];
    ks.forEach(k => { k.style.transition = 'none'; k.style.strokeDashoffset = k.style.strokeDasharray; }); rand.style.transition = 'none'; rand.style.strokeDashoffset = rand.style.strokeDasharray;
    grp.style.transform = 'none'; rand.style.opacity = 1; cap.textContent = 'Ein Gedanke.'; cap.style.opacity = 1;
    TM(() => { cap.style.opacity = 0; }, 900);
    TM(() => { cap.textContent = 'wird Geometrie.'; cap.style.opacity = 1; ks.forEach((k, i) => zeigen(k, true, 900, i === 0 ? 0 : 200 + (i - 1) * 120)); zeigen(rand, true, 1400, 2600); }, 1200);
    TM(() => { cap.style.opacity = 0; }, 5600);
    TM(() => { cap.textContent = 'wird Ding.'; cap.style.opacity = 1; rand.style.opacity = 0; grp.style.transform = 'translateY(40px) scaleY(.22)'; }, 6000);
    TM(() => { ks.forEach((k, i) => zeigen(k, false, 700, i * 40)); cap.style.opacity = 0; }, 9600);
    TM(szene, 11000);
  }
  if (still) { ks.forEach(k => k.style.strokeDashoffset = 0); rand.style.strokeDashoffset = 0; cap.textContent = 'Ein Gedanke wird Geometrie.'; }
  else new IntersectionObserver(es => { const an = es[0].isIntersecting; if (an && !lauf) { lauf = true; szene(); } else if (!an && lauf) { lauf = false; timers.forEach(clearTimeout); } }, { threshold: .3 }).observe($('#gedanke'));
}

/* ========== Wiese gegen Tulpenfeld ========== */
{
  const mal = (id, wild, seed) => {
    const r = rng(seed), namen = ['kringel', 'vogel', 'dorf', 'haken', 'stile', 'apparat', 'waage', 'zeilen', 'druck'], ink = 'var(--ink)'; let h = '';
    const basis = variante(rng(5)), kiForm = 'druck';
    for (let i = 0; i < 12; i++) {
      const cx = 50 + (i % 4) * 100, cy = 50 + Math.floor(i / 4) * 80;
      let v = variante(r);
      if (!wild) v = { ...basis, amp: basis.amp * .6 + r() * .02, rot: basis.rot * .3 + (r() - .5) * .08, sx: Math.abs(basis.sx) * (0.95 + r() * .1), sy: basis.sy * (0.95 + r() * .1), p1: basis.p1 + r() * .3, p3: basis.p3 + r() * .3 };
      const F = form(wild ? namen[Math.floor(r() * namen.length)] : kiForm, .05);
      const P = lege(F, v, cx, cy, wild ? 14 + r() * 8 : 19, false);
      let d = ''; for (let k = 0; k < P.length; k += 2) d += (k ? 'L' : 'M') + P[k].toFixed(1) + ' ' + P[k + 1].toFixed(1);
      h += `<path d="${d}" style="stroke:${wild && i === 6 ? 'var(--pen)' : ink};opacity:${wild ? .85 : .7}"/>`;
    }
    $(id).innerHTML = h;
  };
  mal('#wieseM', true, 321); mal('#wieseK', false, 77);
}

/* ========== Waage ========== */
if (document.getElementById('waageSvg')) {
  const W = [
    ['Einen Grund haben', 'm', 'Wofür soll es das geben, und für wen? Ein Modell kann jeden Grund formulieren. Ob es einen haben kann, ist die eigentliche Streitfrage. Darum liegt dieses Gewicht lose.'],
    ['Etwas erlebt haben', 'm', 'Regen gerochen, gefroren, etwas verloren. Das Modell kennt Beschreibungen davon, nicht den Regen.'],
    ['Verantwortung tragen', 'm', 'Wenn ein Bild jemanden verletzt, steht ein Mensch dafür ein. Ein Modell kann man nicht zur Rede stellen.'],
    ['Etwas für jemanden meinen', 'm', 'Ein Geschenk berührt, weil es gemeint ist. Bedeutung entsteht zwischen Menschen.'],
    ['Überraschen', 'o', '2016 spielte AlphaGo gegen Lee Sedol den Zug 37. Profis hielten ihn zuerst für einen Fehler. AlphaGo gewann die Partie. Überraschend war der Zug. Ob er gemeint war, kann niemand sagen.'],
    ['Auswählen', 'o', 'Hier hat ein zweites Modell aussortiert, dann hat Armin entschieden. Ist Auswählen Geschmack oder Statistik? Sie haben es auf dieser Seite selbst gemacht, bei jeder Linie.'],
    ['Regeln brechen', 'o', 'Verwandeln heißt, die Regel selbst zu ändern. Modelle lernen aus dem, was es schon gibt. Ob sie darüber hinauskommen, ist offen.'],
    ['Humor', 'o', 'Der Apparat für den Regengeruch ist lustig. Aber ist es ein Witz, wenn ihn niemand gemeint hat? Oder hat ihn jemand gemeint?'],
    ['Tausend Varianten', 'k', 'In der Zeit, in der wir eine Skizze machen, liefert die Maschine hundert. Menge ist ihre Stärke. Diese Seite hat Ihnen beim Scrollen über tausend Linien gezeichnet.'],
    ['Fernes verbinden', 'k', 'Patentamt und Regengeruch, Römerzeit und Bildfehler: Weite Sprünge zwischen Welten fallen ihr leicht.'],
    ['Ein Handwerk nachahmen', 'k', 'Tusche, Mosaikstein, Papierschnitt: Sie hat Millionen Beispiele gesehen und trifft den Ton.'],
    ['Nie müde werden', 'k', 'Sie arbeitet um drei Uhr früh wie um zehn. Dieses Schaufenster entstand über Nacht.']
  ].map(([n, s, t]) => ({ n, s, t, fest: s !== 'o' && n !== 'Einen Grund haben' }));
  $('#waageSvg').innerHTML = `<text x="14" y="22">Fig. 3 · Instrument zum Wiegen einer Kreativität</text>
    <path d="M200 300 V96 M150 300 H250 M186 300 L200 272 L214 300"/>
    <g id="bk" style="transition:transform .9s cubic-bezier(.3,1.5,.5,1);transform-origin:200px 90px"><path d="M56 90 H344"/></g>
    <circle cx="200" cy="90" r="5" style="fill:var(--bg)"/>
    <g id="pl" style="transition:transform .9s cubic-bezier(.3,1.5,.5,1)"><path d="M56 90 L26 190 M56 90 L86 190 M20 190 H92 Q56 212 20 190"/><g id="gwL"></g><text x="56" y="236" text-anchor="middle">Mensch</text></g>
    <g id="pr" style="transition:transform .9s cubic-bezier(.3,1.5,.5,1)"><path d="M344 90 L314 190 M344 90 L374 190 M308 190 H380 Q344 212 308 190"/><g id="gwR"></g><text x="344" y="236" text-anchor="middle">Maschine</text></g>`;
  const box = { m: $('#cM'), o: $('#cO'), k: $('#cK') };
  const malen = () => {
    for (const k of 'mok') box[k].innerHTML = '';
    W.forEach((w, i) => box[w.s].insertAdjacentHTML('beforeend', `<button type="button" class="chip ${w.s}${w.fest ? '' : ' offen'}" data-i="${i}">${esc(w.n)}</button>`));
    const Lw = W.filter(w => w.s === 'm'), Rw = W.filter(w => w.s === 'k');
    const stapel = (arr, x) => arr.map((w, i) => `<rect class="${w.fest ? 'gw' : 'gwr'}" x="${x - 24 + (i % 3) * 17}" y="${178 - Math.floor(i / 3) * 13}" width="14" height="11" rx="1.5"/>`).join('');
    $('#gwL').innerHTML = stapel(Lw, 56); $('#gwR').innerHTML = stapel(Rw, 344);
    const a = clamp((Rw.length - Lw.length) * 4.5, -14, 14), dy = Math.sin(a * Math.PI / 180) * 144;
    $('#bk').style.transform = `rotate(${a}deg)`; $('#pl').style.transform = `translateY(${-dy}px)`; $('#pr').style.transform = `translateY(${dy}px)`;
  };
  malen();
  document.addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    const w = W[c.dataset.i]; if (!w.fest) w.s = { o: 'm', m: 'k', k: 'o' }[w.s]; klick();
    malen();
    $('#waageText').textContent = (w.fest ? '' : `„${w.n}“ ${{ m: 'liegt jetzt beim Menschen.', k: 'liegt jetzt bei der Maschine.', o: 'ist wieder offen.' }[w.s]} `) + w.t;
    const neu = document.querySelector(`.chip[data-i="${c.dataset.i}"]`); if (neu) neu.focus();
  });
}

/* ========== Lied ========== */
{
  const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const alle = [...document.querySelectorAll('.spieler audio')];
  document.querySelectorAll('.spieler').forEach(sp => {
    const a = sp.querySelector('audio'), b = sp.querySelector('button'), f = sp.querySelector('.spur2 i'), z = sp.querySelector('.klein'), s = sp.querySelector('.spur2');
    if (!a || !b) return;
    b.addEventListener('click', () => { if (a.paused) { alle.forEach(x => { if (x !== a) x.pause(); }); a.play().catch(() => {}); } else a.pause(); });
    a.addEventListener('play', () => b.textContent = '❚❚ Pause');
    a.addEventListener('pause', () => b.textContent = '▶ Weiter hören');
    a.addEventListener('timeupdate', () => { if (a.duration) { f.style.width = a.currentTime / a.duration * 100 + '%'; z.textContent = mmss(a.currentTime) + ' / ' + mmss(a.duration); } });
    s.addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(); if (a.duration) a.currentTime = (e.clientX - r.left) / r.width * a.duration; else b.click(); });
  });
}

/* ========== Start ========== */
if (still) { $$('.satz').forEach(s => s.classList.remove('an')); $('#ende').classList.add('still'); }
let ro = 0; new ResizeObserver(() => { cancelAnimationFrame(ro); ro = requestAnimationFrame(neuMessen); }).observe(document.body);
addEventListener('load', neuMessen);
if (document.fonts) document.fonts.ready.then(neuMessen);
neuMessen();
requestAnimationFrame(schleife);
/* Beim Öffnen immer oben beginnen; nur ein Link mit #Abschnitt springt einmal dorthin, danach wird die Adresse wieder sauber */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
{ let z = null; try { z = location.hash && document.querySelector(location.hash); } catch (e) {}
  if (z) setTimeout(() => { neuMessen(); scrollTo(0, z.getBoundingClientRect().top + scrollY - 70); history.replaceState(null, '', location.pathname + location.search); }, 400);
  else scrollTo(0, 0); }
window.__G = G;
}
