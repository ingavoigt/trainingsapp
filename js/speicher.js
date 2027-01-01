import { imKatalog } from './uebungen.js';
import { MOBILITAET } from './mobilitaet.js';

// Daten liegen nur auf diesem Gerät (localStorage). Backup und Check-in laufen über Export/Import.

const SCHLUESSEL = 'trainingsapp';

const LEER = {
  version: 1,
  plan: null,      // persönlicher Trainingsplan aus der Plan-Datei
  einheiten: [],   // abgeschlossene Einheiten, älteste zuerst
  aktiv: null,     // laufende Einheit, überlebt Schließen der App
  uebungen: {},    // eigene Übungen aus Plänen, auch aus früheren, weil der Verlauf sie noch braucht
  ersatz: {},      // geplante uebungId -> dauerhaft gewählte uebungId
  geraete: {},     // uebungId -> zuletzt benutztes Gerätemodell
  geraeteInfo: {}, // uebungId -> Gerätemodell -> { einstellung }, selbst eingetragen
  ausdauer: [],    // { datum, text }
  startwerte: {},  // uebungId -> { kg, wdh }, selbst eingetragen
  planSeit: null,  // wann der Plan geladen wurde
  checkinSpaeter: null, // bis dahin nicht an den Check-in erinnern
};

export function laden() {
  const text = localStorage.getItem(SCHLUESSEL);
  return text ? { ...structuredClone(LEER), ...JSON.parse(text) } : structuredClone(LEER);
}

export function sichern(daten) {
  localStorage.setItem(SCHLUESSEL, JSON.stringify(daten));
}

export function alsDatei(daten) {
  const d = new Date();
  const tag = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  return new File([JSON.stringify(daten, null, 2)], `training-${tag}.json`, { type: 'application/json' });
}

export function ausText(text) {
  const daten = JSON.parse(text);
  if (daten?.version !== 1 || !Array.isArray(daten.einheiten)) throw new Error('Das ist keine Sicherung dieser App.');
  if (daten.plan) pruefePlan(daten.plan);
  pruefeUebungen(daten.uebungen ?? {});
  return { ...structuredClone(LEER), ...daten };
}

// Nimmt beide Dateiarten an: einen neuen Plan (Verlauf bleibt) oder eine ganze Sicherung (ersetzt alles).
export function einlesen(text, daten) {
  const datei = JSON.parse(text);
  if (datei?.art !== 'plan') return { art: 'sicherung', daten: ausText(text) };
  const plan = pruefePlan(datei);
  // Änderungen am Katalog gelten nur für den Plan, der sie nennt. Eigene Übungen bleiben bekannt.
  const frueher = Object.entries(daten.uebungen ?? {}).filter(([id]) => !imKatalog(id));
  return { art: 'plan', daten: {
    ...daten, plan, uebungen: { ...Object.fromEntries(frueher), ...plan.uebungen },
    ersatz: {}, // dauerhafte Übungswechsel bezogen sich auf den alten Plan
    planSeit: new Date().toISOString(), checkinSpaeter: null,
  } };
}

const pruefe = (ok, text) => { if (!ok) throw new Error(text); };
const ganz = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;

function pruefeUebungen(uebungen) {
  for (const [id, u] of Object.entries(uebungen)) {
    const falsch = (was) => `Übung „${id}“: ${was}.`;
    pruefe(/^[a-z][a-z0-9_]*$/.test(id), falsch('ID nur aus Kleinbuchstaben, Ziffern und _'));
    pruefe(imKatalog(id) || (u.name && u.gruppe), falsch('name und gruppe fehlen'));
    pruefe(!u.bereich || (ganz(u.bereich[0], 1, 100) && ganz(u.bereich[1], u.bereich[0], 100)), falsch('bereich ist ungültig'));
    pruefe(u.schritt === undefined || u.schritt > 0, falsch('schritt ist ungültig'));
    pruefe(u.pause === undefined || u.pause > 0, falsch('pause ist ungültig'));
    const fremd = (u.alternativen ?? []).find((a) => !imKatalog(a) && !Object.hasOwn(uebungen, a));
    pruefe(!fremd, falsch(`Alternative „${fremd}“ ist unbekannt`));
  }
}

// Anzahl, Namen und Inhalt der Einheiten sind frei.
export function pruefePlan(plan) {
  const einheiten = Object.entries(plan.tage ?? {});
  pruefe(plan.version === 1 && plan.pauseSekunden > 0 && plan.einstieg && plan.startgewichte && einheiten.length, 'Die Plan-Datei ist unvollständig.');
  pruefeUebungen(plan.uebungen ?? {});
  for (const [tag, liste] of einheiten) {
    pruefe(!['Express', 'Check-in'].includes(tag), `„${tag}“ ist als Name für eine Einheit schon vergeben.`);
    pruefe(Array.isArray(liste) && liste.length && liste.every((x) => ganz(x?.[1], 1, 20)), `Einheit „${tag}“ ist ungültig.`);
  }
  const ids = [...einheiten.flatMap(([, liste]) => liste.map(([id]) => id)), ...Object.keys(plan.startgewichte), ...(plan.vorrang ?? [])];
  const unbekannt = ids.find((id) => !imKatalog(id) && !Object.hasOwn(plan.uebungen ?? {}, id));
  pruefe(!unbekannt, `Übung „${unbekannt}“ ist unbekannt.`);
  const stufeOk = (w) => (Array.isArray(w) ? w.length > 1 && w.every((x, i) => x > 0 && (!i || x > w[i - 1])) : w > 0);
  for (const [name, angaben] of Object.entries(plan.geraete ?? {})) {
    pruefe(Object.values(angaben).every(stufeOk), `Die Gewichtsstufen von „${name}“ sind ungültig.`);
  }
  if (plan.mobilitaet !== undefined) {
    const routinen = Object.entries(plan.mobilitaet ?? {});
    pruefe(routinen.length, 'Die Angabe „mobilitaet“ ist leer.');
    for (const [name, liste] of routinen) {
      pruefe(Array.isArray(liste) && liste.length && liste.every((x) => ganz(x?.[1], 10, 300)), `Mobilität „${name}“ ist ungültig.`);
      const fremd = liste.find(([id]) => !Object.hasOwn(MOBILITAET, id));
      pruefe(!fremd, `Mobilitätsübung „${fremd?.[0]}“ ist unbekannt.`);
    }
  }
  const zusatz = plan.zusatz ?? [];
  pruefe(zusatz.every((t) => Object.hasOwn(plan.tage, t)) && zusatz.length < einheiten.length, 'Die Angabe „zusatz“ ist ungültig.');
  pruefe(plan.wochenziel === undefined || ganz(plan.wochenziel, 1, 21), 'Die Angabe „wochenziel“ ist ungültig.');
  pruefe(plan.cardio === undefined || ganz(plan.cardio, 0, 14), 'Die Angabe „cardio“ ist ungültig.');
  return plan;
}
