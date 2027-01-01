// Die Trainingslogik. Reine Funktionen ohne Anzeige und Speicher, damit sie testbar bleibt.
//
// Ein Eintrag im Verlauf einer Übung:
//   { datum, soll, vorgabe: {typ, kg, wdh}, saetze: [{kg, wdh}], reserve }
// Reihenfolge: ältester zuerst.

const TAG_MS = 24 * 60 * 60 * 1000;
const PAUSE_TAGE = 21;

const klemme = (n, min, max) => Math.max(min, Math.min(n, max));
const glatt = (kg) => Math.round(kg * 100) / 100;

// `schritt` ist eine feste Stufe in kg oder die Liste der ersten Gewichte am Gerät, z. B. [5, 12, 19].
// Nach dem letzten genannten Gewicht geht es im letzten Abstand weiter.
function stufen(schritt, bis) {
  const liste = [...schritt];
  const abstand = liste.at(-1) - liste.at(-2);
  while (liste.at(-1) <= bis) liste.push(glatt(liste.at(-1) + abstand));
  return liste;
}

// Nächstliegendes einstellbares Gewicht.
export function runde(kg, schritt) {
  if (!Array.isArray(schritt)) return Math.max(0, glatt(Math.round(kg / schritt) * schritt));
  return stufen(schritt, kg).reduce((a, b) => (Math.abs(b - kg) < Math.abs(a - kg) ? b : a));
}

// Eine Stufe schwerer oder leichter.
export function hoch(kg, schritt) {
  return Array.isArray(schritt) ? stufen(schritt, kg).find((x) => x > kg) : glatt(kg + schritt);
}
export function runter(kg, schritt) {
  return Array.isArray(schritt) ? stufen(schritt, kg).findLast((x) => x < kg) ?? schritt[0] : Math.max(0, glatt(kg - schritt));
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
  return Math.min(runde(kg * 0.925, schritt), runter(kg, schritt));
}

// Ab so vielen Wiederholungen geht es eine Stufe hoch. Bei großen Stufen etwas später, sonst wäre das
// neue Gewicht auf Anhieb zu schwer. Bewegt man den eigenen Körper mit, fällt die Stufe kaum ins Gewicht.
export function obergrenze(kg, { bereich: [min, max], schritt, koerper }) {
  if (!kg || koerper) return max;
  return klemme(Math.ceil(30 * ((hoch(kg, schritt) * (1 + min / 30)) / kg - 1)), max, max + 5);
}

// Zielwiederholungen nach einem Gewichtswechsel, damit es etwa gleich anstrengend bleibt (Epley-Formel).
function zielNach(kg, wdh, neu, { bereich: [min, max], koerper }) {
  if (!kg || !neu || koerper) return Math.round((min + max) / 2);
  return Math.max(min, Math.min(max - 1, Math.floor(30 * ((kg * (1 + wdh / 30)) / neu - 1))));
}

// Was steht beim nächsten Mal an? Liefert { typ, kg, wdh, grund }. `wdh` ist das Ziel für jeden Satz:
// Es steigt von Mal zu Mal, bis es für mehr Gewicht reicht, und fängt dann weiter unten neu an.
// andere: Verläufe derselben Übung an anderen Geräten.
export function vorschlag(verlauf, uebung, heute, andere = []) {
  const { bereich: [min, max], schritt } = uebung;
  const letzte = verlauf.at(-1);

  if (!letzte) {
    return {
      typ: 'start', kg: uebung.start ?? null, wdh: min,
      grund: `Erstes Mal: Gesucht ist ein Gewicht, mit dem du ${min} Wiederholungen schaffst und noch 1–2 übrig hättest.`,
    };
  }

  const kg = arbeitsgewicht(letzte);
  const wdhs = letzte.saetze.map((s) => s.wdh);
  const ziel = letzte.vorgabe.wdh ?? Math.max(min, Math.min(...wdhs)); // ältere Einträge kennen noch kein Ziel

  const anderswo = zuwachsAnderswo(letzte, andere);
  if (anderswo) {
    const neu = runde(kg * anderswo, schritt);
    if (neu !== kg) return { typ: 'geraet', kg: neu, wdh: klemme(ziel, min, max), grund: 'Umgerechnet: So viel stärker oder schwächer warst du seitdem am anderen Gerät.' };
  }

  const tage = Math.floor((new Date(heute) - new Date(letzte.datum)) / TAG_MS);
  if (tage > PAUSE_TAGE && !anderswo) {
    return { typ: 'wiedereinstieg', kg: runde(kg * 0.9, schritt), wdh: klemme(ziel, min, max), grund: `${tage} Tage Pause: mit etwa 10 % weniger wieder einsteigen.` };
  }

  if (letzte.pruefung) {
    const neu = umrechnen(kg, wdhs[0], uebung);
    const typ = neu > kg ? 'steigern' : neu < kg ? 'senken' : 'halten';
    const wdh = neu === kg ? klemme(wdhs[0] - 1, min, max) : Math.round((min + max) / 2);
    return { typ, kg: neu, wdh, grund: 'Berechnet aus deinem Ergebnis im Check-in.' };
  }

  // Nach einer Entlastung geht es mit dem Gewicht von davor weiter.
  if (letzte.vorgabe.typ === 'entlasten') {
    const davor = verlauf.at(-2);
    return { typ: 'halten', kg: davor ? arbeitsgewicht(davor) : kg, wdh: klemme(ziel, min, max), grund: 'Entlastung vorbei: zurück zum vorherigen Gewicht.' };
  }

  const vollstaendig = letzte.saetze.length >= letzte.soll && letzte.saetze.every((s) => s.kg >= kg);
  const oben = obergrenze(kg, uebung);
  if (vollstaendig && Math.min(...wdhs) >= oben) {
    const neu = hoch(kg, schritt);
    return { typ: 'steigern', kg: neu, wdh: zielNach(kg, Math.min(...wdhs), neu, uebung), grund: `Alle Sätze mit ${oben} Wiederholungen geschafft: eine Gewichtsstufe mehr, dafür weniger Wiederholungen.` };
  }

  const vorletzte = verlauf.at(-2);
  if (vorletzte && arbeitsgewicht(vorletzte) === kg && mittlereWdh(letzte) < min && mittlereWdh(vorletzte) < min) {
    const neu = verringert(kg, schritt);
    return { typ: 'senken', kg: neu, wdh: zielNach(kg, mittlereWdh(letzte), neu, uebung), grund: `Zweimal unter ${min} Wiederholungen: etwas weniger Gewicht.` };
  }

  const stagnation = pruefeStagnation(verlauf);
  if (stagnation === 'entlasten') {
    return { typ: 'entlasten', kg: runde(kg * 0.9, schritt), wdh: klemme(ziel, min, max), grund: 'Seit drei Einheiten kein Fortschritt: einmal etwa 10 % leichter und bewusst nicht ans Limit.' };
  }
  if (stagnation === 'wechseln') {
    return { typ: 'wechseln', kg, wdh: klemme(ziel, min, oben), grund: 'Auch nach der Entlastung kein Fortschritt: Zeit für eine andere Übung.' };
  }

  // Ziel in allen Sätzen geschafft: eine Wiederholung mehr, bei viel Reserve zwei. Sonst noch einmal dasselbe Ziel.
  if (vollstaendig && Math.min(...wdhs) >= ziel) {
    const wdh = klemme(Math.min(...wdhs) + (letzte.reserve === 3 ? 2 : 1), min, oben);
    return { typ: 'mehr', kg, wdh, grund: `${letzte.reserve === 3 ? 'Ziel mit viel Reserve geschafft' : 'Ziel geschafft'}: heute ${wdh} pro Satz. Ab ${oben} in allen Sätzen steigt das Gewicht.` };
  }
  return { typ: 'halten', kg, wdh: klemme(Math.min(ziel, Math.round(mittlereWdh(letzte)) + 1), min, oben), grund: `Gleiches Ziel noch einmal. Ab ${oben} Wiederholungen in allen Sätzen steigt das Gewicht.` };
}

// Zwischen zwei Geräten gibt es keinen festen Umrechnungsfaktor, die Übersetzung ist überall anders.
// Messbar ist aber, wie viel stärker man am anderen Gerät geworden ist, seit man dieses zuletzt benutzt hat.
// Liefert diesen Faktor oder null, wenn zuletzt an diesem Gerät trainiert wurde.
function zuwachsAnderswo(letzte, andere) {
  const neuer = andere.filter((v) => v.length && new Date(v.at(-1).datum) > new Date(letzte.datum))
    .sort((a, b) => new Date(a.at(-1).datum) - new Date(b.at(-1).datum)).at(-1);
  if (!neuer) return null;
  const davor = neuer.findLast((e) => new Date(e.datum) <= new Date(letzte.datum)) ?? neuer[0];
  return klemme(leistung(neuer.at(-1)) / leistung(davor), 0.85, 1.25);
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
