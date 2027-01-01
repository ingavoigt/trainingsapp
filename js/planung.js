// Stellt Express-Trainings zusammen und erkennt, wann ein Check-in ansteht. Reine Funktionen.

import { UEBUNGEN } from './uebungen.js';
import { leistung, wochenbeginn } from './regeln.js';

const TAG_MS = 864e5;
// Zeiten in Sekunden, geschätzt und lieber großzügig
const SATZ = 45;         // bei einseitigen Übungen doppelt
const WECHSEL = 180;     // Gerät suchen, freiwerden lassen, einstellen, Gewicht wählen, eintragen
const AUFWAERMSATZ = 90; // mit Umstecken und kurzer Pause danach
const TESTSAETZE = 2;    // so viele braucht das Herantasten bei neuen Übungen etwa zusätzlich

const satzzeit = (id) => (UEBUNGEN[id].einseitig ? 2 : 1) * SATZ;
// Testsätze ersetzen das Aufwärmen, brauchen aber volle Pausen.
const zeitFuer = (k, saetze, aufwaermen, pause) => WECHSEL
  + (k.unbekannt ? TESTSAETZE * (satzzeit(k.uebung) + pause) : aufwaermen * AUFWAERMSATZ)
  + saetze * satzzeit(k.uebung) + (saetze - 1) * pause;

// kandidaten: [{ geplant, uebung, saetze, unbekannt }] aus allen Trainingstagen, in Reihenfolge des Plans.
// unbekannt: Gewicht muss erst herangetastet werden.
// Punkte: was diese Woche fehlt und lange her ist zuerst, Mehrgelenkübungen vor Isolation.
// Was die Plan-Datei unter `vorrang` nennt, bekommt einen Zuschlag. Jede schon gewählte Übung einer
// Muskelgruppe senkt deren Punkte, so bleibt es ein Ganzkörpertraining.
// Gespart wird an Übungen und Sätzen, nicht an Gewicht oder Pausen.
export function expressPlan({ minuten, kandidaten, einheiten, heute, pause, vorrang = [], maxSaetze = 3 }) {
  const gruppe = (id) => UEBUNGEN[id].gruppe;
  const pauseFuer = (id) => UEBUNGEN[id].pause ?? pause;
  const tageSeit = (passt) => {
    const letzte = einheiten.findLast((e) => e.uebungen.some((u) => UEBUNGEN[u.uebung] && passt(u.uebung)));
    return letzte ? (new Date(heute) - new Date(letzte.datum)) / TAG_MS : Infinity;
  };
  const montag = wochenbeginn(heute);
  const gemacht = einheiten.filter((e) => new Date(e.datum) >= montag).flatMap((e) => e.uebungen);
  const fehlt = (g) => {
    const soll = kandidaten.filter((k) => gruppe(k.uebung) === g).reduce((n, k) => n + k.saetze, 0);
    const ist = gemacht.filter((u) => UEBUNGEN[u.uebung]?.gruppe === g).reduce((n, u) => n + u.saetze.length, 0);
    return Math.max(0, 1 - ist / soll);
  };
  const punkte = (k) => fehlt(gruppe(k.uebung))
    + Math.min(tageSeit((id) => id === k.uebung), 7) / 7
    + (vorrang.includes(k.geplant) ? 1 : 0)
    - (UEBUNGEN[k.uebung].isolation ? 0.5 : 0)
    - (tageSeit((id) => gruppe(id) === gruppe(k.uebung)) < 1.5 ? 1 : 0);

  let offen = kandidaten.filter((k, i) => kandidaten.findIndex((x) => x.uebung === k.uebung) === i)
    .map((k) => ({ ...k, punkte: punkte(k) }));
  const wahl = [];
  let rest = minuten * 60;
  while (offen.length) {
    const schonDa = (k) => wahl.filter((w) => gruppe(w.uebung) === gruppe(k.uebung)).length;
    const wert = (k) => k.punkte - 1.25 * schonDa(k); // mehr als der Zuschlag, damit zuerst jede Gruppe drankommt
    const k = offen.reduce((a, b) => (wert(b) > wert(a) ? b : a));
    offen = offen.filter((x) => x !== k);
    const aufwaermen = !wahl.length ? 2 : schonDa(k) ? 0 : 1;
    // Unter 25 Minuten lieber zwei Muskelgruppen als eine mit drei Sätzen.
    let saetze = Math.min(vorrang.includes(k.geplant) && minuten >= 25 ? 3 : 2, maxSaetze);
    if (zeitFuer(k, saetze, aufwaermen, pauseFuer(k.uebung)) > rest) saetze = Math.min(2, maxSaetze);
    const zeit = zeitFuer(k, saetze, aufwaermen, pauseFuer(k.uebung));
    if (zeit > rest) continue;
    rest -= zeit;
    wahl.push({ geplant: k.geplant, uebung: k.uebung, saetze });
  }
  for (const w of wahl) {
    const mehr = satzzeit(w.uebung) + pauseFuer(w.uebung);
    if (w.saetze < maxSaetze && rest >= mehr) { w.saetze += 1; rest -= mehr; }
  }
  return wahl;
}

// Erste Übung jeder Muskelgruppe in jeder Einheit: Daran lässt sich der Stand gut ablesen.
// Höchstens sechs, damit es eine machbare Einheit bleibt. Jede Muskelgruppe kommt zuerst einmal dran.
export function checkinUebungen({ tage, zusatz = [] }) {
  const ids = Object.entries(tage).filter(([t]) => !zusatz.includes(t)).flatMap(([, liste]) => liste.map(([id]) => id)
    .filter((id, i, alle) => alle.findIndex((x) => UEBUNGEN[x].gruppe === UEBUNGEN[id].gruppe) === i));
  const einmal = [...new Set(ids)];
  const rang = (id, i) => einmal.slice(0, i).filter((x) => UEBUNGEN[x].gruppe === UEBUNGEN[id].gruppe).length;
  return einmal.map((id, i) => ({ id, rang: rang(id, i) })).sort((a, b) => a.rang - b.rang).slice(0, 6).map((x) => x.id);
}

// Steckt fest: sechs Einheiten ohne neue Bestleistung. So lange dauert es, bis regeln.js eine Entlastung
// eingeschoben hat und drei weitere Einheiten nichts gebracht haben.
const OHNE_BESTLEISTUNG = 6;

// 'planen': Check-in gemacht, neuer Plan fehlt noch. 'faellig': mindestens zwei und mindestens die Hälfte
// der beurteilbaren Übungen stecken fest. Dann liegt es eher am Plan als an einer einzelnen Übung, für die
// schon der Übungswechsel da ist. Bewusst ohne Kalender: Wer Fortschritte macht, braucht keinen neuen Plan.
export function checkinStand({ einheiten, planSeit, spaeter, heute }) {
  const seit = einheiten.filter((e) => new Date(e.datum) >= new Date(planSeit));
  if (seit.some((e) => e.tag === 'Check-in')) return 'planen';
  if (spaeter && new Date(heute) < new Date(spaeter)) return null;

  const reihen = new Map(); // pro Übung und Gerät, Entlastungen zählen nicht mit
  for (const u of seit.flatMap((e) => e.uebungen)) {
    if (!u.saetze.length || u.vorgabe.typ === 'entlasten') continue;
    const name = `${u.uebung}|${u.geraet}`;
    reihen.set(name, [...(reihen.get(name) ?? []), leistung(u)]);
  }
  const beurteilbar = [...reihen.values()].filter((r) => r.length > OHNE_BESTLEISTUNG);
  const fest = beurteilbar.filter((r) => Math.max(...r.slice(-OHNE_BESTLEISTUNG)) <= Math.max(...r.slice(0, -OHNE_BESTLEISTUNG)));
  return fest.length >= 2 && fest.length * 2 >= beurteilbar.length ? 'faellig' : null;
}
