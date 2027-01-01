// Findet das Arbeitsgewicht für Übungen ohne Verlauf. Reine Funktionen wie regeln.js.

import { UEBUNGEN } from './uebungen.js';
import { runde, hoch, runter } from './regeln.js';

// Grobe Faustwerte, kein Messwert: Anteil der `relativ`-Werte nach Muskelgruppe.
const GESCHLECHT = { w: { beine: 0.8, zug: 0.6, druck: 0.5 }, m: { beine: 1, zug: 1, druck: 1 } };

const median = (w) => { const s = [...w].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// Gewicht für den ersten Testsatz, absichtlich leicht (60 % der Schätzung), weil Geräte stark verschieden sind.
// bekannt: [{ uebung, kg }] aus anderen Übungen, koerper: { kg, geschlecht } aus der Plan-Datei.
// Gewichte derselben Muskelgruppe sagen mehr aus als der Körper, deshalb zählen sie zuerst.
export function testgewicht(uebung, bekannt, koerper, schritt = UEBUNGEN[uebung].schritt) {
  const { relativ, gruppe } = UEBUNGEN[uebung];
  if (!relativ) return null;
  const faktoren = bekannt
    .filter((b) => b.kg > 0 && UEBUNGEN[b.uebung]?.gruppe === gruppe && UEBUNGEN[b.uebung].relativ)
    .map((b) => b.kg / UEBUNGEN[b.uebung].relativ);
  const basis = faktoren.length ? median(faktoren) : koerper?.kg && koerper.kg * (GESCHLECHT[koerper.geschlecht]?.[gruppe] ?? 0.75);
  return basis ? Math.max(hoch(0, schritt), runde(basis * relativ * 0.6, schritt)) : null;
}

// Antworten auf „Wie viele hättest du noch geschafft?“. Weit weg vom Limit schätzt man die Reserve schlecht,
// deshalb folgt dort noch ein Testsatz, statt das Gewicht gleich auszurechnen.
export const ANTWORTEN = [
  { text: '10+', faktor: 1.4, weiter: true },
  { text: '5–9', faktor: 1.15, weiter: true },
  { text: '3–4', faktor: 1.05 },
  { text: '1–2', faktor: 1 },
  { text: 'zu schwer', faktor: 0.85 },
];

export function naechstesGewicht(kg, { faktor }, schritt) {
  if (faktor === 1) return kg;
  const neu = runde(kg * faktor, schritt);
  return faktor > 1 ? Math.max(neu, hoch(kg, schritt)) : Math.min(neu, runter(kg, schritt));
}

// Höchstens drei Testsätze, sonst wird das Herantasten selbst zum Training. Danach geht es mit dem letzten
// Gewicht plus einem vorsichtigen Aufschlag los, den Rest erledigt die normale Steigerung.
export const MAX_TESTSAETZE = 3;
export function nachTestsatz(kg, antwort, nr, schritt) {
  const weiter = Boolean(antwort.weiter) && nr < MAX_TESTSAETZE;
  const faktor = weiter ? antwort.faktor : Math.min(antwort.faktor, 1.15);
  return { kg: naechstesGewicht(kg, { faktor }, schritt), weiter };
}
