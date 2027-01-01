// Anzeige und Bedienung. Ablauf: Aktion ändert `daten`, dann sichern und neu zeichnen.

import { UEBUNGEN, uebungenSetzen } from './uebungen.js';
import { vorschlag, aufwaermsaetze, sollSaetze, naechsterTag, wochenbeginn, arbeitsgewicht, umrechnen } from './regeln.js';
import { staerkerAls, kurven, wochenInFolge } from './fortschritt.js';
import { testgewicht, ANTWORTEN, nachTestsatz, MAX_TESTSAETZE } from './startwerte.js';
import { expressPlan, checkinUebungen, checkinStand } from './planung.js';
import { MOBILITAET, ROUTINE, figur, schritte, dauer } from './mobilitaet.js';
import { laden, sichern, alsDatei, einlesen } from './speicher.js';

let daten = laden();
uebungenSetzen(daten.uebungen);
let ansicht = 'training';
let offen = -1;         // Übung im Vordergrund, -1 = keine
let zusatz = null;      // ausgeklappt unter der Übung: 'info' oder 'tausch'
let pauseEnde = null;
let abschluss = null;   // Zusammenfassung direkt nach dem Training
let mob = null;         // laufende Mobilitätsroutine: { liste, nr, halten, ende, rest }
let cardioInfo = false; // Erklärung zum Cardio-Haken aufgeklappt
let minuten = null;     // Express-Auswahl offen, mit dieser Dauer
let neu = null;         // was gerade abgehakt wurde, bekommt einmalig eine Animation

const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const zahl = (n) => String(n).replace('.', ',');
const alsZahl = (t) => parseFloat(String(t).replace(',', '.'));
const titelVon = (tag) => (tag.length === 1 ? `Einheit ${tag}` : tag); // sonst 'Express' oder 'Check-in'
const datum = (d) => new Date(d).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' });

// ---------- Logik der laufenden Einheit ----------

// Jedes Gerätemodell hat einen eigenen Verlauf, weil sich Gewichte nicht umrechnen lassen.
function verlaufVon(uebung, geraet) {
  return daten.einheiten.flatMap((e) => e.uebungen
    .filter((u) => u.uebung === uebung && u.geraet === geraet && u.saetze.length)
    .map((u) => ({ ...u, datum: e.datum })));
}

// Selbst eingetragen, aus dem Plan oder 0 bei Körpergewichtsübungen, sonst null.
function bekanntesGewicht(uebung) {
  const eigen = daten.startwerte[uebung];
  if (eigen?.kg >= 0 && eigen.wdh > 0) return umrechnen(eigen.kg, eigen.wdh, UEBUNGEN[uebung]);
  return daten.plan.startgewichte[uebung] ?? UEBUNGEN[uebung].start ?? null;
}

function bekannteGewichte() {
  return Object.keys(UEBUNGEN).map((uebung) => {
    const letzte = daten.einheiten.flatMap((e) => e.uebungen).findLast((u) => u.uebung === uebung && u.saetze.length);
    return { uebung, kg: letzte ? arbeitsgewicht(letzte) : bekanntesGewicht(uebung) };
  }).filter((b) => b.kg);
}

function pauseStarten(u) {
  pauseEnde = Date.now() + (UEBUNGEN[u.uebung].pause ?? daten.plan.pauseSekunden) * 1000;
}

// Alle Übungen des Plans mit dauerhaftem Ersatz: [{ geplant, uebung, saetze }]
const planUebungen = () => Object.values(daten.plan.tage).flat()
  .map(([geplant, saetze]) => ({ geplant, uebung: daten.ersatz[geplant] ?? geplant, saetze }));

function neuerPosten(geplant, uebung, soll, geraet = daten.geraete[uebung] ?? '') {
  const info = UEBUNGEN[uebung];
  const verlauf = verlaufVon(uebung, geraet);
  const vorgabe = vorschlag(verlauf, { ...info, start: bekanntesGewicht(uebung) }, new Date());
  // Ohne Verlauf und ohne bekanntes Gewicht wird zuerst herangetastet, beginnend bei einer vorsichtigen Schätzung.
  const test = vorgabe.kg === null ? 'tasten' : null;
  if (test) vorgabe.kg = testgewicht(uebung, bekannteGewichte(), daten.plan.koerper);
  // Wiederholungen vorbelegen, damit meist ein Tipp genügt: gleiches Gewicht wie letztes Mal, sonst Untergrenze.
  const letzte = verlauf.at(-1)?.saetze ?? [];
  // War noch viel Reserve, gleich zwei mehr vorschlagen.
  const extra = vorgabe.typ === 'mehr' ? 2 : 0;
  const wdh = (j) => (letzte[j]?.kg === vorgabe.kg ? Math.max(letzte[j].wdh, Math.min(letzte[j].wdh + extra, info.bereich[1])) : info.bereich[0]);
  return {
    geplant, uebung, geraet, soll, vorgabe, test, pruefung: daten.aktiv.tag === 'Check-in' && verlauf.length > 0, reserve: null, aufgewaermt: 0,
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
  starteMit(tag, daten.plan.tage[tag].map(([geplant, saetze]) => [geplant, sollSaetze(saetze, daten.einheiten.length, daten.plan.einstieg)]));
}

// liste: [[geplante Übung, Sätze]]
function starteMit(tag, liste) {
  daten.aktiv = { tag, datum: new Date().toISOString(), uebungen: [], notiz: '' };
  for (const [geplant, saetze] of liste) {
    const wunsch = daten.ersatz[geplant] ?? geplant;
    const belegt = daten.aktiv.uebungen.some((u) => u.uebung === wunsch);
    const uebung = belegt ? freieAlternativen(wunsch)[0] : wunsch;
    if (uebung) daten.aktiv.uebungen.push(neuerPosten(geplant, uebung, saetze));
  }
  minuten = null;
  oeffne(0);
}

const expressAuswahl = () => expressPlan({
  minuten,
  kandidaten: planUebungen().map((k) => ({
    ...k, unbekannt: bekanntesGewicht(k.uebung) === null && !verlaufVon(k.uebung, daten.geraete[k.uebung] ?? '').length,
  })),
  einheiten: daten.einheiten, heute: new Date(), pause: daten.plan.pauseSekunden,
  vorrang: daten.plan.vorrang, maxSaetze: sollSaetze(3, daten.einheiten.length, daten.plan.einstieg),
});

// Ein Satz pro Übung bis ans Limit. Übungen ohne Verlauf werden stattdessen herangetastet.
function checkinStarten() {
  starteMit('Check-in', checkinUebungen(daten.plan).map((id) => [id, 1]));
}

const checkinStatus = () => checkinStand({
  einheiten: daten.einheiten, planSeit: daten.planSeit ?? daten.plan.stand, spaeter: daten.checkinSpaeter, heute: new Date(),
});

// Gewicht gefunden: alle Sätze damit vorbelegen.
function gewichtGefunden(u, kg) {
  u.test = null;
  u.vorgabe.kg = kg;
  for (const s of u.saetze) Object.assign(s, { kg, wdh: UEBUNGEN[u.uebung].bereich[0] });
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
    .map(({ aufgewaermt, test, testNr, ...u }) => ({ ...u, saetze: u.saetze.filter((s) => s.fertig).map(({ kg, wdh }) => ({ kg, wdh })) }))
    .filter((u) => u.saetze.length);
  abschluss = {
    tag: einheit.tag,
    saetze: einheit.uebungen.reduce((n, u) => n + u.saetze.length, 0),
    staerker: staerkerAls(daten.einheiten, einheit),
  };
  neu = 'woche';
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

const HINWEIS = `<p class="leise hinweis">Privates Freizeitprojekt für Freunde und Familie, kein medizinischer Rat. Nutzung auf eigene Verantwortung.
  Bei Beschwerden vorher ärztlich abklären, bei Schmerzen aufhören.</p>`;

function ansichtOhnePlan() {
  return `<section class="karte"><h2>Plan laden</h2>
    <p class="leise">Wähle deine Plan-Datei oder eine Sicherung aus „Dateien“. Sie bleibt auf diesem Gerät.</p>${DATEIFELD}</section>${HINWEIS}`;
}

const frisch = (was) => (neu === was ? 'frisch' : '');
const dieseWoche = (liste) => liste.filter((e) => new Date(e.datum) >= wochenbeginn(new Date()));

// Rund 75 moderate Minuten pro Woche bringen den größten Teil des Nutzens (Garcia et al. 2023).
// Anstrengende Minuten zählen doppelt, wie in den WHO-Empfehlungen.
const CARDIO = [
  ['Richtig außer Atem: ab 40 min', 'Spinning, Joggen, Rudergerät, zügiges Schwimmen'],
  ['Locker bis mittel: ab 75 min', 'Radfahren, Padel, Volleyball, flottes Gehen'],
];

function ansichtWoche() {
  const geschafft = dieseWoche(daten.einheiten);
  const ziel = daten.plan.wochenziel ?? Object.keys(daten.plan.tage).length;
  const cardioZiel = daten.plan.cardio ?? 1;
  const cardio = dieseWoche(daten.ausdauer).length;
  const ausdauerFertig = cardio >= cardioZiel;
  const komplett = geschafft.length >= ziel && ausdauerFertig;
  return `<section class="karte woche ${komplett ? 'komplett' : ''}">
    <h2>${komplett ? 'Woche komplett! 🎉' : 'Diese Woche'}</h2>
    <div class="kreise">${Array.from({ length: Math.max(ziel, geschafft.length) }, (_, n) => `<span class="kreis ${n < geschafft.length ? 'voll' : ''} ${n === geschafft.length - 1 ? frisch('woche') : ''}">${n < geschafft.length ? '✓' : n + 1}</span>`).join('')}</div>
    ${cardioZiel ? `<div class="cardio"><button class="abhaken" data-aktion="${ausdauerFertig ? 'ausdauer-zurueck' : 'ausdauer'}" aria-pressed="${ausdauerFertig}">
      <span class="kreis ${ausdauerFertig ? 'voll' : ''} ${frisch('ausdauer')}">${ausdauerFertig ? '✓' : cardio ? `${cardio}/${cardioZiel}` : '🏃‍♀️'}</span><span>${cardioZiel} × Cardio</span></button>
      <button class="rund" data-aktion="cardio-info" aria-label="Was zählt als Cardio?" aria-pressed="${cardioInfo}">i</button></div>` : ''}
    ${cardioInfo ? `<dl class="beispiele">${CARDIO.map(([wie, was]) => `<dt>${wie}</dt><dd>${was}</dd>`).join('')}</dl>` : ''}
  </section>`;
}

function ansichtStart() {
  const empfohlen = naechsterTag(daten.einheiten, new Date(), daten.plan);
  const stand = checkinStatus();
  const andere = Object.keys(daten.plan.tage).filter((t) => t !== empfohlen);
  return `${ansichtWoche()}${stand ? ansichtCheckin(stand) : ''}
    <section class="karte">
      <h2>${esc(titelVon(empfohlen))}</h2>
      <ul class="liste">${daten.plan.tage[empfohlen].map(([id]) => `<li>${esc(UEBUNGEN[daten.ersatz[id] ?? id].name)}</li>`).join('')}</ul>
      <button class="haupt gross" data-aktion="starten" data-wert="${esc(empfohlen)}">Starten</button>
    </section>
    <div class="andere">${andere.map((t) => `<button data-aktion="starten" data-wert="${esc(t)}">${esc(titelVon(t))}</button>`).join('')}</div>
    ${minuten ? ansichtExpress() : '<button class="breit" data-aktion="express" data-wert="40">⚡ Wenig Zeit? Express</button>'}`;
}

function ansichtExpress() {
  return `<section class="karte"><h2>⚡ Express</h2>
    <div class="regler"><button data-aktion="express" data-wert="${Math.max(20, minuten - 5)}" aria-label="Weniger Zeit">−</button>
      <p class="ziel">${minuten} min</p>
      <button data-aktion="express" data-wert="${Math.min(75, minuten + 5)}" aria-label="Mehr Zeit">+</button></div>
    <button class="haupt gross" data-aktion="express-start">Starten</button>
    <button class="schlicht" data-aktion="express" data-wert="">Schließen</button></section>`;
}

function ansichtCheckin(stand) {
  return stand === 'planen'
    ? `<section class="karte"><h2>Zeit für deinen neuen Plan</h2>
      <p class="leise">Check-in erledigt. Exportiere deine Daten, daraus entsteht der neue Plan. Danach lädst du ihn unter „Daten“.</p>
      <button class="haupt" data-aktion="export">Exportieren</button>
      <button class="schlicht" data-aktion="plan-behalten">Plan behalten</button></section>`
    : `<section class="karte"><h2>Check-in fällig</h2>
      <p class="leise">Mehrere Übungen kommen gerade nicht weiter. Teste einmal deinen Stand, dann gibt es einen neuen Plan.</p>
      <button class="haupt" data-aktion="checkin">Check-in starten</button>
      <button class="schlicht" data-aktion="checkin-spaeter">In zwei Wochen erinnern</button></section>`;
}

// Der Weg durchs Training: feste Reihenfolge, erledigte Übungen füllen die Linie von oben nach unten.
function ansichtEinheit() {
  const { uebungen, notiz } = daten.aktiv;
  const alles = uebungen.every(istFertig);
  const begonnen = uebungen.some((u) => u.saetze.some((s) => s.fertig));
  return `<ol class="weg">${uebungen.map((u, i) => {
    const fertig = istFertig(u);
    return `<li class="${fertig ? 'erledigt' : ''} ${i === offen ? 'aktuell' : ''} ${frisch(`uebung${i}`)}"><span class="punkt">${fertig ? '✓' : i + 1}</span>
      ${i === offen ? ansichtUebung(u, i) : `<button class="etappe" data-aktion="oeffnen" data-i="${i}"><span>${esc(UEBUNGEN[u.uebung].name)}</span>
        <small>${fertig ? `${zahl(Math.max(...u.saetze.map((s) => s.kg)))} kg` : `${u.saetze.filter((s) => s.fertig).length}/${u.saetze.length}`}</small></button>`}</li>`;
  }).join('')}</ol>
    ${alles ? `<textarea data-feld="notiz" rows="2" placeholder="Notiz (optional)" aria-label="Notiz">${esc(notiz)}</textarea>` : ''}
    ${begonnen ? `<button class="${alles ? 'haupt gross' : 'breit'}" data-aktion="beenden">Training beenden</button>` : ''}
    <button class="schlicht" data-aktion="verwerfen">Training löschen</button>`;
}

// Nur das Kürzel steht sichtbar da, die ganze Begründung hinter dem i.
const KURZ = {
  steigern: '↑ mehr Gewicht', senken: '↓ weniger Gewicht', entlasten: '↓ heute leichter',
  wiedereinstieg: '↓ Wiedereinstieg', wechseln: '⇄ Übung wechseln', mehr: '↑ heute mehr Wiederholungen',
};

function ansichtUebung(u, i) {
  const info = UEBUNGEN[u.uebung];
  const alternativen = freieAlternativen(u.uebung);
  return `<section class="karte uebung">
    <div class="titel"><h2>${esc(info.name)}</h2>
      ${alternativen.length ? `<button class="rund" data-aktion="zusatz" data-wert="tausch" aria-label="Übung tauschen" aria-pressed="${zusatz === 'tausch'}">⇄</button>` : ''}
      <button class="rund" data-aktion="zusatz" data-wert="info" aria-label="Erklärung" aria-pressed="${zusatz === 'info'}">i</button></div>
    ${KURZ[u.vorgabe.typ] ? `<p class="kurz">${KURZ[u.vorgabe.typ]}</p>` : ''}
    ${zusatz === 'info' ? `<p class="leise">${esc(u.vorgabe.grund)}</p><p class="leise">${esc(info.hinweis)}</p>` : ''}
    ${zusatz === 'tausch' ? `<div class="auswahl">${alternativen.map((id) => `<button data-aktion="tauschen" data-i="${i}" data-wert="${id}">${esc(UEBUNGEN[id].name)}</button>`).join('')}</div>` : ''}
    ${info.maschine ? `<input class="geraet" data-feld="geraet" data-i="${i}" value="${esc(u.geraet)}" placeholder="Gerätename (optional)" aria-label="Gerätemodell" autocomplete="off">` : ''}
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

  const regler = (feld, j, wert, einheit, modus) => `<div class="regler">
      <button data-aktion="stufe" data-feld="${feld}" data-i="${i}" data-j="${j}" data-wert="-1" aria-label="${einheit} weniger">−</button>
      <label><input inputmode="${modus}" data-feld="${feld}" data-i="${i}" data-j="${j}" value="${wert}" placeholder="–" aria-label="${einheit}"><small>${einheit}</small></label>
      <button data-aktion="stufe" data-feld="${feld}" data-i="${i}" data-j="${j}" data-wert="1" aria-label="${einheit} mehr">+</button></div>`;
  const beide = (j) => regler('kg', j, u.saetze[j].kg === null ? '' : zahl(u.saetze[j].kg), 'kg', 'decimal')
    + regler('wdh', j, u.saetze[j].wdh ?? '', 'Wdh.', 'numeric');

  if (u.test === 'tasten') {
    return `<p class="schritt">Testsatz ${u.testNr ?? 1} <small>je ${info.bereich[0]} Wdh., max. ${MAX_TESTSAETZE}</small></p>
      ${u.testNr > 1 ? '<p class="leise">War noch zu leicht, deshalb jetzt mit mehr Gewicht.</p>' : ''}
      ${regler('kg', 0, u.saetze[0].kg === null ? '' : zahl(u.saetze[0].kg), 'kg', 'decimal')}
      <p class="schritt">Wie viele hättest du noch geschafft?</p>
      <div class="auswahl antworten">${ANTWORTEN.map((a, n) => `<button data-aktion="test-antwort" data-i="${i}" data-wert="${n}">${a.text}</button>`).join('')}</div>
      <button class="schlicht" data-aktion="test-art" data-i="${i}" data-wert="kenne">Ich kenne mein Gewicht</button>`;
  }
  if (u.test === 'kenne') {
    return `<p class="schritt">Was schaffst du gerade?</p>${beide(0)}
      <button class="haupt gross" data-aktion="test-kenne" data-i="${i}">Übernehmen</button>
      <button class="schlicht" data-aktion="test-art" data-i="${i}" data-wert="tasten">Lieber herantasten</button>`;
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
  return `${erledigt}<p class="schritt">${u.pruefung ? 'So viele saubere Wiederholungen wie möglich'
    : `Satz ${j + 1} von ${u.saetze.length} <small>Ziel ${info.bereich.join('–')}</small>`}</p>
    ${beide(j)}
    <button class="haupt gross" data-aktion="satz" data-i="${i}" data-j="${j}">✓ Fertig</button>`;
}

// Kleine Linie ohne Achsen: Es geht um die Richtung, die Werte stehen darunter in den Einheiten.
function linie(werte) {
  const min = Math.min(...werte);
  const spanne = Math.max(...werte) - min || 1;
  const punkte = werte.map((w, i) => [6 + (i / (werte.length - 1)) * 108, 34 - ((w - min) / spanne) * 28]);
  const [x, y] = punkte.at(-1);
  return `<svg class="kurve" viewBox="0 0 120 40" aria-hidden="true"><polyline pathLength="1" points="${punkte.map((q) => q.join(',')).join(' ')}"/><circle cx="${x}" cy="${y}" r="4"/></svg>`;
}

function ansichtVerlauf() {
  const { einheiten } = daten;
  if (!einheiten.length) return '<p class="leise">Nach deinem ersten Training siehst du hier deinen Fortschritt.</p>';
  const serie = wochenInFolge(einheiten, new Date());
  const reihen = kurven(einheiten);
  return `<div class="zahlen">
      <div class="karte"><strong>${einheiten.length}</strong><small>${einheiten.length === 1 ? 'Training' : 'Trainings'}</small></div>
      <div class="karte"><strong>${serie}</strong><small>${serie === 1 ? 'Woche' : 'Wochen'} in Folge</small></div></div>
    <section class="karte"><h2>Deine Kraft</h2>
      ${reihen.length ? reihen.map((k) => `<div class="zeile"><span>${esc(UEBUNGEN[k.uebung].name)}${k.geraet ? `<br><small>${esc(k.geraet)}</small>` : ''}</span>
        ${linie(k.werte)}<strong class="werte">+${k.prozent} %</strong></div>`).join('')
        + '<small>Dein Bestwert seit dem ersten Mal, geschätzt aus Gewicht und Wiederholungen</small>'
        : '<p class="leise">Sobald deine geschätzte Kraft steigt, erscheint hier deine Kurve.</p>'}</section>
    ${einheiten.map((e, i) => `<details class="karte"><summary><span>${esc(titelVon(e.tag))}</span><small>${datum(e.datum)}</small></summary>
      ${e.uebungen.map((u) => `<div class="zeile"><span>${esc(UEBUNGEN[u.uebung]?.name ?? u.uebung)}${u.geraet ? `<br><small>${esc(u.geraet)}</small>` : ''}</span>
        <span class="werte">${u.saetze.map((s) => `${zahl(s.kg)} × ${s.wdh}`).join('<br>')}</span></div>`).join('')}
      ${e.notiz ? `<p class="leise">„${esc(e.notiz)}“</p>` : ''}
      <div class="reihe">${i === einheiten.length - 1 && !daten.aktiv ? '<button data-aktion="wieder-oeffnen">Ändern</button>' : ''}
        <button data-aktion="einheit-loeschen" data-i="${i}">Löschen</button></div></details>`).reverse().join('')}`;
}

const uhr = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function ansichtMobilitaet() {
  if (mob) return ansichtRoutine();
  const start = `<button class="haupt gross" data-aktion="mob-start">Mobilität starten · ${Math.round(dauer(schritte(ROUTINE)) / 60)} min</button>`;
  if (abschluss) {
    const { tag, saetze, staerker } = abschluss;
    return `<section class="karte geschafft"><span class="kreis voll riesig ${frisch('woche')}">✓</span>
        <h2>${esc(titelVon(tag))} geschafft!</h2><p class="leise">${saetze} ${saetze === 1 ? 'Satz' : 'Sätze'}</p>
        ${staerker.length ? `<p class="kurz">Neue Bestleistung</p><ul class="liste">${staerker.map((id) => `<li>↑ ${esc(UEBUNGEN[id].name)}</li>`).join('')}</ul>` : ''}</section>
      ${start}<button class="schlicht" data-aktion="fertig">Heute ohne</button>`;
  }
  return `${start}${ROUTINE.map((n) => `<section class="karte vorschau">${figur(n)}<div><h2>${esc(n)}</h2><p class="leise">${esc(MOBILITAET[n].text)}</p></div></section>`).join('')}`;
}

// Läuft von allein durch: kurz einrichten, halten, weiter. Nur mitmachen.
function ansichtRoutine() {
  const schritt = mob.liste[mob.nr];
  return `<section class="karte routine">
      <p class="leise">${mob.nr + 1} von ${mob.liste.length}</p>
      ${figur(schritt.name, schritt.gespiegelt)}
      <h2>${esc(schritt.name)}</h2>
      <p class="kurz">${esc(schritt.zusatz)}</p>
      <p class="leise">${esc(MOBILITAET[schritt.name].text)}</p>
      <p class="beschriftung">${mob.halten ? 'Mitmachen' : 'Einrichten'}</p>
      <p class="ziel" id="mob-zeit">${uhr(mobRest())}</p>
    </section>
    <div class="reihe"><button class="gross" data-aktion="mob-pause">${mob.rest === null ? 'Pause' : 'Weiter'}</button>
      <button class="gross" data-aktion="mob-weiter">Überspringen</button></div>
    <button class="schlicht" data-aktion="fertig">Beenden</button>`;
}

const mobRest = () => Math.max(0, mob.rest ?? Math.ceil((mob.ende - Date.now()) / 1000));

function mobStarten() {
  mob = { liste: schritte(ROUTINE), nr: 0, halten: false, ende: 0, rest: null };
  mob.ende = Date.now() + mob.liste[0].bereit * 1000;
  abschluss = null;
  bildschirmAn();
}

function mobWeiter(ueberspringen) {
  if (!mob.halten && !ueberspringen) {
    mob.halten = true;
  } else {
    mob.nr += 1;
    mob.halten = false;
  }
  mob.rest = null;
  if (mob.nr >= mob.liste.length) { mobEnde(); melden('Fertig, stark! 💪'); return; }
  const schritt = mob.liste[mob.nr];
  mob.ende = Date.now() + (mob.halten ? schritt.sekunden : schritt.bereit) * 1000;
}

function mobPause() {
  if (mob.rest === null) mob.rest = mobRest();
  else { mob.ende = Date.now() + mob.rest * 1000; mob.rest = null; bildschirmAn(); }
}

function mobEnde() {
  mob = null;
  abschluss = null;
  ansicht = 'training';
  wachhalter?.release();
  wachhalter = null;
}

// Der Bildschirm soll beim Mitmachen nicht ausgehen. Ältere iPhones können das nicht, dann eben ohne.
let wachhalter = null;
async function bildschirmAn() {
  try { wachhalter = await navigator.wakeLock?.request('screen'); } catch { wachhalter = null; }
}

// Für alle, die ihre Gewichte schon kennen: einmal eintragen statt herantasten.
function ansichtStartwerte() {
  const offene = [...new Set(planUebungen().map((k) => k.uebung))]
    .filter((id) => !daten.einheiten.some((e) => e.uebungen.some((u) => u.uebung === id)));
  if (!offene.length) return '';
  const feld = (id, name, modus, text) => `<input inputmode="${modus}" data-feld="start-${name}" data-uebung="${id}" value="${esc(zahl(daten.startwerte[id]?.[name] ?? ''))}" placeholder="${text}" aria-label="${esc(UEBUNGEN[id].name)}, ${text}">`;
  return `<details class="karte"><summary>Startgewichte eintragen</summary>
    <p class="leise">Nur was du kennst. Den Rest findet die App mit dir beim ersten Training.</p>
    ${offene.map((id) => `<div class="zeile startwert"><span>${esc(UEBUNGEN[id].name)}</span>${feld(id, 'kg', 'decimal', 'kg')}${feld(id, 'wdh', 'numeric', 'Wdh.')}</div>`).join('')}</details>`;
}

function ansichtDaten() {
  return `
    <section class="karte"><h2>Sichern und Check-in</h2>
      <p class="leise">Die Daten liegen nur auf diesem Handy. Am besten wöchentlich exportieren.</p>
      <button class="haupt" data-aktion="export">Exportieren</button>
      ${daten.aktiv ? '' : '<button class="breit" data-aktion="checkin">Check-in-Training starten</button>'}</section>
    ${ansichtStartwerte()}
    <section class="karte"><h2>Datei laden</h2>
      <p class="leise">Neuer Plan: Verlauf bleibt. Sicherung: ersetzt alles.</p>
      ${DATEIFELD}</section>${HINWEIS}`;
}

function zeichnen() {
  const aktiv = daten.aktiv;
  const ansichten = {
    training: [aktiv ? titelVon(aktiv.tag) : `Hallo ${daten.plan?.name}`, aktiv ? ansichtEinheit : ansichtStart],
    verlauf: ['Verlauf', ansichtVerlauf], mobilitaet: ['Mobilität', ansichtMobilitaet], daten: ['Daten', ansichtDaten],
  };
  const [titel, inhalt] = daten.plan ? ansichten[ansicht] : ['Willkommen', ansichtOhnePlan];
  $('#kopf h1').textContent = titel;
  $('main').innerHTML = inhalt();
  neu = ansicht === 'mobilitaet' && neu === 'woche' ? neu : null; // auf der Startseite noch einmal zeigen

  const balken = $('#kopf progress');
  const saetze = aktiv?.uebungen.flatMap((u) => u.saetze) ?? [];
  balken.hidden = !aktiv || ansicht !== 'training';
  balken.max = saetze.length || 1;
  balken.value = saetze.filter((s) => s.fertig).length;
  for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-current', b.dataset.wert === ansicht ? 'page' : 'false');
}

// Holt die aktuelle Übung unter die Kopfzeile, so rutscht man im Training nach unten.
function zurUebung() {
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('.aktuell')?.scrollIntoView({ block: 'start', behavior: ruhig ? 'auto' : 'smooth' });
}

// ---------- Bedienung ----------

const AKTIONEN = {
  ansicht: ({ wert }) => { ansicht = wert; abschluss = null; scrollTo(0, 0); },
  starten: ({ wert }) => { starten(wert); scrollTo(0, 0); },
  express: ({ wert }) => { minuten = Number(wert) || null; },
  'express-start': () => {
    starteMit('Express', expressAuswahl().map((w) => [w.geplant, w.saetze]));
    scrollTo(0, 0);
  },
  checkin: () => { checkinStarten(); ansicht = 'training'; scrollTo(0, 0); },
  'checkin-spaeter': () => { daten.checkinSpaeter = new Date(Date.now() + 14 * 864e5).toISOString(); },
  'plan-behalten': () => { daten.planSeit = new Date().toISOString(); },
  'test-art': ({ i, wert }) => { daten.aktiv.uebungen[i].test = wert; },
  'test-kenne': ({ i }) => {
    const u = daten.aktiv.uebungen[i];
    const { kg, wdh } = u.saetze[0];
    if (kg === null || !(wdh > 0)) { melden('Gewicht und Wiederholungen eintragen'); return; }
    gewichtGefunden(u, umrechnen(kg, wdh, UEBUNGEN[u.uebung]));
  },
  'test-antwort': ({ i, wert }) => {
    const u = daten.aktiv.uebungen[i];
    const info = UEBUNGEN[u.uebung];
    const antwort = ANTWORTEN[wert];
    const { kg } = u.saetze[0];
    if (kg === null) { melden('Gewicht eintragen'); return; }
    const { kg: neuesGewicht, weiter: nochEiner } = nachTestsatz(kg, antwort, u.testNr ?? 1, info.schritt);
    pauseStarten(u);
    if (nochEiner) {
      u.saetze[0].kg = neuesGewicht;
      u.testNr = (u.testNr ?? 1) + 1;
      return;
    }
    gewichtGefunden(u, neuesGewicht);
    u.aufgewaermt = 2; // die Testsätze waren das Aufwärmen
    if (antwort.faktor === 1) u.saetze[0].fertig = true; // hat gepasst und zählt schon als Arbeitssatz
  },
  oeffnen: ({ i }) => { oeffne(i); },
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
    pauseStarten(u);
    if (u.pruefung) { u.reserve = 0; weiter(); neu = `uebung${i}`; } // war schon bis ans Limit, keine Frage nötig
  },
  'satz-zurueck': ({ i, j }) => { daten.aktiv.uebungen[i].saetze[j].fertig = false; },
  reserve: ({ i, wert }) => { daten.aktiv.uebungen[i].reserve = Number(wert); weiter(); neu = `uebung${i}`; },
  tauschen: ({ i, wert }) => tauschen(i, wert),
  beenden: async () => {
    const alles = daten.aktiv.uebungen.every(istFertig);
    if (!alles && !await frage('Es sind noch Sätze offen. Trotzdem beenden?', 'Beenden')) return;
    beenden();
    ansicht = 'mobilitaet';
    scrollTo(0, 0);
  },
  verwerfen: async () => {
    const begonnen = daten.aktiv.uebungen.some((u) => u.saetze.some((s) => s.fertig));
    if (begonnen && !await frage('Dieses Training löschen? Nichts davon wird gespeichert.', 'Löschen')) return;
    daten.aktiv = null;
    pauseEnde = null;
    scrollTo(0, 0);
  },
  'einheit-loeschen': async ({ i }) => {
    const e = daten.einheiten[i];
    if (await frage(`${titelVon(e.tag)} vom ${datum(e.datum)} endgültig löschen?`, 'Löschen')) daten.einheiten.splice(i, 1);
  },
  'mob-start': () => { mobStarten(); scrollTo(0, 0); },
  'mob-pause': () => mobPause(),
  'mob-weiter': () => mobWeiter(true),
  fertig: () => { mobEnde(); scrollTo(0, 0); },
  thema: () => {
    const dunkel = getComputedStyle(document.documentElement).colorScheme === 'dark'
      || (!localStorage.getItem('thema') && matchMedia('(prefers-color-scheme: dark)').matches);
    localStorage.setItem('thema', dunkel ? 'light' : 'dark');
    themaAnwenden();
  },
  'wieder-oeffnen': () => wiederOeffnen(),
  'cardio-info': () => { cardioInfo = !cardioInfo; },
  ausdauer: () => { daten.ausdauer.push({ datum: new Date().toISOString(), text: 'Cardio' }); neu = 'ausdauer'; },
  'ausdauer-zurueck': () => { daten.ausdauer.pop(); },
  'pause-ende': () => { pauseEnde = null; },
  export: () => exportieren(),
};

document.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-aktion]');
  if (!el) return;
  const { aktion, wert, feld, i, j } = el.dataset;
  const vorher = offen;
  await AKTIONEN[aktion]({ wert, feld, i: Number(i), j: Number(j) });
  sichern(daten);
  zeichnen();
  zeigePause();
  if (['oeffnen', 'reserve', 'tauschen'].includes(aktion) || (aktion === 'satz' && offen !== vorher)) zurUebung();
});

// Eingaben sofort sichern, aber nicht neu zeichnen, sonst verliert das Feld den Fokus.
document.addEventListener('input', (ev) => {
  const { feld, i, j, uebung } = ev.target.dataset;
  if (feld?.startsWith('start-')) {
    const n = alsZahl(ev.target.value);
    daten.startwerte[uebung] = { ...daten.startwerte[uebung], [feld.slice(6)]: Number.isNaN(n) ? null : n };
  } else if (feld === 'notiz') daten.aktiv.notiz = ev.target.value;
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
      uebungenSetzen(daten.uebungen);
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
  $('#pause span').textContent = s > 0 ? `Pause ${uhr(s)}` : 'Pause vorbei';
}

function zeigeRoutine() {
  if (!mob || mob.rest !== null) return;
  if (mobRest() === 0) { mobWeiter(false); zeichnen(); } else if (ansicht === 'mobilitaet') $('#mob-zeit').textContent = uhr(mobRest());
}
setInterval(() => { zeigePause(); zeigeRoutine(); }, 250);
// Wer die App verlässt, soll beim Zurückkommen nichts verpasst haben.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mob && mob.rest === null) { mobPause(); zeichnen(); }
});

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
