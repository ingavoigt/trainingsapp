import { UEBUNGEN } from './uebungen.js';

// Daten liegen nur auf diesem Gerät (localStorage). Backup und Check-in laufen über Export/Import.

const SCHLUESSEL = 'trainingsapp';

const LEER = {
  version: 1,
  plan: null,      // persönlicher Trainingsplan aus der Plan-Datei
  einheiten: [],   // abgeschlossene Einheiten, älteste zuerst
  aktiv: null,     // laufende Einheit, überlebt Schließen der App
  ersatz: {},      // geplante uebungId -> dauerhaft gewählte uebungId
  geraete: {},     // uebungId -> zuletzt benutztes Gerätemodell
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
  return { ...structuredClone(LEER), ...daten };
}

// Nimmt beide Dateiarten an: einen neuen Plan (Verlauf bleibt) oder eine ganze Sicherung (ersetzt alles).
export function einlesen(text, daten) {
  if (JSON.parse(text)?.art !== 'plan') return { art: 'sicherung', daten: ausText(text) };
  // Dauerhafte Übungswechsel bezogen sich auf den alten Plan.
  return { art: 'plan', daten: { ...daten, plan: pruefePlan(JSON.parse(text)), ersatz: {}, planSeit: new Date().toISOString(), checkinSpaeter: null } };
}

export function pruefePlan(plan) {
  const vollstaendig = plan.version === 1 && plan.pauseSekunden > 0 && plan.einstieg && plan.startgewichte
    && plan.tage?.A?.length && plan.tage?.B?.length && plan.tage?.C?.length;
  if (!vollstaendig) throw new Error('Die Plan-Datei ist unvollständig.');
  const ids = [...Object.values(plan.tage).flat().map(([id]) => id), ...Object.keys(plan.startgewichte), ...(plan.vorrang ?? [])];
  const unbekannt = ids.find((id) => !UEBUNGEN[id]);
  if (unbekannt) throw new Error(`Übung „${unbekannt}“ kennt diese App-Version noch nicht.`);
  return plan;
}
