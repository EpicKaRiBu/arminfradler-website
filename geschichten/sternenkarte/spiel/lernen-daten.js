// Lern-Daten: Bildwörter, Reime, Silben, Wissen. Reine Daten, auch vom Text-Export genutzt.
const BW = { // Wort: Bild
  MOND:'🌙', EIS:'🧊', BÄR:'🐻', HUT:'🎩', AUTO:'🚗', BALL:'⚽', FISCH:'🐟', HAUS:'🏠', MAUS:'🐭', BAUM:'🌳', SONNE:'☀️',
  ROSE:'🌹', NASE:'👃', ESEL:'🫏', IGEL:'🦔', HONIG:'🍯', NUSS:'🌰', STERN:'⭐', WOLF:'🐺', ENTE:'🦆', AFFE:'🐒', KUH:'🐄',
  TOMATE:'🍅', BUCH:'📖', KATZE:'🐱', HUND:'🐶', APFEL:'🍎', BANANE:'🍌', ROBOTER:'🤖', LAMPE:'💡', HASE:'🐰', HOSE:'👖',
  MUND:'👄', SCHUH:'👟', MEER:'🌊', SPIEGEL:'🪞', TANNE:'🌲', KANNE:'🫖', BEIN:'🦵', STEIN:'🪨', GLOCKE:'🔔', SOCKE:'🧦',
  MÜCKE:'🦟', BRÜCKE:'🌉', TATZE:'🐾', SCHNEEMANN:'⛄', REGENBOGEN:'🌈', LATERNE:'🏮', EULE:'🦉', BIENE:'🐝', PINGUIN:'🐧',
  ZEBRA:'🦓', OHR:'👂', UHU:'🦉', DINO:'🦕', GESCHENK:'🎁', KUCHEN:'🍰', ZUG:'🚂', SOFA:'🛋️', ROLLER:'🛴', NUDEL:'🍝',
};
const REIME = [['MAUS','HAUS'],['HUND','MUND'],['HASE','NASE'],['ROSE','HOSE'],['KUH','SCHUH'],['BÄR','MEER'],['IGEL','SPIEGEL'],
  ['TANNE','KANNE'],['BEIN','STEIN'],['GLOCKE','SOCKE'],['MÜCKE','BRÜCKE'],['KATZE','TATZE']];
BW.KAROTTE = '🥕';
const SILBENW = { 1:['MOND','BÄR','EIS','WOLF','STERN','HUND','BALL','FISCH','HAUS','ZUG'],
  2:['HONIG','NASE','SONNE','APFEL','KATZE','EULE','BIENE','IGEL','ESEL','SOCKE','NUDEL','SCHNEEMANN'],
  3:['LATERNE','TOMATE','BANANE','ROBOTER','PINGUIN','KAROTTE'], 4:['REGENBOGEN'] };
const SILBENT = { HONIG:'Ho-nig', NASE:'Na-se', SONNE:'Son-ne', APFEL:'Ap-fel', KATZE:'Kat-ze', EULE:'Eu-le', BIENE:'Bie-ne', IGEL:'I-gel', ESEL:'E-sel',
  SOCKE:'So-cke', NUDEL:'Nu-del', SCHNEEMANN:'Schnee-mann', LATERNE:'La-ter-ne', TOMATE:'To-ma-te', BANANE:'Ba-na-ne', ROBOTER:'Ro-bo-ter',
  PINGUIN:'Pin-gu-in', KAROTTE:'Ka-rot-te', REGENBOGEN:'Re-gen-bo-gen' };
const LOB = ['Super!','Toll gemacht!','Ja, genau!','Wunderbar!','Richtig!','Du bist ja ein Rätselprofi!'];
const NOCHMAL = ['Hmm, probier nochmal!','Fast! Schau nochmal genau.','Noch ein Versuch!'];
const GEFUEHLE = [['😊','fröhlich'],['😨','ängstlich'],['😠','wütend'],['😢','traurig']];
const WISSEN = {
  eule: 'Wusstest du? Eulen hören so gut, dass sie eine Maus sogar unter dem Schnee finden. Und fliegen können sie ganz leise.',
  eichhoernchen: 'Wusstest du? Eichhörnchen verstecken im Herbst ganz viele Nüsse. Manche vergessen sie. Und aus den vergessenen Nüssen wachsen neue Bäume!',
  bienen: 'Wusstest du? Im Winter kuscheln sich die Bienen zu einer dicken Kugel zusammen. Sie zittern mit den Flügeln, und davon wird es warm.',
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
  Object.values(WISSEN).forEach(x => t.add(x));
  GEFUEHLE.forEach(([, g]) => t.add(sprechW(g.toUpperCase())));
  Object.values(FARBNAME).forEach(f => t.add(f));
  ['Wie viele Silben hat das Wort? Tipp für jede Silbe einmal auf die Trommel!',
   'Was kommt als Nächstes? Tipp auf die richtige Farbe!', 'Welches Wort passt zum Bild?', 'Wie viele Sterne sind das?',
   'Hmm, schau mal genau. Flöckchens Ohren sind ganz flach, und es zittert ein bisschen.',
   'Ja! Flöckchen hat ein bisschen Angst. Das ist ganz normal. Weißt du, was hilft? Ganz tief atmen. Atme mit Flöckchen!',
   'Einatmen …', 'Ausatmen …', 'Jetzt ist Flöckchen mutig.',
   'Fahr mit dem Finger den sicheren Weg zum Fisch! Bleib auf dem hellen Eis.', 'Knacks! Da ist das Eis zu dünn. Nochmal ab hier!',
   'Sternenpost! Ein Brief vom kleinen Stern.', 'Liebes Flöckchen, ich hab ein Rätsel für dich und deine Freundin!', 'Noch ein Rätsel?',
   'Ein neuer Sticker für dein Sternenbuch!', 'Dein Sternenbuch'].forEach(x => t.add(x));
  return [...t];
}
if (typeof module !== 'undefined') module.exports = { lernTexte };
