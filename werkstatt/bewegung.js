/* KI-Werkstatt: Bewegung. Nur Schmuck: ohne JavaScript oder mit „weniger Bewegung“ bleibt alles lesbar und ruhig.
   Keine Cookies, nichts wird gespeichert, keine fremden Dienste. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FEIN = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (cls, vb, inner, extra = '') => `<svg class="${cls}" viewBox="${vb}" ${extra} aria-hidden="true" focusable="false">${inner}</svg>`;
  document.documentElement.classList.add('ws-bewegt');

  const zeigen = (els, opts = {}) => {
    els = els.filter(Boolean); if (!els.length) return;
    if (RM || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('da')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } }), { rootMargin: opts.rand || '0px 0px -12% 0px', threshold: opts.schwelle || 0 });
    els.forEach(e => io.observe(e));
  };

  /* 1. Einstieg: Rotstift unter der Unterzeile, Wetterglas mit Gewitterlicht, Bild folgt der Maus */
  const unter = $('.ws-unter');
  if (unter) unter.insertAdjacentHTML('beforeend', svg('ws-strich', '0 0 300 20', '<path pathLength="1" d="M4 13C60 6 120 16 180 9S270 8 296 12"/>', 'preserveAspectRatio="none"'));
  const heroBild = $('.ws-heroimg');
  if (heroBild) {
    $('.print', heroBild).insertAdjacentHTML('beforeend', '<span class="ws-blitz" aria-hidden="true"></span>');
    if (FEIN && !RM) {
      const hero = $('.ws-hero');
      let tk = 0, mx = 0, my = 0;
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5;
        if (!tk) tk = requestAnimationFrame(() => { tk = 0; heroBild.style.setProperty('--kx', (my * -7).toFixed(2) + 'deg'); heroBild.style.setProperty('--ky', (mx * 9).toFixed(2) + 'deg'); });
      });
      hero.addEventListener('pointerleave', () => { heroBild.style.setProperty('--kx', '0deg'); heroBild.style.setProperty('--ky', '0deg'); });
    }
  }

  /* 2. Das Bilderband: alles aus der Werkstatt zieht vorbei, zwei Reihen gegeneinander.
        Schnelles Scrollen schiebt es an. Mit „weniger Bewegung“ ist es eine ruhige Reihe zum Wischen. */
  const BAND = [
    ['wetter', 292, 'Eingemachtes Wetter', '#stile'], ['dorf', 783, 'Ein Dorf aus Licht', '#dorf'], ['marmor', 292, 'Marmor-Gegenwart', '#stile'],
    ['vogel', 328, 'Was fehlt, leuchtet', '#vogel'], ['kirche', 292, 'Alltagsheilige', '#stile'], ['abgenickt', 782, 'Abgenickt', '#abgenickt'],
    ['apparat', 293, 'Apparat für Regengeruch', '#stile'], ['medusa', 330, 'Medusa puffert', '#medusa'],
    ['fossil', 663, 'Fossilien der Kindheit', '#stile'], ['grund', 782, 'Der Grund', 'der-grund.html'], ['schatten', 292, 'Heimlicher Schatten', '#stile'],
    ['regen', 328, 'Regen für später', '#regen'], ['biene', 293, 'Der Bienentanz', '#stile'], ['jetzt', 782, 'Gerade jetzt', 'gerade-jetzt.html'],
    ['winter', 293, 'Der Winter, in Farbstufen', '#stile'], ['mars', 293, 'Die Marsschleife', 'marsschleife.html']
  ];
  const praxis = $('#praxis');
  if (praxis) {
    const kachel = ([n, w, t, h], echt) => `<a class="ws-bk" href="${h}"${echt ? '' : ' tabindex="-1" aria-hidden="true"'}><img src="media/band/${n}.webp" width="${w}" height="440" alt="" loading="lazy" decoding="async"><span>${t}</span></a>`;
    const reihe = (liste, r) => `<div class="ws-reihe" data-r="${r}"><div class="ws-zug">${liste.map(b => kachel(b, true)).join('')}${RM ? '' : liste.map(b => kachel(b, false)).join('')}</div></div>`;
    const a = BAND.filter((_, i) => i % 2 === 0), b = BAND.filter((_, i) => i % 2 === 1);
    praxis.insertAdjacentHTML('beforebegin', `<section class="ws-band" aria-label="Ein Blick auf alle Stücke der Werkstatt">${reihe(a, 0)}${reihe(b, 1)}<p class="ws-band-zeile hand wrap">Sechzehn Stücke, alle mit KI gemacht. Jedes führt zu seiner Erklärung.</p></section>`);
    const band = praxis.previousElementSibling;
    if (!RM) {
      const zuege = $$('.ws-zug', band).map((z, i) => ({ z, x: 0, dir: i ? 1 : -1, breite: 0 }));
      const mass = () => zuege.forEach(o => { o.breite = o.z.scrollWidth / 2; });
      mass(); addEventListener('resize', mass); band.addEventListener('load', mass, true);
      let an = false, raf = 0, t0 = 0, letztY = scrollY, schub = 0, halt = false;
      band.addEventListener('pointerenter', () => { halt = true; }); band.addEventListener('pointerleave', () => { halt = false; });
      band.addEventListener('focusin', () => { halt = true; }); band.addEventListener('focusout', () => { halt = false; });
      const tick = t => {
        const dt = Math.min(50, t - (t0 || t)); t0 = t;
        const dy = scrollY - letztY; letztY = scrollY;
        schub = schub * .92 + Math.abs(dy) * .08;
        const v = (halt ? .006 : .035) + Math.min(.9, schub * .02);
        zuege.forEach(o => {
          if (!o.breite) return;
          o.x += o.dir * v * dt; if (o.x <= -o.breite) o.x += o.breite; if (o.x > 0) o.x -= o.breite;
          o.z.style.transform = `translate3d(${o.x}px,0,0) skewX(${(-o.dir * Math.min(8, schub * .25)).toFixed(2)}deg)`;
        });
        if (an) raf = requestAnimationFrame(tick);
      };
      let sichtbar = false;
      const setze = () => { const v = sichtbar && !document.hidden; if (v === an) return; an = v; t0 = 0; if (an) raf = requestAnimationFrame(tick); else cancelAnimationFrame(raf); };
      new IntersectionObserver(es => { sichtbar = es[0].isIntersecting; setze(); }).observe(band);
      document.addEventListener('visibilitychange', setze);
      zuege.forEach(o => { o.x = o.dir > 0 ? -o.breite / 2 : 0; });
    }
  }

  /* 3. Die Teil-Marken: ein roter Faden zieht über das schwarze Band */
  $$('.ws-teil').forEach(t => {
    t.insertAdjacentHTML('beforeend', svg('ws-teilfaden', '0 0 1000 40', '<path pathLength="1" d="M0 26C120 26 160 8 260 14S420 36 520 22 700 6 800 18 930 30 1000 20"/><circle cx="1000" cy="20" r="5"/>', 'preserveAspectRatio="none"'));
  });
  zeigen($$('.ws-teil'), { schwelle: .6 });

  /* 4. Überschriften steigen Wort für Wort aus einer Kante (Text bleibt Text) */
  if (!RM) $$('main section h2.rv').forEach(h => {
    if (h.querySelector('*')) return;
    const woerter = h.textContent.trim().split(/\s+/);
    h.innerHTML = woerter.map((w, i) => `<span class="ws-wort"><span style="--i:${i}">${w}</span></span>`).join(' ');
    h.classList.add('ws-steigt');
  });

  /* 5. Die Galerie: Abzüge fallen auf den Tisch, jeder ein wenig schief */
  const gal = $('#galerie');
  if (gal) {
    const lege = () => $$('.ws-bild', gal).forEach((b, i) => { b.style.setProperty('--r', ((i * 37 % 7) - 3) * .7 + 'deg'); b.style.setProperty('--d', (i % 4) * .09 + 's'); });
    lege(); zeigen($$('.ws-bild', gal), { rand: '0px 0px -6% 0px' });
  }

  /* 6. Filme öffnen sich wie eine Leinwand */
  zeigen($$('.ws-film'), { schwelle: .2 });

  /* 7. Die Karten, Regeln und Türen: sanft und gestaffelt (die vorhandene .rv-Logik bleibt) */

  /* 8. Der Schlusssatz: Wort für Wort, dann zieht der Rotstift einen Kreis um „Sie wählen“ */
  const schluss = $('.ws-schluss');
  if (schluss) {
    schluss.setAttribute('aria-label', schluss.textContent.replace(/\s+/g, ' ').trim());
    schluss.innerHTML = '<span aria-hidden="true"><span class="sw" style="--i:0">Die</span> <span class="sw" style="--i:1">Maschine</span> <span class="sw" style="--i:2">macht</span> <span class="sw" style="--i:3">Möglichkeiten.</span><br><span class="ws-wahl"><span class="sw" style="--i:5">Sie</span> <span class="sw" style="--i:6">wählen</span>' +
      svg('ws-kringel', '0 0 220 90', '<path pathLength="1" d="M128 10C70 2 10 18 8 46s60 40 118 36 88-22 84-46S150 2 100 12"/>', 'preserveAspectRatio="none"') +
      '</span> <span class="sw" style="--i:7">und</span> <span class="sw" style="--i:8">geben</span> <span class="sw" style="--i:9">den</span> <span class="sw" style="--i:10">Grund.</span></span>';
    zeigen([schluss], { schwelle: .6 });
  }

  /* 9. Die zwei Türen im Einstieg: kleine Pfeile hüpfen, damit man weiß, dass es nach unten geht */
})();
