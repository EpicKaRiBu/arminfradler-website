'use strict';
// „Weißt du noch?“: Der kleine Stern fragt nach, was Flöckchen erlebt hat.
// Abrufen statt nochmal hören (Testing-Effekt). Fragen, die schiefgingen, kommen früher wieder.
// Dazu der Sternenprofi-Modus: alle Spiele starten schwerer, mehr Fragen, Antworten nur als Wörter.

const ERINNER = [
  { id: 'fisch', wenn: S => S.farben.has('blau'), frage: 'Welche Farbe hatte der Fisch?', richtig: 'BLAU', falsch: ['ROT', 'GELB'], farbe: true },
  { id: 'gruen', wenn: S => S.farben.has('gruen'), frage: 'Wer hatte die grüne Farbe?', richtig: 'EICHHÖRNCHEN', falsch: ['BÄR', 'FISCH'] },
  { id: 'schnupfen', wenn: S => S.farben.has('rot'), frage: 'Wer hatte Schnupfen?', richtig: 'MOND', falsch: ['EULE', 'BÄR'] },
  { id: 'gelb', wenn: S => S.farben.has('gelb'), frage: 'Wer hat die gelbe Farbe gehütet?', richtig: 'BIENE', falsch: ['MOND', 'FISCH'] },
  { id: 'lila', wenn: S => S.farben.has('lila'), frage: 'Wer hat auf der lila Schleife geschlafen?', richtig: 'BÄR', falsch: ['EULE', 'BIENE'] },
  { id: 'laterne', wenn: S => S.dinge.has('laterne'), frage: 'Wer hat Flöckchen die Laterne geschenkt?', richtig: 'EULE', falsch: ['BIENE', 'BÄR'] },
  { id: 'nuesse', wenn: S => S.gesehen.has('eichhoernchen'), frage: 'Wie viele Nüsse hatte das Eichhörnchen?', richtig: '5', falsch: ['4', '6'], zahl: true },
  { id: 'stufen', wenn: S => S.gesehen.has('mond'), frage: 'Wie viele Stufen waren es hinauf zum Mond?', richtig: '7', falsch: ['5', '9'], zahl: true },
  { id: 'reim', wenn: S => S.dinge.has('laterne'), frage: 'Die Eule liebt Reime. Was reimt sich auf Maus?', richtig: 'HAUS', falsch: ['HUT', 'BALL'] },
  { id: 'honig', wenn: S => S.farben.has('rot'), frage: 'Was hat dem Mond gegen den Schnupfen geholfen?', richtig: 'HONIG', falsch: ['EIS', 'NUSS'] },
  { id: 'blasen', wenn: S => S.farben.has('blau'), frage: 'Wer wohnt unter dem Eis?', richtig: 'FISCH', falsch: ['IGEL', 'MAUS'] },
  { id: 'schal', wenn: S => S.dinge.has('schal'), frage: 'Was hat der Mond Flöckchen geschenkt?', richtig: 'SCHAL', falsch: ['HUT', 'SOCKE'] },
];
const ERINNER_ICON = { EICHHÖRNCHEN: '🐿️', BÄR: '🐻', FISCH: '🐟', MOND: '🌙', EULE: '🦉', BIENE: '🐝', HONIG: '🍯', EIS: '🧊', NUSS: '🌰', HAUS: '🏠', HUT: '🎩', BALL: '⚽', IGEL: '🦔', MAUS: '🐭', SCHAL: '🧣', SOCKE: '🧦' };
const ERINNER_SAETZE = ['Weißt du noch?', 'Ich hab eine Frage an dich!', 'Mal sehen, ob du dich erinnerst!'];

function erinnerFragen(anzahl) {
  const E = S.erinner = S.erinner || {}; // id → { n: gefragt, ok: richtig in Folge, zuletzt: Besuchszähler }
  const jetzt = S.erinnerRunde || 0;
  const offen = ERINNER.filter(q => q.wenn(S)).map(q => { const e = E[q.id] || { n: 0, ok: 0, zuletzt: -9 };
    // fällig: neu, falsch beantwortet, oder lange nicht gefragt (Abstand wächst mit jedem Treffer)
    const abstand = [0, 1, 3, 6, 12][Math.min(4, e.ok)]; return { q, faellig: jetzt - e.zuletzt >= abstand, gewicht: (e.ok === 0 ? 2 : 0) + Math.random() }; })
    .filter(x => x.faellig).sort((a, b) => b.gewicht - a.gewicht);
  return offen.slice(0, anzahl).map(x => x.q);
}

async function weisstDuNoch(tok, anlass) {
  if (tok !== laeuft) return;
  S.erinnerRunde = (S.erinnerRunde || 0) + 1; sichern();
  const fragen = erinnerFragen(S.profi ? 3 : 2); if (!fragen.length) return;
  const e = $('#ebene'); const box = el('div', 'erinnerbox'); e.append(box);
  box.innerHTML = '<div class="eb-kopf">⭐ Weißt du noch?</div><div class="eb-frage"></div><div class="eb-wahl"></div><button class="knopf klein eb-spaeter">Später</button>';
  let abbruch = false; box.querySelector('.eb-spaeter').onclick = () => { abbruch = true; box.remove(); verstummen(); };
  klang.kicher?.(); await sag(zufall(ERINNER_SAETZE), null, { immer: true });
  for (const q of fragen) {
    if (abbruch || tok !== laeuft) return;
    const E = S.erinner[q.id] = S.erinner[q.id] || { n: 0, ok: 0, zuletzt: -9 };
    box.querySelector('.eb-frage').textContent = q.frage;
    const wahl = box.querySelector('.eb-wahl'); wahl.innerHTML = '';
    mischen([q.richtig, ...q.falsch]).forEach(w => {
      const k = el('button', 'erinnerk'); k.dataset.wort = w;
      if (q.farbe) { const f = Object.values(FARBEN).find(f => f.wort === w); k.innerHTML = `<i style="background:${f?.hex || '#fff'}"></i>`; k.append(lesewort(w)); }
      else if (q.zahl) k.innerHTML = `<b class="ek-zahl">${w}</b>`;
      else { if (!S.profi && ERINNER_ICON[w]) k.innerHTML = `<span class="ek-ic">${ERINNER_ICON[w]}</span>`; k.append(lesewort(w)); }
      wahl.append(k);
    });
    await sag(q.frage, null, { immer: true }); if (abbruch || tok !== laeuft) return;
    const fehler = await waehle(wahl, k => k.dataset.wort === q.richtig, tok, { vorlesen: true });
    if (abbruch || tok !== laeuft) return;
    E.n++; E.zuletzt = S.erinnerRunde; E.ok = fehler ? 0 : E.ok + 1;
    if (!fehler) { S.erinnerSterne = (S.erinnerSterne || 0) + 1; erinnerStern(); }
    sichern();
  }
  if (!abbruch) { await lob(); box.remove(); }
}
// Jede richtige Erinnerung lässt einen Stern am Himmel aufleuchten
function erinnerStern() {
  const x = 15 + Math.random() * 70, y = 6 + Math.random() * 18;
  funken(x, y, 50, '#fff3c4', 1.4); klang.stern();
  meldung(`✨ Erinnerungsstern Nummer ${S.erinnerSterne}!`, 2200);
}

// Einhängen: beim Zurückkommen auf die Karte (nach mindestens 2 Orten) und beim Gute-Nacht-Bild
const _geheZuErinnern = geheZu;
geheZu = async function (id) {
  const r = _geheZuErinnern(id);
  if (id === 'karte' || id === 'gutenacht') {
    const tok = laeuft; S.orteSeitFrage = (S.orteSeitFrage || 0);
    const reif = id === 'gutenacht' || S.orteSeitFrage >= 2;
    if (reif) setTimeout(async () => { if (tok !== laeuft || $('#buehne').classList.contains('spielt') || $('#ebene .erinnerbox')) return;
      S.orteSeitFrage = 0; sichern(); await weisstDuNoch(tok, id); }, id === 'karte' ? 3500 : 9000);
  } else if (!['brief', 'hatschi'].includes(id)) { S.orteSeitFrage = (S.orteSeitFrage || 0) + (SZENEN[id]?.ort ? 1 : 0); }
  return r;
};

// ---------- Sternenprofi ----------
const _niveauVorher = niveau;
niveau = function (f) { return Math.max(_niveauVorher(f), S.profi ? 3 : 1); };
(() => {
  const z = $('#stimme').parentElement; const k = el('button', 'knopf klein', '⭐ Sternenprofi'); k.id = 'profi'; z.append(k);
  const auf = () => { k.classList.toggle('an', !!S.profi); k.textContent = S.profi ? '⭐ Sternenprofi an' : '⭐ Sternenprofi aus'; };
  k.onclick = () => { S.profi = !S.profi; sichern(); auf(); meldung(S.profi ? '⭐ Sternenprofi: mehr zählen, rechnen und selbst lesen!' : 'Sternenprofi aus', 2600); };
  auf(); addEventListener('click', ev => { if (ev.target.closest('#menue')) setTimeout(auf, 50); }, true);
})();
