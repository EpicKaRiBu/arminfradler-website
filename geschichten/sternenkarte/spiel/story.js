// Flöckchens Sternenkarte – Szenen. Privat. Kein echter Kindername im Text.
// Überarbeitete Fassung (kritik/story.fable.js). Gleiche Struktur, gleiche Szenen-IDs. Änderungen: siehe kritik/BERICHT.md
// Wörter in GROSSBUCHSTABEN auf Knöpfen sind Lesewörter (mit Silbenbögen).
const FARBEN = {
  rot:  { wort:'ROT',  hex:'#ff4a3d', buchstabe:'R' },
  gelb: { wort:'GELB', hex:'#ffd23a', buchstabe:'G' },
  gruen:{ wort:'GRÜN', hex:'#4cd96b', buchstabe:'G' },
  blau: { wort:'BLAU', hex:'#3fa2ff', buchstabe:'B' },
  lila: { wort:'LILA', hex:'#b56cff', buchstabe:'L' },
};
const FARB_REIHE = ['rot','gelb','gruen','blau','lila'];
const DINGE = {
  karte:  { icon:'🗺️', name:'Karte' },
  laterne:{ icon:'🏮', name:'Laterne' },
  honig:  { icon:'🍯', name:'Honig' },
  nuss:   { icon:'🌰', name:'Nuss' },
  schal:  { icon:'🧣', name:'Mond-Schal' },
  kristall:{ icon:'💎', name:'Kristall' },
};
const SILBEN = { // Silbenbögen
  'KLETTERN':'KLET-TERN','RUFEN':'RU-FEN','KLOPFEN':'KLOP-FEN','SUMMEN':'SUM-MEN','HONIG':'HO-NIG',
  'KARTE':'KAR-TE','LEISE':'LEI-SE','RUTSCHEN':'RUT-SCHEN','HINEIN':'HI-NEIN','SUCHEN':'SU-CHEN',
  'FAHREN':'FAH-REN','WEITER':'WEI-TER','LATERNE':'LA-TER-NE','LILA':'LI-LA','ZURÜCK':'ZU-RÜCK',
  'SCHLAFEN':'SCHLA-FEN','SCHREIBEN':'SCHREI-BEN','BIENE':'BIE-NE','LICHT':'LICHT','KOMM':'KOMM','NOCHMAL':'NOCH-MAL','SOCKEN':'SO-CKEN',
};
const WITZE = [
  '„Was ist weiß und hüpft durch den Wald?“, fragt Flöckchen. „Hmm?“, macht der Mond. „Ein Wolfsbaby mit Schluckauf!“',
  '„Wer kann höher springen als ein Berg?“, fragt Flöckchen. „Hmm?“, macht der Mond. „Ich! Ein Berg kann ja gar nicht springen!“',
  '„Weißt du, warum du Schnupfen hast?“, fragt Flöckchen. „Hmm?“, macht der Mond. „Weil du jede Nacht ohne Mütze draußen bist!“',
  '„Was sagt ein Schneemann zum anderen?“, fragt Flöckchen. „Hmm?“, macht der Mond. „Riechst du auch Karotten?“',
];
const WISSEN_IN = { eule:'eule', eichhoernchen:'eichhoernchen', klopfen:'bienen', summen:'bienen', honigtee:'mond', mond:'mond', fisch:'fisch', leise:'baer', nuss:'baer', baerhonig:'baer', lied:'baer', himmel:'himmel', wolke:'wolke' };
const ZAHLWORT = ['null','eine','zwei','drei','vier','fünf'];
// „Es fehlt noch eine“ (Einzahl!) / „Es fehlen noch zwei“
const FEHLT = n => n === 1 ? 'Es fehlt noch eine' : `Es fehlen noch ${['','eine','zwei','drei','vier','fünf'][n]}`;

// Szene: bild, text (String | fn(S)), vorher/spiel/danach, wahl [{wort, icon, ziel, wenn}]
const SZENEN = {
  brief: {
    bild:'brief', ort:'start',
    text:'Mitten in der Nacht, tief im Winterwald, schläft Flöckchen, das kleine weiße Wolfsbaby. Da saust ein Licht über den Himmel. Der kleine Stern! Etwas Weißes flattert herunter. Pfft. Es landet im Schnee, genau vor Flöckchens Nase. Was ist das?',
    spiel:{ typ:'brief' },
    danach:'Liebes Flöckchen, komm mit mir in den Himmel! Ich zeig dir mein Zuhause. Fliegen kannst du nicht, aber die Regenbogenrutschbahn fährt hinauf. Ich hol dich gleich ab! Dein kleiner Stern.',
    wahl:[{ wort:'LOS', icon:'🐾', ziel:'hatschi' }],
    stern:[88,18],
  },
  hatschi: {
    bild:'hatschi',
    text:'Flöckchen packt seinen kleinen roten Rucksack. Da landet der kleine Stern neben ihm im Schnee. „Ich zeig dir den Weg!“ Pfote drauf und Nase vor! Zu zweit laufen sie los, zur Werkstatt vom Nikolaus. Aber oben am Himmel kitzelt es den Mond in der Nase. Er hat immer noch Schnupfen. Ha … ha …',
    spiel:{ typ:'tippen', was:'mond', hinweis:'Tipp auf den Mond!', effekt:'nieser' },
    danach:'Hatschi! So ein Riesen-Nieser! Er pustet alle Farben von der Regenbogenrutschbahn. Rot, Gelb, Grün, Blau und Lila fliegen davon, in alle Richtungen! Oje. Und jetzt?',
    wahl:[{ wort:'WEITER', icon:'➜', ziel:'werkstatt' }],
    stern:[8,12],
  },
  werkstatt: {
    bild:'werkstatt-grau', bunt:'werkstatt-bunt',
    text:S=>{
      if(!S.gesehen.has('werkstatt')) return 'In der Werkstatt kratzt sich der Nikolaus am Bart. Die Rutschbahn ist ganz grau! „Ohne Farben fährt sie nicht hinauf“, seufzt er. „Flöckchen, du hast die beste Nase im Wald. Findest du die fünf Farben?“ Er gibt Flöckchen die Sternenkarte.';
      const neu = FARB_REIHE.filter(f=>S.farben.has(f) && !S.gemalt.has(f));
      if(neu.length) return 'Flöckchen schüttet den Rucksack aus. Der Nikolaus staunt. „Farben! Mal mit dem Finger den ersten Buchstaben, dann fließt die Farbe zurück in die Rutschbahn.“';
      if(S.gemalt.size===5) return 'Die Regenbogenrutschbahn leuchtet in allen Farben! „Steigt ein, ihr zwei!“, ruft der Nikolaus.';
      if(S.gemalt.size===0) return '„Noch keine Farbe?“, fragt der Nikolaus. „Macht nichts. Die Karte zeigt dir den Weg.“';
      return `„${['','Eine','Zwei','Drei','Vier'][S.gemalt.size]} von fünf Farben“, sagt der Nikolaus. „${FEHLT(5-S.gemalt.size)}. Schau auf die Karte und such weiter! Oder willst du schon fahren?“`;
    },
    spiel:{ typ:'malen' },
    danach:S=> S.gemalt.size===5 ? 'Die Regenbogenrutschbahn leuchtet in allen Farben! „Steigt ein, ihr zwei!“, ruft der Nikolaus.' : `„${FEHLT(5-S.gemalt.size)}“, sagt der Nikolaus. „Schau auf die Karte und such weiter! Oder willst du schon fahren?“`,
    wahl:[
      { wort:'LOS', icon:'🌈', ziel:'girlande', wenn:S=>S.gemalt.size===5 },
      { wort:'KARTE', icon:'🗺️', ziel:'karte', wenn:S=>S.gemalt.size<5 },
      { wort:'FAHREN', icon:'🎢', ziel:'wolkenfahrt', wenn:S=>S.gemalt.size>0 && S.gemalt.size<5 },
      { wort:'SOCKEN', icon:'🧦', ziel:'socken', wenn:S=>!S.socken && (S.funde||[]).filter(x=>x.endsWith(':SOCKE')).length>=5 },
      { wort:'TÜR', icon:'🔑', ziel:'fabrik', wenn:S=>S.tuer },
    ],
    beim:S=>{ S.dinge.add('karte'); },
    stern:[93,40],
  },
  karte: { bild:'karte', karte:true,
    text:S=>{
      if(S.farben.size===5) return 'Du hast alle fünf Farben! Schnell, zurück zur Werkstatt!';
      if(!S.gesehen.has('karte')) return 'Das ist die Sternenkarte. Die Farben sind überall hingeflogen. Wohin geht Flöckchen zuerst? Tipp auf einen Ort!';
      return 'Wohin geht Flöckchen jetzt?';
    },
  },

  // ---------- WALD (GRÜN) ----------
  wald: { bild:'wald', ort:'wald',
    text:S=> S.farben.has('gruen')
      ? (S.dinge.has('laterne') ? 'Im Tannenwald ist alles still. Ganz oben winkt das Eichhörnchen: „Danke fürs Zählen, Flöckchen!“'
        : 'Ganz oben winkt das Eichhörnchen. Aber schau! Auf halber Höhe blinkt ein goldenes Licht zwischen den Ästen. Wer wohnt denn da?')
      : 'Im Tannenwald ist alles weiß vom Schnee. Aber ganz oben, in der allerhöchsten Tanne, leuchtet etwas grün! Wie kommt Flöckchen da hinauf?',
    wahl:[
      { wort:'KLETTERN', icon:'🌲', ziel:'klettern', wenn:S=>!S.farben.has('gruen') || !S.dinge.has('laterne') },
      { wort:'RUFEN', icon:'📣', ziel:'rufen', wenn:S=>!S.farben.has('gruen') },
      { wort:'KARTE', icon:'🗺️', ziel:'karte' },
    ],
    stern:[12,30],
  },
  klettern: { bild:'wald',
    text:S=> S.gesehen.has('klettern') ? 'Hinauf in die Tanne! Hilf Flöckchen wieder von Ast zu Ast.' : 'Flöckchen springt auf den untersten Ast. Die Äste haben kleine Schilder mit Zahlen! Tipp sie der Reihe nach an, dann klettert Flöckchen hinauf.',
    spiel:{ typ:'klettern' },
    danach:'Geschafft! Ganz schön hoch! Und da oben blinkt etwas …',
    wahl:[{ wort:'HOCH', icon:'⬆️', ziel:'eule' }],
  },
  eule: { bild:'eule',
    text:S=> S.dinge.has('laterne')
      ? 'Flöckchen klettert. Ast für Ast. Da sitzt wieder die Eule. „Schuhu! Leuchtet meine Laterne noch?“ Flöckchen nickt.'
      : 'Flöckchen klettert. Ast für Ast. Huch, ganz schön wackelig! Da leuchten zwei goldene Augen. Eine Eule! „Schuhu! Wer klettert so spät noch herum? Im Dunkeln brauchst du ein Licht. Ich schenke dir meine Laterne. Aber zuerst ein Eulen-Rätsel. Eulen lieben nämlich Reime!“',
    spiel:S=> S.dinge.has('laterne') ? null : { typ:'reim', n:2, gib:'laterne' },
    danach:S=> S.farben.has('gruen') ? '„Schuhu, du kannst reimen!“ Die Eule gibt Flöckchen die Laterne. Sie leuchtet! „Wo es ganz dunkel ist, hilft sie dir“, sagt die Eule.' : '„Schuhu, du kannst reimen!“ Die Eule gibt Flöckchen die Laterne. Sie leuchtet! „Wo es ganz dunkel ist, hilft sie dir“, sagt die Eule. „Und die grüne Farbe? Die ist ganz oben!“',
    wahl:[
      { wort:'HOCH', icon:'⬆️', ziel:'eichhoernchen', wenn:S=>!S.farben.has('gruen') },
      { wort:'KARTE', icon:'🗺️', ziel:'karte', wenn:S=>S.farben.has('gruen') },
    ],
    stern:[85,15],
  },
  rufen: { bild:'rufen',
    text:'Flöckchen will rufen, so laut es kann. Hilfst du mit? Ruf ganz laut: Hallooo! Ist da oben jemand?',
    spiel:{ typ:'rufen' },
    danach:'Da saust etwas den Stamm herunter, flink wie der Wind. Ein Eichhörnchen! „Komm rauf, komm rauf!“, ruft es. „Ich brauche Hilfe!“',
    wahl:[{ wort:'HOCH', icon:'⬆️', ziel:'eichhoernchen' }],
    stern:[90,62],
  },
  eichhoernchen: { bild:'eichhoernchen',
    text:'Das Eichhörnchen hat sich die grüne Farbe als Decke um sein Nest gewickelt. „Du kannst sie haben“, sagt es. „Aber hilf mir zuerst. Ich habe meine Nüsse versteckt und weiß nicht mehr, wie viele es sind!“',
    spiel:{ typ:'zaehlen', ding:'🌰', n:5, wahl:[4,5,6], frage:'Wie viele Nüsse hat das Eichhörnchen?' },
    danach:'„Fünf! Danke, danke!“, ruft das Eichhörnchen. „Hier ist die grüne Farbe. Und eine Nuss für unterwegs!“',
    gib:['gruen','nuss'],
    wahl:[{ wort:'KARTE', icon:'🗺️', ziel:'karte' }],
    stern:[6,20],
  },

  // ---------- BIENEN (GELB) ----------
  bienen: { bild:'bienenhaus', ort:'bienen',
    text:S=>{
      if(S.farben.has('gelb') && !S.dinge.has('honig') && !S.farben.has('rot')) return 'Die Bienen schlafen. Aber die Königin hat Flöckchen gehört. Sie schiebt ein neues Glas Honig aus dem Flugloch. „Schon wieder? Na gut. Für jemanden, der krank ist!“';
      if(S.farben.has('gelb')) return 'Die Bienen schlafen tief und fest. Pssst.';
      return 'Am Waldrand steht ein kleines Bienenhaus, ganz eingeschneit. Drinnen summt es leise. Ssssss. Und aus dem Flugloch leuchtet es gelb!';
    },
    beim:S=>{ if(S.farben.has('gelb') && !S.dinge.has('honig') && !S.farben.has('rot')) S.dinge.add('honig'); },
    wahl:[
      { wort:'KLOPFEN', icon:'✊', ziel:'klopfen', wenn:S=>!S.farben.has('gelb') },
      { wort:'SUMMEN', icon:'🎵', ziel:'summen', wenn:S=>!S.farben.has('gelb') },
      { wort:'KARTE', icon:'🗺️', ziel:'karte' },
    ],
    stern:[85,22],
  },
  klopfen: { bild:'koenigin',
    text:'Klopf, klopf! „Wer klopft da mitten im Winter?“, summt die Bienenkönigin und gähnt. „Ich suche die gelbe Farbe“, sagt Flöckchen. „Hmm“, sagt die Königin. „Auf meinem Topf steht ein Wort. Lies es und zeig mir, was drin ist!“',
    spiel:{ typ:'wort', wort:'HONIG', bilder:['🍯','🌙','🐟'], richtig:0 },
    danach:'„Richtig! Honig!“ Die Königin lächelt. „Du darfst die gelbe Farbe mitnehmen. Und ein Glas Honig. Für jemanden, der krank ist.“',
    gib:['gelb','honig'],
    wahl:[{ wort:'KARTE', icon:'🗺️', ziel:'karte' }],
    stern:[10,15],
  },
  summen: { bild:'koenigin',
    text:'Flöckchen summt ganz leise mit. Ssssss, sssss. Die Bienen lächeln im Schlaf. Die Bienenkönigin blinzelt. „Wer so schön summt, ist ein Freund. Malst du mir ein B? B wie Biene!“',
    spiel:{ typ:'spuren', buchstabe:'B', farbe:'#ffd23a' },
    danach:'„Wunderschön!“ Die Königin lächelt. „Du darfst die gelbe Farbe mitnehmen. Und ein Glas Honig. Für jemanden, der krank ist.“',
    gib:['gelb','honig'],
    wahl:[{ wort:'KARTE', icon:'🗺️', ziel:'karte' }],
  },

  // ---------- MOND (ROT) ----------
  mond: { bild:'mondberg', ort:'mond',
    text:S=> S.farben.has('rot') ? 'Der Mond strahlt, ganz gesund. „Hallo, Flöckchen! Heute Nacht leuchte ich extra hell für dich.“'
      : (S.gesehen.has('mond') ? 'Der Mond schnieft. Seine Nase ist immer noch knallrot. Da steckt die rote Farbe drin!'
      : 'Zum Mond hinauf führen viele Stufen. Tipp auf jede Stufe und zähl mit! Hopp, hopp, hopp!'),
    spiel:S=> S.gesehen.has('mond') ? null : { typ:'treppe', n:7 },
    danach:S=> S.farben.has('rot') ? '' : 'Oben hängt der Mond, ganz nah. Er hat einen dicken Schal um und eine knallrote Nase. „Hatschi!“ Moment mal. So rot war seine Nase noch nie. Da steckt die rote Farbe drin! Aber wie kommt sie heraus?',
    wahl:[
      { wort:'HONIG', icon:'🍯', ziel:'honigtee', wenn:S=>S.dinge.has('honig') && !S.farben.has('rot') },
      { wort:'WITZ', icon:'😄', ziel:'witz', wenn:S=>!S.farben.has('rot') },
      { wort:'KARTE', icon:'🗺️', ziel:'karte' },
    ],
    stern:[6,40],
  },
  witz: { bild:'mondberg',
    text:S=> WITZE[S.witz % WITZE.length] + ' Der Mond lacht so sehr, dass er wackelt. „Hihi! Aber vom Lachen geht mein Schnupfen nicht weg. Ach, hätte ich nur etwas Süßes, Warmes … so etwas wie von den Bienen!“',
    beim:S=>{ S.witz++; },
    wahl:[
      { wort:'HONIG', icon:'🍯', ziel:'honigtee', wenn:S=>S.dinge.has('honig') },
      { wort:'NOCHMAL', icon:'😄', ziel:'witz' },
      { wort:'KARTE', icon:'🗺️', ziel:'karte' },
    ],
  },
  honigtee: { bild:'honigtee',
    text:'Flöckchen kocht einen Tee mit Honig. Aber der ist noch viel zu heiß! Hilf Flöckchen und puste ihn kühl.',
    spiel:{ typ:'pusten', dann:'Schlürf, schlürf. Dem Mond wird ganz warm, von innen bis nach außen. Und dann kribbelt es in seiner Nase … Ha … ha …',
      tippen:{ typ:'tippen', was:'mond', hinweis:'Tipp auf den Mond!', effekt:'nieser', farbe:'rot' } },
    danach:'Hatschi! Heraus fliegt die rote Farbe! „Oh!“, sagt der Mond und lacht. „Mein Schnupfen ist weg! Meinen Schal brauche ich jetzt nicht mehr. Der ist für dich, Flöckchen. Oben im Himmel ist es kalt!“',
    gib:['rot','schal'], nimm:['honig'],
    wahl:[{ wort:'KARTE', icon:'🗺️', ziel:'karte' }],
    stern:[90,80],
  },

  // ---------- EISSEE (BLAU) ----------
  eis: { bild:'eissee', ort:'eis',
    text:S=> S.farben.has('blau') ? 'Unter dem Eis winkt der Fisch mit der Flosse. Blubb!'
      : 'Der Eissee ist ganz zugefroren. Knirsch, knack, macht das Eis. Tief unten schimmert etwas Blaues. Aber es ist so dunkel! Flöckchen kann gar nichts erkennen.' + (S.dinge.has('laterne') ? ' Moment … die Laterne!' : ' Wenn wir nur ein Licht hätten … Wer im Wald hat wohl eines?'),
    wahl:[
      { wort:'LICHT', icon:'🏮', ziel:'eisweg', wenn:S=>S.dinge.has('laterne') && !S.farben.has('blau') },
      { wort:'RUTSCHEN', icon:'⛸️', ziel:'rutschen' },
      { wort:'KARTE', icon:'🗺️', ziel:'karte' },
    ],
    stern:[92,30],
  },
  eisweg: { bild:'eissee',
    text:'Flöckchen hält die Laterne hoch. Jetzt sieht es die Risse im Eis! Nur ein Weg ist sicher.',
    spiel:{ typ:'labyrinth' },
    danach:'Geschafft! Flöckchen steht mitten auf dem See, genau über dem blauen Schimmer. Da bewegt sich etwas! Schnell, leuchte hinunter!',
    wahl:[{ wort:'LICHT', icon:'🏮', ziel:'fisch' }],
  },
  fisch: { bild:'fisch',
    text:'Flöckchen hält die Laterne über das Eis. Da! Ein runder Fisch schwimmt herbei. Er hat die blaue Farbe im Maul, wie einen Schal. „Blubb!“, macht der Fisch. „Zähl meine Blasen, dann gehört sie dir!“',
    spiel:{ typ:'blasen', n:3, wahl:[2,3,4], frage:'Wie viele Blasen waren es?' },
    danach:'Drei! Der Fisch pustet die blaue Farbe durch ein kleines Loch im Eis. Blubb! „Danke, Fisch!“',
    gib:['blau'],
    wahl:[{ wort:'RUTSCHEN', icon:'⛸️', ziel:'rutschen' },{ wort:'KARTE', icon:'🗺️', ziel:'karte' }],
    stern:[8,75],
  },
  rutschen: { bild:'rutschen',
    text:'Flöckchen nimmt Anlauf … und …',
    spiel:{ typ:'wischen', hinweis:'Wisch über das Eis!' },
    danach:'Wiiieee! Flöckchen schlittert über das Eis, dreht sich im Kreis und rutscht und rutscht, bis ganz ans andere Ufer. Bums! Genau vor ein dunkles Loch im Berg. Die Höhle! Und drinnen … schnarcht jemand.',
    wahl:[{ wort:'HINEIN', icon:'🕳️', ziel:'baer' },{ wort:'KARTE', icon:'🗺️', ziel:'karte' }],
    stern:[50,10],
  },

  // ---------- BÄR (LILA) ----------
  baer: { bild:'hoehle', ort:'baer',
    text:S=> S.farben.has('lila') ? 'Der Bär schnarcht zufrieden. Chrrr … pfüüü …'
      : (S.gesehen.has('baer') ? 'Der Bär schnarcht immer noch. Unter seinem Kopf leuchtet die lila Schleife. Leise hinschleichen? Oder laut rufen?'
      : 'In der Höhle liegt ein großer, brauner Bär und schnarcht. Chrrr … pfüüü … Unter seinem Kopf leuchtet eine lila Schleife. Die lila Farbe! Flöckchen bleibt stehen. Sein Herz klopft. Bumm, bumm, bumm. Wie fühlt sich Flöckchen jetzt?'),
    spiel:S=> (S.farben.has('lila') || S.gesehen.has('baer')) ? null : { typ:'gefuehl' },
    danach:'Jetzt ist Flöckchen mutig. Wie holt es die lila Schleife? Ganz leise? Oder ganz laut?',
    wahl:[
      { wort:'LEISE', icon:'🤫', ziel:'leise', wenn:S=>!S.farben.has('lila') },
      { wort:'LAUT', icon:'📢', ziel:'laut', wenn:S=>!S.farben.has('lila') },
      { wort:'TÜR', icon:'🗝️', ziel:'grotte', wenn:S=>(S.funde||[]).includes('hoehle:SCHLÜSSEL') },
      { wort:'KARTE', icon:'🗺️', ziel:'karte' },
    ],
    stern:[95,15],
  },
  leise: { bild:'hoehle',
    text:'Pssst! Schieb Flöckchen ganz langsam zum Bären. Wenn du zu schnell bist, wacht er auf!',
    spiel:{ typ:'schleichen' },
    danach:'Vorsichtig, ganz vorsichtig zieht Flöckchen an der lila Schleife. Der Bär brummt im Schlaf: „Mmm … Honigträume …“ und dreht sich um. Geschafft!',
    gib:['lila'],
    wahl:[{ wort:'KARTE', icon:'🗺️', ziel:'karte' }],
  },
  laut: { bild:'baer-wach',
    text:'„HALLO, BÄR!“ Der Bär reißt die Augen auf. „Grrr! Wer weckt mich mitten im Winter?“ Flöckchen zittert ein bisschen. Aber der Bär gähnt nur. „Ich hab so einen Hunger. Und ich bin so müde …“',
    wahl:[
      { wort:'NUSS', icon:'🌰', ziel:'nuss', wenn:S=>S.dinge.has('nuss') },
      { wort:'HONIG', icon:'🍯', ziel:'baerhonig', wenn:S=>S.dinge.has('honig') },
      { wort:'LIED', icon:'🎵', ziel:'lied' },
    ],
    stern:[50,8],
  },
  nuss: { bild:'baer-wach',
    text:'Flöckchen gibt dem Bären die Nuss. Eine winzige Nuss für so einen riesigen Bären! Knack! Mampf! „Mmm, danke!“, brummt der Bär. „Weißt du was? Nimm die lila Schleife. Ich schlafe auch so gut.“',
    gib:['lila'], nimm:['nuss'],
    wahl:[{ wort:'KARTE', icon:'🗺️', ziel:'karte' }],
  },
  baerhonig: { bild:'baer-wach',
    text:'Der Bär schleckt den ganzen Honig auf. Schleck, schleck! „Das ist der beste Honig der Welt!“ Und er schenkt Flöckchen die lila Schleife. Hoppla, jetzt ist der Honig weg. Vielleicht haben die Bienen noch mehr?',
    gib:['lila'], nimm:['honig'],
    wahl:[{ wort:'KARTE', icon:'🗺️', ziel:'karte' }],
  },
  lied: { bild:'hoehle',
    text:'Sing dem Bären ein Schlaflied! Für jede Silbe einmal auf die Trommel, ganz sanft. Bumm, bumm.',
    spiel:{ typ:'silben', n:3 },
    danach:'Der Bär schließt die Augen. Chrrr … Er rollt sich auf die Seite, und da liegt die lila Schleife, ganz frei.',
    gib:['lila'],
    wahl:[{ wort:'KARTE', icon:'🗺️', ziel:'karte' }],
  },

  // ---------- FINALE ----------
  girlande: { bild:'werkstatt-grau', bunt:'werkstatt-bunt',
    text:'„Halt, halt!“, piepst ein Wichtel. „Oben im Himmel ist es stockdunkel! Die Rutschbahn braucht Lichter!“ Schnell hängen die Wichtel bunte Lampions auf. Aber welche Farbe kommt als Nächstes? Hilf ihnen!',
    spiel:{ typ:'muster', n:3 },
    danach:'„Danke!“, rufen die Wichtel. Klick, klick, klick. Alle Lichter gehen an! „Steigt ein, ihr zwei!“, ruft der Nikolaus.',
    wahl:[{ wort:'LOS', icon:'🎢', ziel:'fahrt' }],
  },
  fahrt: { bild:'fahrt',
    text:'Pfote drauf und Nase vor, wir fahren hoch zum Himmelstor! Schieb Flöckchen die Rutschbahn hinauf!',
    spiel:{ typ:'schieben' },
    danach:'Hinauf, hinauf, wie in einer Achterbahn! Höher als die Tannen, höher als die Berge, höher als die Wolken! Und da, ganz oben, glitzert etwas. Das Himmelstor!',
    wahl:[{ wort:'WEITER', icon:'✨', ziel:'himmel' }],
  },
  wolkenfahrt: { bild:'fahrt',
    text:'Pfote drauf und Nase vor! Hinauf geht es, hinauf … aber dann wird die Rutschbahn langsamer. Und langsamer. Und noch langsamer. Plopp!',
    wahl:[{ wort:'WEITER', icon:'☁️', ziel:'wolke' }],
  },
  wolke: { bild:'wolke', ende:'wolke',
    text:'Flöckchen landet auf einer weichen Wolke. Hier wohnt das Wolkenschaf. „Määh! Bis zum Himmel fehlen noch Farben“, sagt es freundlich. „Schlaf heute Nacht bei mir. Morgen suchst du weiter.“ Und Flöckchen und der kleine Stern kuscheln sich in die warme Wolle.',
    wahl:[{ wort:'SUCHEN', icon:'🗺️', ziel:'karte' }],
    stern:[88,12],
  },
  himmel: { bild:'himmel',
    text:'Das Himmelstor geht auf. „Willkommen bei mir zu Hause, Flöckchen!“, ruft der kleine Stern. Die zwei spielen Fangen zwischen den Sternen. Sie kitzeln sich und purzeln über die Milchstraße. Fang die Sterne!',
    spiel:{ typ:'funkeln', n:6, hinweis:'Fang alle Sterne!' },
    danach:'„Ich hab ein Geschenk für dich“, sagt der kleine Stern. „Hier oben kann man mit Sternen schreiben. Schreib ein Wort an den Himmel! Dann sieht es die ganze Welt.“',
    wahl:[{ wort:'SCHREIBEN', icon:'✍️', ziel:'schreiber' }],
    stern:[6,8],
  },
  schreiber: { bild:'himmel', dunkel:true,
    text:'Tipp auf die Buchstaben und schreib dein Wort!',
    spiel:{ typ:'schreiben' },
    danach:'Schau, wie es leuchtet!',
    wahl:[{ wort:'WEITER', icon:'🌙', ziel:'gutenacht' }],
  },
  gutenacht: { bild:'gutenacht', ende:'himmel', himmelswort:true,
    text:'Dann bringt die Regenbogenrutschbahn Flöckchen wieder hinunter, sanft wie eine Feder. Im Wald schaut Flöckchen hinauf. Da steht ein Wort am Himmel, aus lauter Sternen. Und der kleine Stern blinzelt. Gute Nacht, Flöckchen. Gute Nacht, kleiner Stern.',
    wahl:[{ wort:'NOCHMAL', icon:'↺', ziel:'#neu' }],
  },
  schlafen: { bild:'schlafen',
    text:'Flöckchen gähnt. Das war ein langes Abenteuer. Es rollt sich in seiner Wolfshöhle zusammen, den kleinen Stern und die Karte gut neben sich. Morgen geht die Reise weiter. Gute Nacht, Flöckchen.',
    wahl:[{ wort:'KARTE', icon:'🗺️', ziel:'karte' }],
    stern:[80,10],
  },
  socken: { bild:'werkstatt-grau', bunt:'werkstatt-bunt',
    text:'Flöckchen legt fünf Socken auf den Tisch. Der Nikolaus reißt die Augen auf. „Meine Socken! Alle fünf! Die hab ich auf meiner Reise verloren!“ Er lacht so sehr, dass sein Bart wackelt. „Danke, Flöckchen. Dafür zeig ich dir mein größtes Geheimnis. Komm mit, durch die kleine Tür!“',
    beim:S=>{ S.socken = true; S.tuer = true; },
    wahl:[{ wort:'TÜR', icon:'🔑', ziel:'fabrik' }],
  },
  grotte: { bild:'grotte', ersatz:'eissee', geheim:'grotte',
    text:'Ganz hinten in der Höhle ist eine kleine Tür aus Eis. Der Schlüssel passt! Knirsch. Dahinter funkelt eine Grotte voller Kristalle. Und jeder Kristall singt einen Ton. Hör gut zu und spiel nach!',
    spiel:{ typ:'kristalle' },
    danach:'Alle Kristalle leuchten auf einmal. Das war Flöckchens Lied! Pfote drauf und Nase vor! Ein kleiner Kristall fällt herunter, genau in Flöckchens Rucksack. Klirr!',
    gib:['kristall'],
    wahl:[{ wort:'NOCHMAL', icon:'🎶', ziel:'grotte' },{ wort:'KARTE', icon:'🗺️', ziel:'karte' }],
    stern:[50,8],
  },
  wunschwolke: { bild:'wunschwolke', ersatz:'wolke', geheim:'wunschwolke',
    text:'Drei Sternschnuppen hast du gefangen! Da schwebt eine Wolke herunter, ganz aus Glitzer. Hier wohnen alle Wünsche. Und hier darfst du mit Sternenstaub malen. Mal, was du dir wünschst!',
    spiel:{ typ:'staubmalen' },
    danach:'Dein Bild fliegt hinauf zu den Sternen. Und im Sternenbuch bleibt es für immer.',
    wahl:[{ wort:'NOCHMAL', icon:'🖌️', ziel:'wunschwolke' },{ wort:'KARTE', icon:'🗺️', ziel:'karte' }],
  },
  fabrik: { bild:'fabrik', ende:'geheim',
    text:'Pssst! Hinter der geheimen Tür steht die Lesemaschine der Wichtel. Tipp auf einen Buchstaben, dann sagt sie dir, wie er klingt. Bau ein Wort, und sie liest es dir vor. Auch Quatschwörter!',
    spiel:{ typ:'lesemaschine' },
    wahl:[{ wort:'ZURÜCK', icon:'↩', ziel:'werkstatt' }],
  },
};

// Karten-Orte (Prozent im Kartenbild); nach dem Bild feinjustieren
const ORTE = [
  { id:'wunschwolke', wort:'', x:84, y:10, wolke:true },
  { id:'wald',   wort:'WALD',  x:18, y:28, farbe:'gruen' },
  { id:'mond',   wort:'MOND',  x:62, y:20, farbe:'rot' },
  { id:'bienen', wort:'BIENE', x:16, y:72, farbe:'gelb' },
  { id:'eis',    wort:'EIS',   x:44, y:78, farbe:'blau' },
  { id:'baer',   wort:'BÄR',   x:84, y:55, farbe:'lila' },
  { id:'werkstatt', wort:'', x:50, y:48, werkstatt:true },
];

const ANLAUTE = {
  A:['🐒','Affe'],B:['🐻','Bär'],C:['🤡','Clown'],D:['🦕','Dino'],E:['🐘','Elefant'],F:['🐟','Fisch'],G:['🎁','Geschenk'],
  H:['🍯','Honig'],I:['🦔','Igel'],J:['🪀','Jo-Jo'],K:['🐱','Katze'],L:['🏮','Laterne'],M:['🌙','Mond'],N:['🌰','Nuss'],
  O:['👂','Ohr'],P:['🐧','Pinguin'],Q:['🐸','Quak'],R:['🌈','Regenbogen'],S:['☀️','Sonne'],T:['🌲','Tanne'],U:['🦉','Uhu'],
  V:['🐦','Vogel'],W:['🐺','Wolf'],X:['🎹','Xylofon'],Y:['🛥️','Yacht'],Z:['🦓','Zebra'],Ä:['🍎🍏','Äpfel'],Ö:['🛢️','Öl'],Ü:['🎉','Überraschung'],
};
