'use strict';
// =====================================================================
// Tiefe: Was das Kind wirklich kann, wird gefordert.
// - Ein Können je Strang (lesen, rechnen, merken), Stufe 1–3, Start auf 2.
//   Zwei Szenen ohne Hilfe: eine Stufe höher. Zwei Szenen mit viel Hilfe: eine tiefer. Nichts davon wird angezeigt.
// - Hilfe-Treppe statt Lösungsleuchten: Falsches verschwindet, nach zwei Fehlern bleiben zwei Karten, nach drei zeigt es der Stern.
// - Jede Lernszene ist eine kleine Kette (Aufwärmen, Aufgabe, freiwillige Sternaufgabe).
// - Neue Spiele: Wörter bauen, Topf-Wörter finden, Sätze bauen und lesen, Lesebefehle, Rechengeschichten, Merkreihen,
//   Laute tauschen, Laut-Detektiv, Silbenpuzzle, Zahlentreppe mit Lücken, Rezept, Countdown, Sternbild verbinden.
// =====================================================================

Object.assign(BW, { PILZ: '🍄', HAND: '✋', KÖNIG: '🤴' });
// Test-Haken: window._zeig() liefert das Element, das jetzt richtig wäre (nur für automatische Tests)
window._zeig = () => null;
const STRANG = { reim: 'lesen', silben: 'lesen', anlaut: 'lesen', wort: 'lesen', legen: 'lesen', bauen: 'lesen', satzbau: 'lesen', lies: 'lesen', laut: 'lesen', finde: 'lesen',
  zahl: 'rechnen', rechnen: 'rechnen', klettern: 'rechnen', treppe: 'rechnen', countdown: 'rechnen', verbinden: 'rechnen', rezept: 'rechnen',
  muster: 'merken', merk: 'merken', labyrinth: 'merken', erinnern: 'merken' };
function koennen(st) { S.koennen = S.koennen || { lesen: S.stufe || 2, rechnen: 2, merken: 2 }; return S.koennen[st] ?? 2; }
function stufe(st) { return Math.max(1, Math.min(3, koennen(st) + (S.profi ? 1 : 0))); }
// alte Spiele kennen Niveau 1–4: Stufe 3 + Sternenprofi = 4
niveau = function (f) { const st = STRANG[f] || 'lesen'; return Math.max(1, Math.min(4, koennen(st) + (S.profi ? 1 : 0))); };
let bilanz = {};
anpassen = function (f, fehler) { const st = STRANG[f] || 'lesen'; const b = bilanz[st] = bilanz[st] || { runden: 0, fehler: 0 }; b.runden++; b.fehler += Math.min(3, fehler || 0); };
function bilanzZiehen() {
  S.saubere = S.saubere || {}; S.schwere = S.schwere || {};
  for (const [st, b] of Object.entries(bilanz)) {
    if (!b.runden) continue; const k = koennen(st);
    if (b.fehler === 0) { S.saubere[st] = (S.saubere[st] || 0) + 1; S.schwere[st] = 0; if (S.saubere[st] >= 2) { S.koennen[st] = Math.min(3, k + 1); S.saubere[st] = 0; } }
    else if (b.fehler >= 2 * Math.max(1, b.runden / 2)) { S.schwere[st] = (S.schwere[st] || 0) + 1; S.saubere[st] = 0; if (S.schwere[st] >= 2) { S.koennen[st] = Math.max(1, k - 1); S.schwere[st] = 0; } }
    else S.saubere[st] = 0;
  }
  bilanz = {}; S.stufe = koennen('lesen'); sichern();
}
{ const _g = geheZu; geheZu = function (id) { bilanzZiehen(); return _g(id); }; }
// Menü „Buchstaben / Erste Wörter / Ich lese selbst“ setzt den Lese-Strang
document.querySelectorAll('[data-stufe]').forEach(b => b.addEventListener('click', () => { koennen('lesen'); S.koennen.lesen = +b.dataset.stufe; sichern(); }));

// ---------- Hilfe-Treppe ----------
const leuchte = k => k?.animate([{ boxShadow: '0 0 0 0 #fff0' }, { boxShadow: '0 0 0 .2em #fff, 0 0 40px #fff' }, { boxShadow: '0 0 0 0 #fff0' }], { duration: 1400, iterations: 2 });
waehle = function (reihe, richtigFn, tok, { vorlesen = true, ersteHilfe } = {}) {
  let hilfeT; const hilfe = () => { clearTimeout(hilfeT); hilfeT = setTimeout(() => { if (tok !== laeuft || !reihe.isConnected) return; leuchte([...reihe.children].find(richtigFn)); }, 20000); };
  hilfe(); window._zeig = () => [...reihe.children].find(k => !k.classList.contains('raus') && richtigFn(k));
  return new Promise(res => { let fehler = 0; reihe.addEventListener('click', hilfe);
    [...reihe.children].forEach(k => k.onclick = async () => {
      if (tok !== laeuft || k.classList.contains('raus')) return;
      if (vorlesen && k.dataset.wort) sag(sprechW(k.dataset.wort), null, { immer: true });
      if (richtigFn(k)) { clearTimeout(hilfeT); klang.ja(); const r = k.getBoundingClientRect(), b = B(); funken((r.left + r.width / 2 - b.left) / b.width * 100, (r.top - b.top) / b.height * 100, 40);
        k.animate([{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], 500); await warte(800); res(fehler); return; }
      klang.nein(); fehler++; k.classList.add('falsch', 'raus'); if (k.dataset.lustig) lustig(k, k.dataset.lustig);
      await warte(450); if (tok !== laeuft) return;
      if (fehler === 1) { if (ersteHilfe) await ersteHilfe(); else nochmalSag(); }
      else if (fehler === 2) { [...reihe.children].filter(x => !x.classList.contains('raus') && !richtigFn(x)).slice(1).forEach(x => x.classList.add('falsch', 'raus')); nochmalSag(); }
      else { leuchte([...reihe.children].find(richtigFn)); sag('Schau, der kleine Stern zeigt es dir.', null, { immer: true }); }
    }); });
};
// Wenn ein falscher Topf aufgeht, fliegt etwas Lustiges heraus
function lustig(k, ic) { const r = k.getBoundingClientRect(), b = B(); const d = el('div', 'lustig', ic); d.style.left = ((r.left + r.width / 2 - b.left) / b.width * 100) + '%'; d.style.top = ((r.top - b.top) / b.height * 100) + '%'; $('#ebene').append(d); klang.kicher?.(); setTimeout(() => d.remove(), 1500); }
// weniger Lob: zwischen den Runden nur ein Ton, Lob am Ende
runden = async function (format, n, eine, tok) {
  let gesamt = 0;
  for (let i = 0; i < n; i++) { if (tok !== laeuft) return false; $('#ebene').innerHTML = '';
    const f = await eine(niveau(format), i); if (f === false) return false; gesamt += f; anpassen(format, f);
    if (tok !== laeuft) return false; if (i < n - 1) { klang.stern(); await warte(500); } }
  return gesamt;
};

// ---------- Bausteine ----------
const sp1 = w => sprechW(w);
// Satz für die Stimme: klein, aber Nomen groß (sonst liest die Stimme falsch betont)
const NOMEN = new Set(['MOND','HONIG','HIMMEL','STERN','BÄR','FISCH','EULE','LATERNE','HUNGER','NUSS','LIED','WITZ','LICHT','HAUS','MAUS','BIENE','KÖNIGIN','ZETTEL','TEE']);
const satzS = z => z.split(' ').map((w, i) => { const r = w.replace(/[.!?,]/g, ''); const t = (i === 0 || NOMEN.has(r)) ? r.charAt(0) + r.slice(1).toLowerCase() : r.toLowerCase(); return t + w.slice(r.length); }).join(' ');
const LAUT = { M: 'Mmm', N: 'Nnn', L: 'Lll', R: 'Rrr', S: 'Sss', F: 'Fff', W: 'Www', SCH: 'Schsch', CH: 'Chch', A: 'Aa', E: 'Ee', I: 'Ii', O: 'Oo', U: 'Uu', Ä: 'Ää', Ö: 'Öö', Ü: 'Üü', EI: 'Ei', AU: 'Au', EU: 'Eu', IE: 'Ii' };
const lautVon = z => LAUT[z] || z;
function ohr(fn, cls = '') { const o = el('button', 'ohr ' + cls, '🔊'); o.setAttribute('aria-label', 'Vorlesen'); o.onclick = e => { e.stopPropagation(); klang.tipp(); fn(); }; return o; }
function satzSchild(satz, cls = '') {
  const s = el('div', 'schild satz ' + cls); satz.split(' ').forEach((w, k) => { if (k) s.append(' '); const rein = w.replace(/[.!?,]/g, ''); s.append(lesewort(rein)); if (rein !== w) s.append(w.slice(rein.length)); });
  return s;
}
const satzVorlesen = (satz, schild) => sag(satzS(satz), schild ? [...schild.querySelectorAll('.bu > *')] : null, { immer: true });
// Wort in Plättchen zerlegen: EI, AU, EU, SCH, CH bleiben zusammen
function plaettchen(w) { const t = []; for (let i = 0; i < w.length;) { const r = w.slice(i); const m = r.match(/^(SCH|CH|EI|AU|EU|ÄU|IE|CK)/); const z = m ? m[1] : w[i]; t.push(z); i += z.length; } return t; }
function frageAn(t) { const f = frageZeigen(t); return f; }
async function frageSag(t, extra) { const f = frageAn(t); f.append(ohr(() => sag(t, null, { immer: true }))); await sag(t, null, { immer: true }); return f; }
function zahlTasten(max, von = 1) {
  const box = el('div', 'zahltasten'); for (let z = von; z <= max; z++) { const k = el('button', 'ztaste', z); k.dataset.z = z; box.append(k); } const n = max - von + 1; box.style.gridTemplateColumns = `repeat(${n <= 12 ? n : Math.ceil(n / 2)}, calc(var(--h)*${n > 12 ? .075 : .085}))`; return box;
}
function zehnerfeld(n, ding, plaetze = Math.max(10, Math.ceil(n / 10) * 10)) {
  const f = el('div', 'zehnerfeld'); for (let blk = 0; blk < plaetze / 10; blk++) { const b = el('div', 'zf-block'); for (let i = 0; i < 10; i++) { const c = el('span', 'zf'); if (blk * 10 + i < n) c.textContent = ding; b.append(c); } f.append(b); }
  return f;
}
function feldSetzen(f, n, ding) { [...f.querySelectorAll('.zf')].forEach((c, i) => { const soll = i < n ? ding : ''; if (c.textContent !== soll) { c.textContent = soll; c.animate([{ scale: .3 }, { scale: 1.2 }, { scale: 1 }], 350); } }); }

// =====================================================================
// Neue Spiele
// =====================================================================
Object.assign(SPIELE, {
  // Kette: mehrere Schritte in einer Szene, dazu eine freiwillige Sternaufgabe
  async kette(sp, tok, sz) {
    const def = KETTEN[sp.szene](S); let gesamt = 0;
    for (const schritt of def.schritte) {
      if (tok !== laeuft) return false; $('#ebene').innerHTML = ''; $('#ebene').classList.toggle('dimm', !OHNE_DIMM.includes(schritt.typ));
      if (schritt.vorher) { await sag(schritt.vorher, null, { immer: true }); if (tok !== laeuft) return false; }
      const f = await SPIELE[schritt.typ](schritt, tok, sz); if (f === false) return false;
      if (typeof f === 'number') { gesamt += f; anpassen(schritt.strang || schritt.typ, f); }
    }
    if (def.stern && tok === laeuft) {
      $('#ebene').innerHTML = '';
      const ja = await sternFrage(tok); if (ja === false) return false;
      if (ja) { $('#ebene').innerHTML = ''; $('#ebene').classList.toggle('dimm', !OHNE_DIMM.includes(def.stern.typ)); if (def.stern.vorher) await sag(def.stern.vorher, null, { immer: true });
        const f = await SPIELE[def.stern.typ](def.stern, tok, sz); if (f === false) return false;
        if (typeof f === 'number') anpassen(def.stern.strang || def.stern.typ, f);
        S.sternaufgaben = (S.sternaufgaben || 0) + 1; sichern(); klang.wunsch?.(); funken(50, 40, 90, '#ffd27a', 1.8); meldung(`⭐ Sternaufgabe geschafft! Schon ${S.sternaufgaben}.`, 3000); await warte(900); }
    }
    $('#ebene').innerHTML = ''; $('#ebene').classList.remove('dimm');
    if (def.lob) await sag(def.lob, null, { immer: true });
  },

  // Topf-Wörter: gesprochenes Wort unter ähnlichen Wörtern finden (oder S1: Wort lesen und Bild wählen)
  async finde(sp, tok) {
    const e = $('#ebene');
    if (sp.bilder) { // Stufe 1: Wort steht da, Bild wählen
      const schild = el('div', 'schild'); schild.append(lesewort(sp.wort)); e.append(schild);
      const reihe = el('div', 'bildwahl'); mischen(sp.bilder).forEach(w => reihe.append(bildKarte(w))); e.append(reihe);
      await frageSag(sp.frage || 'Was steht da? Tipp auf das richtige Bild!');
      return waehle(reihe, k => k.dataset.wort === sp.wort, tok, { vorlesen: false, ersteHilfe: () => sag(sprechW(sp.wort) + '. ' + (SILBEN[sp.wort] || sp.wort).split('-').map(sprechW).join(' – '), [...schild.querySelectorAll('.bu > *')], { immer: true }) });
    }
    const reihe = el('div', 'bildwahl topfreihe'); mischen([sp.wort, ...sp.optionen]).forEach(w => { const k = el('button', 'topf'); k.append(lesewort(w)); k.dataset.wort = w; if (BW[w]) k.dataset.lustig = BW[w]; reihe.append(k); });
    e.append(reihe);
    const frage = sp.frage; await frageSag(frage);
    return waehle(reihe, k => k.dataset.wort === sp.wort, tok, { vorlesen: false, ersteHilfe: () => sag(sp.hilfe || `Hör genau: ${sp1(sp.wort)}. ${(SILBEN[sp.wort] || sp.wort).split('-').map(sprechW).join(' – ')}.`, null, { immer: true }) });
  },

  // Wort bauen aus Buchstaben- oder Silbenplättchen
  async bauen(sp, tok) {
    const e = $('#ebene'); const teile = sp.teile === 'silben' ? (SILBEN[sp.wort] || SILBENT[sp.wort]?.toUpperCase() || sp.wort).split('-') : plaettchen(sp.wort);
    const oben = el('div', 'schild bauoben'); if (sp.bild !== false && BW[sp.wort]) oben.append(el('span', 'bauemoji', BW[sp.wort])); if (sp.farbe) oben.style.color = sp.farbe;
    oben.append(ohr(() => sag(sp1(sp.wort), null, { immer: true }))); e.append(oben);
    const zeile = el('div', 'legezeile'); teile.forEach(t => { const f = el('span', 'feld' + (sp.teile === 'silben' ? ' breit' : '')); if (sp.vorlage) f.dataset.v = t; zeile.append(f); }); e.append(zeile);
    const steine = el('div', 'legesteine'); mischen([...teile, ...(sp.stoer || [])]).forEach(z => { const k = el('button', 'taste' + (z.length > 1 ? ' breit' : ''), z); k.dataset.z = z; steine.append(k); }); e.append(steine);
    await frageSag(sp.frage || (sp.vorlage ? 'Bau das Wort mit den Plättchen!' : `Bau das Wort ${sp1(sp.wort)}!`));
    if (sp.vorlage) await sag(sp1(sp.wort), null, { immer: true });
    let pos = 0, fehler = 0; window._zeig = () => [...steine.children].find(x => !x.disabled && x.dataset.z === teile[pos]);
    await new Promise(res => [...steine.children].forEach(k => k.onclick = () => {
      if (k.disabled || tok !== laeuft) return;
      sag(sp.teile === 'silben' ? sp1(k.dataset.z) : lautVon(k.dataset.z), null, { immer: true });
      if (k.dataset.z === teile[pos]) { klang.hops(pos * 2); const f = zeile.children[pos]; f.textContent = k.dataset.z; f.classList.add('voll'); if (sp.farbe) f.style.color = sp.farbe; k.disabled = true; k.classList.add('benutzt'); pos++;
        if (pos === teile.length) { klang.ja(); funken(50, 45, 50, sp.farbe || '#ffd27a'); setTimeout(res, 600); } }
      else { fehler++; klang.nein(); k.animate([{ translate: '0' }, { translate: '-8px' }, { translate: '8px' }, { translate: '0' }], 300);
        if (fehler >= 2) leuchte([...steine.children].find(x => !x.disabled && x.dataset.z === teile[pos])); }
    }));
    if (tok !== laeuft) return false;
    const fertig = el('div', 'schild bauwort'); fertig.append(lesewort(sp.wort)); zeile.replaceWith(fertig); if (sp.farbe) fertig.style.color = sp.farbe;
    await sag(sp1(sp.wort) + '!', [...fertig.querySelectorAll('.bu > *')], { immer: true }); await warte(300);
    return fehler > 2 ? 2 : fehler ? 1 : 0;
  },

  // Satz aus Wortkarten bauen
  async satzbau(sp, tok) {
    const e = $('#ebene'); const woerter = sp.satz.replace(/[.!?]/g, '').split(' ');
    const zeile = el('div', 'satzzeile'); woerter.forEach(() => zeile.append(el('span', 'wortfeld'))); e.append(zeile);
    const karten = el('div', 'legesteine satzkarten'); mischen([...woerter, ...(sp.stoer || [])]).forEach(w => { const k = el('button', 'wortk'); k.append(lesewort(w)); k.dataset.w = w; karten.append(k); }); e.append(karten);
    await frageSag(sp.frage || 'Bring die Wörter in die richtige Reihenfolge!');
    let pos = 0, fehler = 0; window._zeig = () => [...karten.children].find(x => !x.disabled && x.dataset.w === woerter[pos]);
    await new Promise(res => [...karten.children].forEach(k => k.onclick = () => {
      if (k.disabled || tok !== laeuft) return; sag(sp1(k.dataset.w), null, { immer: true });
      if (k.dataset.w === woerter[pos]) { const f = zeile.children[pos]; f.append(lesewort(k.dataset.w)); f.classList.add('voll'); k.disabled = true; k.classList.add('benutzt'); klang.hops(pos * 2); pos++;
        if (pos === woerter.length) { klang.ja(); setTimeout(res, 500); } }
      else { fehler++; klang.nein(); k.animate([{ translate: '0' }, { translate: '-8px' }, { translate: '8px' }, { translate: '0' }], 300); if (fehler >= 2) leuchte([...karten.children].find(x => !x.disabled && x.dataset.w === woerter[pos])); }
    }));
    if (tok !== laeuft) return false;
    await sag(sp.sprich || satzS(sp.satz), [...zeile.querySelectorAll('.bu > *')], { immer: true });
    return fehler > 2 ? 2 : fehler ? 1 : 0;
  },

  // Lesebefehl: Satz lesen und im Bild handeln
  async liesTu(sp, tok) {
    const e = $('#ebene'); const schild = satzSchild(sp.satz, 'lesebefehl'); schild.append(ohr(() => { S._ohr = true; satzVorlesen(sp.satz, schild); })); e.append(schild);
    const [x, y, r] = sp.ziel; const z = el('button', 'lesziel'); z.style.left = x + '%'; z.style.top = y + '%'; z.style.width = (r * 2) + '%'; e.append(z);
    if (sp.frage) await frageSag(sp.frage); else { const f = frageAn('Lies und mach es!'); }
    let n = 0, fehler = 0; S._ohr = false; window._zeig = () => z;
    await new Promise(res => {
      z.onclick = ev => { ev.stopPropagation(); if (tok !== laeuft) return; n++; klang.hops(n * 2); funken(x, y, 18); z.animate([{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], 300); if (n >= (sp.mal || 1)) setTimeout(res, 500); };
      e.onclick = ev => { if (ev.target === z || ev.target.closest('.schild, .frage')) return; fehler++; klang.tipp();
        if (fehler === 2) { sag('Hmm? Lies nochmal genau.', null, { immer: true }); leuchte(schild.querySelector('.ohr')); }
        if (fehler === 4) { satzVorlesen(sp.satz, schild); } };
    });
    e.onclick = null; if (tok !== laeuft) return false;
    if (sp.kalibrieren && !S._ohr && fehler === 0) { koennen('lesen'); S.koennen.lesen = Math.max(S.koennen.lesen, 3); S.stufe = 3; sichern(); }
    return S._ohr ? 1 : fehler > 2 ? 1 : 0;
  },

  // Zettel lesen und Frage beantworten
  async lesefrage(sp, tok) {
    const e = $('#ebene'); const schild = satzSchild(sp.satz, 'zettel'); schild.append(ohr(() => satzVorlesen(sp.satz, schild))); e.append(schild);
    const reihe = el('div', 'bildwahl'); reihe.style.top = '68%'; mischen([sp.richtig, ...sp.falsch]).forEach(w => { const k = el('button', 'wortk'); k.append(lesewort(w)); k.dataset.wort = w; reihe.append(k); }); e.append(reihe);
    await frageSag(sp.frage);
    return waehle(reihe, k => k.dataset.wort === sp.richtig, tok, { vorlesen: false, ersteHilfe: () => satzVorlesen(sp.satz, schild) });
  },

  // Rechengeschichte im Zehnerfeld, Antwort über Zahlentasten
  async rechnen(sp, tok) {
    const e = $('#ebene'); let n = sp.start || 0; const max = sp.max || 10;
    const feld = zehnerfeld(n, sp.ding, Math.max(10, Math.ceil(Math.max(max, ...(sp.schritte || []).map(() => 0), n) / 10) * 10)); e.append(feld);
    for (const s of sp.schritte || []) { if (tok !== laeuft) return false;
      await sag(s.text, null, { immer: true }); if (tok !== laeuft) return false;
      const ziel = n + s.n; for (let k = 0; k < Math.abs(s.n); k++) { n += Math.sign(s.n); feldSetzen(feld, n, sp.ding); s.n > 0 ? klang.hops(k) : klang.plopp?.(); await warte(380); } n = ziel; await warte(400); }
    if (sp.verdeckt) feld.classList.add('verdeckt');
    const tasten = zahlTasten(max, sp.null ? 0 : 1); e.append(tasten);
    await frageSag(sp.frage);
    let fehler = 0; window._zeig = () => tasten.querySelector(`[data-z="${sp.antwort}"]`);
    const ok = await new Promise(res => [...tasten.children].forEach(k => k.onclick = async () => { if (tok !== laeuft) return res(false);
      if (+k.dataset.z === sp.antwort) { klang.ja(); k.classList.add('richtig'); feld.classList.remove('verdeckt'); funken(50, 40, 40); await sag(String(sp.antwort) + '!', null, { immer: true }); res(true); return; }
      fehler++; klang.nein(); k.classList.add('falsch'); setTimeout(() => k.classList.remove('falsch'), 600);
      if (fehler === 1) { feld.classList.remove('verdeckt'); sag('Schau ins Feld und zähl nach!', null, { immer: true }); }
      else if (fehler === 2) { feld.classList.remove('verdeckt'); const ds = [...feld.querySelectorAll('.zf')].filter(c => c.textContent); for (let i = 0; i < ds.length; i++) { ds[i].animate([{ scale: 1 }, { scale: 1.5 }, { scale: 1 }], 380); sag(String(i + 1), null, { immer: true }); await warte(650); } }
      else leuchte(tasten.querySelector(`[data-z="${sp.antwort}"]`));
    }));
    if (!ok || tok !== laeuft) return false; await warte(400);
    return fehler > 2 ? 2 : fehler;
  },

  // Dinge im Bild finden, im Zehnerfeld sammeln, dann (optional) Rechnung
  async sammeln(sp, tok, sz) {
    const e = $('#ebene'); const plaetze = [...pos(sz.bild, 'verstecke', [])];
    while (plaetze.length < sp.n) plaetze.push([8 + Math.random() * 84, 24 + Math.random() * 46]);
    const feld = zehnerfeld(0, sp.ding, sp.n > 10 ? 20 : 10); feld.classList.add('klein'); e.append(feld);
    const h = hinweis(sp.hinweis || 'Finde sie alle!'); sag(sp.hinweis || 'Finde sie alle!', null, { immer: true });
    const wahl = mischen(plaetze).slice(0, sp.n); let gef = 0; window._zeig = () => e.querySelector('.ding-ziel:not(.weg)');
    await new Promise(res => wahl.forEach(([x, y]) => { const d = el('button', 'ding-ziel', sp.ding); d.style.left = x + '%'; d.style.top = y + '%';
      d.onclick = () => { if (d.classList.contains('weg')) return; d.classList.add('weg'); gef++; klang.hops(gef); funken(x, y, 14); feldSetzen(feld, gef, sp.ding); if (gef === sp.n) setTimeout(res, 500); };
      e.append(d); }));
    h.remove(); if (tok !== laeuft) return false;
    // keine Zahlen beim Finden: jetzt erst zählen
    const tasten = zahlTasten(sp.n > 10 ? 20 : 10); e.append(tasten);
    await frageSag(sp.frage || 'Wie viele sind es?');
    let fehler = 0; window._zeig = () => tasten.querySelector(`[data-z="${sp.n}"]`);
    const ok = await new Promise(res => [...tasten.children].forEach(k => k.onclick = async () => { if (tok !== laeuft) return res(false);
      if (+k.dataset.z === sp.n) { klang.ja(); k.classList.add('richtig'); res(true); return; }
      fehler++; klang.nein(); k.classList.add('falsch'); setTimeout(() => k.classList.remove('falsch'), 600);
      if (fehler === 1) sag(sp.n > 5 ? 'Tipp: Eine volle Reihe sind fünf.' : 'Zähl nochmal genau!', null, { immer: true });
      else { const ds = [...feld.querySelectorAll('.zf')].filter(c => c.textContent); for (let i = 0; i < ds.length; i++) { ds[i].animate([{ scale: 1 }, { scale: 1.5 }, { scale: 1 }], 380); sag(String(i + 1), null, { immer: true }); await warte(600); } }
    }));
    if (!ok || tok !== laeuft) return false; S.gezaehlt = S.gezaehlt || {}; S.gezaehlt[sp.merk || 'nuesse'] = sp.n; sichern(); await sag(String(sp.n) + '!', null, { immer: true });
    return fehler > 2 ? 2 : fehler;
  },

  // Merkreihe: hören, behalten, in der Reihenfolge antippen
  async merkreihe(sp, tok) {
    const e = $('#ebene'); await frageSag(sp.frage || 'Hör gut zu und merk dir die Reihenfolge!');
    if (sp.vorspielen !== false) { const h = hinweis('👂 Hör zu …'); h.style.top = '42%'; h.style.fontSize = '1.3em'; for (const w of sp.reihe) { if (tok !== laeuft) return false; await sag(sp1(w), null, { immer: true }); await warte(250); } h.remove(); }
    const reihe = el('div', 'bildwahl merk'); mischen([...new Set([...sp.reihe, ...(sp.stoer || [])])]).forEach(w => { const k = el('button', sp.art === 'farbe' ? 'farbwort' : 'wortk'); k.dataset.w = w;
      const f = Object.values(FARBEN).find(f => f.wort === w);
      if (sp.art === 'farbe') { if (sp.fleck !== false) k.style.setProperty('--f', f?.hex || '#fff'); else k.classList.add('ohnefleck'); if (sp.wort !== false) k.append(lesewort(w)); }
      else { if (sp.bild && BW[w]) k.append(el('span', 'ek-ic', BW[w])); k.append(lesewort(w)); }
      reihe.append(k); }); e.append(reihe);
    const leiste = el('div', 'merkleiste'); sp.reihe.forEach(() => leiste.append(el('i'))); e.append(leiste);
    let p = 0, fehler = 0; window._zeig = () => [...reihe.children].find(x => !x.disabled && (sp.beliebig ? sp.reihe.includes(x.dataset.w) : x.dataset.w === sp.reihe[p]));
    await new Promise(res => [...reihe.children].forEach(k => k.onclick = async () => { if (k.disabled || tok !== laeuft) return;
      if (sp.beliebig ? sp.reihe.includes(k.dataset.w) : k.dataset.w === sp.reihe[p]) { k.disabled = true; k.classList.add('benutzt'); leiste.children[p].classList.add('an'); const f = Object.values(FARBEN).find(f => f.wort === k.dataset.w); if (f) leiste.children[p].style.background = f.hex; klang.hops(p * 2); p++; if (p === sp.reihe.length) { klang.ja(); setTimeout(res, 500); } }
      else { fehler++; klang.nein(); k.animate([{ translate: '0' }, { translate: '-8px' }, { translate: '8px' }, { translate: '0' }], 300);
        if (fehler === 1) { sag('Hör nochmal!', null, { immer: true }); await warte(900); for (const w of sp.reihe.slice(p)) { await sag(sp1(w), null, { immer: true }); await warte(150); } }
        else leuchte([...reihe.children].find(x => !x.disabled && x.dataset.w === sp.reihe[p])); }
    }));
    if (tok !== laeuft) return false; return fehler > 2 ? 2 : fehler;
  },

  // Reim mit Wörtern: Bild oben, Wörter zur Wahl
  async reimwort(sp, tok) {
    let ges = 0;
    for (const [a, b, ...falsch] of sp.paare) { if (tok !== laeuft) return false; const e = $('#ebene'); e.innerHTML = '';
      const oben = el('div', 'schild'); oben.innerHTML = `<span style="font-size:1.3em">${BW[a]}</span>`; oben.append(ohr(() => sag(sp1(a), null, { immer: true }))); e.append(oben);
      const reihe = el('div', 'bildwahl'); mischen([b, ...falsch]).forEach(w => { const k = el('button', 'wortk'); k.append(lesewort(w)); k.dataset.wort = w; reihe.append(k); }); e.append(reihe);
      await frageSag(`Was reimt sich auf ${sp1(a)}?`);
      const f = await waehle(reihe, k => k.dataset.wort === b, tok, { vorlesen: false, ersteHilfe: () => sag(`${sp1(a)} … ${sp1(a).slice(1)} …`, null, { immer: true }) }); if (f === false) return false;
      ges += f; await sag(`${sp1(a)}, ${sp1(b)}!`, null, { immer: true }); }
    return ges > 2 ? 2 : ges;
  },

  // Laut tauschen: Aus HAUS wird MAUS
  async lauttausch(sp, tok) {
    let ges = 0;
    for (const [alt, neu, opts] of sp.runden) { if (tok !== laeuft) return false; const e = $('#ebene'); e.innerHTML = '';
      const i = [...alt].findIndex((c, k) => c !== neu[k]); const satz = `Aus ${sp1(alt)} wird ${sp1(neu)}. Welcher Buchstabe muss weg?`;
      const zeile = el('div', 'legezeile tausch'); [...alt].forEach((c, k) => { const f = el('button', 'feld voll', c); f.dataset.k = k; zeile.append(f); }); e.append(zeile);
      const bilder = el('div', 'tauschbilder', `<span>${BW[alt] || ''}</span><b>➜</b><span>${BW[neu] || ''}</span>`); e.append(bilder);
      await frageSag(satz);
      let fehler = 0; window._zeig = () => zeile.children[i];
      await new Promise(res => [...zeile.children].forEach(f => f.onclick = () => { if (tok !== laeuft) return;
        if (+f.dataset.k === i) { klang.plopp?.() || klang.tipp(); f.textContent = ''; f.classList.remove('voll'); f.classList.add('leer'); res(); }
        else { fehler++; klang.nein(); f.animate([{ translate: '0' }, { translate: '0 -6px' }, { translate: '0' }], 250); if (fehler === 2) leuchte(zeile.children[i]); } }));
      if (tok !== laeuft) return false;
      const reihe = el('div', 'legesteine'); mischen([neu[i], ...opts]).forEach(z => { const k = el('button', 'taste', z); k.dataset.z = z; k.dataset.wort = ''; reihe.append(k); }); e.append(reihe);
      await sag('Welcher kommt hinein?', null, { immer: true });
      [...reihe.children].forEach(k => k.addEventListener('click', () => sag(lautVon(k.dataset.z), null, { immer: true })));
      const f2 = await waehle(reihe, k => k.dataset.z === neu[i], tok, { vorlesen: false }); if (f2 === false) return false;
      zeile.children[i].textContent = neu[i]; zeile.children[i].classList.add('voll'); await sag(sp1(neu) + '!', null, { immer: true });
      ges += fehler + f2; }
    return ges > 2 ? 2 : ges;
  },

  // Laut-Detektiv: alle Bilder finden, die mit einem Laut anfangen
  async lautjagd(sp, tok) {
    const e = $('#ebene'); const reihe = el('div', 'bildwahl jagd'); mischen([...sp.richtig, ...sp.falsch]).forEach(w => { const k = bildKarte(w); reihe.append(k); }); e.append(reihe);
    await frageSag(sp.frage);
    let gef = 0, fehler = 0; window._zeig = () => [...reihe.children].find(x => !x.disabled && sp.richtig.includes(x.dataset.wort));
    await new Promise(res => [...reihe.children].forEach(k => k.onclick = () => { if (k.disabled || tok !== laeuft) return; const w = k.dataset.wort; sag(sp1(w), null, { immer: true });
      if (sp.richtig.includes(w)) { k.disabled = true; k.classList.add('gefunden'); klang.hops(gef * 3); gef++; if (gef === sp.richtig.length) { klang.ja(); setTimeout(res, 700); } }
      else { fehler++; klang.nein(); k.classList.add('falsch'); setTimeout(() => k.classList.remove('falsch'), 500); if (fehler === 2) sag(`Hör auf den Anfang: ${sp.laut} … ${sp.laut} …`, null, { immer: true }); } }));
    if (tok !== laeuft) return false; return fehler > 2 ? 2 : fehler;
  },

  // Wo steckt der Laut? Anfang, Mitte oder Ende
  async lautort(sp, tok) {
    let ges = 0;
    for (const [w, wo] of sp.woerter) { if (tok !== laeuft) return false; const e = $('#ebene'); e.innerHTML = '';
      const oben = el('div', 'schild'); oben.innerHTML = `<span style="font-size:1.3em">${BW[w] || ''}</span>`; oben.append(ohr(() => sag(sp1(w), null, { immer: true }))); e.append(oben);
      const reihe = el('div', 'bildwahl lautort'); [['A', 'Anfang', '●○○'], ['M', 'Mitte', '○●○'], ['E', 'Ende', '○○●']].forEach(([k, n, sym]) => { const b = el('button', 'wortk ort3', `<b>${sym}</b><small>${n}</small>`); b.dataset.o = k; reihe.append(b); }); e.append(reihe);
      await frageSag(`Wo summt das ${sp.laut} in ${sp1(w)}?`);
      const f = await waehle(reihe, k => k.dataset.o === wo, tok, { vorlesen: false, ersteHilfe: () => sag(sp1(w) + ' … ' + sp1(w), null, { immer: true, rate: .6 }) }); if (f === false) return false; ges += f; }
    return ges > 2 ? 2 : ges;
  },

  // Treppe mit fehlenden Zahlen und Nieser-Rückrutsch
  async zahlentreppe(sp, tok) {
    const e = $('#ebene'); const n = sp.n; const bildName = geoBild(); const echt = POS[bildName]?.stufen || [];
    const pkt = Array.from({ length: n }, (_, i) => { const t = i / (n - 1) * (echt.length - 1); const a = echt[Math.floor(t)], b = echt[Math.ceil(t)]; if (!a) return [14 + i * (60 / (n - 1)), 68 - i * (44 / (n - 1))]; const f = t - Math.floor(t); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; });
    const st0 = POS[bildName]?.stufenStart || [6, 76]; const pfote = el('div', 'pfote', '🐾'); pfote.style.left = st0[0] + '%'; pfote.style.top = st0[1] + '%'; e.append(pfote);
    const steine = pkt.map(([x, y], i) => { const s = el('button', 'stufe zstufe'); s.style.left = x + '%'; s.style.top = y + '%'; const z = i + 1; s.dataset.z = z; s.innerHTML = (sp.fehlen || []).includes(z) ? '<b>?</b>' : `<b>${z}</b>`; e.append(s); return s; });
    const h = hinweis('Hüpf Stufe für Stufe hinauf!'); setTimeout(() => h.classList.add('weg'), 3500);
    await sag(sp.frage || 'Hüpf die Stufen hinauf! Wo ein Fragezeichen ist, fehlt eine Zahl.', null, { immer: true });
    let p = 0, fehler = 0, genossen = false;
    const hinauf = i => { const [x, y] = pkt[i]; pfote.style.left = x + '%'; pfote.style.top = (y - 5) + '%'; klang.hops(i * 2); funken(x, y, 8); };
    while (p < n) { if (tok !== laeuft) return false;
      const s = steine[p]; s.classList.add('naechste'); window._zeig = () => s;
      await new Promise(r => s.onclick = r); s.classList.remove('naechste'); if (tok !== laeuft) return false;
      const z = p + 1;
      if ((sp.fehlen || []).includes(z)) {
        const opts = mischen([z, z + 1, z - 1, z + 2].filter(v => v > 0)).slice(0, 4); if (!opts.includes(z)) opts[0] = z;
        const box = el('div', 'zahlwahl klein'); mischen(opts).forEach(o => { const k = el('button', 'zahlk', o); k.dataset.z = o; box.append(k); }); e.append(box);
        await sag('Welche Zahl fehlt hier?', null, { immer: true });
        const f = await waehle(box, k => +k.dataset.z === z, tok, { vorlesen: false, ersteHilfe: () => sag(`${z - 1} … und dann?`, null, { immer: true }) }); if (f === false) return false; fehler += f; box.remove(); s.innerHTML = `<b>${z}</b>`; s.classList.add('geloest');
      } else sag(String(z), null, { immer: true });
      hinauf(p); s.classList.add('erreicht'); p++;
      if (sp.nieser && z === sp.nieser.auf && !genossen) { genossen = true; await warte(500); klang.nieser(); beben(); funken(80, 18, 60, '#fff', 1.6); await sag('Hatschi! Der Mond niest, und Flöckchen rutscht ' + ZAHLWOERTER[sp.nieser.zurueck] + ' Stufen hinunter!', null, { immer: true });
        const ziel = z - sp.nieser.zurueck; const box = zahlTasten(n); e.append(box); await frageSag('Auf welcher Stufe landet Flöckchen?');
        const f = await waehle(box, k => +k.dataset.z === ziel, tok, { vorlesen: false, ersteHilfe: () => sag(`Von ${z} ${sp.nieser.zurueck} zurück.`, null, { immer: true }) }); if (f === false) return false; fehler += f; box.remove(); $('#ebene .frage')?.remove();
        steine.slice(ziel, z).forEach(x => x.classList.remove('erreicht')); p = ziel; hinauf(ziel - 1);
        if (sp.nachher) { const box2 = zahlTasten(n); e.append(box2); await frageSag(sp.nachher.frage); const f2 = await waehle(box2, k => +k.dataset.z === sp.nachher.antwort(ziel), tok, { vorlesen: false }); if (f2 === false) return false; fehler += f2; box2.remove(); $('#ebene .frage')?.remove(); }
        await sag('Weiter geht es!', null, { immer: true }); }
    }
    if (tok !== laeuft) return false; S.gezaehlt = S.gezaehlt || {}; S.gezaehlt.stufen = n; sichern();
    klang.ja(); await sag(`${n} Stufen! Geschafft!`, null, { immer: true });
    return fehler > 2 ? 2 : fehler;
  },

  // Rezept lesen und abmessen
  async rezept(sp, tok) {
    const e = $('#ebene'); const karte = el('div', 'rezeptkarte'); karte.innerHTML = `<div class="rk-kopf">Rezept</div>`;
    const z1 = satzSchild(`${sp.honig} LÖFFEL HONIG`, 'rk'), z2 = satzSchild(`${sp.blaetter} BLÄTTER`, 'rk'); karte.append(z1, z2);
    karte.append(ohr(() => sag(`${sp.honig} Löffel Honig. ${sp.blaetter} Blätter.`, null, { immer: true }))); e.append(karte);
    const tasse = el('div', 'tasse', '<span class="t-ic">☕</span><span class="t-h"></span><span class="t-b"></span>'); e.append(tasse);
    const kn = el('div', 'rezeptknoepfe'); const kh = el('button', 'bildk', '🍯'); const kb = el('button', 'bildk', '🍃'); const kf = el('button', 'knopf gross', 'Fertig'); kn.append(kh, kb, kf); e.append(kn);
    await frageSag(sp.frage || 'Lies das Rezept und mach den Tee!');
    let h = 0, b = 0, fehler = 0; window._zeig = () => h < sp.honig ? kh : b < sp.blaetter ? kb : kf;
    const zeig = () => { tasse.querySelector('.t-h').textContent = '🍯'.repeat(h); tasse.querySelector('.t-b').textContent = '🍃'.repeat(b); };
    kh.onclick = () => { h++; klang.hops(h); zeig(); sag(String(h), null, { immer: true }); };
    kb.onclick = () => { b++; klang.hops(b + 4); zeig(); sag(String(b), null, { immer: true }); };
    await new Promise(res => kf.onclick = async () => { if (tok !== laeuft) return res();
      if (h === sp.honig && b === sp.blaetter) { klang.ja(); funken(50, 55, 50, '#ffd27a'); res(); return; }
      fehler++; klang.nein(); tasse.animate([{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '0deg' }], 400);
      if (h > sp.honig || b > sp.blaetter) await sag('Blubb, blubb! Zu viel, der Tee schäumt über! Wir fangen nochmal an.', null, { immer: true });
      else await sag('Da fehlt noch etwas. Lies nochmal das Rezept!', null, { immer: true });
      h = 0; b = 0; zeig(); });
    if (tok !== laeuft) return false; return fehler > 2 ? 2 : fehler;
  },

  // Countdown vor der Fahrt
  async countdown(sp, tok) {
    const e = $('#ebene'); const zahlen = Array.from({ length: sp.von }, (_, i) => sp.von - i);
    const orte = mischen(Array.from({ length: sp.von }, (_, i) => [12 + (i % 5) * 18 + (Math.random() - .5) * 6, 42 + Math.floor(i / 5) * 26 + (Math.random() - .5) * 6]));
    const ks = zahlen.map((z, i) => { const k = el('button', 'zahlk countk', z); k.style.left = orte[i][0] + '%'; k.style.top = orte[i][1] + '%'; k.dataset.z = z; e.append(k); return k; });
    await frageSag(`Countdown! Tipp von ${sp.von} rückwärts bis 1!`);
    let soll = sp.von, fehler = 0; window._zeig = () => ks.find(x => +x.dataset.z === soll);
    await new Promise(res => ks.forEach(k => k.onclick = () => { if (tok !== laeuft) return;
      if (+k.dataset.z === soll) { k.classList.add('weg'); sag(String(soll), null, { immer: true }); klang.hops(sp.von - soll); soll--; if (soll === 0) { klang.wusch(); setTimeout(res, 400); } }
      else { fehler++; klang.nein(); k.animate([{ scale: 1 }, { scale: .8 }, { scale: 1 }], 250); if (fehler >= 2) leuchte(ks.find(x => +x.dataset.z === soll)); } }));
    if (tok !== laeuft) return false; await sag('Null! Los!', null, { immer: true }); return fehler > 2 ? 2 : fehler;
  },

  // Sterne verbinden: der Reihe nach, am Ende entsteht ein Wolf
  async verbinden(sp, tok) {
    const e = $('#ebene'); const form = WOLF_STERNBILD; const zahlen = sp.zahlen; const pts = zahlen.map((_, i) => form[Math.round(i * (form.length - 1) / (zahlen.length - 1))]);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.classList.add('sternlinien'); e.append(svg);
    const ks = pts.map(([x, y], i) => { const k = el('button', 'verbstern', `★<b>${zahlen[i]}</b>`); k.style.left = x + '%'; k.style.top = y + '%'; k.dataset.i = i; e.append(k); return k; });
    await frageSag(sp.frage || 'Verbinde die Sterne der Reihe nach!');
    let p = 0, fehler = 0; window._zeig = () => ks[p];
    await new Promise(res => ks.forEach(k => k.onclick = () => { if (tok !== laeuft) return;
      if (+k.dataset.i === p) { k.classList.add('an'); sag(String(zahlen[p]), null, { immer: true }); klang.hops(p * 2); funken(pts[p][0], pts[p][1], 12);
        if (p > 0) { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); const [a, b] = [pts[p - 1], pts[p]]; l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]); svg.append(l); }
        p++; if (p === pts.length) { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); l.setAttribute('x1', pts[p - 1][0]); l.setAttribute('y1', pts[p - 1][1]); l.setAttribute('x2', pts[0][0]); l.setAttribute('y2', pts[0][1]); svg.append(l); klang.wunsch?.(); setTimeout(res, 900); } }
      else { fehler++; klang.nein(); k.animate([{ scale: 1 }, { scale: .8 }, { scale: 1 }], 250); if (fehler >= 2) leuchte(ks[p]); } }));
    if (tok !== laeuft) return false; svg.classList.add('fertig'); funken(50, 40, 90, '#fff3c4', 2); await sag('Ein Sternbild! Es sieht aus wie ein Wolf. Wie Flöckchen!', null, { immer: true }); return fehler > 2 ? 2 : fehler;
  },

  // Girlande mit Lücke in der Mitte oder Zahlen-Lampions
  async girlande2(sp, tok) {
    const e = $('#ebene'); let ges = 0;
    for (const r of sp.runden) { if (tok !== laeuft) return false; e.innerHTML = '';
      const g = el('div', 'girlande'); r.reihe.forEach((c, i) => { const l = el('span', 'lampion' + (i === r.luecke ? ' leer' : '')); if (i === r.luecke) l.textContent = '?'; else if (r.zahlen) { l.textContent = c; l.classList.add('zahl'); } else l.style.color = FARBEN[c].hex; g.append(l); }); e.append(g);
      const box = el('div', 'bildwahl'); box.style.top = '68%';
      if (r.zahlen) r.opts.forEach(o => { const k = el('button', 'zahlk', o); k.dataset.z = o; box.append(k); });
      else mischen(r.opts).forEach(c => { const k = el('button', 'farbk'); k.style.background = FARBEN[c].hex; k.dataset.z = c; box.append(k); });
      e.append(box); await frageSag(r.zahlen ? 'Welche Zahl gehört in die Lücke?' : 'Welche Farbe fehlt in der Lücke?');
      const soll = r.reihe[r.luecke]; const f = await waehle(box, k => String(k.dataset.z) === String(soll), tok, { vorlesen: false }); if (f === false) return false; ges += f;
      const l = g.children[r.luecke]; l.classList.remove('leer'); if (r.zahlen) { l.textContent = soll; } else { l.textContent = ''; l.style.color = FARBEN[soll].hex; } await warte(600); }
    return ges > 2 ? 2 : ges;
  },

  // Fehler in der Lampionreihe finden
  async fehlerfinden(sp, tok) {
    const e = $('#ebene'); const g = el('div', 'girlande'); sp.reihe.forEach((c, i) => { const l = el('button', 'lampion knopflampion'); l.style.color = FARBEN[c].hex; l.dataset.i = i; g.append(l); }); e.append(g);
    await frageSag('Ein Wichtel hat sich vertan! Welcher Lampion passt nicht?');
    const f = await waehle(g, k => +k.dataset.i === sp.falsch, tok, { vorlesen: false }); if (f === false) return false;
    g.children[sp.falsch].style.color = FARBEN[sp.richtig].hex; await warte(700); return f;
  },

  // Gefühl, dann kurz atmen (zwei Züge), dann Fragen je Stufe
  async gefuehl2(sp, tok) {
    const e = $('#ebene'); frageAn('Wie fühlt sich Flöckchen?');
    const reihe = el('div', 'bildwahl'); GEFUEHLE.forEach(([g, n]) => { const k = el('button', 'bildk', g); k.dataset.g = n; k.onpointerdown = () => sag(sprechW(n.toUpperCase()), null, { immer: true }); reihe.append(k); }); e.append(reihe);
    const f = await waehle(reihe, k => k.dataset.g === 'ängstlich', tok, { vorlesen: false, ersteHilfe: () => sag('Hmm, schau mal genau. Flöckchens Ohren sind ganz flach, und es zittert ein bisschen.', null, { immer: true }) });
    if (f === false || tok !== laeuft) return false; e.innerHTML = '';
    await sag('Ja! Flöckchen hat ein bisschen Angst. Das ist ganz normal. Atme mit Flöckchen, ganz tief.', null, { immer: true });
    const ball = el('div', 'atemball'); const wort = el('div', 'atemwort'); e.append(ball, wort);
    for (let k = 0; k < 2; k++) { if (tok !== laeuft) return false;
      wort.textContent = 'ein …'; ball.animate([{ scale: .5 }, { scale: 1.3 }], { duration: 3200, fill: 'forwards', easing: 'ease-in-out' }); sag('Einatmen …', null, { immer: true }); await warte(3400);
      wort.textContent = 'aus …'; ball.animate([{ scale: 1.3 }, { scale: .5 }], { duration: 3200, fill: 'forwards', easing: 'ease-in-out' }); sag('Ausatmen …', null, { immer: true }); await warte(3400); }
    S.mutig = true; sichern(); klang.ja(); funken(50, 50, 60, '#ffd27a'); return f;
  },
});

// Spiele, die im Bild selbst stattfinden, bekommen keinen abgedunkelten Hintergrund
const OHNE_DIMM = ['liesTu', 'sammeln', 'zahlentreppe', 'verbinden', 'spuren', 'klettern', 'schieben', 'countdown', 'gefuehl2', 'silben', 'reim', 'muster'];
// Sternaufgabe anbieten
async function sternFrage(tok) {
  const e = $('#ebene'); const box = el('div', 'sternfrage'); box.innerHTML = '<div class="sf-kopf">⭐ Sternaufgabe</div><div class="sf-text">Traust du dich an eine schwerere Aufgabe?</div>';
  const ja = el('button', 'knopf gross', '⭐ JA'), nein = el('button', 'knopf klein', 'Weiter ➜'); const z = el('div', 'sf-knoepfe'); z.append(ja, nein); box.append(z); e.append(box);
  sag('Traust du dich an eine Sternaufgabe?', null, { immer: true }); window._zeig = () => (window._sternNein ? nein : ja);
  const r = await new Promise(res => { ja.onclick = () => res(true); nein.onclick = () => res(null); });
  verstummen(); box.remove(); if (tok !== laeuft) return false; return r;
}

// Sternbild Wolf (Kopf mit Ohren, Schnauze), Punkte im Uhrzeigersinn, in % des Bildes
const WOLF_STERNBILD = [[34, 64], [30, 48], [33, 30], [42, 41], [50, 37], [58, 41], [67, 30], [70, 48], [66, 61], [58, 68], [52, 75], [44, 70]];

// Klettern: Zahlenfolge je Rechen-Stufe
window.kletterFolge = () => { const s = stufe('rechnen');
  return s === 1 ? { folge: [1, 2, 3, 4, 5, 6], falsch: [8, 9] } : s === 2 ? { folge: [7, 8, 9, 10, 11, 12], falsch: [6, 14, 21] } : { folge: [10, 12, 14, 16, 18, 20], falsch: [11, 13, 21, 31] }; };

// =====================================================================
// Ketten je Szene (Daten nach Stufe)
// =====================================================================
const LS = () => stufe('lesen'), RS = () => stufe('rechnen'), MS = () => stufe('merken');
const KETTEN = {
  brief: S => ({ schritte: LS() >= 2 ? [
      { typ: 'lesefrage', satz: 'KOMM ZU MIR IN DEN HIMMEL!', frage: 'Wohin soll Flöckchen kommen?', richtig: 'HIMMEL', falsch: ['HONIG', 'HAUS'], strang: 'lies' },
      { typ: 'liesTu', satz: 'TIPP AUF DEN STERN.', ziel: [70, 20, 7], kalibrieren: true, strang: 'lies', vorher: 'Unten auf dem Brief steht noch etwas!' },
    ] : [] }),
  werkstattErst: S => ({ schritte: [MS() === 1
      ? { typ: 'merkreihe', art: 'farbe', reihe: ['ROT', 'GELB', 'GRÜN', 'BLAU', 'LILA'], beliebig: true, frage: 'Welche Farben sind weggeflogen? Tipp alle an!', strang: 'merk' }
      : { typ: 'merkreihe', art: 'farbe', reihe: ['ROT', 'GELB', 'GRÜN', 'BLAU', 'LILA'], fleck: MS() < 3, frage: 'Welche Farben sind weggeflogen? Tipp sie der Reihe nach!', strang: 'merk' }] }),
  eule: S => {
    const s = LS();
    const schritte = s === 1 ? [{ typ: 'reim', n: 2 }]
      : s === 2 ? [{ typ: 'reimwort', paare: [['MAUS', 'HAUS', 'HAND', 'MOND'], ['HASE', 'NASE', 'NUSS', 'HOSE'], ['HUND', 'MUND', 'MOND', 'HUT']], strang: 'reim' }]
      : [{ typ: 'reimwort', paare: [['MAUS', 'HAUS', 'HAND', 'HALS'], ['HUND', 'MUND', 'MOND', 'HUT']], strang: 'reim' }, { typ: 'lauttausch', runden: [['HAUS', 'MAUS', ['N', 'L']], ['HASE', 'NASE', ['M', 'L']], ['TANNE', 'KANNE', ['M', 'W']]], strang: 'laut' }];
    return { schritte, stern: s < 3 ? { typ: 'lauttausch', runden: [['HAUS', 'MAUS', ['N', 'L']], ['ROSE', 'HOSE', ['N', 'M']]], strang: 'laut' } : { typ: 'lauttausch', runden: [['ROSE', 'HOSE', ['N', 'M']], ['BEIN', 'STEIN', ['L', 'W']]], strang: 'laut' } };
  },
  eichhoernchen: S => { const s = RS();
    const n = [5, 8, 12][s - 1];
    const schritte = [{ typ: 'sammeln', ding: '🌰', n, hinweis: 'Finde alle Nüsse!', frage: 'Wie viele Nüsse hat das Eichhörnchen?', strang: 'zahl' }];
    if (s >= 2) schritte.push({ typ: 'rechnen', ding: '🌰', start: 0, max: s === 3 ? 20 : 10, schritte: s === 3 ? [{ n: 7, text: 'Im Nest liegen sieben Nüsse.' }, { n: 5, text: 'Und im Schnee noch fünf.' }] : [{ n: 5, text: 'Im Nest liegen fünf Nüsse.' }, { n: 3, text: 'Und im Schnee noch drei.' }], verdeckt: s === 3, frage: 'Wie viele sind es zusammen?', antwort: s === 3 ? 12 : 8, strang: 'rechnen' });
    if (s >= 2) schritte.push({ typ: 'rechnen', ding: '🌰', start: s === 3 ? 12 : 8, max: s === 3 ? 20 : 10, null: true, schritte: s === 3 ? [{ n: -3, text: 'Eine für Flöckchen, eine für den Stern und eine für die Eule.' }] : [{ n: -2, text: 'Eine für Flöckchen und eine für den Stern.' }], verdeckt: true, frage: 'Wie viele bleiben übrig?', antwort: s === 3 ? 9 : 6, strang: 'rechnen' });
    return { schritte, stern: { typ: 'rechnen', ding: '🌰', start: 0, max: 10, null: true, schritte: s === 3 ? [{ n: 7, text: 'Im Nest sind sieben, im Schnee sind fünf.' }] : [{ n: 5, text: 'Im Nest sind fünf, im Schnee sind drei.' }], frage: 'Wie viele sind im Nest mehr als im Schnee?', antwort: 2, strang: 'rechnen' } };
  },
  klopfen: S => { const s = LS();
    const schritte = [ s === 1 ? { typ: 'finde', wort: 'HONIG', bilder: ['HONIG', 'MOND', 'FISCH', 'HUT'], frage: 'Auf dem Topf steht ein Wort. Was ist drin? Tipp auf das Bild!', strang: 'finde' }
      : { typ: 'finde', wort: 'HONIG', optionen: s === 2 ? ['HOSE', 'HASE', 'HUND'] : ['KÖNIG', 'HUNGER', 'HOSE'], frage: 'In der Vorratskammer stehen Töpfe. Nur die Schilder verraten, was drin ist. Welcher ist der Honigtopf?', strang: 'finde' } ];
    if (s >= 2) schritte.push({ typ: 'bauen', wort: 'HONIG', teile: s === 2 ? 'silben' : 'buchstaben', stoer: s === 2 ? ['NE', 'HA'] : ['M', 'U'], vorlage: s === 2, frage: 'Bau ein Schild für dein Honigglas!', strang: 'bauen' });
    if (s >= 3) schritte.push({ typ: 'lesefrage', satz: 'DER HONIG IST FÜR DEN MOND.', frage: 'Die Königin hat einen Zettel an das Glas geklebt. Für wen ist der Honig?', richtig: 'MOND', falsch: ['BÄR', 'FISCH'], strang: 'lies' });
    return { schritte, stern: s < 3 ? { typ: 'lesefrage', satz: 'DER HONIG IST FÜR DEN MOND.', frage: 'Auf dem Zettel steht etwas. Für wen ist der Honig?', richtig: 'MOND', falsch: ['BÄR', 'FISCH'], strang: 'lies' } : { typ: 'satzbau', satz: 'DER MOND IST KRANK.', stoer: ['BÄR'], frage: 'Bau den Satz für die Königin!', strang: 'satzbau' } };
  },
  summen: S => { const s = LS();
    const schritte = s === 1 ? [{ typ: 'spuren', buchstabe: 'B', farbe: '#ffd23a' }]
      : s === 2 ? [{ typ: 'spuren', buchstabe: 'B', farbe: '#ffd23a' }, { typ: 'lautjagd', laut: 'B', richtig: ['BÄR', 'BALL', 'BUCH'], falsch: ['PINGUIN', 'DINO', 'MOND'], frage: 'Die Bienen suchen alles, was mit B anfängt. Finde alle drei!', strang: 'anlaut' }]
      : [{ typ: 'lautjagd', laut: 'B', richtig: ['BÄR', 'BALL', 'BUCH', 'BANANE'], falsch: ['PINGUIN', 'DINO', 'MOND', 'PILZ'], frage: 'Die Bienen suchen alles, was mit B anfängt. Finde alle vier!', strang: 'anlaut' }, { typ: 'lautort', laut: 'S', woerter: [['SONNE', 'A'], ['NASE', 'M'], ['HAUS', 'E'], ['ROSE', 'M']], strang: 'anlaut' }];
    return { schritte, stern: s < 3 ? { typ: 'lautort', laut: 'S', woerter: [['SONNE', 'A'], ['NASE', 'M'], ['HAUS', 'E']], strang: 'anlaut' } : { typ: 'bauen', wort: 'BIENE', teile: 'buchstaben', stoer: ['P', 'D'], vorlage: false, frage: 'Bau das Wort Biene!', strang: 'bauen' } };
  },
  mond: S => { const s = RS();
    const t = s === 1 ? { typ: 'zahlentreppe', n: 7, fehlen: [], strang: 'treppe' }
      : s === 2 ? { typ: 'zahlentreppe', n: 7, fehlen: [3, 6], nieser: { auf: 5, zurueck: 2 }, strang: 'treppe' }
      : { typ: 'zahlentreppe', n: 10, fehlen: [4, 7, 9], nieser: { auf: 8, zurueck: 3 }, nachher: { frage: 'Wie viele Stufen sind es noch bis zehn?', antwort: z => 10 - z }, strang: 'treppe' };
    return { schritte: [t] };
  },
  honigtee: S => { const s = RS(); return s === 1 ? { schritte: [] } : { schritte: [s === 2 ? { typ: 'rezept', honig: 2, blaetter: 3, strang: 'rezept' } : { typ: 'rezept', honig: 4, blaetter: 6, vorher: 'Der Mond ist so groß, er braucht zwei Tassen! Auf dem Rezept steht, was in eine Tasse kommt.', frage: 'Mach doppelt so viel wie auf dem Rezept!', strang: 'rezept' }] }; },
  fisch: S => { const s = RS();
    const schritte = s === 1 ? [{ typ: 'rechnen', ding: '🫧', start: 0, max: 10, schritte: [{ n: 4, text: 'Blubb, blubb! Der Fisch pustet Blasen.' }], verdeckt: true, frage: 'Wie viele Blasen waren es?', antwort: 4, strang: 'zahl' }]
      : s === 2 ? [{ typ: 'rechnen', ding: '🫧', start: 0, max: 10, schritte: [{ n: 4, text: 'Blubb! Erst pustet der Fisch vier Blasen.' }, { n: 3, text: 'Dann noch drei.' }], verdeckt: true, frage: 'Wie viele Blasen sind es zusammen?', antwort: 7, strang: 'rechnen' }]
      : [{ typ: 'rechnen', ding: '🫧', start: 0, max: 20, schritte: [{ n: 6, text: 'Blubb! Sechs Blasen.' }, { n: 6, text: 'Und nochmal sechs.' }], verdeckt: true, frage: 'Wie viele Blasen sind es zusammen?', antwort: 12, strang: 'rechnen' },
        { typ: 'rechnen', ding: '🫧', start: 12, max: 20, null: true, schritte: [{ n: -4, text: 'Plopp, plopp, plopp, plopp! Vier Blasen platzen.' }], verdeckt: true, frage: 'Wie viele sind noch da?', antwort: 8, strang: 'rechnen' }];
    return { schritte, stern: s < 3 ? { typ: 'rechnen', ding: '🫧', start: 7, max: 10, null: true, schritte: [{ n: -3, text: 'Plopp, plopp, plopp! Drei Blasen platzen.' }], verdeckt: true, frage: 'Wie viele sind noch da?', antwort: 4, strang: 'rechnen' } : null };
  },
  baer: S => { const s = LS(); const schritte = [{ typ: 'gefuehl2' }];
    if (s >= 2) schritte.push({ typ: 'lesefrage', satz: 'DER BÄR IST SO GROSS.', frage: 'Warum hat Flöckchen Angst?', richtig: 'GROSS', falsch: ['BLAU', 'KLEIN'], strang: 'lies' });
    if (s >= 3) schritte.push({ typ: 'finde', wort: 'ATMEN', optionen: ['RENNEN', 'WEINEN'], frage: 'Und was hilft gegen Angst?', strang: 'finde' });
    return { schritte }; },
  laut: S => { const s = LS();
    const schritte = s === 1 ? [{ typ: 'finde', wort: 'HUNGER', optionen: ['HUT', 'HUND'], frage: 'Was hat der Bär?', strang: 'finde' }]
      : s === 2 ? [{ typ: 'satzbau', satz: 'ICH HABE HUNGER.', frage: 'Der Bär ist so müde, seine Wörter purzeln durcheinander! Bring sie in die richtige Reihenfolge!', strang: 'satzbau' }]
      : [{ typ: 'satzbau', satz: 'ICH HABE HUNGER.', frage: 'Der Bär ist so müde, seine Wörter purzeln durcheinander! Bring sie in die richtige Reihenfolge!', strang: 'satzbau' }, { typ: 'satzbau', satz: 'ICH BIN SO MÜDE.', stoer: ['LAUT'], frage: 'Und noch ein Satz! Ein Wort gehört nicht dazu.', strang: 'satzbau' }];
    return { schritte }; },
  lied: S => { const s = LS();
    const schritte = [{ typ: 'silben', n: s === 1 ? 3 : 2 }];
    if (s === 2) schritte.push({ typ: 'bauen', wort: 'HONIG', teile: 'silben', stoer: ['NA'], vorlage: false, frage: 'Der Bär träumt von einem Wort. Bau es aus Silben: Honig!', strang: 'bauen' });
    if (s === 3) schritte.push({ typ: 'bauen', wort: 'LATERNE', teile: 'silben', stoer: ['TE', 'NA'], vorlage: false, frage: 'Bau das Wort Laterne aus Silben!', strang: 'bauen' }, { typ: 'bauen', wort: 'REGENBOGEN', teile: 'silben', stoer: ['BE'], vorlage: false, frage: 'Und jetzt ein ganz langes: Regenbogen!', strang: 'bauen' });
    return { schritte, stern: s < 3 ? { typ: 'bauen', wort: 'LATERNE', teile: 'silben', stoer: ['TE', 'NA'], vorlage: false, frage: 'Bau das Wort Laterne aus Silben!', strang: 'bauen' } : null };
  },
  girlande: S => { const s = MS();
    if (s === 1) return { schritte: [{ typ: 'muster', n: 3 }] };
    const r2 = [{ reihe: ['rot', 'rot', 'gelb', 'rot', 'rot', 'gelb', 'rot', 'rot'], luecke: 2, opts: ['rot', 'gelb', 'blau'] }, { reihe: ['blau', 'gruen', 'gruen', 'lila', 'blau', 'gruen', 'gruen', 'lila'], luecke: 5, opts: ['gruen', 'lila', 'blau'] }];
    const schritte = [{ typ: 'girlande2', runden: r2, strang: 'muster' }];
    if (s === 3) schritte.push({ typ: 'girlande2', runden: [{ zahlen: true, reihe: [5, 10, 15, 20, 25], luecke: 3, opts: [16, 20, 25] }], strang: 'zahl' }, { typ: 'fehlerfinden', reihe: ['rot', 'gelb', 'blau', 'rot', 'gelb', 'blau', 'rot', 'blau', 'blau'], falsch: 7, richtig: 'gelb', strang: 'muster' });
    return { schritte, stern: s === 2 ? { typ: 'fehlerfinden', reihe: ['rot', 'gelb', 'blau', 'rot', 'gelb', 'blau', 'rot', 'blau', 'blau'], falsch: 7, richtig: 'gelb', strang: 'muster' } : null };
  },
  fahrt: S => { const s = RS(); return { schritte: [{ typ: 'countdown', von: [3, 5, 10][s - 1], strang: 'countdown' }, { typ: 'schieben' }] }; },
  himmel: S => { const s = RS(); return { schritte: [{ typ: 'verbinden', zahlen: s === 1 ? [1, 2, 3, 4, 5, 6] : s === 2 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [2, 4, 6, 8, 10, 12, 14, 16, 18, 20], frage: s === 3 ? 'Verbinde die Sterne, immer zwei weiter: 2, 4, 6 …' : 'Verbinde die Sterne der Reihe nach!', strang: 'verbinden' }] }; },
};

// Werkstatt: ab Lesen 2 wird der Farbname gebaut statt nur der Anfangsbuchstabe gemalt
{ const malenAlt = SPIELE.malen;
  const STOER = { ROT: ['D', 'U'], GELB: ['K', 'P'], GRÜN: ['K', 'U'], BLAU: ['P', 'O'], LILA: ['E', 'N'] };
  SPIELE.malen = async function (sp, tok, sz) {
    const s = LS(); if (s === 1) return malenAlt(sp, tok, sz);
    const neu = FARB_REIHE.filter(f => S.farben.has(f) && !S.gemalt.has(f)); let ges = 0;
    for (const f of neu) { const fa = FARBEN[f]; const e = $('#ebene'); e.innerHTML = ''; e.classList.add('dimm');
      const r = await SPIELE.bauen({ wort: fa.wort, teile: 'buchstaben', vorlage: s === 2, stoer: s === 3 ? STOER[fa.wort] : [], farbe: fa.hex, bild: false,
        frage: s === 2 ? `Die Farbe fließt zurück, wenn ihr Name stimmt. Bau das Wort ${sprechW(fa.wort)}!` : `Bau das Wort ${sprechW(fa.wort)}! Dann fließt die Farbe zurück.` }, tok);
      if (r === false) return false; ges += r; anpassen('bauen', r);
      e.classList.remove('dimm'); e.innerHTML = '';
      S.gemalt.add(f); sichern(); werkstattBild(); funken(70, 50, 60, fa.hex, 1.6); klang.ja(); await warte(900); }
    $('#ebene').innerHTML = '';
  };
}

// ---------- In die Geschichte einhängen ----------
{
  const setze = (id, f) => { if (SZENEN[id]) f(SZENEN[id]); };
  setze('brief', z => { const alt = z.spiel; z.spiel = { typ: 'briefkette', alt }; });
  SPIELE.briefkette = async (sp, tok, sz) => { const r = await SPIELE.brief(sp.alt, tok, sz); if (r === false) return false; return SPIELE.kette({ szene: 'brief' }, tok, sz); };
  setze('werkstatt', z => { const tAlt = z.text; z.text = S => { const t = tAlt(S); return LS() >= 2 ? t.replace('Mal mit dem Finger den ersten Buchstaben, dann fließt die Farbe zurück in die Rutschbahn.', 'Wenn du ihren Namen baust, fließt die Farbe zurück in die Rutschbahn.') : t; }; });
  setze('werkstatt', z => { const alt = z.spiel; z.spiel = S => !S.gesehen.has('werkstatt') ? { typ: 'kette', szene: 'werkstattErst' } : alt; });
  setze('eule', z => { z.spiel = S => S.dinge.has('laterne') ? null : { typ: 'kette', szene: 'eule' }; z.gib = ['laterne']; });
  setze('eichhoernchen', z => { z.spiel = { typ: 'kette', szene: 'eichhoernchen' }; z.danach = '„Danke, danke! Jetzt weiß ich es wieder!“, ruft das Eichhörnchen. „Hier ist die grüne Farbe. Und eine Nuss für unterwegs!“'; });
  setze('klopfen', z => { z.spiel = { typ: 'kette', szene: 'klopfen' }; });
  setze('summen', z => { z.spiel = { typ: 'kette', szene: 'summen' }; });
  setze('mond', z => { z.spiel = S => S.gesehen.has('mond') ? null : { typ: 'kette', szene: 'mond' }; z.text = S => S.farben.has('rot') ? 'Der Mond strahlt, ganz gesund. „Hallo, Flöckchen! Heute Nacht leuchte ich extra hell für dich.“'
    : (S.gesehen.has('mond') ? 'Der Mond schnieft. Seine Nase ist immer noch knallrot. Da steckt die rote Farbe drin!' : 'Zum Mond hinauf führt eine lange Treppe aus Stein. Manche Stufen sind verschneit, und der Mond hat Schnupfen. Vorsicht, wenn er niest!'); });
  setze('honigtee', z => { const pusten = z.spiel; z.spiel = { typ: 'teekette', pusten }; });
  SPIELE.teekette = async (sp, tok, sz) => { const r = await SPIELE.kette({ szene: 'honigtee' }, tok, sz); if (r === false) return false; $('#ebene').innerHTML = ''; return SPIELE[sp.pusten.typ](sp.pusten, tok, sz); };
  setze('fisch', z => { z.spiel = { typ: 'kette', szene: 'fisch' }; z.text = 'Flöckchen hält die Laterne über das Eis. Da! Ein runder Fisch schwimmt herbei. Er hat die blaue Farbe im Maul, wie einen Schal. „Blubb!“, macht der Fisch. „Zähl meine Blasen, dann gehört sie dir!“'; z.danach = 'Richtig! Der Fisch pustet die blaue Farbe durch ein kleines Loch im Eis. Blubb! „Danke, Fisch!“'; });
  setze('baer', z => { z.spiel = S => (S.farben.has('lila') || S.gesehen.has('baer')) ? null : { typ: 'kette', szene: 'baer' }; });
  setze('laut', z => { z.spiel = { typ: 'kette', szene: 'laut' }; });
  setze('lied', z => { z.spiel = { typ: 'kette', szene: 'lied' }; });
  setze('girlande', z => { z.spiel = { typ: 'kette', szene: 'girlande' }; });
  setze('fahrt', z => { z.spiel = { typ: 'kette', szene: 'fahrt' }; z.text = 'Pfote drauf und Nase vor, wir fahren hoch zum Himmelstor! Aber zuerst der Countdown!'; });
  setze('himmel', z => { z.spiel = { typ: 'kette', szene: 'himmel' }; z.text = 'Das Himmelstor geht auf. „Willkommen bei mir zu Hause, Flöckchen!“, ruft der kleine Stern. Die zwei purzeln über die Milchstraße. „Schau, hier oben kann man Sterne verbinden!“'; });
}

// ---------- Wege wählen als Lesen ----------
const SATZWAHL = { KLETTERN: 'ICH KLETTERE HOCH.', RUFEN: 'ICH RUFE LAUT.', KLOPFEN: 'ICH KLOPFE AN.', SUMMEN: 'ICH SUMME MIT.', HONIG: 'ICH HABE HONIG.', WITZ: 'ICH ERZÄHLE EINEN WITZ.',
  LICHT: 'ICH MACHE LICHT.', RUTSCHEN: 'ICH RUTSCHE LOS.', LEISE: 'ICH BIN GANZ LEISE.', LAUT: 'ICH RUFE GANZ LAUT.', NUSS: 'ICH GEBE DIR EINE NUSS.', LIED: 'ICH SINGE EIN LIED.', HINEIN: 'ICH GEHE HINEIN.', HOCH: 'ICH KLETTERE WEITER.' };
const NAVI = ['KARTE', 'WEITER', 'LOS', 'NOCHMAL', 'SUCHEN', 'TÜR', 'SOCKEN', 'FAHREN', 'SCHREIBEN'];
{ const _wahl = wahlZeigen;
  wahlZeigen = function (sz, tok) {
    _wahl(sz, tok); // Grundablauf (Laterne, Überraschungen, Stern …) bleibt; ab Lesestufe 2 werden nur die Knöpfe ersetzt
    const s = stufe('lesen'); if (s === 1) return;
    const w = $('#wahl'); w.innerHTML = '';
    const opts = (sz.wahl || []).filter(o => !o.wenn || o.wenn(S));
    opts.forEach(o => {
      const navi = NAVI.includes(o.wort); const satz = !navi && s === 3 && SATZWAHL[o.wort];
      const k = el('button', 'wahlk' + (satz ? ' satzwahl' : '') + (navi ? '' : ' ohneic'));
      const ic = el('span', 'ic', o.icon); k.append(ic);
      if (satz) { const t = el('span', 'wsatz'); satz.replace('.', '').split(' ').forEach((x, i) => { if (i) t.append(' '); t.append(lesewort(x)); }); k.append(t); } else k.append(lesewort(o.wort));
      if (!navi) { const oh = el('span', 'wohr', '🔊'); k.prepend(oh); oh.onclick = async ev => { ev.stopPropagation(); k.classList.add('zeigtic'); if (satz) await sag(satzS(satz), [...k.querySelectorAll('.bu > *')], { immer: true }); else await wortVorlesen(k, o.wort); }; }
      k.onclick = () => { klang.tipp(); verstummen(); geheZu(o.ziel); };
      w.append(k);
    });
    if (opts.some(o => !NAVI.includes(o.wort))) { let t = setTimeout(() => { if (tok === laeuft) w.querySelectorAll('.wohr').forEach(x => x.classList.add('lockt')); }, 12000); }
  };
}

// ---------- Erinnern: gespielte Zahlen, ab Merken 2 ohne Bilder ----------
if (typeof ERINNER !== 'undefined') {
  const nu = ERINNER.find(q => q.id === 'nuesse'); if (nu) { nu.wenn = S => S.gezaehlt?.nuesse; Object.defineProperty(nu, 'richtig', { get: () => String(S.gezaehlt?.nuesse || 5) }); Object.defineProperty(nu, 'falsch', { get: () => { const n = S.gezaehlt?.nuesse || 5; return [String(n - 1), String(n + 2)]; } }); }
  const st = ERINNER.find(q => q.id === 'stufen'); if (st) { st.wenn = S => S.gezaehlt?.stufen; Object.defineProperty(st, 'richtig', { get: () => String(S.gezaehlt?.stufen || 7) }); Object.defineProperty(st, 'falsch', { get: () => { const n = S.gezaehlt?.stufen || 7; return [String(n - 2), String(n + 2)]; } }); }
}

// alle festen Sätze dieses Moduls (für die Vorlesestimme)
function tiefeTexte() {
  const T = new Set(['Schau, der kleine Stern zeigt es dir.', 'Traust du dich an eine Sternaufgabe?', 'Schau ins Feld und zähl nach!', 'Tipp: Eine volle Reihe sind fünf.', 'Zähl nochmal genau!', 'Hör nochmal!', 'Hör gut zu und merk dir die Reihenfolge!',
    'Welcher kommt hinein?', 'Welche Zahl fehlt hier?', 'Auf welcher Stufe landet Flöckchen?', 'Weiter geht es!', 'Hmm? Lies nochmal genau.', 'Bau das Wort mit den Plättchen!', 'Bring die Wörter in die richtige Reihenfolge!',
    'Lies das Rezept und mach den Tee!', 'Blubb, blubb! Zu viel, der Tee schäumt über! Wir fangen nochmal an.', 'Da fehlt noch etwas. Lies nochmal das Rezept!', 'Null! Los!', 'Ein Sternbild! Es sieht aus wie ein Wolf. Wie Flöckchen!',
    'Welche Zahl gehört in die Lücke?', 'Welche Farbe fehlt in der Lücke?', 'Ein Wichtel hat sich vertan! Welcher Lampion passt nicht?', 'Wie fühlt sich Flöckchen?', 'Hmm, schau mal genau. Flöckchens Ohren sind ganz flach, und es zittert ein bisschen.',
    'Ja! Flöckchen hat ein bisschen Angst. Das ist ganz normal. Atme mit Flöckchen, ganz tief.', 'Einatmen …', 'Ausatmen …', 'Hüpf die Stufen hinauf! Wo ein Fragezeichen ist, fehlt eine Zahl.', 'Was steht da? Tipp auf das richtige Bild!', 'Finde sie alle!', 'Wie viele sind es?']);
  for (let i = 0; i <= 20; i++) { T.add(String(i)); T.add(i + '!'); }
  for (let i = 2; i <= 9; i++) T.add(`Hatschi! Der Mond niest, und Flöckchen rutscht ${ZAHLWOERTER[i]} Stufen hinunter!`);
  for (let i = 1; i <= 20; i++) { T.add(`${i} … und dann?`); T.add(`${i} Stufen! Geschafft!`); for (let j = 1; j <= 4; j++) T.add(`Von ${i} ${j} zurück.`); }
  [3, 5, 10].forEach(v => T.add(`Countdown! Tipp von ${v} rückwärts bis 1!`));
  Object.values(LAUT).forEach(x => T.add(x));
  FARB_REIHE.forEach(f => { const w = sprechW(FARBEN[f].wort); T.add(`Die Farbe fließt zurück, wenn ihr Name stimmt. Bau das Wort ${w}!`); T.add(`Bau das Wort ${w}! Dann fließt die Farbe zurück.`); T.add(w + '!'); T.add(w); });
  'BCDGHJKPTVXYZ'.split('').forEach(x => T.add(x));
  Object.values(SATZWAHL).forEach(x => T.add(satzS(x)));
  const satzEinsammeln = st => { if (!st) return; ['vorher', 'frage', 'hilfe'].forEach(k => st[k] && T.add(st[k]));
    (st.schritte || []).forEach(x => x.text && T.add(x.text));
    if (st.wort) { T.add(sprechW(st.wort)); T.add(sprechW(st.wort) + '!'); T.add(`Bau das Wort ${sprechW(st.wort)}!`); T.add(`Hör genau: ${sprechW(st.wort)}. ${(SILBEN[st.wort] || st.wort).split('-').map(sprechW).join(' – ')}.`); T.add(sprechW(st.wort) + '. ' + (SILBEN[st.wort] || st.wort).split('-').map(sprechW).join(' – ')); }
    [...(st.optionen || []), ...(st.bilder || []), ...(st.falsch || []), st.richtig, ...(st.reihe || []).filter(x => typeof x === 'string' && x === x.toUpperCase()), ...(st.stoer || [])].forEach(w => { if (w && typeof w === 'string' && /^[A-ZÄÖÜ]+$/.test(w)) T.add(sprechW(w)); });
    if (st.satz) { T.add(satzS(st.satz)); st.satz.replace(/[.!?]/g, '').split(' ').forEach(w => T.add(sprechW(w))); }
    (st.paare || []).forEach(([a, b, ...f]) => { T.add(`Was reimt sich auf ${sprechW(a)}?`); T.add(`${sprechW(a)}, ${sprechW(b)}!`); T.add(`${sprechW(a)} … ${sprechW(a).slice(1)} …`); [a, b, ...f].forEach(w => T.add(sprechW(w))); });
    (st.runden || []).forEach(r => { if (Array.isArray(r)) { const [alt, neu] = r; T.add(`Aus ${sprechW(alt)} wird ${sprechW(neu)}. Welcher Buchstabe muss weg?`); T.add(sprechW(neu) + '!'); } });
    if (st.typ === 'lautjagd') { T.add(`Hör auf den Anfang: ${st.laut} … ${st.laut} …`); }
    (st.woerter || []).forEach(([w]) => { T.add(`Wo summt das ${st.laut} in ${sprechW(w)}?`); T.add(sprechW(w) + ' … ' + sprechW(w)); T.add(sprechW(w)); });
    if (st.typ === 'bauen' && st.teile === 'silben') (SILBEN[st.wort] || SILBENT[st.wort]?.toUpperCase() || '').split('-').concat(st.stoer || []).forEach(x => T.add(sprechW(x)));
    if (st.typ === 'rezept') T.add(`${st.honig} Löffel Honig. ${st.blaetter} Blätter.`);
    if (st.nachher) T.add(st.nachher.frage);
  };
  const altS = S; const proben = [];
  for (const l of [1, 2, 3]) for (const r of [1, 2, 3]) for (const m of [1, 2, 3]) proben.push({ koennen: { lesen: l, rechnen: r, merken: m } });
  for (const p of proben) { const alt = S.koennen, ap = S.profi; S.koennen = p.koennen; S.profi = false;
    for (const f of Object.values(KETTEN)) { try { const d = f(S); [...d.schritte, d.stern].forEach(satzEinsammeln); } catch (e) {} }
    S.koennen = alt; S.profi = ap; }
  return [...T];
}

// Alte Laternen-Funde (frühere Plätze/Wörter) aus dem Spielstand räumen, damit die Zählung stimmt
{ const gilt = new Set(Object.entries(FUNDE).flatMap(([b, l]) => l.map(f => b + ':' + f[0]))); if (Array.isArray(S.funde)) S.funde = S.funde.filter(id => gilt.has(id)); }
