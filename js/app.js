// Anzeige und Bedienung. Ablauf: Aktion ändert `daten`, dann sichern und neu zeichnen.

import { UEBUNGEN } from './uebungen.js';
import { vorschlag, aufwaermsaetze, sollSaetze, naechsterTag, wochenbeginn } from './regeln.js';
import { laden, sichern, alsDatei, einlesen } from './speicher.js';

let daten = laden();
let ansicht = 'training';
let offen = -1;         // Übung im Vordergrund, -1 = keine
let zusatz = null;      // ausgeklappt unter der Übung: 'info' oder 'tausch'
let pauseEnde = null;

const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const zahl = (n) => String(n).replace('.', ',');
const alsZahl = (t) => parseFloat(String(t).replace(',', '.'));
const datum = (d) => new Date(d).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' });

// ---------- Logik der laufenden Einheit ----------

// Jedes Gerätemodell hat einen eigenen Verlauf, weil sich Gewichte nicht umrechnen lassen.
function verlaufVon(uebung, geraet) {
  return daten.einheiten.flatMap((e) => e.uebungen
    .filter((u) => u.uebung === uebung && u.geraet === geraet && u.saetze.length)
    .map((u) => ({ ...u, datum: e.datum })));
}

function neuerPosten(geplant, uebung, soll, geraet = daten.geraete[uebung] ?? '') {
  const info = UEBUNGEN[uebung];
  const verlauf = verlaufVon(uebung, geraet);
  const vorgabe = vorschlag(verlauf, { ...info, start: daten.plan.startgewichte[uebung] ?? info.start }, new Date());
  // Wiederholungen vorbelegen, damit meist ein Tipp genügt: gleiches Gewicht wie letztes Mal, sonst Untergrenze.
  const letzte = verlauf.at(-1)?.saetze ?? [];
  const wdh = (j) => (letzte[j]?.kg === vorgabe.kg ? letzte[j].wdh : info.bereich[0]);
  return {
    geplant, uebung, geraet, soll, vorgabe, reserve: null, aufgewaermt: 0,
    saetze: Array.from({ length: soll }, (_, j) => ({ kg: vorgabe.kg, wdh: wdh(j), fertig: false })),
  };
}

const istFertig = (u) => u.saetze.every((s) => s.fertig);

// Hängt davon ab, was heute schon trainiert wurde, und stimmt so auch bei freier Reihenfolge.
function aufwaermenFuer(u) {
  if (u.saetze.some((s) => s.fertig)) return [];
  const gruppen = daten.aktiv.uebungen
    .filter((x) => x !== u && x.saetze.some((s) => s.fertig)).map((x) => UEBUNGEN[x.uebung].gruppe);
  return aufwaermsaetze(u.saetze[0].kg, UEBUNGEN[u.uebung], gruppen);
}

function freieAlternativen(uebung) {
  const belegt = daten.aktiv.uebungen.map((u) => u.uebung);
  return UEBUNGEN[uebung].alternativen.filter((a) => !belegt.includes(a));
}

function starten(tag) {
  daten.aktiv = { tag, datum: new Date().toISOString(), uebungen: [], notiz: '' };
  for (const [geplant, saetze] of daten.plan.tage[tag]) {
    const wunsch = daten.ersatz[geplant] ?? geplant;
    const belegt = daten.aktiv.uebungen.some((u) => u.uebung === wunsch);
    const uebung = belegt ? freieAlternativen(wunsch)[0] : wunsch;
    if (uebung) daten.aktiv.uebungen.push(neuerPosten(geplant, uebung, sollSaetze(saetze, daten.einheiten.length, daten.plan.einstieg)));
  }
  oeffne(0);
}

function oeffne(i) {
  offen = i;
  zusatz = daten.aktiv.uebungen[i]?.vorgabe.typ === 'wechseln' ? 'tausch' : null;
}

// Nächste offene Übung nach der aktuellen, sonst die erste übersprungene.
function weiter() {
  const offene = daten.aktiv.uebungen.map((u, i) => (istFertig(u) ? -1 : i)).filter((i) => i >= 0);
  oeffne(offene.find((i) => i > offen) ?? offene[0] ?? -1);
}

function tauschen(i, neu) {
  const alt = daten.aktiv.uebungen[i];
  const erledigt = alt.saetze.filter((s) => s.fertig);
  // Von der App empfohlener Wechsel gilt dauerhaft, sonst nur heute (Gerät besetzt).
  if (alt.vorgabe.typ === 'wechseln') daten.ersatz[alt.geplant] = neu;
  if (erledigt.length) {
    alt.saetze = erledigt;
    daten.aktiv.uebungen.splice(i + 1, 0, neuerPosten(alt.geplant, neu, Math.max(1, alt.soll - erledigt.length)));
    oeffne(i + 1);
  } else {
    daten.aktiv.uebungen[i] = neuerPosten(alt.geplant, neu, alt.soll);
    oeffne(i);
  }
}

function geraetSetzen(i, name) {
  const u = daten.aktiv.uebungen[i];
  const geraet = name.trim();
  daten.geraete[u.uebung] = geraet;
  const neu = neuerPosten(u.geplant, u.uebung, u.soll, geraet);
  // Ohne andere Vorgabe nicht neu zeichnen: sonst ginge der Tipp verloren, der das Feld verlassen hat.
  const gleich = neu.vorgabe.kg === u.vorgabe.kg && neu.vorgabe.grund === u.vorgabe.grund;
  if (gleich || u.saetze.some((s) => s.fertig)) { u.geraet = geraet; return false; }
  daten.aktiv.uebungen[i] = neu;
  return true;
}

function beenden() {
  const einheit = daten.aktiv;
  einheit.uebungen = einheit.uebungen
    .map(({ aufgewaermt, ...u }) => ({ ...u, saetze: u.saetze.filter((s) => s.fertig).map(({ kg, wdh }) => ({ kg, wdh })) }))
    .filter((u) => u.saetze.length);
  daten.einheiten.push(einheit);
  daten.aktiv = null;
  pauseEnde = null;
}

// Zum Korrigieren von Tippfehlern: letzte Einheit wieder als laufende öffnen.
function wiederOeffnen() {
  const e = daten.einheiten.pop();
  for (const u of e.uebungen) u.saetze = u.saetze.map((s) => ({ ...s, fertig: true }));
  daten.aktiv = e;
  ansicht = 'training';
  offen = -1;
}

// ---------- Ansichten ----------

const DATEIFELD = '<input type="file" accept=".json,application/json" data-feld="import" aria-label="Datei auswählen">';

function ansichtOhnePlan() {
  return `<h1>Willkommen</h1><section class="karte"><h2>Plan laden</h2>
    <p class="leise">Wähle deine Plan-Datei oder eine Sicherung aus „Dateien“. Sie bleibt auf diesem Gerät.</p>${DATEIFELD}</section>`;
}

function ansichtStart() {
  const heute = new Date();
  const empfohlen = naechsterTag(daten.einheiten, heute);
  const woche = daten.einheiten.filter((e) => new Date(e.datum) >= wochenbeginn(heute)).length;
  const ausdauer = daten.plan.ausdauer.findLast((a) => new Date(`${a.ab}T00:00`) <= heute).text;
  const ausdauerFertig = daten.ausdauer.some((a) => new Date(a.datum) >= wochenbeginn(heute));
  const andere = Object.keys(daten.plan.tage).filter((t) => t !== empfohlen);

  return `
    <h1>Hallo ${esc(daten.plan.name)}</h1>
    <p class="leise">${woche} von 2–3 Einheiten diese Woche</p>
    <section class="karte">
      <h2>Einheit ${esc(empfohlen)}</h2>
      <ul class="liste">${daten.plan.tage[empfohlen].map(([id]) => `<li>${esc(UEBUNGEN[daten.ersatz[id] ?? id].name)}</li>`).join('')}</ul>
      <button class="haupt gross" data-aktion="starten" data-wert="${esc(empfohlen)}">Starten</button>
    </section>
    <div class="reihe">${andere.map((t) => `<button data-aktion="starten" data-wert="${esc(t)}">Einheit ${esc(t)}</button>`).join('')}</div>
    <button class="haken" data-aktion="${ausdauerFertig ? 'ausdauer-zurueck' : 'ausdauer'}" data-wert="${esc(ausdauer)}" aria-pressed="${ausdauerFertig}">
      <span>${esc(ausdauer)}</span><span>${ausdauerFertig ? '✓' : '○'}</span></button>`;
}

// Die aktuelle Übung steht immer oben, darunter die anderen zum Antippen.
function ansichtEinheit() {
  const { tag, uebungen, notiz } = daten.aktiv;
  const fertig = uebungen.filter(istFertig).length;
  const beendbar = uebungen.some((u) => u.saetze.some((s) => s.fertig));
  return `
    <p class="stand">Einheit ${esc(tag)} · ${fertig} von ${uebungen.length}</p>
    ${offen >= 0 ? ansichtUebung(uebungen[offen], offen) : ''}
    ${uebungen.map((u, i) => (i === offen ? '' : `<button class="haken ${istFertig(u) ? 'erledigt' : ''}" data-aktion="oeffnen" data-i="${i}">
      <span>${esc(UEBUNGEN[u.uebung].name)}</span><span>${istFertig(u) ? '✓' : `${u.saetze.filter((s) => s.fertig).length}/${u.saetze.length}`}</span></button>`)).join('')}
    ${fertig === uebungen.length ? `<textarea data-feld="notiz" rows="2" placeholder="Notiz (optional)" aria-label="Notiz">${esc(notiz)}</textarea>` : ''}
    ${beendbar ? `<button class="${fertig === uebungen.length ? 'haupt gross' : 'schlicht'}" data-aktion="beenden">Training beenden</button>`
      : '<button class="schlicht" data-aktion="verwerfen">Abbrechen</button>'}`;
}

// Nur das Kürzel steht sichtbar da, die ganze Begründung hinter dem i.
const KURZ = {
  steigern: '↑ mehr Gewicht', senken: '↓ weniger Gewicht', entlasten: '↓ heute leichter',
  wiedereinstieg: '↓ Wiedereinstieg', wechseln: '⇄ Übung wechseln',
};

function ansichtUebung(u, i) {
  const info = UEBUNGEN[u.uebung];
  const alternativen = freieAlternativen(u.uebung);
  return `<section class="karte uebung">
    <div class="titel"><h1>${esc(info.name)}</h1>
      ${alternativen.length ? `<button class="rund" data-aktion="zusatz" data-wert="tausch" aria-label="Übung tauschen" aria-pressed="${zusatz === 'tausch'}">⇄</button>` : ''}
      <button class="rund" data-aktion="zusatz" data-wert="info" aria-label="Erklärung" aria-pressed="${zusatz === 'info'}">i</button></div>
    ${KURZ[u.vorgabe.typ] ? `<p class="kurz">${KURZ[u.vorgabe.typ]}</p>` : ''}
    ${zusatz === 'info' ? `<p class="leise">${esc(u.vorgabe.grund)}</p><p class="leise">${esc(info.hinweis)}</p>` : ''}
    ${zusatz === 'tausch' ? `<div class="auswahl">${alternativen.map((id) => `<button data-aktion="tauschen" data-i="${i}" data-wert="${id}">${esc(UEBUNGEN[id].name)}</button>`).join('')}</div>` : ''}
    ${info.maschine ? `<input class="geraet" data-feld="geraet" data-i="${i}" value="${esc(u.geraet)}" placeholder="Gerät, z. B. Nautilus" aria-label="Gerätemodell" autocomplete="off">` : ''}
    ${ansichtSatz(u, i, info)}
  </section>`;
}

// Zeigt genau einen Schritt: Aufwärmsatz, Arbeitssatz oder die Frage nach der Reserve.
function ansichtSatz(u, i, info) {
  const erledigt = u.saetze.some((s) => s.fertig) ? `<div class="auswahl">${u.saetze.map((s, j) => (s.fertig
    ? `<button class="chip" data-aktion="satz-zurueck" data-i="${i}" data-j="${j}" aria-label="Satz ${j + 1} ändern">${zahl(s.kg)} × ${s.wdh} ✓</button>` : '')).join('')}</div>` : '';

  if (istFertig(u)) {
    return `${erledigt}<p class="schritt">Wie viele hättest du noch geschafft?</p>
      <div class="reihe">${[[0, '0'], [1, '1–2'], [3, '3+']].map(([w, t]) => `<button class="gross" data-aktion="reserve" data-i="${i}" data-wert="${w}" aria-pressed="${u.reserve === w}">${t}</button>`).join('')}</div>
      <button class="schlicht" data-aktion="satz-mehr" data-i="${i}">+ Satz</button>`;
  }

  const warm = aufwaermenFuer(u);
  const nr = u.aufgewaermt ?? 0;
  if (nr < warm.length) {
    const { kg, wdh } = warm[nr];
    return `<p class="schritt warm">Aufwärmen ${nr + 1} von ${warm.length}</p>
      <p class="ziel">${kg === null ? 'leicht' : `${zahl(kg)} kg`} × ${wdh}</p>
      <button class="haupt gross" data-aktion="warm" data-i="${i}">✓ Fertig</button>
      <button class="schlicht" data-aktion="warm-aus" data-i="${i}" data-wert="${warm.length}">Überspringen</button>`;
  }

  const j = u.saetze.findIndex((s) => !s.fertig);
  const s = u.saetze[j];
  const regler = (feld, wert, einheit, modus) => `<div class="regler">
      <button data-aktion="stufe" data-feld="${feld}" data-i="${i}" data-j="${j}" data-wert="-1" aria-label="${einheit} weniger">−</button>
      <label><input inputmode="${modus}" data-feld="${feld}" data-i="${i}" data-j="${j}" value="${wert}" placeholder="–" aria-label="${einheit}"><small>${einheit}</small></label>
      <button data-aktion="stufe" data-feld="${feld}" data-i="${i}" data-j="${j}" data-wert="1" aria-label="${einheit} mehr">+</button></div>`;
  return `${erledigt}<p class="schritt">Satz ${j + 1} von ${u.saetze.length} <small>Ziel ${info.bereich.join('–')}</small></p>
    ${regler('kg', s.kg === null ? '' : zahl(s.kg), 'kg', 'decimal')}
    ${regler('wdh', s.wdh ?? '', 'Wdh.', 'numeric')}
    <button class="haupt gross" data-aktion="satz" data-i="${i}" data-j="${j}">✓ Fertig</button>`;
}

function ansichtVerlauf() {
  if (!daten.einheiten.length) return '<h1>Verlauf</h1><p class="leise">Noch keine Einheit eingetragen.</p>';
  return `<h1>Verlauf</h1>
    ${daten.aktiv ? '' : '<button data-aktion="wieder-oeffnen">Letzte Einheit korrigieren</button>'}
    ${daten.einheiten.toReversed().map((e) => `<section class="karte"><h2>${datum(e.datum)} · Einheit ${e.tag}</h2>
      ${e.uebungen.map((u) => `<div class="zeile"><span>${esc(UEBUNGEN[u.uebung]?.name ?? u.uebung)}${u.geraet ? ` <small>${esc(u.geraet)}</small>` : ''}</span>
        <span class="werte">${u.saetze.map((s) => `${zahl(s.kg)}×${s.wdh}`).join(', ')}</span></div>`).join('')}
      ${e.notiz ? `<p class="leise">„${esc(e.notiz)}“</p>` : ''}</section>`).join('')}`;
}

function ansichtMobilitaet() {
  return `<h1>Mobilität</h1><p class="leise">Nach dem Training, etwa 8 Minuten</p>
    ${daten.plan.mobilitaet.map((m) => `<section class="karte"><h2>${esc(m.name)}</h2><p class="kurz">${esc(m.dauer)}</p><p class="leise">${esc(m.text)}</p></section>`).join('')}`;
}

function ansichtDaten() {
  return `<h1>Daten</h1>
    <section class="karte"><h2>Sichern und Check-in</h2>
      <p class="leise">Die Daten liegen nur auf diesem Handy. Am besten wöchentlich exportieren.</p>
      <button class="haupt" data-aktion="export">Exportieren</button></section>
    <section class="karte"><h2>Datei laden</h2>
      <p class="leise">Neuer Plan: Verlauf bleibt. Sicherung: ersetzt alles.</p>
      ${DATEIFELD}</section>`;
}

function zeichnen() {
  const ansichten = {
    training: daten.aktiv ? ansichtEinheit : ansichtStart,
    verlauf: ansichtVerlauf, mobilitaet: ansichtMobilitaet, daten: ansichtDaten,
  };
  $('main').innerHTML = (daten.plan ? ansichten[ansicht] : ansichtOhnePlan)();
  for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-current', b.dataset.wert === ansicht ? 'page' : 'false');
}

// ---------- Bedienung ----------

const AKTIONEN = {
  ansicht: ({ wert }) => { ansicht = wert; scrollTo(0, 0); },
  starten: ({ wert }) => { starten(wert); scrollTo(0, 0); },
  oeffnen: ({ i }) => { oeffne(i); scrollTo(0, 0); },
  zusatz: ({ wert }) => { zusatz = zusatz === wert ? null : wert; },
  warm: ({ i }) => { const u = daten.aktiv.uebungen[i]; u.aufgewaermt = (u.aufgewaermt ?? 0) + 1; },
  'warm-aus': ({ i, wert }) => { daten.aktiv.uebungen[i].aufgewaermt = Number(wert); },
  stufe: ({ i, j, wert, feld }) => {
    const u = daten.aktiv.uebungen[i];
    const weite = feld === 'kg' ? UEBUNGEN[u.uebung].schritt : 1;
    u.saetze[j][feld] = Math.max(0, (u.saetze[j][feld] ?? 0) + Number(wert) * weite);
  },
  'satz-mehr': ({ i }) => {
    const { saetze } = daten.aktiv.uebungen[i];
    saetze.push({ ...saetze.at(-1), fertig: false });
  },
  satz: ({ i, j }) => {
    const u = daten.aktiv.uebungen[i];
    const s = u.saetze[j];
    if (s.kg === null || !(s.wdh > 0)) { melden('Gewicht und Wiederholungen eintragen'); return; }
    s.fertig = true;
    // Der eben geschaffte Satz ist die beste Vorbelegung für die noch offenen.
    for (const rest of u.saetze.slice(j + 1)) if (!rest.fertig) Object.assign(rest, { kg: s.kg, wdh: s.wdh });
    pauseEnde = Date.now() + daten.plan.pauseSekunden * 1000;
  },
  'satz-zurueck': ({ i, j }) => { daten.aktiv.uebungen[i].saetze[j].fertig = false; },
  reserve: ({ i, wert }) => { daten.aktiv.uebungen[i].reserve = Number(wert); weiter(); scrollTo(0, 0); },
  tauschen: ({ i, wert }) => tauschen(i, wert),
  beenden: async () => {
    const alles = daten.aktiv.uebungen.every(istFertig);
    if (!alles && !await frage('Es sind noch Sätze offen. Trotzdem beenden?', 'Beenden')) return;
    beenden();
    ansicht = 'mobilitaet';
    scrollTo(0, 0);
  },
  verwerfen: () => { daten.aktiv = null; pauseEnde = null; },
  thema: () => {
    const dunkel = getComputedStyle(document.documentElement).colorScheme === 'dark'
      || (!localStorage.getItem('thema') && matchMedia('(prefers-color-scheme: dark)').matches);
    localStorage.setItem('thema', dunkel ? 'light' : 'dark');
    themaAnwenden();
  },
  'wieder-oeffnen': () => wiederOeffnen(),
  ausdauer: ({ wert }) => { daten.ausdauer.push({ datum: new Date().toISOString(), text: wert }); },
  'ausdauer-zurueck': () => { daten.ausdauer.pop(); },
  'pause-ende': () => { pauseEnde = null; },
  export: () => exportieren(),
};

document.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-aktion]');
  if (!el) return;
  const { aktion, wert, feld, i, j } = el.dataset;
  await AKTIONEN[aktion]({ wert, feld, i: Number(i), j: Number(j) });
  sichern(daten);
  zeichnen();
  zeigePause();
});

// Eingaben sofort sichern, aber nicht neu zeichnen, sonst verliert das Feld den Fokus.
document.addEventListener('input', (ev) => {
  const { feld, i, j } = ev.target.dataset;
  if (feld === 'notiz') daten.aktiv.notiz = ev.target.value;
  else if (feld === 'kg' || feld === 'wdh') {
    const n = feld === 'kg' ? alsZahl(ev.target.value) : parseInt(ev.target.value, 10);
    daten.aktiv.uebungen[i].saetze[j][feld] = Number.isNaN(n) ? null : n;
  } else return;
  sichern(daten);
});

document.addEventListener('change', async (ev) => {
  const { feld, i } = ev.target.dataset;
  if (feld === 'geraet') {
    const neuZeichnen = geraetSetzen(Number(i), ev.target.value);
    sichern(daten);
    if (neuZeichnen) zeichnen();
    return;
  } else if (feld === 'import') {
    try {
      const neu = einlesen(await ev.target.files[0].text(), daten);
      const text = neu.art === 'plan'
        ? 'Diesen Plan übernehmen? Dein Verlauf bleibt erhalten.'
        : `Alle Daten ersetzen? Einheiten in der Sicherung: ${neu.daten.einheiten.length}.`;
      if (!await frage(text, neu.art === 'plan' ? 'Übernehmen' : 'Ersetzen')) { zeichnen(); return; }
      daten = neu.daten;
      ansicht = 'training';
      melden(neu.art === 'plan' ? 'Plan übernommen.' : 'Wiederhergestellt.');
    } catch (fehler) { melden(`Import nicht möglich: ${fehler.message}`); return; }
  } else return;
  sichern(daten);
  zeichnen();
});

async function exportieren() {
  const datei = alsDatei(daten);
  if (navigator.canShare?.({ files: [datei] })) {
    try { await navigator.share({ files: [datei] }); } catch (f) { if (f.name !== 'AbortError') melden('Export hat nicht geklappt.'); }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(datei);
  a.download = datei.name;
  a.click();
}

// Rückfrage im eigenen Dialog. Liefert true nur beim Bestätigen.
function frage(text, ja) {
  const d = $('#frage');
  d.querySelector('p').textContent = text;
  d.querySelector('.haupt').textContent = ja;
  d.returnValue = '';
  d.showModal();
  return new Promise((fertig) => { d.addEventListener('close', () => fertig(d.returnValue === 'ja'), { once: true }); });
}

let meldungTimer;
function melden(text) {
  $('#meldung').textContent = text;
  clearTimeout(meldungTimer);
  meldungTimer = setTimeout(() => { $('#meldung').textContent = ''; }, 3500);
}

// Rechnet gegen die Uhrzeit, damit die Pause auch nach gesperrtem Bildschirm stimmt.
function zeigePause() {
  const el = $('#pause');
  el.hidden = pauseEnde === null;
  if (pauseEnde === null) return;
  const s = Math.ceil((pauseEnde - Date.now()) / 1000);
  el.classList.toggle('um', s <= 0);
  $('#pause span').textContent = s > 0 ? `Pause ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Pause vorbei';
}
setInterval(zeigePause, 500);

// Ohne eigene Wahl gilt die Einstellung des iPhones.
function themaAnwenden() {
  const thema = localStorage.getItem('thema');
  document.documentElement.style.colorScheme = thema ?? '';
  const grund = { light: '#f6f4f1', dark: '#161514' };
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.content = grund[thema ?? (m.media.includes('dark') ? 'dark' : 'light')];
}

themaAnwenden();
if (daten.aktiv) weiter(); // nach erneutem Öffnen dort weitermachen
zeichnen();
navigator.storage?.persist?.();
navigator.serviceWorker?.register('./sw.js', { updateViaCache: 'none' });
