// Anzeige und Bedienung. Ablauf: Aktion ändert `daten`, dann sichern und neu zeichnen.

import { UEBUNGEN } from './uebungen.js';
import { vorschlag, sollSaetze, naechsterTag, wochenbeginn } from './regeln.js';
import { laden, sichern, alsDatei, einlesen } from './speicher.js';

let daten = laden();
let ansicht = 'training';
let offen = 0;          // aufgeklappte Übung der laufenden Einheit
let pauseEnde = null;

const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const zahl = (n) => String(n).replace('.', ',');
const alsZahl = (t) => parseFloat(String(t).replace(',', '.'));
const datum = (d) => new Date(d).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' });

// ---------- Logik der laufenden Einheit ----------

// Jedes Gerätemodell hat einen eigenen Verlauf, weil sich Gewichte nicht umrechnen lassen.
// Durchgänge mit Schmerz zählen nicht für die Anpassung.
function verlaufVon(uebung, geraet) {
  return daten.einheiten.flatMap((e) => e.uebungen
    .filter((u) => u.uebung === uebung && u.geraet === geraet && !u.schmerz && u.saetze.length)
    .map((u) => ({ ...u, datum: e.datum })));
}

function neuerPosten(geplant, uebung, soll, geraet = daten.geraete[uebung] ?? '') {
  const vorgabe = vorschlag(verlaufVon(uebung, geraet), {
    ...UEBUNGEN[uebung],
    start: daten.plan.startgewichte[uebung] ?? UEBUNGEN[uebung].start,
  }, new Date());
  return {
    geplant, uebung, geraet, soll, vorgabe, reserve: null, schmerz: false,
    saetze: Array.from({ length: soll }, () => ({ kg: vorgabe.kg, wdh: null, fertig: false })),
  };
}

function freieAlternativen(uebung) {
  const belegt = daten.aktiv.uebungen.map((u) => u.uebung);
  return UEBUNGEN[uebung].alternativen.filter((a) => !belegt.includes(a) && !daten.gesperrt[a]);
}

function starten(tag) {
  daten.aktiv = { tag, datum: new Date().toISOString(), uebungen: [], ausgelassen: [], notiz: '' };
  for (const [geplant, saetze] of daten.plan.tage[tag]) {
    const wunsch = daten.ersatz[geplant] ?? geplant;
    const belegt = daten.aktiv.uebungen.some((u) => u.uebung === wunsch);
    const uebung = daten.gesperrt[wunsch] || belegt ? freieAlternativen(wunsch)[0] : wunsch;
    if (!uebung) { daten.aktiv.ausgelassen.push(wunsch); continue; }
    daten.aktiv.uebungen.push(neuerPosten(geplant, uebung, sollSaetze(saetze, daten.einheiten.length, daten.plan.einstieg)));
  }
  offen = 0;
}

function tauschen(i, neu) {
  const alt = daten.aktiv.uebungen[i];
  const erledigt = alt.saetze.filter((s) => s.fertig).length;
  // Von der App empfohlener Wechsel gilt dauerhaft, sonst nur heute (Gerät besetzt).
  if (alt.vorgabe.typ === 'wechseln') daten.ersatz[alt.geplant] = neu;
  if (erledigt || alt.schmerz) {
    const rest = Math.max(1, alt.soll - erledigt);
    daten.aktiv.uebungen.splice(i + 1, 0, neuerPosten(alt.geplant, neu, rest));
    offen = i + 1;
  } else {
    daten.aktiv.uebungen[i] = neuerPosten(alt.geplant, neu, alt.soll);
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
  const { ausgelassen, ...einheit } = daten.aktiv;
  einheit.uebungen = einheit.uebungen
    .map((u) => ({ ...u, saetze: u.saetze.filter((s) => s.fertig).map(({ kg, wdh }) => ({ kg, wdh })) }))
    .filter((u) => u.saetze.length || u.schmerz);
  if (einheit.uebungen.length) daten.einheiten.push(einheit);
  daten.aktiv = null;
  pauseEnde = null;
}

// Zum Korrigieren von Tippfehlern: letzte Einheit wieder als laufende öffnen.
function wiederOeffnen() {
  const e = daten.einheiten.pop();
  e.ausgelassen = [];
  for (const u of e.uebungen) u.saetze = u.saetze.map((s) => ({ ...s, fertig: true }));
  daten.aktiv = e;
  ansicht = 'training';
  offen = 0;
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
  const einstieg = daten.plan.einstieg.einheiten - daten.einheiten.length;

  return `
    <h1>Hallo ${esc(daten.plan.name)}</h1>
    <p class="leise">Diese Woche: ${woche} von 2–3 Einheiten</p>
    ${einstieg > 0 ? `<p class="hinweis">Einstiegsphase: noch ${einstieg} ${einstieg === 1 ? 'Einheit' : 'Einheiten'} mit weniger Sätzen.</p>` : ''}
    ${Object.entries(daten.plan.tage).map(([tag, slots]) => `
      <section class="karte ${tag === empfohlen ? 'empfohlen' : ''}">
        <h2>Einheit ${tag} ${tag === empfohlen ? '<span class="marke">als Nächstes</span>' : ''}</h2>
        <p class="leise">${slots.map(([id]) => esc(UEBUNGEN[daten.ersatz[id] ?? id].name)).join(' · ')}</p>
        <button class="${tag === empfohlen ? 'haupt' : ''}" data-aktion="starten" data-wert="${tag}">Starten</button>
      </section>`).join('')}
    <section class="karte">
      <h2>Ausdauer</h2>
      <p class="leise">Einmal pro Woche: ${esc(ausdauer)}</p>
      ${ausdauerFertig
        ? '<p>✓ Diese Woche erledigt</p><button data-aktion="ausdauer-zurueck">Rückgängig</button>'
        : `<button data-aktion="ausdauer" data-wert="${esc(ausdauer)}">Erledigt</button>`}
    </section>
    ${ansichtGesperrt()}`;
}

function ansichtGesperrt() {
  const ids = Object.keys(daten.gesperrt);
  if (!ids.length) return '';
  return `<section class="karte"><h2>Wegen Schmerz gesperrt</h2>
    ${ids.map((id) => `<div class="zeile"><span>${esc(UEBUNGEN[id]?.name ?? id)} <small>seit ${datum(daten.gesperrt[id])}</small></span>
      <button data-aktion="freigeben" data-wert="${id}">Freigeben</button></div>`).join('')}</section>`;
}

function ansichtEinheit() {
  const a = daten.aktiv;
  return `
    <h1>Einheit ${a.tag}</h1>
    <p class="leise">Reihenfolge frei wählbar, das Wichtigste am besten zuerst.</p>
    ${a.uebungen.map(ansichtUebung).join('')}
    ${a.ausgelassen.length ? `<p class="hinweis">Heute ausgelassen (gesperrt, keine Alternative frei): ${a.ausgelassen.map((id) => esc(UEBUNGEN[id].name)).join(', ')}</p>` : ''}
    <label>Notiz für den nächsten Check-in
      <textarea data-feld="notiz" rows="2">${esc(a.notiz)}</textarea></label>
    <button class="haupt" data-aktion="beenden">Training beenden</button>
    <button class="schlicht" data-aktion="verwerfen">Einheit verwerfen</button>`;
}

function ansichtUebung(u, i) {
  const info = UEBUNGEN[u.uebung];
  const fertig = u.saetze.filter((s) => s.fertig).length;
  const erledigt = u.schmerz || fertig >= u.saetze.length;
  const kopf = `<button class="kopf" data-aktion="oeffnen" data-i="${i}" aria-expanded="${i === offen}">
      <span>${erledigt ? '✓ ' : ''}${esc(info.name)}</span><small>${u.schmerz ? 'Schmerz' : `${fertig}/${u.saetze.length}`}</small></button>`;
  if (i !== offen) return `<section class="karte uebung ${erledigt ? 'erledigt' : ''}">${kopf}</section>`;

  const alternativen = freieAlternativen(u.uebung);
  const tausch = alternativen.length ? `<p class="beschriftung">${u.schmerz ? 'Stattdessen' : 'Gerät besetzt? Gleichwertig sind'}</p>
      <div class="auswahl">${alternativen.map((id) => `<button data-aktion="tauschen" data-i="${i}" data-wert="${id}">${esc(UEBUNGEN[id].name)}</button>`).join('')}</div>` : '';

  if (u.schmerz) {
    return `<section class="karte uebung">${kopf}
      <p class="hinweis">Übung beendet und gesperrt. Freigeben kannst du sie auf der Startseite.</p>${tausch}
      <button class="schlicht" data-aktion="schmerz-zurueck" data-i="${i}">War ein Versehen</button></section>`;
  }

  const [min, max] = info.bereich;
  return `<section class="karte uebung">${kopf}
    <p class="vorgabe">${u.soll} × ${min}–${max}${u.vorgabe.kg !== null ? ` mit ${zahl(u.vorgabe.kg)} kg` : ''}</p>
    <p class="grund ${u.vorgabe.typ}">${esc(u.vorgabe.grund)}</p>
    <p class="leise">${esc(info.hinweis)}</p>
    ${info.maschine ? `<label>Gerätemodell <input data-feld="geraet" data-i="${i}" value="${esc(u.geraet)}" placeholder="z. B. Nautilus" autocomplete="off" list="geraete-${i}"></label>
      <datalist id="geraete-${i}">${[...new Set(daten.einheiten.flatMap((e) => e.uebungen).filter((x) => x.uebung === u.uebung && x.geraet).map((x) => x.geraet))].map((g) => `<option value="${esc(g)}">`).join('')}</datalist>` : ''}
    ${u.saetze.map((s, j) => `<div class="satz ${s.fertig ? 'fertig' : ''}">
      <span>${j + 1}</span>
      <label><input inputmode="decimal" data-feld="kg" data-i="${i}" data-j="${j}" value="${s.kg === null ? '' : zahl(s.kg)}" aria-label="Gewicht Satz ${j + 1}"> kg</label>
      <label><input inputmode="numeric" data-feld="wdh" data-i="${i}" data-j="${j}" value="${s.wdh ?? ''}" aria-label="Wiederholungen Satz ${j + 1}"> Wdh.</label>
      <button data-aktion="satz" data-i="${i}" data-j="${j}" aria-label="Satz ${j + 1} erledigt" aria-pressed="${s.fertig}">✓</button></div>`).join('')}
    <button class="schlicht" data-aktion="satz-mehr" data-i="${i}">+ Satz</button>
    <p class="beschriftung">Wie viele hättest du im letzten Satz noch geschafft?</p>
    <div class="auswahl">${[[0, 'keine'], [1, '1–2'], [3, '3 oder mehr']].map(([w, t]) => `<button data-aktion="reserve" data-i="${i}" data-wert="${w}" aria-pressed="${u.reserve === w}">${t}</button>`).join('')}</div>
    ${tausch}
    <button class="warnung" data-aktion="schmerz" data-i="${i}">Schmerz: Übung abbrechen</button>
  </section>`;
}

function ansichtVerlauf() {
  if (!daten.einheiten.length) return '<h1>Verlauf</h1><p class="leise">Noch keine Einheit eingetragen.</p>';
  return `<h1>Verlauf</h1>
    ${daten.aktiv ? '' : '<button data-aktion="wieder-oeffnen">Letzte Einheit korrigieren</button>'}
    ${daten.einheiten.toReversed().map((e) => `<section class="karte"><h2>${datum(e.datum)} · Einheit ${e.tag}</h2>
      ${e.uebungen.map((u) => `<div class="zeile"><span>${esc(UEBUNGEN[u.uebung]?.name ?? u.uebung)}${u.geraet ? ` <small>${esc(u.geraet)}</small>` : ''}</span>
        <span class="werte">${u.saetze.map((s) => `${zahl(s.kg)}×${s.wdh}`).join(', ')}${u.schmerz ? ' ⚠︎' : ''}</span></div>`).join('')}
      ${e.notiz ? `<p class="leise">„${esc(e.notiz)}“</p>` : ''}</section>`).join('')}`;
}

function ansichtMobilitaet() {
  return `<h1>Mobilität</h1><p class="leise">Nach dem Training, etwa 8 Minuten. Ruhig atmen, nur bis zu einem angenehmen Zug.</p>
    ${daten.plan.mobilitaet.map((m) => `<section class="karte"><h2>${esc(m.name)}</h2><p class="vorgabe">${esc(m.dauer)}</p><p class="leise">${esc(m.text)}</p></section>`).join('')}`;
}

function ansichtDaten() {
  return `<h1>Daten</h1>
    <section class="karte"><h2>Sichern und Check-in</h2>
      <p class="leise">Deine Daten liegen nur auf diesem Handy. Exportiere sie regelmäßig in „Dateien“ nach iCloud Drive. Dieselbe Datei ist die Grundlage für den Check-in mit Claude.</p>
      <button class="haupt" data-aktion="export">Exportieren</button></section>
    <section class="karte"><h2>Datei laden</h2>
      <p class="leise">Ein neuer Plan ersetzt nur den Plan, dein Verlauf bleibt. Eine Sicherung ersetzt alles.</p>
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
  oeffnen: ({ i }) => { offen = offen === i ? -1 : i; },
  'satz-mehr': ({ i }) => {
    const { saetze } = daten.aktiv.uebungen[i];
    saetze.push({ kg: saetze.at(-1).kg, wdh: null, fertig: false });
  },
  satz: ({ i, j }) => {
    const u = daten.aktiv.uebungen[i];
    const s = u.saetze[j];
    if (s.fertig) { s.fertig = false; return; }
    if (!(s.kg >= 0) || s.kg === null || !(s.wdh > 0)) { melden('Bitte Gewicht und Wiederholungen eintragen.'); return; }
    s.fertig = true;
    // Tatsächlich benutztes Gewicht für die noch offenen Sätze übernehmen.
    for (const rest of u.saetze.slice(j + 1)) if (!rest.fertig) rest.kg = s.kg;
    pauseEnde = Date.now() + daten.plan.pauseSekunden * 1000;
  },
  reserve: ({ i, wert }) => { daten.aktiv.uebungen[i].reserve = Number(wert); },
  tauschen: ({ i, wert }) => tauschen(i, wert),
  schmerz: ({ i }) => {
    const u = daten.aktiv.uebungen[i];
    u.schmerz = true;
    daten.gesperrt[u.uebung] = new Date().toISOString();
    pauseEnde = null;
  },
  'schmerz-zurueck': ({ i }) => {
    const u = daten.aktiv.uebungen[i];
    u.schmerz = false;
    delete daten.gesperrt[u.uebung];
  },
  freigeben: ({ wert }) => { delete daten.gesperrt[wert]; },
  beenden: async () => {
    if (!daten.aktiv.uebungen.some((u) => u.schmerz || u.saetze.some((s) => s.fertig))) { melden('Noch kein Satz abgehakt.'); return; }
    if (!await frage('Training beenden? Nicht abgehakte Sätze werden nicht gespeichert.', 'Beenden')) return;
    beenden();
    ansicht = 'mobilitaet';
    scrollTo(0, 0);
  },
  verwerfen: async () => { if (await frage('Diese Einheit wirklich verwerfen?', 'Verwerfen')) { daten.aktiv = null; pauseEnde = null; } },
  'wieder-oeffnen': () => wiederOeffnen(),
  ausdauer: ({ wert }) => { daten.ausdauer.push({ datum: new Date().toISOString(), text: wert }); },
  'ausdauer-zurueck': () => { daten.ausdauer.pop(); },
  'pause-ende': () => { pauseEnde = null; },
  export: () => exportieren(),
};

document.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-aktion]');
  if (!el) return;
  const { aktion, wert, i, j } = el.dataset;
  await AKTIONEN[aktion]({ wert, i: Number(i), j: Number(j) });
  sichern(daten);
  zeichnen();
  zeigePause();
  // Karten ändern hier ihre Höhe: die offene Übung wieder ins Bild holen.
  if (['oeffnen', 'schmerz', 'tauschen'].includes(aktion)) {
    const kopf = $('.kopf[aria-expanded="true"]');
    if (kopf && kopf.getBoundingClientRect().top < 0) kopf.scrollIntoView();
  }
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

zeichnen();
navigator.storage?.persist?.();
navigator.serviceWorker?.register('./sw.js', { updateViaCache: 'none' });
