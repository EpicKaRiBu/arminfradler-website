// Lern-Daten: Bildwörter, Reime, Silben, Wissen. Reine Daten, auch vom Text-Export genutzt.
// Korrigierte Fassung (kritik/lernen-daten.fable.js). Änderungen: siehe kritik/BERICHT.md
const BW = { // Wort: Bild
  MOND:'🌙', EIS:'🧊', BÄR:'🐻', HUT:'🎩', AUTO:'🚗', BALL:'⚽', FISCH:'🐟', HAUS:'🏠', MAUS:'🐭', SONNE:'☀️',
  ROSE:'🌹', NASE:'👃', IGEL:'🦔', HONIG:'🍯', NUSS:'🌰', STERN:'⭐', WOLF:'🐺', ENTE:'🦆', AFFE:'🐒', KUH:'🐄',
  TOMATE:'🍅', BUCH:'📖', KATZE:'🐱', HUND:'🐶', APFEL:'🍎', BANANE:'🍌', ROBOTER:'🤖', LAMPE:'💡', HASE:'🐰', HOSE:'👖',
  MUND:'👄', SCHUH:'👟', SPIEGEL:'🪞', TANNE:'🌲', KANNE:'🫖', BEIN:'🦵', STEIN:'🪨', GLOCKE:'🔔', SOCKE:'🧦',
  MÜCKE:'🦟', BRÜCKE:'🌉', TATZE:'🐾', SCHNEEMANN:'⛄', REGENBOGEN:'🌈', LATERNE:'🏮', EULE:'🦉', BIENE:'🐝', PINGUIN:'🐧',
  ZEBRA:'🦓', OHR:'👂', UHR:'⏰', DINO:'🦕', GESCHENK:'🎁', KUCHEN:'🍰', ZUG:'🚂', SOFA:'🛋️', ROLLER:'🛴', NUDEL:'🍝',
  BROT:'🍞', BOOT:'⛵', HAHN:'🐓', ZAHN:'🦷', KRONE:'👑', ZITRONE:'🍋',
};
const REIME = [['MAUS','HAUS'],['HUND','MUND'],['HASE','NASE'],['ROSE','HOSE'],['KUH','SCHUH'],['BROT','BOOT'],['IGEL','SPIEGEL'],
  ['TANNE','KANNE'],['BEIN','STEIN'],['GLOCKE','SOCKE'],['MÜCKE','BRÜCKE'],['KATZE','TATZE'],['HAHN','ZAHN'],['KRONE','ZITRONE']];
BW.KAROTTE = '🥕';
const SILBENW = { 1:['MOND','BÄR','EIS','WOLF','STERN','HUND','BALL','FISCH','HAUS','ZUG'],
  2:['HONIG','NASE','SONNE','APFEL','KATZE','EULE','BIENE','IGEL','ENTE','SOCKE','NUDEL','KRONE','SCHNEEMANN'],
  3:['LATERNE','TOMATE','BANANE','ROBOTER','PINGUIN','KAROTTE','ZITRONE'], 4:['REGENBOGEN'] };
const SILBENT = { HONIG:'Ho-nig', NASE:'Na-se', SONNE:'Son-ne', APFEL:'Ap-fel', KATZE:'Kat-ze', EULE:'Eu-le', BIENE:'Bie-ne', IGEL:'I-gel', ENTE:'En-te', KRONE:'Kro-ne', ZITRONE:'Zi-tro-ne',
  SOCKE:'So-cke', NUDEL:'Nu-del', SCHNEEMANN:'Schnee-mann', LATERNE:'La-ter-ne', TOMATE:'To-ma-te', BANANE:'Ba-na-ne', ROBOTER:'Ro-bo-ter',
  PINGUIN:'Pin-gu-in', KAROTTE:'Ka-rot-te', REGENBOGEN:'Re-gen-bo-gen' };
const SAETZE = [['DER MOND NIEST.','🌙🤧'],['DER FISCH IST BLAU.','🐟🔵'],['DIE EULE HAT EINE LATERNE.','🦉🏮'],['DAS EIS IST KALT.','🧊🥶'],
  ['DIE BIENE SUMMT.','🐝🎵'],['DER BÄR HAT HUNGER.','🐻🍯'],['EIN STERN FÄLLT.','⭐💫'],['DIE MAUS IST IM HAUS.','🐭🏠'],['DER WOLF HEULT.','🐺🌙'],
  ['DAS AUTO IST ROT.','🚗🔴'],['DER IGEL SCHLÄFT.','🦔💤'],['DIE KATZE TRINKT.','🐱🥛']];
// Versteckte Funde (mit der Laterne entdecken). Pro Szene 2–3, Socken = Nikolaus' verlorene Socken (Running Gag)
const FUNDE = {
  brief:[['MAUS','🐭',14,78],['SOCKE','🧦',82,70]], wald:[['HASE','🐇',10,74],['EULE','🦉',72,20],['PILZ','🍄',40,82]],
  eule:[['NUSS','🌰',20,60],['SOCKE','🧦',88,72]], rufen:[['REH','🦌',84,60],['IGEL','🦔',16,80]],
  eichhoernchen:[['KÄFER','🐞',30,40],['STERN','⭐',86,22]], bienenhaus:[['IGEL','🦔',78,80],['SOCKE','🧦',12,62]],
  eissee:[['FISCH','🐟',30,76],['KRISTALL','💎',80,66],['ROBBE','🦭',62,84]], rutschen:[['PINGUIN','🐧',88,70]],
  hoehle:[['FLEDERMAUS','🦇',20,18],['SCHLÜSSEL','🗝️',84,78],['SOCKE','🧦',40,86]], 'baer-wach':[['SCHNECKE','🐌',12,82]],
  mondberg:[['ADLER','🦅',20,20],['SOCKE','🧦',70,86]], schlafen:[['MAUS','🐭',86,78],['BUCH','📖',14,70]],
  gutenacht:[['FUCHS','🦊',84,80]], 'werkstatt-grau':[['ROBOTER','🤖',86,62],['TEDDY','🧸',12,56]],
};
const DUNKEL = ['brief','wald','eule','rufen','eichhoernchen','bienenhaus','eissee','rutschen','hoehle','baer-wach','mondberg','schlafen','gutenacht','werkstatt-grau'];
const LOB = ['Super!','Toll gemacht!','Ja, genau!','Wunderbar!','Richtig!','Du bist ja ein Rätselprofi!'];
const NOCHMAL = ['Hmm, probier nochmal!','Fast! Schau nochmal genau.','Noch ein Versuch!'];
const GEFUEHLE = [['😊','fröhlich'],['😨','ängstlich'],['😠','wütend'],['😢','traurig']];
const WISSEN = {
  eule: 'Wusstest du? Eulen hören so gut, dass sie eine Maus sogar unter dem Schnee finden. Und fliegen können sie ganz leise.',
  eichhoernchen: 'Wusstest du? Eichhörnchen verstecken im Herbst ganz viele Nüsse. Manche vergessen sie. Und aus den vergessenen Nüssen wachsen neue Bäume!',
  bienen: 'Wusstest du? Im Winter kuscheln sich die Bienen zu einer dicken Kugel zusammen. Sie zittern mit ihren Muskeln, und davon wird es warm. Ganz in der Mitte sitzt die Königin.',
  mond: 'Wusstest du? Der Mond leuchtet gar nicht selbst. Er wird von der Sonne angestrahlt, so wie eine Lampe einen Ball anleuchtet.',
  fisch: 'Wusstest du? Ein See friert nur oben zu. Unten, ganz tief, bleibt das Wasser flüssig. Da ruhen die Fische den ganzen Winter.',
  baer: 'Wusstest du? Bären halten Winterruhe. Sie schlafen ganz lange, und ihr Herz schlägt dabei ganz langsam.',
  himmel: 'Wusstest du? Jeder Stern am Himmel ist eine riesige Sonne. Sie sind nur so weit weg, dass sie ganz klein aussehen.',
  wolke: 'Wusstest du? Wolken sind aus ganz vielen winzigen Wassertröpfchen. Wenn es kalt ist, werden daraus Schneeflocken.',
};
const STICKER = { // Szene/Format -> Sticker
  brief:'✉️', hatschi:'🤧', eule:'🦉', eichhoernchen:'🐿️', klopfen:'🍯', summen:'🐝', mond:'🪜', honigtee:'🍵', eisweg:'🧊', fisch:'🐟',
  rutschen:'⛸️', baer:'💪', leise:'🤫', lied:'🥁', werkstatt:'🎨', girlande:'🏮', fahrt:'🎢', himmel:'⭐', schreiber:'✨',
};
const ZAHLWOERTER = ['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn'];
const FARBNAME = { rot:'Rot', gelb:'Gelb', gruen:'Grün', blau:'Blau', lila:'Lila' };
// Für das Anlaut-Spiel: Wörter, deren erster LAUT nicht der erste Buchstabe ist (Ei-s, Eu-le, Au-to, Sch-uh, St-ern, Sp-iegel).
// Noch nicht verdrahtet: in lernen.js (anlaut) den Filter um  && !ANLAUT_NICHT.test(w)  ergänzen.
const ANLAUT_NICHT = /^(EI|EU|AU|ÄU|SCH|SP|ST)/;
const sprechW = w => w.charAt(0) + w.slice(1).toLowerCase();

// alle festen Sätze der Lernspiele (für die Vorlesestimme)
function lernTexte() {
  const t = new Set();
  Object.keys(BW).forEach(w => t.add(sprechW(w)));
  REIME.forEach(([a, b]) => { t.add(`Was reimt sich auf ${sprechW(a)}?`); t.add(`${sprechW(a)}, ${sprechW(b)}!`); });
  Object.values(SILBENT).forEach(s => t.add(s.replace(/-/g, ' – ')));
  'ABDEFGHIKLMNOPRSTUWZ'.split('').forEach(z => t.add(`Welches Bild fängt mit ${z} an?`));
  for (let i = 1; i <= 20; i++) { t.add(`Tipp auf die ${i}!`); t.add(String(i)); }
  [...LOB, ...NOCHMAL].forEach(x => t.add(x));
  Object.values(FUNDE).flat().forEach(([w]) => t.add(sprechW(w)));
  ['Leuchte mit dem Finger herum! Was versteckt sich hier?', 'Eine Socke vom Nikolaus!', 'Alle Socken gefunden! Der Nikolaus wird sich freuen!',
   'Husch!', 'Platsch! Ein Schneeball!', 'Schnell, fang die Sternschnuppe! Dann darfst du dir was wünschen.', 'Du darfst dir was wünschen!',
   'Ein Geschenk fällt vom Himmel!', 'Hallo! Ich bin ein Wichtel.', 'Psst!', 'Oh, ich bin schon wieder da!'].forEach(x => t.add(x));
  Object.values(WISSEN).forEach(x => t.add(x));
  GEFUEHLE.forEach(([, g]) => t.add(sprechW(g.toUpperCase())));
  Object.values(FARBNAME).forEach(f => t.add(f));
  SAETZE.forEach(([z]) => t.add(sprechW(z.toLowerCase().replace(/^./, c => c.toUpperCase())).replace(/^(.)/, c => c)));
  ['Welcher Satz passt? Lies und tipp auf das Bild!', 'Leg das Wort mit den Buchstaben!', 'Wie viele Sterne sind es zusammen?', 'Wie viele Sterne bleiben übrig?',
  'Wie viele Silben hat das Wort? Tipp für jede Silbe einmal auf die Trommel!',
   'Was kommt als Nächstes? Tipp auf die richtige Farbe!', 'Welches Wort passt zum Bild?', 'Wie viele Sterne sind das?',
   'Hmm, schau mal genau. Flöckchens Ohren sind ganz flach, und es zittert ein bisschen.',
   'Ja! Flöckchen hat ein bisschen Angst. Das ist ganz normal. Weißt du, was hilft? Ganz tief atmen. Atme mit Flöckchen!',
   'Einatmen …', 'Finde alle Nüsse!', 'Was steht da? Tipp auf das richtige Bild!', 'Ausatmen …', 'Jetzt ist Flöckchen mutig.',
   'Fahr mit dem Stift den sicheren Weg zum blauen Schimmer! Bleib auf dem hellen Eis.', 'Knacks! Da ist das Eis zu dünn. Nochmal ab hier!',
   'Sternenpost! Ein Brief vom kleinen Stern.', 'Liebes Flöckchen, ich hab ein Rätsel für dich und deine Freundin!', 'Noch ein Rätsel?',
   'Ein neuer Sticker für dein Sternenbuch!', 'Dein Sternenbuch'].forEach(x => t.add(x));
  return [...t];
}
if (typeof module !== 'undefined') module.exports = { lernTexte };
