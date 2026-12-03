/* Katalog des Schaufensters.
   Gleiches Schema wie P:\Kreativ-Werkstatt\schaufenster\katalog.json, ergänzt um drei Felder fürs Erlebnis:
   kapitel      wo das Stück erscheint: "stile" (Galerie Erfundene Stile) oder "neu" (Abschnitt „Neu in der Werkstatt“).
                Die großen Kapitel (Dorf, Regengeruch, Motion, Abspann, Der Grund) sind in index.html eigens inszeniert.
   zweiterBlick die leise Pointe in einem Satz.
   anteile      wer was gemacht hat: idee, ausfuehrung, auswahl.
   Ein neues Stück: Eintrag unten anhängen, Datei nach media/ legen, fertig. Es erscheint automatisch. */
window.KATALOG = [
  {
    id: "2026-12-02-erfundene-stile-patent-regengeruch", kapitel: "stile", serie: "A",
    titel: "Apparat zum Aufbewahren des Regengeruchs", typ: "bild",
    kurz: "Ein Gerät für etwas Ungreifbares, todernst als Patentzeichnung um 1870.",
    zweiterBlick: "Drei Fläschchen: für Sommerregen, Landregen und Gewitter.",
    alt: "Patentzeichnung in Tusche: Trichter auf Dreibein, Kühlschlange und drei verschlossene Glasfläschchen",
    datei: "media/stile/a1-regengeruch.webp",
    ki: { werkzeuge: ["OpenAI gpt-image-2.6"], monat: "12/2026" },
    anteile: { idee: "Claude und Armin", ausfuehrung: "Bildmodell", auswahl: "Kritiker-Modell, dann Armin" }
  },
  {
    id: "2026-12-02-erfundene-stile-patent-schatten", kapitel: "stile", serie: "A",
    titel: "Vorrichtung zum Falten eines Schattens", typ: "bild",
    kurz: "Der Schatten eines Stuhls, gefaltet wie ein Paravent und in eine Schublade gelegt.",
    zweiterBlick: "Die Schublade hat echte Schwalbenschwanz-Zinken. Für einen Schatten.",
    alt: "Patentzeichnung: Holzrahmen faltet den Schatten eines Stuhls wie einen Paravent, darunter eine Schublade",
    datei: "media/stile/a2-schatten.webp",
    ki: { werkzeuge: ["OpenAI gpt-image-2.6"], monat: "12/2026" },
    anteile: { idee: "Claude und Armin", ausfuehrung: "Bildmodell", auswahl: "Kritiker-Modell, dann Armin" }
  },
  {
    id: "2026-12-02-erfundene-stile-patent-stille", kapitel: "stile", serie: "A",
    titel: "Instrument zum Wiegen einer Stille", typ: "bild",
    kurz: "Eine Waage unter der Glasglocke. Eine Pumpe saugt den Schall ab.",
    zweiterBlick: "Der Zeiger schlägt aus. Die Stille wiegt also etwas.",
    alt: "Patentzeichnung: Balkenwaage unter einer Glasglocke mit Vakuumpumpe, darunter die Zeigerskala",
    datei: "media/stile/a3-stille.webp",
    ki: { werkzeuge: ["OpenAI gpt-image-2.6"], monat: "12/2026" },
    anteile: { idee: "Claude und Armin", ausfuehrung: "Bildmodell", auswahl: "Kritiker-Modell, dann Armin" }
  },
  {
    id: "2026-12-02-erfundene-stile-mosaik-jahreszeit", kapitel: "stile", serie: "B",
    titel: "Der Winter, in Farbstufen", typ: "bild",
    kurz: "Gemalt wie ein römisches Bodenmosaik, mit genau einem digitalen Bildfehler, als wäre er aus echten Steinen gelegt.",
    zweiterBlick: "Der Himmel hinter ihr hat nur vier Farben, wie ein Bild mit zu wenig Bit.",
    alt: "Römisches Mosaik einer verhüllten Frau mit kahlem Zweig, der Hintergrund in vier harten Farbstreifen",
    datei: "media/stile/b3-die-jahreszeit.webp",
    ki: { werkzeuge: ["OpenAI gpt-image-2.6"], monat: "12/2026" },
    anteile: { idee: "Claude und Armin", ausfuehrung: "Bildmodell", auswahl: "Kritiker-Modell, dann Armin" }
  },
  {
    id: "2026-12-02-erfundene-stile-scherenschnitt-bienentanz", kapitel: "stile", serie: "C",
    titel: "Der Bienentanz", typ: "bild",
    kurz: "Die Bahn eines Schwänzeltanzes, gezeichnet wie aus einem einzigen schwarzen Blatt geschnitten.",
    zweiterBlick: "Der gerade Lauf in der Mitte ist eine Wegbeschreibung: Richtung und Entfernung zum Futter.",
    alt: "Schwarzer Scherenschnitt: überlagerte Achterschleifen eines Bienentanzes mit Waben und einer kleinen Biene",
    datei: "media/stile/c2-der-bienentanz.webp",
    ki: { werkzeuge: ["OpenAI gpt-image-2.6"], monat: "12/2026" },
    anteile: { idee: "Claude und Armin", ausfuehrung: "Bildmodell", auswahl: "Kritiker-Modell, dann Armin" }
  },
  {
    id: "2026-12-02-erfundene-stile-scherenschnitt-marsschleife", kapitel: "stile", serie: "C",
    titel: "Die Marsschleife", typ: "bild",
    kurz: "Der scheinbare Weg des Mars über zwei Jahre, mit seiner Rückwärtsschleife, im Stil eines Scherenschnitts.",
    zweiterBlick: "Mars geht nie zurück. Wir überholen ihn nur.",
    alt: "Schwarzer Scherenschnitt: ein Band mit einer Schleife, an Fäden hängende Sterne, viel weißes Papier",
    datei: "media/stile/c3-marsschleife.webp",
    ki: { werkzeuge: ["OpenAI gpt-image-2.6"], monat: "12/2026" },
    anteile: { idee: "Claude und Armin", ausfuehrung: "Bildmodell", auswahl: "Kritiker-Modell, dann Armin" }
  }
  /* Vorlage für ein neues Stück:
  ,{
    id: "2026-12-05-mein-stueck", kapitel: "neu",
    titel: "Titel", typ: "bild",            // bild | video | link
    kurz: "Ein Satz, was man sieht.",
    zweiterBlick: "Ein Satz, die Pointe.",
    alt: "Bildbeschreibung",
    datei: "media/neu/mein-stueck.webp",     // bei video: .mp4, dazu poster: "media/neu/mein-stueck.jpg"; bei link: url: "…"
    ki: { werkzeuge: ["…"], monat: "12/2026" },
    anteile: { idee: "…", ausfuehrung: "…", auswahl: "…" }
  }
  */
];
