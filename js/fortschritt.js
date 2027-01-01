// Auswertung des Verlaufs für Abschluss und Verlaufsansicht. Reine Funktionen wie regeln.js.

import { arbeitsgewicht, leistung, wochenbeginn } from './regeln.js';

const gleich = (a, b) => a.uebung === b.uebung && a.geraet === b.geraet;

// Übungen mit neuer Bestleistung am selben Gerät: höhere geschätzte Kraft oder ein neues Höchstgewicht.
// Das Gewicht zählt extra, weil nach einer Steigerung die Wiederholungen erst einmal sinken.
// Beim ersten Mal gibt es nichts zu vergleichen, das zählt nicht als Steigerung.
export function staerkerAls(vorherige, einheit) {
  return einheit.uebungen.filter((u) => {
    const frueher = vorherige.flatMap((e) => e.uebungen).filter((x) => gleich(x, u) && x.saetze.length);
    return frueher.length > 0 && [leistung, arbeitsgewicht].some((wert) => wert(u) > Math.max(...frueher.map(wert)));
  }).map((u) => u.uebung);
}

// Je Übung und Gerät der bisherige Bestwert der geschätzten Kraft, nur wo es einen Zuwachs gibt.
// Bestwert statt Tageswert: Nach einer Gewichtssteigerung sinken die Wiederholungen und damit kurz der Tageswert.
export function kurven(einheiten) {
  const reihen = [];
  for (const u of einheiten.flatMap((e) => e.uebungen)) {
    if (!u.saetze.length) continue;
    let reihe = reihen.find((r) => gleich(r, u));
    if (!reihe) reihen.push(reihe = { uebung: u.uebung, geraet: u.geraet, werte: [] });
    reihe.werte.push(Math.max(leistung(u), reihe.werte.at(-1) ?? 0));
  }
  return reihen.map((r) => ({ ...r, prozent: Math.round((r.werte.at(-1) / r.werte[0] - 1) * 100) }))
    .filter((r) => r.prozent > 0)
    .sort((a, b) => b.prozent - a.prozent);
}

// Wochen in Folge mit mindestens einer Einheit. Die laufende Woche zählt mit, sobald trainiert wurde,
// unterbricht die Serie aber nicht, solange sie noch läuft.
export function wochenInFolge(einheiten, heute) {
  const wochen = new Set(einheiten.map((e) => wochenbeginn(e.datum).getTime()));
  const woche = wochenbeginn(heute);
  let anzahl = 0;
  if (!wochen.has(woche.getTime())) woche.setDate(woche.getDate() - 7);
  while (wochen.has(woche.getTime())) {
    anzahl += 1;
    woche.setDate(woche.getDate() - 7);
  }
  return anzahl;
}

// Ein Satz zum Stolzsein nach dem Training, das Wichtigste zuerst.
export function lob({ wocheFertig, staerker, minuten, anzahl }) {
  if (wocheFertig) return 'Alle Krafteinheiten dieser Woche geschafft. Sehr gut gemacht!';
  if (staerker > 1) return `In ${staerker} Übungen stärker als je zuvor. Darauf kannst du stolz sein!`;
  if (staerker === 1) return 'Stärker als je zuvor. Darauf kannst du stolz sein!';
  if (anzahl === 1) return 'Der erste Schritt ist gemacht. Stark!';
  if (anzahl % 10 === 0) return `Schon ${anzahl} Trainings. Du bleibst dran!`;
  return minuten ? `${minuten} Minuten Power gegeben. Stark!` : 'Wieder etwas für dich getan. Stark!';
}
