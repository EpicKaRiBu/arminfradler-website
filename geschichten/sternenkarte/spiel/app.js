'use strict';
// ================= Zustand =================
const SPEICHER = 'sternenkarte-v1';
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const warte = ms => new Promise(r => setTimeout(r, ms));
const POS = window.POS || {}; // Bildpositionen (pos.js)
let S;
function frisch() {
  return { szene:null, gesehen:new Set(), dinge:new Set(), farben:new Set(), gemalt:new Set(), sterne:new Set(), enden:new Set(),
    witz:0, tuer:false, besuche:0, himmelswort:'', stufe:2, stimme:true, mitra:0 };
}
function laden() {
  try {
    const d = JSON.parse(localStorage.getItem(SPEICHER) || 'null'); if (!d) return frisch();
    const s = frisch();
    // alle gespeicherten Felder übernehmen (auch die von Zusatzmodulen: profi, erinner, funde, wuensche …)
    for (const k of Object.keys(d)) if (d[k] !== undefined && d[k] !== null) s[k] = s[k] instanceof Set ? new Set(d[k]) : d[k];
    return s;
  } catch (e) { return frisch(); }
}
function sichern() {
  const o = {}; for (const [k, v] of Object.entries(S)) o[k] = v instanceof Set ? [...v] : v;
  try { localStorage.setItem(SPEICHER, JSON.stringify(o)); } catch (e) {}
}
S = laden();
let NAME = (localStorage.getItem('stern-name') || '').trim();

// ================= Bühne =================
function passen() {
  const vw = innerWidth, vh = innerHeight, r = 3 / 2;
  let w = vw, h = vw / r; if (h > vh) { h = vh; w = vh * r; }
  document.documentElement.style.setProperty('--w', w + 'px');
  document.documentElement.style.setProperty('--h', h + 'px');
  const c = $('#funken'); c.width = w * devicePixelRatio; c.height = h * devicePixelRatio;
}
addEventListener('resize', passen); passen();
const B = () => $('#buehne').getBoundingClientRect();
const proz = (e) => { const b = B(); return [ (e.clientX - b.left) / b.width * 100, (e.clientY - b.top) / b.height * 100 ]; };

let aktBild = 'A';
function bildZeigen(name, sofort) {
  const neu = aktBild === 'A' ? $('#bildB') : $('#bildA'), alt = aktBild === 'A' ? $('#bildA') : $('#bildB');
  const src = `bilder/${name}.webp`;
  if (alt.dataset.name === name) return;
  neu.onload = () => { neu.classList.add('da'); alt.classList.remove('da'); $('#bild').classList.remove('leer'); $('#bild .platzhalter')?.remove(); };
  neu.onerror = () => { const ers = Object.values(SZENEN).find(z => z.bild === name && z.ersatz)?.ersatz; if (ers && !neu.dataset.ersatz) { neu.dataset.ersatz = 1; neu.src = `bilder/${ers}.webp`; return; }
    $('#bild').classList.add('leer'); alt.classList.remove('da');
    $('#bild .platzhalter')?.remove(); $('#bild').append(el('div', 'platzhalter', `(Bild: ${name})`)); };
  neu.dataset.name = name; delete neu.dataset.ersatz; neu.src = src; aktBild = aktBild === 'A' ? 'B' : 'A';
  $('#hinten').style.backgroundImage = `url(${src})`;
}

// ================= Funken (Partikel) =================
const F = { teile: [], ctx: $('#funken').getContext('2d') };
function funken(x, y, n = 30, farbe = '#ffd27a', kraft = 1) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = (0.4 + Math.random()) * kraft;
    F.teile.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .3 * kraft, l: 1, f: farbe, g: 2 + Math.random() * 4, stern: Math.random() < .4 });
  }
}
function schleife() {
  const c = $('#funken'), ctx = F.ctx, w = c.width, h = c.height;
  ctx.clearRect(0, 0, w, h);
  F.teile = F.teile.filter(p => p.l > 0);
  for (const p of F.teile) {
    p.x += p.vx * .25; p.y += p.vy * .25; p.vy += .012; p.l -= .012;
    ctx.globalAlpha = Math.max(0, p.l); ctx.fillStyle = p.f; ctx.shadowColor = p.f; ctx.shadowBlur = 12;
    const X = p.x / 100 * w, Y = p.y / 100 * h, r = p.g * devicePixelRatio;
    if (p.stern) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * .45 : r * 1.4, a = k * Math.PI / 5 - Math.PI / 2; ctx.lineTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr); } ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(X, Y, r * .6, 0, 7); ctx.fill(); }
  }
  ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  requestAnimationFrame(schleife);
}
requestAnimationFrame(schleife);
function beben() { const b = $('#buehne'); b.classList.remove('bebt'); void b.offsetWidth; b.classList.add('bebt'); }

// ================= Klang (WebAudio, ohne Dateien) =================
let AC;
function ton(f, dauer = .35, typ = 'sine', laut = .18, wann = 0) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime + wann, o = AC.createOscillator(), g = AC.createGain();
    o.type = typ; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + dauer);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dauer + .05);
  } catch (e) {}
}
const klang = {
  ja() { [660, 880, 1320].forEach((f, i) => ton(f, .3, 'triangle', .14, i * .09)); },
  stern() { [1320, 1760, 2640].forEach((f, i) => ton(f, .25, 'sine', .1, i * .06)); },
  nein() { ton(220, .25, 'triangle', .12); ton(196, .3, 'triangle', .1, .12); },
  tipp() { ton(990, .12, 'sine', .08); },
  hops(i) { ton(440 * Math.pow(2, i / 12 * 2), .2, 'triangle', .12); },
  wiegen(i) { const m = [[523, 659], [494, 587], [440, 523]][i % 3]; m.forEach((f, k) => ton(f, 1.1, 'sine', .12, k * .45)); },
  nieser() { try { AC = AC || new AudioContext(); const n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate * .6, AC.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); n.buffer = b; const g = AC.createGain(); g.gain.value = .25;
    const fl = AC.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 2400; n.connect(fl).connect(g).connect(AC.destination); n.start(); } catch (e) {} },
  wusch() { for (let i = 0; i < 8; i++) ton(300 + i * 120, .15, 'sine', .06, i * .04); },
};

// ================= Vorlesen =================
// Aufnahmen: audio/index.json { "<schluessel>": "datei.mp3" } – sonst Sprachausgabe des Geräts.
let AUFNAHMEN = {};
fetch('audio/index.json').then(r => r.ok ? r.json() : {}).then(j => AUFNAHMEN = j).catch(() => {});
function schluessel(t) { let h = 2166136261; for (const c of t) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
let stimmeDE = null;
function stimmeWaehlen() {
  const v = speechSynthesis?.getVoices?.() || [];
  const de = v.filter(x => /^de/i.test(x.lang));
  stimmeDE = de.find(x => /google/i.test(x.name)) || de.find(x => /anna|helena|petra|marlene|vicki|katja/i.test(x.name)) || de[0] || null;
}
if (window.speechSynthesis) { stimmeWaehlen(); speechSynthesis.onvoiceschanged = stimmeWaehlen; }
let sprechNr = 0, audioJetzt = null;
let sagAbbruch = null; // offenes Versprechen der laufenden Aufnahme: beim Unterbrechen auflösen, sonst hängt das Spiel
function verstummen() { sprechNr++; try { speechSynthesis.cancel(); } catch (e) {} if (audioJetzt) { audioJetzt.pause(); audioJetzt = null; } const ab = sagAbbruch; sagAbbruch = null; ab?.(); }
// sagt Text; woerter: Liste von Spans zum Mitleuchten
function sag(text, woerter, opt = {}) {
  verstummen(); const nr = sprechNr;
  if (!text || (!S.stimme && !opt.immer)) { return warte(opt.immer ? 0 : 200); }
  const datei = AUFNAHMEN[schluessel(text)];
  const markiere = (anteil) => { if (!woerter) return; const k = Math.floor(anteil * woerter.length);
    woerter.forEach((w, i) => { w.classList.toggle('jetzt', i === k); w.classList.toggle('war', i < k); }); satzFolgen(woerter[k]); };
  const fertig = () => { if (woerter) woerter.forEach(w => { w.classList.remove('jetzt'); w.classList.add('war'); }); };
  if (datei) return new Promise(res => {
    const a = new Audio('audio/' + datei); audioJetzt = a;
    // Wortgewichte nach Länge
    const gew = woerter ? woerter.map(w => w.textContent.length + 2) : []; const sum = gew.reduce((x, y) => x + y, 0);
    a.ontimeupdate = () => { if (nr !== sprechNr || !woerter || !a.duration) return; const t = a.currentTime / a.duration * sum; let acc = 0, k = 0;
      for (; k < gew.length; k++) { acc += gew[k]; if (acc > t) break; } woerter.forEach((w, i) => { w.classList.toggle('jetzt', i === k); w.classList.toggle('war', i < k); }); satzFolgen(woerter[k]); };
    let fertigT; const ende = () => { clearTimeout(fertigT); if (sagAbbruch === ende) sagAbbruch = null; res(); }; sagAbbruch = ende;
    a.onloadedmetadata = () => { fertigT = setTimeout(ende, (a.duration + 3) * 1000); };
    a.onended = () => { if (nr === sprechNr) fertig(); ende(); };
    a.onerror = () => ende();
    a.play().catch(() => ende());
  });
  if (!window.speechSynthesis) return warte(text.length * 60);
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(opt.sprich || text.replace(/[„“]/g, '')); u.lang = stimmeDE?.lang || 'de-AT'; if (stimmeDE) u.voice = stimmeDE; u.rate = opt.rate || .92; u.pitch = opt.pitch || 1.05;
    let grenzen = false; const t0 = performance.now(); const dauer = text.length * 68;
    u.onboundary = e => { if (nr !== sprechNr || !woerter) return; grenzen = true; markiere(e.charIndex / text.length); };
    const tick = () => { if (nr !== sprechNr) return; if (!grenzen) markiere(Math.min(.999, (performance.now() - t0) / dauer)); if (!u._ende) requestAnimationFrame(tick); };
    u.onend = u.onerror = () => { u._ende = true; if (nr === sprechNr) { fertig(); res(); } else res(); };
    speechSynthesis.speak(u); requestAnimationFrame(tick);
    setTimeout(() => { if (!u._ende && !speechSynthesis.speaking) { u._ende = true; res(); } }, 1500);
  });
}
// Wort für die Sprachausgabe: GROSS → Groß (sonst buchstabiert sie)
const sprechbar = w => w.charAt(0) + w.slice(1).toLowerCase();

// ================= Text-Tafel =================
function mitName(t) { return t; }
// Text-Leiste: beim Vorlesen immer nur der aktuelle Satz (ein, zwei Zeilen), danach klappt sie zu einem kleinen Knopf ein.
// So bleibt das Bild frei. Antippen während des Vorlesens springt weiter, antippen danach zeigt den ganzen Text.
function textSetzen(t) {
  const box = $('#text'); box.innerHTML = ''; box.classList.remove('zu', 'offen');
  box.classList.toggle('satzweise', !!S.stimme);
  const spans = []; let satz = el('span', 'satz aktiv'); box.append(satz);
  t.split(/(\s+)/).forEach(teil => {
    if (/^\s+$/.test(teil)) { satz.append(teil); return; } if (!teil) return;
    const s = el('span', 'w', teil); satz.append(s); spans.push(s);
    if (/[.!?…]["“”»]?$/.test(teil) && !/^(z\.B\.|usw\.)$/.test(teil)) { satz = el('span', 'satz'); box.append(' ', satz); }
  });
  [...box.querySelectorAll('.satz')].forEach(x => { if (!x.textContent.trim()) x.remove(); });
  return spans;
}
function satzFolgen(w) { const s = w?.closest?.('.satz'); if (!s || s.classList.contains('aktiv')) return; s.parentElement.querySelectorAll('.satz.aktiv').forEach(x => x.classList.remove('aktiv')); s.classList.add('aktiv'); }
let erzaehltGerade = false;
async function erzaehle(t) { if (!t) return; const sp = textSetzen(t); erzaehltGerade = true; await sag(t, sp); erzaehltGerade = false; textZu(); }
function textZu() { const box = $('#text'); if (!S.stimme || !box.textContent.trim()) return; box.classList.add('zu'); box.classList.remove('offen'); }


// Lesewort mit Silbenbögen
function lesewort(w, opt = {}) {
  const silben = (SILBEN[w] || w).split('-');
  const box = el('span', 'lw'); const bu = el('span', 'bu');
  [...w].forEach((ch, i) => { const s = el(i === 0 && S.stufe === 1 ? 'b' : 'span', i === 0 && S.stufe === 1 ? 'an' : '', ch); bu.append(s); });
  const bo = el('span', 'silben'); if (w.length > 1) silben.forEach(() => bo.append(el('i')));
  box.append(bu, bo); return box;
}

// ================= Ablauf =================
let laeuft = 0; // Szenen-Token, damit alte Abläufe abbrechen
const aufraeumen = () => { $('#ebene').classList.remove('dimm'); $('#buehne').classList.remove('spielt'); $('#tafel').style.visibility = ''; $('#ebene').innerHTML = ''; $('#wahl').innerHTML = ''; $('#sterne').innerHTML = ''; };

async function geheZu(id) {
  if (id === '#neu') { const st = S.stufe, sti = S.stimme, en = S.enden, pr = S.profi; S = frisch(); S.stufe = st; S.stimme = sti; S.enden = en; S.profi = pr; sichern(); return geheZu('brief'); }
  const sz = SZENEN[id]; if (!sz) return;
  const tok = ++laeuft; verstummen(); aufraeumen();
  if (sz.geheim) { S.geheim = S.geheim || []; if (!S.geheim.includes(sz.geheim)) { S.geheim.push(sz.geheim); setTimeout(() => meldung('🔐 Ein Geheimort! ' + (S.geheim.length) + ' von 3', 3500), 800); } }
  S.szene = id; if (ORTE.some(o => o.id === id)) S.letzterOrt = id; const ersterBesuch = !S.gesehen.has(id);
  // Bild
  if (sz.bunt) werkstattBild(); else bildZeigen(sz.bild);
  if (sz.beim) sz.beim(S);
  rucksackZeigen();
  versteckterStern(id, sz);
  tippWunder(sz.bild);
  if (sz.karte) { await karte(tok, sz); S.gesehen.add(id); sichern(); return; }
  const txt = typeof sz.text === 'function' ? sz.text(S) : sz.text;
  S.gesehen.add(id); sichern();
  await warte(350); if (tok !== laeuft) return;
  await erzaehle(txt); if (tok !== laeuft) return;
  // Spiel
  let spiel = typeof sz.spiel === 'function' ? sz.spiel({ ...S, gesehen: new Set([...S.gesehen].filter(x => x !== id || !ersterBesuch)) }) : sz.spiel;
  if (id === 'werkstatt' && spiel?.typ === 'malen' && !FARB_REIHE.some(f => S.farben.has(f) && !S.gemalt.has(f))) spiel = null;
  if (spiel) {
    const mitTafel = ['brief', 'tippen', 'wischen'].includes(spiel.typ);
    if (!mitTafel) $('#tafel').style.visibility = 'hidden';
    $('#buehne').classList.add('spielt');
    const ok = await SPIELE[spiel.typ](spiel, tok, sz);
    $('#tafel').style.visibility = ''; $('#buehne').classList.remove('spielt');
    if (tok !== laeuft || ok === false) return;
    if (spiel.typ !== 'schreiben') $('#ebene').innerHTML = '';
    stickerGeben(id);
    if (sz.gib) for (const g of sz.gib) bekommen(g);
    if (sz.nimm) for (const g of sz.nimm) S.dinge.delete(g);
    rucksackZeigen(); sichern();
    const d = typeof sz.danach === 'function' ? sz.danach(S) : sz.danach;
    if (d) { await erzaehle(d); if (tok !== laeuft) return; }
  } else {
    if (sz.gib && !(sz.gib.every(g => S.farben.has(g) || S.dinge.has(g)))) { for (const g of sz.gib) bekommen(g); }
    if (sz.nimm) for (const g of sz.nimm) S.dinge.delete(g);
    rucksackZeigen(); sichern();
  }
  if (WISSEN_IN[id]) wissenKnopf(WISSEN_IN[id]);
  if (sz.ende) endeErreicht(sz.ende, tok);
  if (sz.himmelswort && S.himmelswort) himmelsSchrift(S.himmelswort, { klein: true });
  wahlZeigen(sz, tok);
}

function bekommen(g) {
  if (FARBEN[g]) { if (!S.farben.has(g)) { S.farben.add(g); klang.ja(); funken(50, 45, 50, FARBEN[g].hex, 1.4); farbFest(g); } }
  else if (DINGE[g]) { if (!S.dinge.has(g)) { S.dinge.add(g); klang.stern(); meldung(`${DINGE[g].icon} ${DINGE[g].name} im Rucksack`); } }
}
// Farbe gefunden: Band fliegt in den Rucksack, Flöckchens Melodie, Zähler
function farbFest(g) { // Kugel und Welle: effekte.js. Hier: Zähler und Flöckchens Melodie, mit jeder Farbe einen Halbton höher
  const n = S.farben.size; meldung(`${FARBEN[g].wort} gefunden! ${n} von 5`, 3200);
  const st = Math.pow(2, (n - 1) / 12); [659, 659, 587, 523, 587, 659, 659].forEach((f, i) => ton(f * st, i === 6 ? .5 : .22, 'triangle', .09, 1.9 + i * .18));
}
function rucksackZeigen() {
  const r = $('#rucksack'); r.innerHTML = '';
  $('#zaehler span').textContent = `${S.sterne.size}/${GESAMT_STERNE}`;
  if (!S.dinge.has('karte') && !S.farben.size) return;
  for (const f of FARB_REIHE) { const d = el('span', 'farbe' + (S.farben.has(f) ? '' : ' fehlt')); d.style.color = FARBEN[f].hex; d.title = FARBEN[f].wort; r.append(d); }
  for (const d of S.dinge) if (DINGE[d] && d !== 'karte') r.append(el('span', 'ding', DINGE[d].icon));
  $('#zaehler span').textContent = `${S.sterne.size}/${GESAMT_STERNE}`;
}
let meldT; function meldung(t, ms = 2200) { const m = $('#meldung'); m.textContent = t; m.classList.add('da'); clearTimeout(meldT); meldT = setTimeout(() => m.classList.remove('da'), ms); }

// Auswahl: 1. Tipp liest vor (Stufe 1/2), 2. Tipp geht
function wahlZeigen(sz, tok) {
  const w = $('#wahl'); w.innerHTML = '';
  const opts = (sz.wahl || []).filter(o => !o.wenn || o.wenn(S));
  opts.forEach(o => {
    const k = el('button', 'wahlk'); k.append(el('span', 'ic', o.icon), lesewort(o.wort));
    let gelesen = S.stufe === 3;
    k.onclick = async () => {
      klang.tipp();
      if (!gelesen) { gelesen = true; w.querySelectorAll('.wahlk').forEach(x => x.classList.remove('gewaehlt')); k.classList.add('gewaehlt');
        await wortVorlesen(k, o.wort); return; }
      verstummen(); geheZu(o.ziel);
    };
    let lang; k.onpointerdown = () => { lang = setTimeout(() => wortVorlesen(k, o.wort), 600); }; k.onpointerup = k.onpointerleave = () => clearTimeout(lang);
    w.append(k);
  });
  if (S.stufe === 1 && opts.length > 1) (async () => { for (const o of opts) { if (tok !== laeuft) return; const k = [...w.children][opts.indexOf(o)]; await wortVorlesen(k, o.wort); await warte(250); } })();
}
async function wortVorlesen(k, wort) {
  const buchst = [...k.querySelectorAll('.bu > *')];
  await sag(sprechbar(wort), buchst, { immer: true, sprich: sprechbar(wort) });
  buchst.forEach(b => b.classList.remove('jetzt', 'war'));
}

// ================= Versteckte Sternchen =================
const GESAMT_STERNE = Object.values(SZENEN).filter(s => s.stern).length;
function versteckterStern(id, sz) {
  if (!sz.stern || S.sterne.has(id)) return;
  const b = el('button', 'such', '★'); b.style.left = sz.stern[0] + '%'; b.style.top = sz.stern[1] + '%'; b.setAttribute('aria-label', 'Sternchen');
  b.onclick = e => { e.stopPropagation(); S.sterne.add(id); sichern(); b.classList.add('weg'); klang.stern(); funken(sz.stern[0], sz.stern[1], 24);
    const z = $('#zaehler'); z.classList.remove('hops'); void z.offsetWidth; z.classList.add('hops'); rucksackZeigen();
    const n = S.sterne.size;
    if (n === GESAMT_STERNE) meldung('Alle Sternchen gefunden! In der Werkstatt ist etwas aufgegangen …', 4000);
    else meldung(`Ein Sternchen! Schon ${n}.`);
    if (n >= 8 && !S.tuer) { S.tuer = true; sichern(); }
  };
  $('#sterne').append(b);
}

// ================= Bildposition-Helfer =================
const pos = (bild, was, std) => (POS[bild] && POS[bild][was]) || std;
function ringAn(x, y, r) { const g = el('div', 'ring'); g.style.left = x + '%'; g.style.top = y + '%'; g.style.width = g.style.height = (r * 2) + '%'; g.style.aspectRatio = '1'; g.style.height = 'auto'; return g; }
function hinweis(t) { const h = el('div', 'hinweis', t); $('#ebene').append(h); return h; }

// ================= Spiele =================
const SPIELE = {
  // Brief öffnen, KOMM lesen
  async brief(sp, tok) {
    const e = $('#ebene'); const b = el('div', 'brief'); e.append(b);
    hinweis('Tipp auf den Brief!');
    await new Promise(r => b.onclick = r); if (tok !== laeuft) return false;
    klang.ja(); funken(50, 62, 40); e.innerHTML = '';
    const blatt = el('div', 'briefblatt'); const gross = el('div', 'gross'); gross.append(lesewort('KOMM')); gross.append('!');
    blatt.append(gross, el('div', 'klein', 'mich besuchen! Fahr mit der Regenbogenrutschbahn zu mir in den Himmel.'),
      el('div', 'unterschrift', 'Dein ' + (NAME || 'kleiner Stern') + ' ★'));
    e.append(blatt);
    await erzaehle('Ein Brief vom kleinen Stern! Ganz oben steht ein Wort in großen Buchstaben. Kannst du es lesen? Dann tipp drauf!');
    await new Promise(r => gross.onclick = r); if (tok !== laeuft) return false;
    gross.classList.add('gelesen'); klang.ja(); funken(50, 30, 40);
    await sag('Komm!', [...gross.querySelectorAll('.bu > *')], { immer: true });
    await warte(300);
  },

  // etwas antippen (Mond niest)
  async tippen(sp, tok, sz) {
    const [x, y, r] = pos(sz.bild, sp.was, [80, 18, 12]);
    const e = $('#ebene'); const ziel = el('div', 'ziel'); Object.assign(ziel.style, { left: x + '%', top: y + '%', width: r * 2 + '%', aspectRatio: '1' });
    e.append(ringAn(x, y, r), ziel); hinweis(sp.hinweis);
    let n = 0;
    await new Promise(res => ziel.onclick = () => { n++; klang.tipp(); funken(x, y, 8, '#fff'); if (n >= 1) res(); });
    if (tok !== laeuft) return false;
    e.innerHTML = '';
    if (sp.effekt === 'nieser') {
      klang.nieser(); beben(); funken(x, y, 90, '#ffffff', 2.2);
      if (sz.bild === 'hatschi') {
        const [bx, by] = pos('hatschi', 'rutsche', [30, 70]);
        FARB_REIHE.forEach((f, i) => bandFliegt(bx, by, FARBEN[f].hex, [[-40, -20], [-10, -45], [30, -40], [45, 5], [-45, 15]][i]));
      } else if (sp.farbe) bandFliegt(x, y, FARBEN[sp.farbe].hex, [-30, 20]);
      await warte(1300);
    }
  },

  // Buchstaben nachspuren (Edurino-Stift oder Finger)
  async spuren(sp, tok) {
    const e = $('#ebene'); const c = el('canvas'); c.id = 'spur'; e.append(c);
    e.append(el('div', 'spurbuchstabe', `${sp.buchstabe} wie ${({ L: 'Laterne', B: 'Biene', R: 'Rot', G: sp.wort === 'GRÜN' ? 'Grün' : 'Gelb' })[sp.buchstabe] || ''}`));
    const ok = await spurSpiel(c, sp.buchstabe, sp.farbe || '#ffd27a', tok);
    if (!ok) return false;
    if (sp.gib) bekommen(sp.gib);
  },

  // Dinge finden und zählen
  async zaehlen(sp, tok, sz) {
    const e = $('#ebene'); const plaetze = pos(sz.bild, 'verstecke', [[14, 30], [30, 52], [66, 26], [82, 50], [48, 70], [22, 72], [74, 70]]);
    const leiste = el('div', 'leiste'); e.append(leiste); hinweis('Finde alle Nüsse!'); sag('Finde alle Nüsse!', null, { immer: true });
    const wahl = [...plaetze].sort(() => Math.random() - .5).slice(0, sp.n);
    let gef = 0;
    await new Promise(res => wahl.forEach(([x, y]) => { const d = el('button', 'ding-ziel', sp.ding); d.style.left = x + '%'; d.style.top = y + '%';
      d.onclick = () => { if (d.classList.contains('weg')) return; d.classList.add('weg'); gef++; klang.hops(gef); funken(x, y, 14);
        const z = el('div', 'z', `${sp.ding}<small>${gef}</small>`); leiste.append(z);
        sag(String(gef), null, { immer: true }); if (gef === sp.n) setTimeout(res, 700); };
      e.append(d); }));
    if (tok !== laeuft) return false;
    e.querySelector('.hinweis')?.remove();
    return zahlFrage(sp, tok, () => { leiste.querySelectorAll('small').forEach((s, i) => setTimeout(() => { s.parentElement.animate([{ scale: 1 }, { scale: 1.5 }, { scale: 1 }], 400); sag(String(i + 1), null, { immer: true }); }, i * 800)); });
  },

  // Blasen zählen (nur schauen)
  async blasen(sp, tok, sz) {
    const e = $('#ebene'); const [x, y] = pos(sz.bild, 'fisch', [50, 62]);
    const zeigen = async () => { for (let i = 0; i < sp.n; i++) { if (tok !== laeuft) return; const b = el('div', 'blase'); b.style.left = (x + (i % 2 ? 3 : -3)) + '%'; b.style.top = y + '%'; e.append(b); ton(500 + i * 90, .15, 'sine', .12); await warte(1300); } await warte(1200); };
    const h = hinweis('Schau genau!'); await zeigen(); h.remove(); if (tok !== laeuft) return false;
    return zahlFrage(sp, tok, zeigen);
  },

  // Treppe hinaufzählen
  async treppe(sp, tok) {
    const e = $('#ebene'); const pfote = el('div', 'pfote', '🐾'); e.append(pfote);
    const bildName = document.querySelector('#bild img.da')?.dataset.name; const echt = POS[bildName]?.stufen;
    const punkte = echt && echt.length >= sp.n ? echt.slice(0, sp.n) : Array.from({ length: sp.n }, (_, i) => [14 + i * (60 / (sp.n - 1)), 68 - i * (44 / (sp.n - 1))]);
    const st0 = POS[bildName]?.stufenStart || [6, 76]; pfote.style.left = st0[0] + '%'; pfote.style.top = st0[1] + '%';
    let nr = 0; const steine = [];
    await new Promise(res => punkte.forEach(([x, y], i) => { const s = el('button', 'stufe' + (i === 0 ? ' naechste' : ''), ''); s.style.left = x + '%'; s.style.top = y + '%'; steine.push(s);
      s.onclick = () => { if (i !== nr) { steine[nr].animate([{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], 400); return; }
        s.textContent = i + 1; s.classList.remove('naechste'); s.classList.add('fertig'); nr++; klang.hops(i * 2); sag(String(i + 1), null, { immer: true });
        pfote.style.left = x + '%'; pfote.style.top = y + '%'; funken(x, y, 10);
        if (nr < sp.n) steine[nr].classList.add('naechste'); else setTimeout(res, 900); };
      e.append(s); }));
    if (tok !== laeuft) return false;
    klang.ja(); await sag(`${sp.n} Stufen! Geschafft!`, null, { immer: true });
  },

  // Wort lesen und passendes Bild tippen
  async wort(sp, tok) {
    const e = $('#ebene'); const schild = el('div', 'schild'); schild.append(lesewort(sp.wort)); e.append(schild);
    const reihe = el('div', 'bildwahl'); e.append(reihe);
    e.append(el('div', 'frage', 'Was steht da? Tipp auf das richtige Bild!'));
    await sag('Was steht da? Tipp auf das richtige Bild!', null, { immer: true });
    if (S.stufe === 1) sag(`Das Wort fängt mit ${sp.wort[0]} an.`, null, { immer: true });
    schild.onclick = () => sag(sprechbar(sp.wort), [...schild.querySelectorAll('.bu > *')], { immer: true });
    let fehler = 0;
    await new Promise(res => sp.bilder.forEach((b, i) => { const k = el('button', 'bildk', b);
      k.onclick = () => { if (i === sp.richtig) { klang.ja(); funken(50, 63, 40); res(); }
        else { klang.nein(); k.classList.add('falsch'); fehler++; if (fehler >= 1) sag(sprechbar(sp.wort), [...schild.querySelectorAll('.bu > *')], { immer: true }); } };
      reihe.append(k); }));
    if (tok !== laeuft) return false;
  },

  // Wischen: Rutschen
  async wischen(sp, tok) {
    const e = $('#ebene'); const h = hinweis(sp.hinweis + ' ➜');
    const flaeche = el('div', 'ziel'); Object.assign(flaeche.style, { inset: '0', translate: '0 0', borderRadius: '0', position: 'absolute' }); e.append(flaeche);
    await new Promise(res => { let x0 = null; flaeche.onpointerdown = ev => { x0 = proz(ev)[0]; };
      flaeche.onpointermove = ev => { if (x0 == null) return; const [x, y] = proz(ev); funken(x, y, 2, '#cfeaff', .4); if (Math.abs(x - x0) > 25) { x0 = null; res(); } };
      flaeche.onpointerup = () => x0 = null; });
    if (tok !== laeuft) return false;
    h.remove(); klang.wusch();
    const img = document.querySelector('#bild img.da');
    img?.animate([{ transform: 'scale(1.05) translateX(0) rotate(0)' }, { transform: 'scale(1.25) translateX(-6%) rotate(-4deg)' }, { transform: 'scale(1.05) translateX(0) rotate(0)' }], { duration: 1800, easing: 'ease-in-out' });
    for (let i = 0; i < 12; i++) setTimeout(() => funken(30 + i * 4, 70, 6, '#cfeaff', 1), i * 100);
    await warte(1600);
  },

  // Schleichen zum Bären
  async schleichen(sp, tok, sz) {
    const e = $('#ebene'); e.append(el('div', 'bahn'));
    const [bx, by] = pos(sz.bild, 'baer', [62, 40]);
    const w = el('div', 'schleicher', '🐾'); w.style.left = '12%'; e.append(w);
    let zz = setInterval(() => { const z = el('div', 'zzz', 'z'); z.style.left = (bx + Math.random() * 6) + '%'; z.style.top = by + '%'; z.style.fontSize = (1 + Math.random()) + 'em'; e.append(z); setTimeout(() => z.remove(), 3000); }, 700);
    const h = hinweis('Ganz langsam schieben …');
    let x = 12, zieh = false, lt = 0, lx = 0, gesperrt = false;
    await new Promise(res => {
      w.onpointerdown = ev => { zieh = true; w.setPointerCapture(ev.pointerId); lt = performance.now(); lx = proz(ev)[0]; };
      w.onpointerup = () => zieh = false;
      w.onpointermove = ev => {
        if (!zieh || gesperrt) return; const [px] = proz(ev); const t = performance.now(); const dt = (t - lt) / 1000; if (dt < .03) return;
        const v = (px - lx) / dt; lt = t; lx = px;
        if (v > 22) { // zu schnell!
          gesperrt = true; zieh = false; beben(); ton(90, .5, 'sawtooth', .15);
          const g = el('div', 'grr', 'Grrmpf?'); e.append(g); x = Math.max(12, x - 12); w.style.left = x + '%';
          setTimeout(() => { g.remove(); gesperrt = false; }, 1400); return;
        }
        x = Math.min(70, Math.max(12, px)); w.style.left = x + '%'; if (Math.random() < .2) funken(x, 60, 2, '#fff', .3);
        if (x >= 69) res();
      };
    });
    clearInterval(zz); h.remove(); if (tok !== laeuft) return false;
    klang.ja(); bandFliegt(bx, by + 8, FARBEN.lila.hex, [-20, 10]); await warte(900);
  },

  // Schlaflied: Noten antippen
  async noten(sp, tok, sz) {
    const e = $('#ebene'); const [bx, by] = pos(sz.bild, 'baer', [62, 40]);
    const orte = [[22, 35], [38, 22], [30, 55]]; let n = 0;
    await new Promise(res => orte.slice(0, sp.n).forEach(([x, y], i) => { const b = el('button', 'note', ['♪', '♫', '♩'][i]); b.style.left = x + '%'; b.style.top = y + '%';
      b.onclick = () => { if (b.classList.contains('weg')) return; b.classList.add('weg'); klang.wiegen(n); n++; funken(x, y, 16, '#d9c8ff');
        const z = el('div', 'zzz', 'z'); z.style.left = bx + '%'; z.style.top = by + '%'; z.style.fontSize = (1 + n * .5) + 'em'; e.append(z);
        if (n === sp.n) setTimeout(res, 1600); };
      e.append(b); }));
    if (tok !== laeuft) return false;
  },

  // Farben in die Rutschbahn malen
  async malen(sp, tok) {
    const neu = FARB_REIHE.filter(f => S.farben.has(f) && !S.gemalt.has(f));
    for (const f of neu) {
      const fa = FARBEN[f]; const e = $('#ebene'); e.innerHTML = '';
      await sag(`${sprechbar(fa.wort)}. Mal ein ${fa.buchstabe}!`, null, { immer: true }); if (tok !== laeuft) return false;
      const c = el('canvas'); c.id = 'spur'; e.append(c);
      const schild = el('div', 'spurbuchstabe'); schild.append(lesewort(fa.wort)); schild.style.color = fa.hex; e.append(schild);
      const ok = await spurSpiel(c, fa.buchstabe, fa.hex, tok); if (!ok) return false;
      S.gemalt.add(f); sichern(); werkstattBild(); funken(70, 50, 60, fa.hex, 1.6); klang.ja(); await warte(700);
    }
    $('#ebene').innerHTML = '';
  },

  // Rutschbahn hinaufschieben
  async schieben(sp, tok) {
    const e = $('#ebene'); const pfad = [[12, 57], [27, 50], [45, 44], [64, 40], [78, 30], [74, 18], [60, 12], [78, 4]];
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.classList.add('weg');
    const d = 'M' + pfad.map(p => p.join(',')).join(' L');
    svg.innerHTML = `<path d="${d}" fill="none" stroke="#fff6d8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 10" opacity=".75" vector-effect="non-scaling-stroke" style="filter:drop-shadow(0 0 4px #ffd27a)"/>`;
    e.append(svg);
    const s = el('div', 'schlitten', '🛷'); e.append(s); const h = hinweis('Schieb hinauf! ⬆');
    const lage = t => { const n = pfad.length - 1, k = Math.min(n - 1, Math.floor(t * n)), u = t * n - k; return [pfad[k][0] + (pfad[k + 1][0] - pfad[k][0]) * u, pfad[k][1] + (pfad[k + 1][1] - pfad[k][1]) * u]; };
    let t = 0; const setze = () => { const [x, y] = lage(t); s.style.left = x + '%'; s.style.top = y + '%'; }; setze();
    await new Promise(res => { let zieh = false;
      s.onpointerdown = ev => { zieh = true; s.setPointerCapture(ev.pointerId); };
      s.onpointerup = () => zieh = false;
      s.onpointermove = ev => { if (!zieh) return; const [px, py] = proz(ev);
        // nächster Punkt auf dem Pfad (nur vorwärts)
        let best = t, bd = 1e9; for (let q = t; q <= Math.min(1, t + .15); q += .005) { const [x, y] = lage(q); const dd = (x - px) ** 2 + (y - py) ** 2; if (dd < bd) { bd = dd; best = q; } }
        if (best > t) { t = best; setze(); const [x, y] = lage(t); funken(x, y, 3, FARBEN[FARB_REIHE[Math.floor(Math.random() * 5)]].hex, .6); if (Math.random() < .15) klang.hops(Math.floor(t * 12)); }
        if (t > .97) res(); };
    });
    h.remove(); if (tok !== laeuft) return false;
    klang.wusch(); funken(84, 10, 80, '#fff', 2);
    document.querySelector('#bild img.da')?.animate([{ transform: 'scale(1.04)' }, { transform: 'scale(1.3) translate(-8%, 10%)' }], { duration: 1500, easing: 'ease-in', fill: 'forwards' });
    await warte(1400);
  },

  // Sterne antippen
  async funkeln(sp, tok) {
    const e = $('#ebene'); const h = hinweis(sp.hinweis); let n = 0;
    await new Promise(res => { for (let i = 0; i < sp.n; i++) { const x = 8 + (i + Math.random() * .8) * (84 / sp.n), y = 20 + Math.random() * 40; const b = el('button', 'such', '★');
      b.style.animationDelay = (-Math.random() * 3) + 's'; b.style.left = x + '%'; b.style.top = y + '%'; b.style.fontSize = 'calc(var(--h)*.07)';
      b.onclick = () => { if (b.dataset.t) return; b.dataset.t = 1; n++; klang.hops(n * 2); funken(x, y, 20);
        b.animate([{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(720deg) scale(1.8)' }, { transform: 'rotate(720deg) scale(0)' }], { duration: 900, fill: 'forwards' });
        if (n === sp.n) setTimeout(res, 800); }; e.append(b); } });
    h.remove(); if (tok !== laeuft) return false;
  },

  // Wort an den Himmel schreiben
  async schreiben(sp, tok) {
    const e = $('#ebene'); $('#tafel').style.visibility = 'hidden';
    const zeile = el('div', 'wortzeile'); e.append(zeile); let wort = '';
    const fertig = await tastatur(e, z => { if (wort.length < 9) { wort += z; zeile.textContent = wort; sag(z, null, { immer: true }); } },
      () => { wort = wort.slice(0, -1); zeile.textContent = wort; }, () => wort.length > 0, tok);
    $('#tafel').style.visibility = ''; if (!fertig || tok !== laeuft) return false;
    e.innerHTML = ''; S.himmelswort = wort; sichern();
    await himmelsSchrift(wort);
    const W = wort.toUpperCase();
    if (W === 'MOND') { await sag('„He, das bin ja ich!“, ruft der Mond. Hatschi!', null, { immer: true }); klang.nieser(); beben(); }
    else if (W === 'HATSCHI') { klang.nieser(); beben(); funken(50, 30, 120, '#fff', 2.5); await sag('Gesundheit!', null, { immer: true }); }
    else if (W === 'STERN') { for (let i = 0; i < 8; i++) setTimeout(() => { klang.stern(); funken(10 + Math.random() * 80, 10 + Math.random() * 40, 20); }, i * 220); await sag('Stern', null, { immer: true }); }
    else if (W === 'BÄR' || W === 'BAER') { TOENE.brumm(); await sag('Bär', null, { immer: true }); }
    else if (W === 'HONIG') { for (let i = 0; i < 10; i++) setTimeout(() => funken(Math.random() * 100, 5, 25, '#ffd23a', 1.2), i * 120); await sag('Honig', null, { immer: true }); }
    else if (W === 'EULE') { TOENE.uhu(); await sag('Eule', null, { immer: true }); }
    else if (W === 'NIKOLAUS') { TOENE.klingel(); funken(50, 30, 80, '#fff'); await sag('Nikolaus', null, { immer: true }); }
    else if (W.startsWith('FL')) { await sag('Auuuuuuu! Flöckchen heult vor Freude.', null, { immer: true }); }
    else await sag(sprechbar(wort), null, { immer: true });
  },

  // Geheime Lesemaschine (Anlaute + Quatschwörter)
  async lesemaschine(sp, tok) {
    const e = $('#ebene'); $('#tafel').style.visibility = 'hidden';
    if (!S.enden.has('geheim')) { S.enden.add('geheim'); sichern(); }
    const zeile = el('div', 'wortzeile'); e.append(zeile); let wort = ''; let anl;
    const knopfVor = el('button', 'knopf gross', '🔊 Vorlesen'); Object.assign(knopfVor.style, { position: 'absolute', right: '4%', top: '16%' });
    const knopfZu = el('button', 'knopf', '↩ Zurück'); Object.assign(knopfZu.style, { position: 'absolute', left: '4%', top: '16%' });
    e.append(knopfVor, knopfZu);
    knopfVor.onclick = () => { if (!wort) return; zeile.animate([{ scale: 1 }, { scale: 1.15 }, { scale: 1 }], 600); klang.ja(); sag(sprechbar(wort), null, { immer: true, rate: .8 }); };
    await new Promise(res => {
      knopfZu.onclick = res;
      tastatur(e, z => { if (wort.length < 12) wort += z; zeile.textContent = wort; anl?.remove(); const a = ANLAUTE[z];
        if (a) { anl = el('div', 'anlaut', `${a[0]}<div>${z} wie ${a[1]}</div>`); e.append(anl); sag(`${z} wie ${a[1]}`, null, { immer: true }); } },
        () => { wort = wort.slice(0, -1); zeile.textContent = wort; }, () => false, tok);
    });
    $('#tafel').style.visibility = ''; if (tok !== laeuft) return false;
  },
};

async function zahlFrage(sp, tok, nochmal) {
  const e = $('#ebene'); const fr = el('div', 'frage', sp.frage); e.append(fr);
  await sag(sp.frage, null, { immer: true });
  const box = el('div', 'zahlwahl'); e.append(box);
  const nb = el('button', 'knopf klein', '🔁 Nochmal'); Object.assign(nb.style, { position: 'absolute', right: '4%', top: '30%' }); e.append(nb);
  nb.onclick = () => nochmal && nochmal();
  await new Promise(res => sp.wahl.forEach(z => { const k = el('button', 'zahlk', z);
    k.onclick = () => { if (z === sp.n) { klang.ja(); funken(50, 50, 60); sag(String(z) + '!', null, { immer: true }); setTimeout(res, 600); }
      else { klang.nein(); k.classList.add('falsch'); sag('Hmm, zähl nochmal mit!', null, { immer: true }); nochmal && nochmal(); } };
    box.append(k); }));
  if (tok !== laeuft) return false;
}

function bandFliegt(x, y, farbe, [dx, dy]) {
  const b = el('div', 'band'); b.style.left = x + '%'; b.style.top = y + '%'; b.style.color = farbe; $('#buehne').append(b);
  b.animate([{ transform: 'translate(0,0) rotate(0) scale(.3)', opacity: 1 }, { transform: `translate(${dx * 4}%, ${dy * 4}%) rotate(${dx * 8}deg) scale(1)`, opacity: 1, offset: .6 },
    { transform: `translate(${dx * 6}%, ${dy * 6}%) rotate(${dx * 14}deg) scale(.6)`, opacity: 0 }], { duration: 1800, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
  const iv = setInterval(() => { const r = b.getBoundingClientRect(), bb = B(); funken((r.left + r.width / 2 - bb.left) / bb.width * 100, (r.top - bb.top) / bb.height * 100, 3, farbe, .5); }, 60);
  setTimeout(() => { clearInterval(iv); b.remove(); }, 1800);
}

// Tastatur
function tastatur(e, beiBuchstabe, loeschen, kannFertig, tok) {
  return new Promise(res => {
    const t = el('div', 'tasten');
    'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ'.split('').forEach(z => { const k = el('button', 'taste', z); k.onclick = () => { klang.tipp(); beiBuchstabe(z); }; t.append(k); });
    const del = el('button', 'taste sonder', '⌫'); del.onclick = () => { klang.tipp(); loeschen(); }; t.append(del);
    if (kannFertig()) {} // Zustand wird beim Tippen geprüft
    const ok = el('button', 'taste sonder', '✨'); ok.style.gridColumn = 'span 1';
    ok.onclick = () => { if (kannFertig()) { t.remove(); res(true); } else { klang.nein(); } };
    t.append(ok); e.append(t);
  });
}

// Sternenschrift am Himmel
async function himmelsSchrift(wort, opt = {}) {
  const e = $('#ebene'); const cv = el('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; e.append(cv);
  const b = B(); cv.width = b.width * devicePixelRatio; cv.height = b.height * devicePixelRatio; const ctx = cv.getContext('2d');
  const W = wort.toUpperCase().split('').filter(z => PUNKTE[z]);
  const zellen = W.length * 6 - 1, breite = Math.min(84, zellen * (opt.klein ? 2.2 : 3.4)), z = breite / zellen; // Prozent pro Zelle
  const zH = z * b.width / b.height; const x0 = 50 - breite / 2, y0 = opt.klein ? 8 : 18;
  const sterne = [];
  W.forEach((ch, i) => PUNKTE[ch].forEach((zeile, r) => [...zeile].forEach((v, c) => { if (v === '1') sterne.push({ x: x0 + (i * 6 + c) * z, y: y0 + r * zH, l: i, r, c, sx: Math.random() * 100, sy: 100 + Math.random() * 20 }); })));
  const linien = []; sterne.forEach(a => sterne.forEach(o => { if (a !== o && a.l === o.l && ((o.c === a.c + 1 && o.r === a.r) || (o.r === a.r + 1 && Math.abs(o.c - a.c) <= 1))) linien.push([a, o]); }));
  const t0 = performance.now(), D = opt.klein ? 1 : 2200;
  return new Promise(res => {
    const mal = () => {
      const t = Math.min(1, (performance.now() - t0) / D), k = 1 - Math.pow(1 - t, 3);
      ctx.clearRect(0, 0, cv.width, cv.height);
      const P = s => [(s.sx + (s.x - s.sx) * k) / 100 * cv.width, (s.sy + (s.y - s.sy) * k) / 100 * cv.height];
      if (t > .7) { ctx.strokeStyle = `rgba(255,226,150,${(t - .7) / .3 * .45})`; ctx.lineWidth = 1.5 * devicePixelRatio; ctx.beginPath(); linien.forEach(([a, o]) => { const [ax, ay] = P(a), [ox, oy] = P(o); ctx.moveTo(ax, ay); ctx.lineTo(ox, oy); }); ctx.stroke(); }
      const fl = performance.now() / 300;
      sterne.forEach((s, i) => { const [x, y] = P(s); const r = (opt.klein ? 1.8 : 3.2) * devicePixelRatio * (1 + .25 * Math.sin(fl + i)); ctx.fillStyle = '#fff6d8'; ctx.shadowColor = '#ffd27a'; ctx.shadowBlur = 14 * devicePixelRatio; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
      if (cv.isConnected) requestAnimationFrame(mal);
      if (t === 1 && !mal.fertig) { mal.fertig = true; res(); }
    };
    if (!opt.klein) { klang.wusch(); for (let i = 0; i < 6; i++) setTimeout(() => klang.stern(), 300 + i * 250); }
    mal();
  });
}

// ================= Nachspuren =================
function glaetten(p, n = 3) { // Punkte entlang der Polylinie verdichten
  const out = []; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const k = Math.max(1, Math.round(L / n));
    for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); } out.push(p[p.length - 1]); return out;
}
function spurSpiel(c, buchstabe, farbe, tok) {
  return new Promise(res => {
    const b = B(); c.width = b.width * devicePixelRatio; c.height = b.height * devicePixelRatio; const ctx = c.getContext('2d');
    const H = c.height * .62, X0 = c.width / 2 - H * .4, Y0 = c.height * .14; // Buchstabenkasten
    const P = ([x, y]) => [X0 + x / 100 * H, Y0 + y / 100 * H];
    const zuege = SPUREN[buchstabe].map(z => { const pts = glaetten(z, 3).map(P); return { pts, hit: pts.map(() => false), fertig: false }; });
    const tol = H * .11; let spur = []; let zieh = false; let alleFertig = false;
    const zeichne = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#0b1430c0'; ctx.beginPath(); ctx.roundRect(X0 - H * .15, Y0 - H * .1, H * 1.1, H * 1.2, H * .08); ctx.fill();
      ctx.lineCap = ctx.lineJoin = 'round';
      zuege.forEach((z, zi) => {
        ctx.strokeStyle = z.fertig ? farbe : '#fff6e2'; ctx.globalAlpha = z.fertig ? 1 : .28; ctx.lineWidth = H * .13; ctx.shadowColor = farbe; ctx.shadowBlur = z.fertig ? 30 : 0;
        ctx.beginPath(); z.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
        if (!z.fertig) { // Punkte-Mittellinie
          z.pts.forEach(([x, y], i) => { if (i % 2) return; ctx.fillStyle = z.hit[i] ? farbe : '#ffffffaa'; ctx.beginPath(); ctx.arc(x, y, z.hit[i] ? H * .022 : H * .012, 0, 7); ctx.fill(); });
          const naechster = zuege.findIndex(q => !q.fertig);
          if (zi === naechster) { const [sx, sy] = z.pts[0]; const puls = 1 + .2 * Math.sin(performance.now() / 200);
            ctx.fillStyle = '#4cd96b'; ctx.beginPath(); ctx.arc(sx, sy, H * .045 * puls, 0, 7); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.font = `bold ${H * .05}px Andika, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(zi + 1, sx, sy + 1);
            const [ex, ey] = z.pts[Math.min(z.pts.length - 1, 4)]; const a = Math.atan2(ey - sy, ex - sx); ctx.save(); ctx.translate(sx + Math.cos(a) * H * .09, sy + Math.sin(a) * H * .09); ctx.rotate(a);
            ctx.fillStyle = '#4cd96bcc'; ctx.beginPath(); ctx.moveTo(H * .03, 0); ctx.lineTo(-H * .02, -H * .022); ctx.lineTo(-H * .02, H * .022); ctx.fill(); ctx.restore(); }
        }
      });
      ctx.strokeStyle = farbe; ctx.lineWidth = H * .035; ctx.shadowColor = farbe; ctx.shadowBlur = 18; ctx.globalAlpha = .9;
      ctx.beginPath(); spur.forEach(([x, y], i) => i && spur[i - 1] && !spur[i - 1].neu ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      if (tok === laeuft && c.isConnected && !alleFertig) requestAnimationFrame(zeichne);
    };
    zeichne();
    const punkt = ev => { const r = c.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * c.width, (ev.clientY - r.top) / r.height * c.height]; };
    const pruefe = (p) => {
      zuege.forEach(z => { if (z.fertig) return; z.pts.forEach((q, i) => { if (!z.hit[i] && Math.hypot(q[0] - p[0], q[1] - p[1]) < tol) z.hit[i] = true; });
        const anteil = z.hit.filter(Boolean).length / z.hit.length;
        if (anteil > .82 && z.hit[0] | z.hit[1] && z.hit[z.hit.length - 1] | z.hit[z.hit.length - 2]) { z.fertig = true; klang.hops(zuege.filter(q => q.fertig).length * 3); funken(...[p[0] / c.width * 100, p[1] / c.height * 100], 20, farbe); spur = []; } });
      if (zuege.every(z => z.fertig) && !alleFertig) { alleFertig = true; zeichne(); klang.ja(); funken(50, 45, 80, farbe, 1.8);
        sag(SPUR_WORT[buchstabe] || buchstabe, null, { immer: true }); setTimeout(() => res(true), 1300); }
    };
    c.onpointerdown = ev => { zieh = true; c.setPointerCapture(ev.pointerId); const p = punkt(ev); p.neu = true; spur.push(p); pruefe(p); };
    c.onpointermove = ev => { if (!zieh) return; const evs = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev]; for (const e2 of evs) { const p = punkt(e2); spur.push(p); pruefe(p); } if (spur.length > 400) spur = spur.slice(-400); };
    c.onpointerup = c.onpointercancel = () => { zieh = false; };
  });
}

// ================= Werkstatt-Bild (grau → bunt) =================
function werkstattBild() {
  bildZeigen('werkstatt-grau');
  let bunt = $('#bunt'); if (!bunt) { bunt = el('img'); bunt.id = 'bunt'; bunt.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity 1.2s;opacity:0;pointer-events:none'; bunt.src = 'bilder/werkstatt-bunt.webp'; bunt.onerror = () => bunt.remove(); $('#bild').append(bunt); }
  bunt.style.opacity = ['werkstatt', 'fabrik', 'girlande'].includes(S.szene) && S.gemalt.size === 5 ? 1 : 0; // ganz oder gar nicht: das bunte Bild hat andere Posen
}
const _bz = bildZeigen; bildZeigen = function (n) { const b = $('#bunt'); if (b && n !== 'werkstatt-grau') b.style.opacity = 0; return _bz(n); };

// ================= Karte =================
async function karte(tok, sz) {
  const e = $('#ebene'); const txt = sz.text(S);
  ORTE.forEach(o => {
    if (o.wolke && (S.wuensche || 0) < 3) return;
    const p = pos('karte', o.id, [o.x, o.y]);
    const b = el('button', 'karte-ort'); b.style.left = p[0] + '%'; b.style.top = p[1] + '%';
    const kr = el('div', 'kreis'); if (o.farbe && S.farben.has(o.farbe)) { kr.classList.add('fertig'); kr.style.color = FARBEN[o.farbe].hex; }
    b.append(kr);
    if (o.wolke) { kr.textContent = '☁️'; kr.classList.add('wolkenort'); }
    if (o.wort) { const s = el('div', 'schildchen'); s.append(lesewort(o.wort)); b.append(s); }
    if (o.werkstatt) { const rp = el('div', 'regenpunkte'); FARB_REIHE.forEach(f => { const i = el('i'); i.style.background = S.gemalt.has(f) ? FARBEN[f].hex : S.farben.has(f) ? FARBEN[f].hex + '66' : 'transparent'; rp.append(i); }); b.append(rp);
      if (S.farben.size === 5) kr.style.boxShadow = '0 0 0 .14em #fff, 0 0 50px #fff'; }
    let gelesen = S.stufe === 3 || !o.wort;
    b.onclick = async () => { klang.tipp();
      if (!gelesen) { gelesen = true; await sag(sprechbar(o.wort), [...b.querySelectorAll('.bu > *')], { immer: true }); return; }
      verstummen(); funken(p[0], p[1], 30); await warte(250); geheZu(o.id); };
    e.append(b);
  });
  const lo = ORTE.find(o => o.id === S.letzterOrt) || ORTE.find(o => o.werkstatt); const lp = pos('karte', lo.id, [lo.x, lo.y]);
  e.append(floeckchenFigur(lp[0] + 6, lp[1] - 4));
  const schlaf = el('button', 'knopf karte-schlaf', '🌙 Gute Nacht'); schlaf.onclick = () => geheZu('schlafen'); e.append(schlaf);
  const spaet = new Date().getHours() >= 19;
  if (spaet) schlaf.style.boxShadow = '0 0 0 2px #fff, 0 0 30px #ffd27a';
  await warte(400); if (tok !== laeuft) return;
  await erzaehle(txt + (spaet && S.gesehen.has('karte') ? ' Flöckchen gähnt schon ein bisschen.' : ''));
}

// ================= Enden =================
const ENDEN = { wolke: ['☁️', 'Beim Wolkenschaf'], himmel: ['⭐', 'Im Himmel'], geheim: ['🔑', 'Die Lesemaschine'] };
function endeErreicht(id, tok) {
  const neu = !S.enden.has(id); S.enden.add(id); sichern();
  if (!neu || id === 'geheim') return;
  setTimeout(() => { if (tok !== laeuft) return; const k = el('div', 'endekarte');
    k.innerHTML = `<h3>Ein Ende gefunden: ${ENDEN[id][1]}</h3><div class="reihe">${Object.keys(ENDEN).map(x => S.enden.has(x) ? ENDEN[x][0] : '❔').join('')}</div><div style="font-size:.7em;margin-top:.3em">${S.enden.size} von 3 Enden</div>`;
    k.onclick = () => k.remove(); $('#ebene').append(k); klang.ja(); funken(50, 40, 80); setTimeout(() => k.remove(), 6000); }, 400);
}

// ================= Easter Eggs =================
// Figur aufs Tablet (mehrere Berührungen dicht beieinander, z. B. Edurino-Figur)
let figurT = 0;
$('#buehne').addEventListener('touchstart', ev => {
  if (ev.touches.length < 3) return; const b = B(); const xs = [...ev.touches].map(t => t.clientX), ys = [...ev.touches].map(t => t.clientY);
  const breit = Math.max(...xs) - Math.min(...xs), hoch = Math.max(...ys) - Math.min(...ys);
  if (Math.max(breit, hoch) > Math.min(b.width, b.height) * .22 || performance.now() - figurT < 6000) return;
  figurT = performance.now(); S.besuche++; sichern();
  const cx = (xs.reduce((a, c) => a + c) / xs.length - b.left) / b.width * 100, cy = (ys.reduce((a, c) => a + c) / ys.length - b.top) / b.height * 100;
  funken(cx, cy, 70, '#fff', 1.6); klang.stern();
  const saetze = ['Oh! Ein Besuch! Hallo, du!', 'Da bist du ja wieder! Flöckchen wedelt mit dem Schwanz.', 'Willst du mitkommen? Dann halt dich gut fest!', 'Du bist ja ein richtiger Freund geworden!'];
  meldung('✨ ' + saetze[Math.min(S.besuche - 1, saetze.length - 1)], 3500);
  sag(saetze[Math.min(S.besuche - 1, saetze.length - 1)], null, { immer: true });
}, { passive: true });
// Mond antippen: wimmel.js (HA, HA, HATSCHI)
// Nikolaus-Mitra dreimal: geheime Tür
$('#buehne').addEventListener('click', ev => {
  if (S.szene !== 'werkstatt') return; const m = POS['werkstatt-grau']?.mitra; if (!m) return;
  const [x, y] = proz(ev); if (Math.hypot(x - m[0], y - m[1]) > m[2]) return;
  S.mitra = (S.mitra || 0) + 1; klang.tipp(); funken(m[0], m[1], 12);
  if (S.mitra >= 3 && !S.tuer) { S.tuer = true; sichern(); meldung('🔑 Pssst … eine geheime Tür!'); wahlZeigen(SZENEN.werkstatt, laeuft); }
});

// ================= Titel & Menü =================
function titel() {
  verstummen(); aufraeumen(); $('#text').innerHTML = ''; bildZeigen('titel'); $('#titel').hidden = false;
  $('#name').value = NAME; const hatStand = S.gesehen.size > 0;
  $('#weiter').hidden = !hatStand; $('#neu').hidden = !hatStand; $('#los').hidden = hatStand;
  $('#post').hidden = !hatStand; $('#post').classList.toggle('neu', postDa());
}
function start(neu) {
  NAME = $('#name').value.trim(); if (NAME) localStorage.setItem('stern-name', NAME);
  if (matchMedia('(pointer:coarse)').matches && !document.fullscreenElement) { const d = document.documentElement; (d.requestFullscreen || d.webkitRequestFullscreen)?.call(d)?.catch?.(() => {}); }
  $('#titel').hidden = true; AC = AC || new (window.AudioContext || window.webkitAudioContext)();
  if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
  if (neu) { const st = S.stufe, sti = S.stimme, en = S.enden, pr = S.profi; S = frisch(); S.stufe = st; S.stimme = sti; S.enden = en; S.profi = pr; sichern(); geheZu('brief'); }
  else geheZu(S.szene && SZENEN[S.szene] && !['schreiber'].includes(S.szene) ? (SZENEN[S.szene].ende ? 'karte' : S.szene) : 'brief');
}
$('#post').onclick = () => { NAME = $('#name').value.trim() || NAME; AC = AC || new (window.AudioContext || window.webkitAudioContext)(); sternenpost(); };
$('#buchknopf').onclick = () => sternenbuch();
$('#los').onclick = () => start(true); $('#weiter').onclick = () => start(false);
$('#neu').onclick = () => { if ($('#neu').dataset.sicher) start(true); else { $('#neu').dataset.sicher = 1; $('#neu').textContent = 'Wirklich? Nochmal tippen'; } };
const STUFENHILFE = { 1: 'Die Wahl-Wörter werden vorgelesen, der erste Buchstabe ist groß und orange.', 2: 'Erst selbst lesen: einmal tippen liest das Wort vor, zweimal tippen geht weiter.', 3: 'Ein Tipp geht sofort weiter. Lange drücken liest vor.' };
function menueAuffrischen() {
  document.querySelectorAll('[data-stufe]').forEach(b => b.classList.toggle('an', +b.dataset.stufe === S.stufe));
  $('#stufehilfe').textContent = STUFENHILFE[S.stufe]; $('#stimme').textContent = S.stimme ? 'Vorlesen an' : 'Vorlesen aus'; $('#stimme').classList.toggle('an', S.stimme);
  $('#enden').textContent = Object.keys(ENDEN).map(x => S.enden.has(x) ? ENDEN[x][0] + ' ' + ENDEN[x][1] : '❔').join('  ·  ');
  $('#sterninfo').textContent = `${S.sterne.size} von ${GESAMT_STERNE} gefunden` + (S.tuer ? ' · geheime Tür offen' : ' · ab 8 öffnet sich etwas');
}
$('#menue').onclick = () => { menueAuffrischen(); $('#menuefeld').hidden = false; };
$('#zu').onclick = () => $('#menuefeld').hidden = true;
document.querySelectorAll('[data-stufe]').forEach(b => b.onclick = () => { S.stufe = +b.dataset.stufe; sichern(); menueAuffrischen(); if (S.szene && $('#titel').hidden) wahlZeigen(SZENEN[S.szene], laeuft); });
$('#stimme').onclick = () => { S.stimme = !S.stimme; if (!S.stimme) verstummen(); sichern(); menueAuffrischen(); };
$('#vollbild').onclick = () => { const d = document.documentElement; (document.fullscreenElement ? document.exitFullscreen() : (d.requestFullscreen || d.webkitRequestFullscreen).call(d))?.catch?.(() => {}); };
$('#zumtitel').onclick = () => { $('#menuefeld').hidden = true; laeuft++; titel(); };
$('#loeschen').onclick = () => { if ($('#loeschen').dataset.sicher) { localStorage.removeItem(SPEICHER); S = frisch(); $('#menuefeld').hidden = true; laeuft++; titel(); } else { $('#loeschen').dataset.sicher = 1; $('#loeschen').textContent = 'Wirklich alles löschen?'; } };
// Text antippen: nochmal vorlesen
$('#text').onclick = async () => { const box = $('#text'); const t = box.textContent.trim(); if (!t) return;
  if (erzaehltGerade) { verstummen(); return; } // Tippen springt weiter
  if (box.classList.contains('offen')) { verstummen(); box.classList.add('zu'); box.classList.remove('offen'); return; }
  box.classList.remove('zu'); box.classList.add('offen'); const sp = [...box.querySelectorAll('.w')]; sp.forEach(s => s.classList.remove('war', 'jetzt')); await sag(t, sp, { immer: true }); };

// titel() startet am Ende von lernen.js
