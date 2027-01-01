// Allgemeiner Übungskatalog. Persönliches (Plan, Startgewichte, Name) gehört nicht hierher,
// sondern in die Plan-Datei, die in der App geladen wird: Dieser Code ist öffentlich.

// gruppe: Aufgewärmt wird nur vor der ersten Übung jeder Gruppe
// bereich: Wiederholungen [min, max]
// schritt: kleinste übliche Gewichtsstufe in kg
// relativ: grober Faustwert für etwa 10 Wiederholungen, Anteil vom Körpergewicht, nur für den ersten Testsatz
// einseitig: jede Seite einzeln, ein Satz dauert doppelt so lang
// isolation: bewegt nur ein Gelenk, im Express-Training nachrangig
// start: Startgewicht, falls die Plan-Datei keins nennt
// maschine: Verlauf wird pro Gerätemodell getrennt geführt
// pause: eigene Pausenlänge in Sekunden, sonst gilt die aus dem Plan
// alternativen: trainieren überwiegend dieselben Muskeln
export const UEBUNGEN = {
  hipthrust: {
    name: 'Hip Thrust (Maschine)', gruppe: 'beine', bereich: [8, 12], schritt: 5, relativ: 1, maschine: true,
    hinweis: 'Gerät mit gutem Rückenpolster. Oben kurz halten, Rippen unten lassen.',
    alternativen: ['kickback_maschine', 'hueftstrecken', 'stepup'],
  },
  beinpresse: {
    name: 'Beinpresse, tief', gruppe: 'beine', bereich: [8, 12], schritt: 5, relativ: 1.5, maschine: true,
    hinweis: 'Füße hoch auf der Platte, so tief wie ohne Abheben des Beckens möglich.',
    alternativen: ['splitsquat', 'stepup'],
  },
  splitsquat: {
    name: 'Bulgarian Split Squat', gruppe: 'beine', bereich: [8, 12], schritt: 2, relativ: 0.25, einseitig: true,
    hinweis: 'Zusatzgewicht insgesamt eintragen, Wiederholungen pro Bein. Großer Schritt, Oberkörper leicht vor.',
    alternativen: ['stepup', 'ausfallschritt', 'beinpresse'],
  },
  stepup: {
    name: 'Step-up', gruppe: 'beine', bereich: [8, 12], schritt: 2, relativ: 0.2, einseitig: true,
    hinweis: 'Zusatzgewicht insgesamt, Wiederholungen pro Bein. Hohe Box, nicht mit dem hinteren Bein abstoßen.',
    alternativen: ['splitsquat', 'ausfallschritt', 'beinpresse'],
  },
  ausfallschritt: {
    name: 'Ausfallschritt rückwärts', gruppe: 'beine', bereich: [8, 12], schritt: 2, relativ: 0.3, einseitig: true,
    hinweis: 'Zusatzgewicht insgesamt, Wiederholungen pro Bein.',
    alternativen: ['splitsquat', 'stepup', 'beinpresse'],
  },
  hueftstrecken: {
    name: 'Hüftstrecken am Kabel', gruppe: 'beine', bereich: [8, 12], schritt: 2.5, relativ: 0.15, einseitig: true,
    hinweis: 'Gewicht und Wiederholungen pro Bein. Festhalten, Bewegung nur aus der Hüfte.',
    alternativen: ['kickback_maschine', 'hipthrust', 'stepup'],
  },
  kickback_maschine: {
    name: 'Glute Kickback (Maschine)', gruppe: 'beine', bereich: [8, 12], schritt: 5, relativ: 0.4, einseitig: true, maschine: true,
    hinweis: 'Gewicht und Wiederholungen pro Bein.',
    alternativen: ['hueftstrecken', 'hipthrust', 'stepup'],
  },
  abduktion: {
    name: 'Abduktion (Maschine)', gruppe: 'beine', bereich: [12, 20], schritt: 5, relativ: 0.6, isolation: true, maschine: true,
    hinweis: 'Langsam zurückführen, nicht mit Schwung.',
    alternativen: ['abduktion_kabel'],
  },
  abduktion_kabel: {
    name: 'Abduktion am Kabel', gruppe: 'beine', bereich: [12, 20], schritt: 2.5, relativ: 0.08, einseitig: true, isolation: true,
    hinweis: 'Gewicht und Wiederholungen pro Bein.',
    alternativen: ['abduktion'],
  },
  beinbeuger: {
    name: 'Beinbeuger sitzend', gruppe: 'beine', bereich: [8, 12], schritt: 5, relativ: 0.5, isolation: true, maschine: true,
    hinweis: 'Ganz strecken, dann vollständig beugen.',
    alternativen: ['beinbeuger_liegend'],
  },
  beinbeuger_liegend: {
    name: 'Beinbeuger liegend', gruppe: 'beine', bereich: [8, 12], schritt: 5, relativ: 0.4, isolation: true, maschine: true,
    hinweis: 'Hüfte bleibt auf dem Polster.',
    alternativen: ['beinbeuger'],
  },
  rudern: {
    name: 'Rudern, brustgestützt', gruppe: 'zug', bereich: [8, 12], schritt: 2.5, relativ: 0.5, maschine: true,
    hinweis: 'Brust bleibt am Polster.',
    alternativen: ['rudern_kabel', 'rudern_bank', 'latzug'],
  },
  rudern_kabel: {
    name: 'Rudern sitzend am Kabel', gruppe: 'zug', bereich: [8, 12], schritt: 2.5, relativ: 0.55,
    hinweis: 'Oberkörper ruhig halten.',
    alternativen: ['rudern', 'rudern_bank', 'latzug'],
  },
  rudern_bank: {
    name: 'Kurzhantelrudern auf Schrägbank', gruppe: 'zug', bereich: [8, 12], schritt: 2, relativ: 0.18,
    hinweis: 'Gewicht pro Hantel. Bauchlage auf der Bank.',
    alternativen: ['rudern', 'rudern_kabel', 'latzug'],
  },
  latzug: {
    name: 'Latzug', gruppe: 'zug', bereich: [8, 12], schritt: 2.5, relativ: 0.6, maschine: true,
    hinweis: 'Zur oberen Brust ziehen, ohne Schwung.',
    alternativen: ['latzug_kabel', 'rudern'],
  },
  latzug_kabel: {
    name: 'Latzug einarmig am Kabel', gruppe: 'zug', bereich: [8, 12], schritt: 2.5, relativ: 0.25, einseitig: true,
    hinweis: 'Gewicht und Wiederholungen pro Arm.',
    alternativen: ['latzug', 'rudern'],
  },
  brustpresse: {
    name: 'Brustpresse (Maschine)', gruppe: 'druck', bereich: [8, 12], schritt: 2.5, relativ: 0.5, maschine: true,
    hinweis: 'Schulterblätter am Polster lassen.',
    alternativen: ['schraegbank', 'liegestuetz'],
  },
  schraegbank: {
    name: 'Kurzhantel-Schrägbankdrücken', gruppe: 'druck', bereich: [8, 12], schritt: 2, relativ: 0.2,
    hinweis: 'Gewicht pro Hantel.',
    alternativen: ['brustpresse', 'liegestuetz'],
  },
  liegestuetz: {
    name: 'Liegestütz', gruppe: 'druck', bereich: [8, 12], schritt: 2.5, start: 0,
    hinweis: 'Bei 0 kg zählt dein Körpergewicht. Zu schwer: Hände erhöht aufsetzen.',
    alternativen: ['brustpresse', 'schraegbank'],
  },
  schulterpresse: {
    name: 'Schulterpresse mit Lehne', gruppe: 'druck', bereich: [8, 12], schritt: 2.5, relativ: 0.35, maschine: true,
    hinweis: 'Rücken an der Lehne, nicht ins Hohlkreuz ausweichen.',
    alternativen: ['schulter_kh'],
  },
  schulter_kh: {
    name: 'Kurzhantel-Schulterdrücken, sitzend', gruppe: 'druck', bereich: [8, 12], schritt: 2, relativ: 0.14,
    hinweis: 'Gewicht pro Hantel, mit Rückenlehne.',
    alternativen: ['schulterpresse'],
  },
};

// ---------- Eigenes aus der Plan-Datei ----------

const BASIS = structuredClone(UEBUNGEN);
export const imKatalog = (id) => Object.hasOwn(BASIS, id);

// Ein Plan darf Übungen ergänzen oder einzelne Angaben des Katalogs ändern, etwa den Wiederholungsbereich.
export function uebungenSetzen(eigene = {}) {
  for (const id of Object.keys(UEBUNGEN)) delete UEBUNGEN[id];
  Object.assign(UEBUNGEN, structuredClone(BASIS));
  for (const [id, u] of Object.entries(eigene)) {
    UEBUNGEN[id] = { bereich: [8, 12], schritt: 2.5, hinweis: '', alternativen: [], ...UEBUNGEN[id], ...u };
  }
}
