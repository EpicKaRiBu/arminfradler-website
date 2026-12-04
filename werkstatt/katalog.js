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
  */,
  {
    id: "2026-12-03-wow-marmor", kapitel: "neu", serie: "W",
    titel: "Marmor-Gegenwart", typ: "bild",
    kurz: "Antike Skulptur trifft Alltagsärger: Laokoon kämpft mit der Lichterkette.",
    zweiterBlick: "Die Lichterkette ist aus demselben Marmor wie die Schlangen im Original.",
    alt: "Marmorskulptur im Stil des Laokoon, Vater und Söhne verheddert in einer Lichterkette",
    datei: "media/wow/01_marmor.webp",
    ki: { werkzeuge: ["GPT Image 2.6"], monat: "12/2026" },
    anteile: { idee: "Armins Auftrag „mehr Wow, weniger ähnlich“, Stilformel Claude", ausfuehrung: "Bildmodell", auswahl: "Claude hat vorsortiert, Armin hat gewählt" }
  },
  {
    id: "2026-12-03-wow-kirchenfenster", kapitel: "neu", serie: "W",
    titel: "Alltagsheilige", typ: "bild",
    kurz: "Gotisches Kirchenfenster, kleine Sorge: der Schutzpatron der verlorenen Socke.",
    zweiterBlick: "Zu seinen Füßen liegen lauter einzelne Socken.",
    alt: "Gotisches Kirchenfenster, ein Heiliger hält eine einzelne gestreifte Socke hoch",
    datei: "media/wow/03_kirchenfenster.webp",
    ki: { werkzeuge: ["GPT Image 2.6"], monat: "12/2026" },
    anteile: { idee: "Armins Auftrag „mehr Wow, weniger ähnlich“, Stilformel Claude", ausfuehrung: "Bildmodell", auswahl: "Claude hat vorsortiert, Armin hat gewählt" }
  },
  {
    id: "2026-12-03-wow-schatten", kapitel: "neu", serie: "W",
    titel: "Heimlicher Schatten", typ: "bild",
    kurz: "Ein Nachtfoto zeigt, wovon die Dinge träumen: Der Leitkegel wirft den Schatten eines Zauberers.",
    zweiterBlick: "Der Kegel ist der Hut.",
    alt: "Nachtfoto einer nassen Straße, ein Leitkegel wirft den Schatten eines Zauberers mit Stab an die Wand",
    datei: "media/wow/08_schatten.webp",
    ki: { werkzeuge: ["GPT Image 2.6"], monat: "12/2026" },
    anteile: { idee: "Armins Auftrag „mehr Wow, weniger ähnlich“, Stilformel Claude", ausfuehrung: "Bildmodell", auswahl: "Claude hat vorsortiert, Armin hat gewählt" }
  },
,
  {
    id: "2026-12-03-wow-wetter", kapitel: "neu", serie: "W",
    titel: "Eingemachtes Wetter", typ: "bild",
    kurz: "Im Vorratskeller stehen Gläser mit Gewitter, Schnee, Regenbogen und Abendrot.",
    zweiterBlick: "Wie Marmelade: für die Monate, in denen es fehlt.",
    alt: "Holzregal im Keller mit Einmachgläsern, darin ein Gewitter, Schneefall, ein Regenbogen und ein Abendrot",
    datei: "media/wow/09_wetterglaeser.webp",
    ki: { werkzeuge: ["GPT Image 2.6"], monat: "12/2026" },
    anteile: { idee: "Armins Auftrag „mehr Wow, weniger ähnlich“, Stilformel Claude", ausfuehrung: "Bildmodell", auswahl: "Claude hat vorsortiert, Armin hat gewählt" }
  },
  {
    id: "2026-12-03-wow-fossil", kapitel: "neu", serie: "W", format: "quer",
    titel: "Fossilien der Kindheit", typ: "bild",
    kurz: "Paläontologie trifft Spielzeug: ein Ballonhund, versteinert.",
    zweiterBlick: "Daneben liegt der Pinsel, mit dem man ihn freigelegt hat.",
    alt: "Steinplatte mit dem versteinerten Abdruck eines Luftballon-Hundes, daneben Pinsel und Kratzer",
    datei: "media/wow/04_fossil.webp",
    ki: { werkzeuge: ["GPT Image 2.6"], monat: "12/2026" },
    anteile: { idee: "Armins Auftrag „mehr Wow, weniger ähnlich“, Stilformel Claude", ausfuehrung: "Bildmodell", auswahl: "Claude hat vorsortiert, Armin hat gewählt" }
  }
];
