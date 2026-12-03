/* Der Faden: die ganze Seite in zwölf Sekunden, live im Browser gezeichnet (kein Video, keine Credits) */
(() => {
  const cv = document.getElementById('fadenCv'); if (!cv) return;
  const ctx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, easeOut = t => 1 - (1 - t) ** 3;
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
  const TAG = [243, 236, 221], ABEND = [27, 33, 48], ROT = [192, 57, 43], GLUT = [255, 107, 82], GRAU = [70, 64, 56], GRAU2 = [150, 160, 185];
  const DAUER = 14; // Sekunden pro Durchlauf (12 Film + 2 Ruhe)
  let W = 0, H = 0, dpr = 1, hand = [], fan = [], wahl = [], seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function bau() {
    const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); seed = 7;
    // Die Linie des Menschen: eine ruhige Welle mit kleinem Zittern
    hand = []; const n = 160;
    for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(.06, .58, t) * W, y = H * (.56 + .07 * Math.sin(t * Math.PI * 2.6 + .4) * (1 - t * .35)) + (rnd() - .5) * .7; hand.push(x, y); }
    const ex = hand[hand.length - 2], ey = hand[hand.length - 1];
    // Die Schar der Maschine
    fan = []; const N = W < 500 ? 380 : 720;
    for (let i = 0; i < N; i++) {
      const a = (rnd() - .5) * Math.PI * 2 * (rnd() < .7 ? .55 : 1), len = (.08 + rnd() ** 1.6 * .42) * W, bog = (rnd() - .5) * .9;
      const x1 = ex + Math.cos(a) * len, y1 = ey + Math.sin(a) * len * .8, cx = (ex + x1) / 2 + Math.cos(a + Math.PI / 2) * len * bog, cy = (ey + y1) / 2 + Math.sin(a + Math.PI / 2) * len * bog;
      fan.push({ x1, y1, cx, cy, d: rnd() * .6 + (len / W) * .8 });
    }
    // Die eine, die gewählt wird: führt die Welle weiter bis zum Lichtpunkt
    wahl = []; const m = 90;
    for (let i = 0; i <= m; i++) { const t = i / m, x = lerp(ex, .9 * W, t), y = lerp(ey, H * .34, easeOut(t)) + Math.sin(t * Math.PI * 1.6) * H * .05; wahl.push(x, y); }
  }
  function zug(P, f) {
    const n = P.length / 2, k = clamp(f) * (n - 1), g = Math.floor(k);
    ctx.moveTo(P[0], P[1]); for (let i = 1; i <= g; i++) ctx.lineTo(P[i * 2], P[i * 2 + 1]);
    if (g < n - 1) { const t = k - g; ctx.lineTo(lerp(P[g * 2], P[g * 2 + 2], t), lerp(P[g * 2 + 1], P[g * 2 + 3], t)); }
  }
  function spitze(P, f) { const n = P.length / 2, k = clamp(f) * (n - 1), g = Math.min(n - 2, Math.floor(k)), t = k - g; return [lerp(P[g * 2], P[g * 2 + 2], t), lerp(P[g * 2 + 1], P[g * 2 + 3], t)]; }

  function bild(s) { // s = Sekunden im Durchlauf
    const zeich = ease(clamp((s - .6) / 3.2)), schar = clamp((s - 4) / 3.6), abend = ease(clamp((s - 6.2) / 3)), glut = ease(clamp((s - 7.4) / 2.4));
    const aus = clamp((s - (DAUER - .9)) / .9), ein = clamp(s / .5);
    ctx.globalAlpha = 1; ctx.fillStyle = mix(TAG, ABEND, abend); ctx.fillRect(0, 0, W, H);
    // weiches Fensterlicht von links, verschwindet am Abend
    const lg = ctx.createLinearGradient(0, 0, W * .7, H); lg.addColorStop(0, `rgba(255,250,235,${.35 * (1 - abend)})`); lg.addColorStop(1, 'rgba(255,250,235,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const ex = hand[hand.length - 2], ey = hand[hand.length - 1];
    // Schar
    if (schar > 0) {
      ctx.strokeStyle = mix(GRAU, GRAU2, abend); ctx.lineWidth = .6; ctx.globalAlpha = lerp(.22, .16, abend) * (1 - glut * .45); ctx.beginPath();
      for (const f of fan) { const t = easeOut(clamp((schar - f.d * .55) / .45)); if (t <= 0) continue; const x = lerp(ex, f.x1, t), y = lerp(ey, f.y1, t); ctx.moveTo(ex, ey); ctx.quadraticCurveTo(lerp(ex, f.cx, t), lerp(ey, f.cy, t), x, y); }
      ctx.stroke();
    }
    // die Linie des Menschen (Bleistift: zwei Durchgänge)
    if (zeich > 0) {
      const farbe = mix(ROT, GLUT, glut);
      ctx.globalAlpha = .35; ctx.strokeStyle = farbe; ctx.lineWidth = 3.2; ctx.beginPath(); zug(hand, zeich); ctx.stroke();
      ctx.globalAlpha = .95; ctx.lineWidth = 1.8; if (glut > 0) { ctx.shadowColor = `rgba(255,107,82,${.9 * glut})`; ctx.shadowBlur = 14 * glut; }
      ctx.beginPath(); zug(hand, zeich); ctx.stroke(); ctx.shadowBlur = 0;
      if (zeich < 1) { const [x, y] = spitze(hand, zeich); ctx.globalAlpha = 1; ctx.fillStyle = farbe; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); }
    }
    // die Gewählte: wird rot, glüht, läuft weiter
    if (glut > 0) {
      const f = ease(clamp((s - 7.8) / 2.6));
      ctx.globalAlpha = 1; ctx.strokeStyle = mix(ROT, GLUT, glut); ctx.lineWidth = 2; ctx.shadowColor = 'rgba(255,107,82,.95)'; ctx.shadowBlur = 18 * glut;
      ctx.beginPath(); zug(wahl, f); ctx.stroke(); ctx.shadowBlur = 0;
      const [x, y] = spitze(wahl, f), p = clamp((s - 10.2) / 1);
      const pul = p > 0 ? (s % 1.6) / 1.6 : 0, r = lerp(3, 6, p);
      const rg = ctx.createRadialGradient(x, y, 0, x, y, 40 + 30 * p); rg.addColorStop(0, `rgba(255,190,140,${.55 * glut})`); rg.addColorStop(1, 'rgba(255,120,80,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, 40 + 30 * p, 0, 7); ctx.fill();
      ctx.fillStyle = '#FFE2C8'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      if (p > 0) { ctx.globalAlpha = .3 * (1 - pul) * p; ctx.strokeStyle = '#FFB590'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, r + pul * 34, 0, 7); ctx.stroke(); }
    }
    // Übergang am Ende des Durchlaufs
    const schwarz = Math.max(aus, 1 - ein);
    if (schwarz > 0) { ctx.globalAlpha = schwarz; ctx.fillStyle = mix(TAG, ABEND, 0); ctx.fillRect(0, 0, W, H); }
    ctx.globalAlpha = 1;
  }

  let t0 = 0, an = false, raf = 0, sichtbar = false;
  const lauf = now => { if (!an) return; if (!t0) t0 = now; bild(((now - t0) / 1000) % DAUER); raf = requestAnimationFrame(lauf); };
  const start = () => { if (an || still) return; an = true; t0 = 0; raf = requestAnimationFrame(lauf); };
  const halt = () => { an = false; cancelAnimationFrame(raf); };
  bau(); bild(still ? 12 : 0);
  new IntersectionObserver(es => es.forEach(e => { sichtbar = e.isIntersecting; sichtbar ? start() : halt(); }), { threshold: .3 }).observe(cv);
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { bau(); if (!an) bild(still ? 12 : 0); }, 150); });
  cv.addEventListener('click', () => { if (still) return; t0 = 0; if (!an && sichtbar) start(); });
})();
