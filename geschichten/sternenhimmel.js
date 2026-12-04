/* Geschichten-Werkstatt: Bewegung für die Sterngeschichte und die Überseite.
   Alles nur Schmuck: ohne JavaScript oder mit „weniger Bewegung“ bleibt die Seite vollständig.
   Keine Cookies, nichts wird gespeichert, keine fremden Dienste. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const klein = () => innerWidth < 700;
  const zufall = (a, b) => a + Math.random() * (b - a);
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  /* Sichtbar? Dann Klasse „da“ setzen (einmal) */
  const zeigen = (els, opts = {}) => {
    if (!els.length) return;
    if (RM || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('da')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } }), { rootMargin: opts.rand || '0px 0px -12% 0px', threshold: opts.schwelle || 0 });
    els.forEach(e => io.observe(e));
  };

  /* Eine Zeichenschleife, die nur läuft, solange etwas sichtbar ist */
  const schleife = (ziel, zeichne) => {
    let an = false, raf = 0, t0 = 0;
    const tick = t => { if (!an) return; zeichne(t, t - (t0 || t)); t0 = t; raf = requestAnimationFrame(tick); };
    const setze = v => { if (v === an) return; an = v; t0 = 0; if (an) raf = requestAnimationFrame(tick); else cancelAnimationFrame(raf); };
    let sichtbar = false;
    new IntersectionObserver(es => { sichtbar = es[0].isIntersecting; setze(sichtbar && !document.hidden); }).observe(ziel);
    document.addEventListener('visibilitychange', () => setze(sichtbar && !document.hidden));
  };

  /* Überschrift Buchstabe für Buchstabe (für Vorleseprogramme bleibt sie ein Satz) */
  const buchstaben = h => {
    if (!h || RM) return;
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    const hülle = document.createElement('span'); hülle.setAttribute('aria-hidden', 'true');
    let i = 0;
    [...h.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(teil => {
          if (!teil) return;
          if (/^\s+$/.test(teil)) { hülle.append(' '); return; }
          const w = document.createElement('span'); w.className = 'bw';
          [...teil].forEach(ch => { const l = document.createElement('span'); l.className = 'bl'; l.textContent = ch; l.style.setProperty('--i', i++); w.append(l); });
          hülle.append(w);
        });
      } else hülle.append(n.cloneNode(true));
    });
    h.textContent = ''; h.append(hülle); h.classList.add('buchstaben');
  };

  /* ======================= STERNGESCHICHTE ======================= */
  const hero = $('.sg-hero');
  if (hero) {
    document.documentElement.classList.add('sg-bewegt');
    const bild = $('.sg-heroimg', hero);
    buchstaben($('h1', hero));

    /* 1. Funkeln und Sternschnuppen über dem Bild */
    if (!RM) {
      const cv = document.createElement('canvas'); cv.className = 'sg-funkel'; cv.setAttribute('aria-hidden', 'true');
      bild.after(cv);
      const g = cv.getContext('2d');
      let W = 0, H = 0, sterne = [], schnuppen = [], naechste = 1200;
      const mass = () => {
        const r = bild.getBoundingClientRect(), hr = hero.getBoundingClientRect();
        W = r.width; H = r.height;
        cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.top = (r.top - hr.top) + 'px';
        cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0);
        const n = Math.round(Math.min(90, W * H / 9000));
        sterne = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.pow(Math.random(), 1.6) * H * .62, r: zufall(.5, 1.6), p: Math.random() * 6.28, v: zufall(.6, 1.8) }));
      };
      mass(); addEventListener('resize', mass); bild.complete || bild.addEventListener('load', mass);
      const funkelstern = (x, y, r, a) => {
        g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, 6.28); g.fill();
        if (r > 1.2 && a > .6) { g.globalAlpha = a * .5; g.fillRect(x - r * 3, y - .35, r * 6, .7); g.fillRect(x - .35, y - r * 3, .7, r * 6); }
      };
      schleife(hero, (t, dt) => {
        g.clearRect(0, 0, W, H);
        g.fillStyle = '#fff6dc';
        for (const s of sterne) funkelstern(s.x, s.y, s.r, .25 + .75 * Math.pow((Math.sin(t / 1000 * s.v + s.p) + 1) / 2, 3));
        naechste -= dt;
        if (naechste <= 0) {
          naechste = zufall(2600, 5200);
          const links = Math.random() < .75; // meist wie im Bild: von rechts oben nach links unten
          schnuppen.push({ x: zufall(W * .35, W * .95), y: zufall(0, H * .25), vx: (links ? -1 : 1) * zufall(.35, .6), vy: zufall(.18, .3), leben: 0, dauer: zufall(900, 1400) });
        }
        schnuppen = schnuppen.filter(s => s.leben < s.dauer);
        for (const s of schnuppen) {
          s.leben += dt; s.x += s.vx * dt; s.y += s.vy * dt;
          const a = Math.sin(Math.PI * s.leben / s.dauer), lx = s.x - s.vx * 160, ly = s.y - s.vy * 160;
          const gr = g.createLinearGradient(s.x, s.y, lx, ly);
          gr.addColorStop(0, `rgba(255,236,180,${a})`); gr.addColorStop(1, 'rgba(255,200,100,0)');
          g.globalAlpha = 1; g.strokeStyle = gr; g.lineWidth = 2; g.lineCap = 'round';
          g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(lx, ly); g.stroke();
          g.fillStyle = `rgba(255,250,230,${a})`; g.beginPath(); g.arc(s.x, s.y, 2.2, 0, 6.28); g.fill(); g.fillStyle = '#fff6dc';
        }
        g.globalAlpha = 1;
      });

      /* 2. Tiefe: Bild wandert beim Scrollen langsamer (nur großer Bildschirm) */
      let tk = 0;
      const tiefe = () => { tk = 0; if (klein()) { bild.style.transform = ''; return; } const y = Math.min(scrollY, hero.offsetHeight); bild.style.transform = `translate3d(0,${y * .28}px,0) scale(${1.04 + y / 6000})`; cv.style.transform = `translate3d(0,${y * .18}px,0)`; };
      addEventListener('scroll', () => { if (!tk) tk = requestAnimationFrame(tiefe); }, { passive: true }); tiefe();
    }

    /* 3. Schnee in der Nacht: eine Leinwand, die in der Nacht-Fläche mitklebt */
    const nacht = $('.sg-nacht');
    if (nacht && !RM) {
      const cv = document.createElement('canvas'); cv.className = 'sg-schnee'; cv.setAttribute('aria-hidden', 'true');
      nacht.prepend(cv);
      const g = cv.getContext('2d');
      let W = 0, H = 0, flocken = [];
      const mass = () => {
        W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0);
        const n = Math.round(Math.min(klein() ? 45 : 120, W * H / 11000));
        flocken = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: zufall(.6, 2.4), v: zufall(.012, .04), p: Math.random() * 6.28, w: zufall(.0004, .0012) }));
      };
      mass(); addEventListener('resize', mass);
      schleife(nacht, (t, dt) => {
        g.clearRect(0, 0, W, H); g.fillStyle = '#fff';
        for (const f of flocken) {
          f.y += f.v * dt * (f.r * .6 + .4); f.x += Math.sin(t * f.w + f.p) * .25;
          if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
          g.globalAlpha = .16 + f.r * .14; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.28); g.fill();
        }
        g.globalAlpha = 1;
      });
    }

    /* 4. Die Lichtspur: der kleine Stern fällt mit Ihnen durch die Nacht, am Ende fährt er die Rutschbahn hinauf */
    if (nacht) {
      const spur = svgEl('svg', { class: 'sg-spur', 'aria-hidden': 'true', focusable: 'false' });
      const defs = svgEl('defs');
      defs.innerHTML = '<radialGradient id="sgGlut"><stop offset="0" stop-color="#fffbe8"/><stop offset=".35" stop-color="#ffd27a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>';
      const breit = svgEl('path', { class: 'sg-spur-glow' }), fein = svgEl('path', { class: 'sg-spur-fein' });
      const stern = svgEl('g', { class: 'sg-spur-stern' });
      stern.innerHTML = '<circle r="22" fill="url(#sgGlut)"/><path d="M0-9 2.6-3 9-2.8 4-1 5.6 6 0 2.6-5.6 6-4-1-9-2.8-2.6-3Z" fill="#ffe7a3" stroke="#fff7d6" stroke-width=".8" stroke-linejoin="round"/>';
      spur.append(defs, breit, fein, stern);
      nacht.prepend(spur);
      let L = 0, tabelle = [], H = 0, fertig = false;
      const baue = () => {
        const W = nacht.clientWidth; H = nacht.scrollHeight;
        spur.setAttribute('viewBox', `0 0 ${W} ${H}`); spur.style.height = H + 'px';
        const wrapW = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--w')) || 1160;
        const rand = Math.max(9, ((W - Math.min(W, wrapW)) / 2 + 22) / 2);
        const xs = [W - rand, rand];
        const grenzen = $$(':scope > section', nacht).slice(1).map(s => s.offsetTop);
        let d = `M ${W * .62} 0 C ${W * .7} 60, ${xs[0]} 40, ${xs[0]} 120`, y = 120, seite = 0;
        grenzen.forEach(gy => {
          const x = xs[seite];
          d += ` C ${x + (seite ? 10 : -10)} ${(y + gy) / 2}, ${x} ${gy - 70}, ${x} ${gy - 40}`;
          seite = 1 - seite;
          const nx = xs[seite];
          d += ` C ${x} ${gy}, ${nx} ${gy - 10}, ${nx} ${gy + 40}`;
          y = gy + 40;
        });
        d += ` L ${xs[seite]} ${H - 30}`;
        breit.setAttribute('d', d); fein.setAttribute('d', d);
        L = fein.getTotalLength();
        tabelle = []; for (let i = 0; i <= 600; i++) { const p = fein.getPointAtLength(L * i / 600); tabelle.push([p.y, L * i / 600]); }
        [breit, fein].forEach(p => { p.style.strokeDasharray = L; });
        male();
      };
      const laengeBeiY = ty => { for (const [y, l] of tabelle) if (y >= ty) return l; return L; };
      const male = () => {
        if (!L) return;
        const r = nacht.getBoundingClientRect();
        const ziel = RM ? H : Math.max(0, Math.min(H, innerHeight * .55 - r.top));
        const l = laengeBeiY(ziel);
        [breit, fein].forEach(p => { p.style.strokeDashoffset = L - l; });
        const p = fein.getPointAtLength(l), q = fein.getPointAtLength(Math.max(0, l - 4));
        const w = Math.atan2(p.y - q.y, p.x - q.x) * 57.3 - 90;
        stern.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${w}) scale(${klein() ? .75 : 1})`);
        stern.style.opacity = fertig || l < 2 ? 0 : 1;
      };
      let tk = 0;
      addEventListener('scroll', () => { if (!tk) tk = requestAnimationFrame(() => { tk = 0; male(); }); }, { passive: true });
      addEventListener('resize', () => { clearTimeout(baue.t); baue.t = setTimeout(baue, 150); });
      addEventListener('load', baue); baue();
      if ('ResizeObserver' in window) new ResizeObserver(() => { clearTimeout(baue.t); baue.t = setTimeout(baue, 150); }).observe(nacht);

      /* Finale: Regenbogenrutschbahn hinauf (einmal, sobald der letzte Nacht-Abschnitt gut sichtbar ist) */
      const letzter = $$(':scope > section', nacht).pop();
      if (letzter && !RM && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver(es => {
          if (!es[0].isIntersecting) return; io.disconnect(); fertig = true; male(); hinauf();
        }, { threshold: .55 });
        io.observe(letzter);
      }
      const hinauf = () => {
        const W = innerWidth, Hv = innerHeight;
        const o = svgEl('svg', { class: 'sg-bogen', viewBox: `0 0 ${W} ${Hv}`, 'aria-hidden': 'true', focusable: 'false' });
        const d = `M ${W * .04} ${Hv + 30} C ${W * .2} ${Hv * .2}, ${W * .55} ${Hv * .95}, ${W * .98} ${-60}`;
        const farben = ['#e8453c', '#f39a2b', '#f7d34a', '#5cc06a', '#3d8fe0', '#8a5ad6'];
        const k = klein() ? .55 : 1;
        const baender = farben.map((f, i) => svgEl('path', { d, stroke: f, 'stroke-width': (farben.length - i) * 9 * k, fill: 'none', 'stroke-linecap': 'round' }));
        const st = svgEl('g'); st.innerHTML = stern.innerHTML;
        o.append(defs.cloneNode(true), ...baender, st);
        document.body.append(o);
        const LL = baender[0].getTotalLength();
        baender.forEach(b => { b.style.strokeDasharray = LL; b.style.strokeDashoffset = LL; });
        const t0 = performance.now(), D = 1700;
        const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
        const lauf = t => {
          const x = Math.min(1, (t - t0) / D), e = ease(x);
          baender.forEach(b => { b.style.strokeDashoffset = LL * (1 - Math.min(1, e * 1.25)); });
          const p = baender[0].getPointAtLength(LL * e), q = baender[0].getPointAtLength(Math.max(0, LL * e - 6));
          st.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(p.y - q.y, p.x - q.x) * 57.3 + 90}) scale(${1.3 * k + .3})`);
          if (x < 1) requestAnimationFrame(lauf); else { o.classList.add('weg'); setTimeout(() => o.remove(), 1400); }
        };
        requestAnimationFrame(lauf);
      };
    }

    /* 5. Bilder werden scharf, wenn sie ins Bild kommen */
    zeigen($$('.sg-nacht .sg-bild, .sg-proben figure, .sg-ideen > div, .sg-karte'));

    /* 6. Hörbuch: Leuchten, solange es spielt */
    const a = $('#audio'), player = $('.sg-player');
    if (a && player) { a.addEventListener('play', () => player.classList.add('spielt')); ['pause', 'ended'].forEach(ev => a.addEventListener(ev, () => player.classList.remove('spielt'))); }
    const lied = $('#lied audio'), liedBild = $('#lied .sg-bild');
    if (lied && liedBild) { lied.addEventListener('play', () => liedBild.classList.add('spielt')); ['pause', 'ended'].forEach(ev => lied.addEventListener(ev, () => liedBild.classList.remove('spielt'))); }

    /* 7. Ausmalbilder: Mit dem Finger oder der Maus drüber, dann malt sich das Bild bunt */
    $$('.sg-ausmal img').forEach((img, i) => {
      const w = document.createElement('span'); w.className = 'sg-malen'; w.style.setProperty('--n', i);
      img.before(w); w.append(img);
    });
    zeigen($$('.sg-ausmal'), { schwelle: .5 });

    /* 8. Die Stilwahl: ein Rotstift-Kreis um das, was die Kinder gewählt haben */
    const gew = $('.sg-proben .gewaehlt');
    if (gew) {
      const k = svgEl('svg', { class: 'sg-kreis', viewBox: '0 0 200 140', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' });
      k.innerHTML = '<path pathLength="1" d="M108 8C58 4 12 22 8 64s38 70 100 68 92-26 86-66S150 2 92 12"/>';
      gew.append(k);
      zeigen([$('.sg-proben')], { schwelle: .6 });
    }

    /* 9. Die Ideen der Kinder: ein Sternchen nach dem anderen */
    const liste = $('#making-of .sg-liste');
    if (liste) { liste.classList.add('sg-sternliste'); zeigen([liste], { schwelle: .3 }); }
  }

  /* ======================= ÜBERSEITE ======================= */
  const gw = $('.gw-hero');
  if (gw) {
    document.documentElement.classList.add('gw-bewegt');
    const fig = $('.gw-heroimg', gw);
    /* Ein Stern fällt in den Kopf der Seite und landet auf dem Bild */
    if (fig && !RM) {
      const s = svgEl('svg', { class: 'gw-fall', 'aria-hidden': 'true', focusable: 'false' });
      gw.append(s);
      const setze = () => {
        const W = gw.clientWidth, H = gw.clientHeight, r = fig.getBoundingClientRect(), hr = gw.getBoundingClientRect();
        const zx = r.left - hr.left + r.width * .82, zy = r.top - hr.top + r.height * .16;
        s.setAttribute('viewBox', `0 0 ${W} ${H}`);
        s.innerHTML = `<defs><radialGradient id="gwGlut"><stop offset="0" stop-color="#fffbe8"/><stop offset=".4" stop-color="#ffcf6a" stop-opacity=".85"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>
          <path class="gw-fall-spur" pathLength="1" d="M ${W * .08} -20 C ${W * .35} ${H * .05}, ${zx - 140} ${zy - 160}, ${zx} ${zy}"/>
          <g class="gw-fall-stern" style="offset-path:path('M ${W * .08} -20 C ${W * .35} ${H * .05}, ${zx - 140} ${zy - 160}, ${zx} ${zy}')"><circle r="20" fill="url(#gwGlut)"/><path d="M0-9 2.6-3 9-2.8 4-1 5.6 6 0 2.6-5.6 6-4-1-9-2.8-2.6-3Z" fill="#ffd86b" stroke="#c98a12" stroke-width=".8" stroke-linejoin="round"/></g>`;
      };
      setze(); addEventListener('resize', () => { clearTimeout(setze.t); setze.t = setTimeout(setze, 200); });
    }
    /* Die drei Schritte: ein Rotstift-Pfeil verbindet sie */
    const schritte = $('.gw-schritte');
    if (schritte) {
      schritte.classList.add('gw-weg');
      const p = svgEl('svg', { class: 'gw-pfeil', viewBox: '0 0 1000 60', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' });
      p.innerHTML = '<path pathLength="1" d="M150 34C260 6 330 58 440 30S640 8 720 36 850 52 880 28"/><path pathLength="1" class="spitze" d="M862 14 884 28 864 44"/>';
      schritte.prepend(p);
      zeigen([schritte], { schwelle: .4 });
    }
    zeigen($$('#geschichten .post, .gw-bald'));
  }
})();
