// Allgemeiner Übungskatalog. Persönliches (Plan, Startgewichte, Name) gehört nicht hierher,
// sondern in die Plan-Datei, die in der App geladen wird: Dieser Code ist öffentlich.

// gruppe: Aufgewärmt wird nur vor der ersten Übung jeder Gruppe
// bereich: Wiederholungen [min, max]
// schritt: kleinste übliche Gewichtsstufe in kg
// relativ: grober Faustwert für etwa 10 Wiederholungen, Anteil vom Körpergewicht, nur für den ersten Testsatz
// einseitig: jede Seite einzeln, ein Satz dauert doppelt so lang
// isolation: bewegt nur ein Gelenk, im Express-Training nachrangig
// start: Startgewicht, falls die Plan-Datei keins nennt
// maschine: Gerät oder Kabelzug, Verlauf und Gewichtsstufen werden pro Gerätemodell getrennt geführt
// koerper: der eigene Körper wird mitbewegt, das eingetragene Gewicht ist nur ein Teil der Last
// einstellen: worauf es beim Einstellen des Geräts ankommt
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
    einstellen: 'Lehne so, dass du tief kommst, ohne dass das Becken abhebt. Knie oben nicht ganz durchdrücken.',
    alternativen: ['splitsquat', 'stepup'],
  },
  splitsquat: {
    name: 'Bulgarian Split Squat', gruppe: 'beine', bereich: [8, 12], schritt: 2, relativ: 0.25, einseitig: true, koerper: true,
    hinweis: 'Zusatzgewicht insgesamt eintragen, Wiederholungen pro Bein. Großer Schritt, Oberkörper leicht vor.',
    alternativen: ['stepup', 'ausfallschritt', 'beinpresse'],
  },
  stepup: {
    name: 'Step-up', gruppe: 'beine', bereich: [8, 12], schritt: 2, relativ: 0.2, einseitig: true, koerper: true,
    hinweis: 'Zusatzgewicht insgesamt, Wiederholungen pro Bein. Hohe Box, nicht mit dem hinteren Bein abstoßen.',
    alternativen: ['splitsquat', 'ausfallschritt', 'beinpresse'],
  },
  ausfallschritt: {
    name: 'Ausfallschritt rückwärts', gruppe: 'beine', bereich: [8, 12], schritt: 2, relativ: 0.3, einseitig: true, koerper: true,
    hinweis: 'Zusatzgewicht insgesamt, Wiederholungen pro Bein.',
    alternativen: ['splitsquat', 'stepup', 'beinpresse'],
  },
  hueftstrecken: {
    name: 'Hüftstrecken am Kabel', gruppe: 'beine', bereich: [8, 12], schritt: 2.5, relativ: 0.15, einseitig: true, maschine: true,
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
    name: 'Abduktion am Kabel', gruppe: 'beine', bereich: [12, 20], schritt: 2.5, relativ: 0.08, einseitig: true, isolation: true, maschine: true,
    hinweis: 'Gewicht und Wiederholungen pro Bein.',
    alternativen: ['abduktion'],
  },
  beinbeuger: {
    name: 'Beinbeuger sitzend', gruppe: 'beine', bereich: [8, 12], schritt: 5, relativ: 0.5, isolation: true, maschine: true,
    hinweis: 'Ganz strecken, dann vollständig beugen.',
    einstellen: 'Knie auf Höhe der Drehachse, Polster knapp über der Ferse.',
    alternativen: ['beinbeuger_liegend'],
  },
  beinbeuger_liegend: {
    name: 'Beinbeuger liegend', gruppe: 'beine', bereich: [8, 12], schritt: 5, relativ: 0.4, isolation: true, maschine: true,
    hinweis: 'Hüfte bleibt auf dem Polster.',
    alternativen: ['beinbeuger'],
  },
  hyperextension: {
    name: 'Hyperextensions', gruppe: 'beine', bereich: [10, 15], schritt: 2.5, start: 0, koerper: true,
    hinweis: 'Polster knapp unter der Hüfte. Aus der Hüfte beugen, Po anspannen und nur bis zur geraden Linie hoch, nicht ins Hohlkreuz. Bei 0 kg zählt dein Körpergewicht.',
    alternativen: ['hueftstrecken', 'kickback_maschine', 'beinbeuger_liegend'],
  },
  rudern: {
    name: 'Rudern, brustgestützt', gruppe: 'zug', bereich: [8, 12], schritt: 2.5, relativ: 0.5, maschine: true,
    hinweis: 'Brust bleibt am Polster.',
    einstellen: 'Griffe auf Schulterhöhe, Brustpolster so, dass vorn eine leichte Dehnung entsteht.',
    alternativen: ['rudern_kabel', 'rudern_bank', 'latzug'],
  },
  rudern_kabel: {
    name: 'Rudern sitzend am Kabel', gruppe: 'zug', bereich: [8, 12], schritt: 2.5, relativ: 0.55, maschine: true,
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
    einstellen: 'Polster liegt fest auf den Oberschenkeln.',
    alternativen: ['latzug_kabel', 'rudern'],
  },
  latzug_kabel: {
    name: 'Latzug einarmig am Kabel', gruppe: 'zug', bereich: [8, 12], schritt: 2.5, relativ: 0.25, einseitig: true, maschine: true,
    hinweis: 'Gewicht und Wiederholungen pro Arm.',
    alternativen: ['latzug', 'rudern'],
  },
  brustpresse: {
    name: 'Brustpresse (Maschine)', gruppe: 'druck', bereich: [8, 12], schritt: 2.5, relativ: 0.5, maschine: true,
    hinweis: 'Schulterblätter am Polster lassen.',
    einstellen: 'Griffe auf Höhe der Brustmitte.',
    alternativen: ['schraegbank', 'liegestuetz'],
  },
  schraegbank: {
    name: 'Kurzhantel-Schrägbankdrücken', gruppe: 'druck', bereich: [8, 12], schritt: 2, relativ: 0.2,
    hinweis: 'Gewicht pro Hantel.',
    alternativen: ['brustpresse', 'liegestuetz'],
  },
  liegestuetz: {
    name: 'Liegestütz', gruppe: 'druck', bereich: [8, 12], schritt: 2.5, start: 0, koerper: true,
    hinweis: 'Bei 0 kg zählt dein Körpergewicht. Zu schwer: Hände erhöht aufsetzen.',
    alternativen: ['brustpresse', 'schraegbank'],
  },
  schulterpresse: {
    name: 'Schulterpresse mit Lehne', gruppe: 'druck', bereich: [8, 12], schritt: 2.5, relativ: 0.35, maschine: true,
    hinweis: 'Rücken an der Lehne, nicht ins Hohlkreuz ausweichen.',
    einstellen: 'Hände starten knapp über den Schultern.',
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
