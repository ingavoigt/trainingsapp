// Die Trainingslogik. Reine Funktionen ohne Anzeige und Speicher, damit sie testbar bleibt.
//
// Ein Eintrag im Verlauf einer Übung:
//   { datum, soll, vorgabe: {typ, kg}, saetze: [{kg, wdh}], reserve }
// Reihenfolge: ältester zuerst.

const TAG_MS = 24 * 60 * 60 * 1000;
const PAUSE_TAGE = 21;

export function runde(kg, schritt) {
  return Math.max(0, Math.round(Math.round(kg / schritt) * schritt * 100) / 100);
}

// Arbeitsgewicht = schwerster Satz. Leichtere Sätze danach zählen nicht als "geschafft".
export function arbeitsgewicht(eintrag) {
  return Math.max(...eintrag.saetze.map((s) => s.kg));
}

// Vergleichswert für Fortschritt: geschätztes Maximalgewicht (Epley-Formel), gemittelt über die ersten
// zwei Sätze. So zählt eine Wiederholung mehr genauso als Fortschritt wie mehr Gewicht, und ein
// zusätzlicher, ermüdeter dritter Satz sieht nicht wie ein Rückschritt aus.
export function leistung(eintrag) {
  const werte = eintrag.saetze.slice(0, 2).map((s) => (s.kg || 1) * (1 + s.wdh / 30));
  return werte.reduce((a, b) => a + b, 0) / werte.length;
}

// Gewicht für die Mitte des Wiederholungsbereichs mit 1–2 Wiederholungen Reserve, ausgerechnet aus einem
// Satz bis ans Limit (Epley-Formel). Liegt der Satz schon im Bereich, passt das Gewicht.
export function umrechnen(kg, wdh, { bereich: [min, max], schritt }) {
  if (wdh >= min && wdh <= max) return kg;
  return runde((kg * (1 + wdh / 30)) / (1 + ((min + max) / 2 + 1.5) / 30), schritt);
}

const beste = (eintraege) => Math.max(...eintraege.map(leistung));
const mittlereWdh = (e) => e.saetze.reduce((a, s) => a + s.wdh, 0) / e.saetze.length;

// Verringern um etwa 7,5 %, mindestens aber um eine Stufe.
function verringert(kg, schritt) {
  return Math.min(runde(kg * 0.925, schritt), runde(kg - schritt, schritt));
}

// Was steht beim nächsten Mal an? Liefert { typ, kg, grund }.
export function vorschlag(verlauf, uebung, heute) {
  const { bereich: [min, max], schritt } = uebung;
  const letzte = verlauf.at(-1);

  if (!letzte) {
    return {
      typ: 'start',
      kg: uebung.start ?? null,
      grund: `Erstes Mal: Gesucht ist ein Gewicht, mit dem du ${min}–${max} Wiederholungen schaffst und noch 1–2 übrig hättest.`,
    };
  }

  const kg = arbeitsgewicht(letzte);

  const tage = Math.floor((new Date(heute) - new Date(letzte.datum)) / TAG_MS);
  if (tage > PAUSE_TAGE) {
    return { typ: 'wiedereinstieg', kg: runde(kg * 0.9, schritt), grund: `${tage} Tage Pause: mit etwa 10 % weniger wieder einsteigen.` };
  }

  if (letzte.pruefung) {
    const neu = umrechnen(kg, letzte.saetze[0].wdh, uebung);
    const typ = neu > kg ? 'steigern' : neu < kg ? 'senken' : 'halten';
    return { typ, kg: neu, grund: 'Berechnet aus deinem Ergebnis im Check-in.' };
  }

  // Nach einer Entlastung geht es mit dem Gewicht von davor weiter.
  if (letzte.vorgabe.typ === 'entlasten') {
    const davor = verlauf.at(-2);
    return { typ: 'halten', kg: davor ? arbeitsgewicht(davor) : kg, grund: 'Entlastung vorbei: zurück zum vorherigen Gewicht.' };
  }

  const alleOben = letzte.saetze.length >= letzte.soll
    && letzte.saetze.every((s) => s.kg >= kg && s.wdh >= max);
  if (alleOben) {
    return { typ: 'steigern', kg: kg + schritt, grund: `Alle Sätze mit ${max} Wiederholungen geschafft: kleinste Gewichtsstufe mehr.` };
  }

  const vorletzte = verlauf.at(-2);
  if (vorletzte && arbeitsgewicht(vorletzte) === kg && mittlereWdh(letzte) < min && mittlereWdh(vorletzte) < min) {
    return { typ: 'senken', kg: verringert(kg, schritt), grund: `Zweimal unter ${min} Wiederholungen: etwas weniger Gewicht.` };
  }

  const stagnation = pruefeStagnation(verlauf);
  if (stagnation === 'entlasten') {
    return { typ: 'entlasten', kg: runde(kg * 0.9, schritt), grund: 'Seit drei Einheiten kein Fortschritt: einmal etwa 10 % leichter und bewusst nicht ans Limit.' };
  }
  if (stagnation === 'wechseln') {
    return { typ: 'wechseln', kg, grund: 'Auch nach der Entlastung kein Fortschritt: Zeit für eine andere Übung.' };
  }

  if (letzte.reserve === 3) {
    return { typ: 'mehr', kg, grund: 'Letztes Mal war noch viel Reserve: geh näher ans Limit, bis nur noch 1–2 Wiederholungen übrig sind.' };
  }
  return { typ: 'halten', kg, grund: `Gleiches Gewicht: versuch insgesamt eine Wiederholung mehr. Ziel sind ${max} in allen Sätzen.` };
}

// Verglichen wird nur seit dem letzten bewussten Rückschritt, sonst sähe jede Gewichtsreduktion
// wie Stagnation aus.
// Ein Check-in ist ein einzelner Satz bis ans Limit und damit nicht vergleichbar: Danach wird neu gezählt.
function pruefeStagnation(alles) {
  const verlauf = alles.slice(alles.findLastIndex((e) => e.pruefung) + 1);
  const i = verlauf.findLastIndex((e) => ['entlasten', 'senken', 'wiedereinstieg'].includes(e.vorgabe.typ));
  const nachEntlastung = i > 0 && verlauf[i].vorgabe.typ === 'entlasten';

  if (nachEntlastung) {
    const danach = verlauf.slice(i + 1);
    if (danach.length >= 3 && beste(danach.slice(-3)) <= beste(verlauf.slice(0, i + 1).concat(danach.slice(0, -3)))) return 'wechseln';
    return null;
  }

  const phase = verlauf.slice(Math.max(i, 0));
  if (phase.length >= 4 && beste(phase.slice(-3)) <= beste(phase.slice(0, -3))) return 'entlasten';
  return null;
}

// Weniger Sätze in den ersten Einheiten.
export function sollSaetze(geplant, anzahlEinheiten, einstieg) {
  return anzahlEinheiten < einstieg.einheiten ? Math.max(1, Math.round(geplant * einstieg.anteil)) : geplant;
}

// Aufwärmsätze vor der ersten Übung einer Muskelgruppe, als Liste { kg, wdh }.
// Erste Übung des Tages: 40 % und 80 % des Arbeitsgewichts (Schema aus Ribeiro et al. 2020).
// Erste Übung einer weiteren Gruppe: ein Satz mit 60 % (Faustregel, spart Zeit).
// kg ist null, solange das Arbeitsgewicht noch unbekannt ist. Mit reinem Körpergewicht entfällt das Aufwärmen.
export function aufwaermsaetze(kg, { gruppe, schritt }, trainierteGruppen) {
  if (kg === 0 || trainierteGruppen.includes(gruppe)) return [];
  const anteile = trainierteGruppen.length ? [0.6] : [0.4, 0.8];
  return anteile.map((a) => ({ kg: kg === null ? null : runde(kg * a, schritt), wdh: 6 }));
}

export function wochenbeginn(datum) {
  const d = new Date(datum);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Montag
  return d;
}

// Die Einheiten des Plans kommen reihum dran, in der Reihenfolge der Plan-Datei und über Wochen hinweg.
// So fällt auch in einer kurzen Woche keine dauerhaft aus. Einheiten unter `zusatz` kommen erst,
// wenn in der Woche alle anderen schon dran waren. Express und Check-in stören die Reihenfolge nicht.
export function naechsterTag(einheiten, heute, { tage, zusatz = [] }) {
  const regulaer = Object.keys(tage).filter((t) => !zusatz.includes(t));
  const montag = wochenbeginn(heute);
  const dieseWoche = einheiten.filter((e) => new Date(e.datum) >= montag).map((e) => e.tag);
  if (regulaer.every((t) => dieseWoche.includes(t))) {
    const extra = zusatz.find((t) => !dieseWoche.includes(t));
    if (extra) return extra;
  }
  const letzte = einheiten.findLast((e) => regulaer.includes(e.tag));
  return regulaer[(regulaer.indexOf(letzte?.tag) + 1) % regulaer.length];
}
