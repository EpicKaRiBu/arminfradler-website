/* KI-Werkstatt: Bildergalerie, Großansicht, Aufträge kopieren, immer nur ein Film oder Lied zugleich. Keine Cookies, nichts wird gespeichert. */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* Die Bilder. stil = die Zutaten, kurz = was man sieht, pointe = der zweite Blick */
  const BILDER = [
    { d: 'wow/09_wetterglaeser.webp', w: 664, h: 1000, t: 'Eingemachtes Wetter', stil: 'Vorratskeller × Wetter', kurz: 'Im Keller stehen Einmachgläser mit Gewitter, Schnee, Regenbogen und Abendrot.', pointe: 'Wie Marmelade: für die Monate, in denen es fehlt.', alt: 'Holzregal im Keller mit Einmachgläsern, darin ein Gewitter, Schneefall, ein Regenbogen und ein Abendrot' },
    { d: 'wow/01_marmor.webp', w: 664, h: 1000, t: 'Marmor-Gegenwart', stil: 'Antike Skulptur × Alltagsärger', kurz: 'Die berühmte Laokoon-Gruppe kämpft nicht mit Schlangen, sondern mit einer Lichterkette.', pointe: 'Die Lichterkette ist aus demselben Marmor wie die Schlangen im Original.', alt: 'Marmorskulptur im Stil des Laokoon, Vater und Söhne verheddert in einer Lichterkette' },
    { d: 'stile/a1-regengeruch.webp', w: 800, h: 1200, t: 'Apparat zum Aufbewahren des Regengeruchs', stil: 'Patentzeichnung um 1870 × Ungreifbares', kurz: 'Ein Gerät für etwas, das man nicht greifen kann, todernst gezeichnet.', pointe: 'Drei Fläschchen: für Sommerregen, Landregen und Gewitter.', alt: 'Patentzeichnung in Tusche: Trichter auf Dreibein, Kühlschlange und drei verschlossene Glasfläschchen' },
    { d: 'wow/03_kirchenfenster.webp', w: 664, h: 1000, t: 'Alltagsheilige', stil: 'Gotisches Kirchenfenster × kleine Sorgen', kurz: 'Ein Heiliger in buntem Glas: der Schutzpatron der verlorenen Socke.', pointe: 'Zu seinen Füßen liegen lauter einzelne Socken.', alt: 'Gotisches Kirchenfenster, ein Heiliger hält eine einzelne gestreifte Socke hoch' },
    { d: 'stile/c2-der-bienentanz.webp', w: 800, h: 1200, t: 'Der Bienentanz', stil: 'Scherenschnitt × unsichtbare Bahnen', kurz: 'Die Tanzbahn einer Biene, wie aus einem einzigen schwarzen Blatt geschnitten.', pointe: 'Der gerade Lauf in der Mitte ist eine Wegbeschreibung: Richtung und Entfernung zum Futter.', alt: 'Schwarzer Scherenschnitt: überlagerte Achterschleifen eines Bienentanzes mit Waben und einer kleinen Biene' },
    { d: 'wow/08_schatten.webp', w: 664, h: 1000, t: 'Heimlicher Schatten', stil: 'Nachtfoto × Träume der Dinge', kurz: 'Ein Leitkegel auf nasser Straße wirft den Schatten eines Zauberers.', pointe: 'Der Kegel ist der Hut.', alt: 'Nachtfoto einer nassen Straße, ein Leitkegel wirft den Schatten eines Zauberers mit Stab an die Wand' },
    { d: 'stile/a2-schatten.webp', w: 800, h: 1200, t: 'Vorrichtung zum Falten eines Schattens', stil: 'Patentzeichnung um 1870 × Ungreifbares', kurz: 'Der Schatten eines Stuhls, gefaltet wie ein Paravent und in eine Schublade gelegt.', pointe: 'Die Schublade hat echte Schwalbenschwanz-Zinken. Für einen Schatten.', alt: 'Patentzeichnung: Holzrahmen faltet den Schatten eines Stuhls wie einen Paravent, darunter eine Schublade' },
    { d: 'wow/04_fossil.webp', w: 1000, h: 664, t: 'Fossilien der Kindheit', stil: 'Versteinerung × Spielzeug', kurz: 'Ein Luftballon-Hund, versteinert wie ein Dinosaurier im Museum.', pointe: 'Daneben liegt der Pinsel, mit dem man ihn freigelegt hat.', alt: 'Steinplatte mit dem versteinerten Abdruck eines Luftballon-Hundes, daneben Pinsel und Kratzer' },
    { d: 'stile/b3-die-jahreszeit.webp', w: 800, h: 1200, t: 'Der Winter, in Farbstufen', stil: 'Römisches Mosaik × Computerfehler', kurz: 'Ein Bodenmosaik wie aus der Römerzeit, mit einem digitalen Bildfehler, als wäre er aus echten Steinen gelegt.', pointe: 'Der Himmel hinter ihr hat nur vier Farben, wie ein Bild mit zu wenig Speicher.', alt: 'Römisches Mosaik einer verhüllten Frau mit kahlem Zweig, der Hintergrund in vier harten Farbstreifen' },
    { d: 'stile/a3-stille.webp', w: 800, h: 1200, t: 'Instrument zum Wiegen einer Stille', stil: 'Patentzeichnung um 1870 × Ungreifbares', kurz: 'Eine Waage unter einer Glasglocke. Eine Pumpe saugt den Schall ab.', pointe: 'Der Zeiger schlägt aus. Die Stille wiegt also etwas.', alt: 'Patentzeichnung: Balkenwaage unter einer Glasglocke mit Vakuumpumpe, darunter die Zeigerskala' },
    { d: 'stile/c3-marsschleife.webp', w: 800, h: 1200, t: 'Die Marsschleife', stil: 'Scherenschnitt × unsichtbare Bahnen', kurz: 'Der Weg des Mars über den Himmel, zwei Jahre lang, mit seiner Rückwärtsschleife.', pointe: 'Mars geht nie zurück. Wir überholen ihn nur.', alt: 'Schwarzer Scherenschnitt: ein Band mit einer Schleife, an Fäden hängende Sterne, viel weißes Papier' }
  ];
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const gal = $('#galerie');
  if (gal) {
    gal.innerHTML = BILDER.map((b, i) => `<button type="button" class="ws-bild" data-i="${i}" aria-label="${esc(b.t)}: groß ansehen">
      <span class="ki-wrap" style="display:block"><img src="media/${b.d}" width="${b.w}" height="${b.h}" alt="${esc(b.alt)}" loading="lazy" decoding="async"><span class="ki" title="Mit KI erstellt (GPT Image 2.6, 12/2026)"><span aria-hidden="true">KI</span></span></span>
      <b>${esc(b.t)}</b><small>${esc(b.stil)}</small></button>`).join('');
  }

  /* Großansicht */
  const lb = $('#lb');
  const zeige = i => {
    const b = BILDER[i]; if (!b || !lb) return;
    $('#lbImg').src = 'media/' + b.d; $('#lbImg').alt = b.alt;
    $('#lbT').textContent = b.t; $('#lbK').textContent = b.kurz; $('#lbZ').textContent = b.pointe;
    $('#lbW').textContent = 'Stil: ' + b.stil + ' · mit KI erstellt (GPT Image 2.6, 12/2026)';
    lb.dataset.i = i;
    if (!lb.open) lb.showModal();
  };
  if (gal && lb) {
    gal.addEventListener('click', e => { const t = e.target.closest('.ws-bild'); if (t) zeige(+t.dataset.i); });
    $('#lbZu').onclick = () => lb.close();
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') zeige((+lb.dataset.i + 1) % BILDER.length);
      if (e.key === 'ArrowLeft') zeige((+lb.dataset.i - 1 + BILDER.length) % BILDER.length);
    });
  }

  /* Aufträge kopieren */
  $$('.ws-kopie').forEach(btn => btn.addEventListener('click', async () => {
    const txt = btn.parentElement.querySelector('p').textContent.trim();
    try { await navigator.clipboard.writeText(txt); }
    catch (e) { const r = document.createRange(); r.selectNodeContents(btn.parentElement.querySelector('p')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand && document.execCommand('copy'); }
    btn.textContent = 'Kopiert ✓'; btn.classList.add('ok');
    setTimeout(() => { btn.textContent = 'Kopieren'; btn.classList.remove('ok'); }, 2200);
  }));

  /* Immer nur ein Film oder Lied zugleich */
  const medien = $$('video,audio');
  medien.forEach(m => m.addEventListener('play', () => medien.forEach(o => { if (o !== m && !o.paused) o.pause(); })));
})();
