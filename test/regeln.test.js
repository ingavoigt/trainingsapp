import test from 'node:test';
import assert from 'node:assert/strict';
import { vorschlag, sollSaetze, naechsterTag, runde, aufwaermsaetze } from '../js/regeln.js';
import { UEBUNGEN } from '../js/uebungen.js';
import { einlesen } from '../js/speicher.js';
import { staerkerAls, kurven, wochenInFolge } from '../js/fortschritt.js';
import { MOBILITAET, schritte, dauer } from '../js/mobilitaet.js';

const uebung = { bereich: [8, 12], schritt: 2.5, start: 40 };

// Baut einen Verlauf im Abstand von vier Tagen; HEUTE liegt vier Tage nach dem letzten Eintrag.
const HEUTE = new Date('2027-03-01T18:00:00');
function verlauf(...eintraege) {
  return eintraege.map(([kg, wdh, typ = 'halten', extra = {}], i) => ({
    datum: new Date(HEUTE - (eintraege.length - i) * 4 * 864e5).toISOString(),
    soll: wdh.length,
    vorgabe: { typ, kg },
    saetze: wdh.map((w) => ({ kg, wdh: w })),
    ...extra,
  }));
}
const regel = (...e) => vorschlag(verlauf(...e), uebung, HEUTE);

test('erstes Mal nimmt den Richtwert', () => {
  const v = vorschlag([], uebung, HEUTE);
  assert.equal(v.typ, 'start');
  assert.equal(v.kg, 40);
});

test('alle Sätze oben: steigern', () => {
  const v = regel([40, [12, 12, 12]]);
  assert.equal(v.typ, 'steigern');
  assert.equal(v.kg, 42.5);
});

test('steigern geht genau eine Stufe, auch zwischen den üblichen Stufen', () => {
  assert.equal(vorschlag(verlauf([102.5, [12, 12]]), { ...uebung, schritt: 5 }, HEUTE).kg, 107.5);
});

test('ein Satz fehlt am oberen Ende: halten', () => {
  assert.equal(regel([40, [12, 12, 11]]).typ, 'halten');
});

test('abgebrochene Einheit führt nicht zum Steigern', () => {
  assert.equal(regel([40, [12], 'halten', { soll: 3 }]).typ, 'halten');
});

test('leichterer letzter Satz führt nicht zum Steigern', () => {
  const v = verlauf([40, [12, 12, 12]]);
  v[0].saetze[2].kg = 35;
  assert.equal(vorschlag(v, uebung, HEUTE).typ, 'halten');
});

test('einmal unter dem Bereich: halten, zweimal: senken', () => {
  assert.equal(regel([40, [7, 6, 6]]).typ, 'halten');
  const v = regel([40, [7, 6, 6]], [40, [7, 7, 6]]);
  assert.equal(v.typ, 'senken');
  assert.equal(v.kg, 37.5);
});

test('senken verringert auch bei kleinen Gewichten und wird nie negativ', () => {
  const klein = { ...uebung, schritt: 5 };
  assert.equal(vorschlag(verlauf([10, [5]], [10, [5]]), klein, HEUTE).kg, 5);
  assert.equal(vorschlag(verlauf([0, [5]], [0, [5]]), klein, HEUTE).kg, 0);
});

test('drei Einheiten ohne Fortschritt: entlasten', () => {
  const v = regel([40, [10, 10]], [40, [10, 9]], [40, [10, 10]], [40, [9, 10]]);
  assert.equal(v.typ, 'entlasten');
  assert.equal(v.kg, 35);
});

test('eine Wiederholung mehr gilt als Fortschritt', () => {
  assert.equal(regel([40, [10, 10]], [40, [10, 9]], [40, [10, 10]], [40, [11, 10]]).typ, 'halten');
});

test('ein zusätzlicher schwächerer Satz gilt nicht als Stagnation', () => {
  assert.equal(regel([40, [10, 9]], [40, [10, 10, 8]], [40, [10, 10, 8]], [40, [10, 10, 8]]).typ, 'halten');
});

test('nach der Entlastung zurück zum alten Gewicht', () => {
  const v = regel([40, [10, 10]], [35, [12, 12], 'entlasten']);
  assert.equal(v.typ, 'halten');
  assert.equal(v.kg, 40);
});

test('weiter Stillstand nach Entlastung: wechseln', () => {
  const v = regel([40, [10, 10]], [35, [10, 10], 'entlasten'], [40, [10, 10]], [40, [10, 9]], [40, [10, 10]]);
  assert.equal(v.typ, 'wechseln');
});

test('Fortschritt nach Entlastung: kein Wechsel', () => {
  const v = regel([40, [10, 10]], [35, [10, 10], 'entlasten'], [40, [10, 10]], [40, [10, 11]], [40, [11, 11]]);
  assert.equal(v.typ, 'halten');
});

test('Gewicht gesenkt ist keine Stagnation', () => {
  const v = regel([40, [7, 7]], [40, [7, 7]], [37.5, [8, 8], 'senken'], [37.5, [9, 8]], [37.5, [9, 9]]);
  assert.equal(v.typ, 'halten');
});

test('nach mehr als drei Wochen Pause leichter einsteigen', () => {
  const v = verlauf([40, [12, 12]]);
  v[0].datum = '2027-01-20T18:00:00';
  const erg = vorschlag(v, uebung, HEUTE);
  assert.equal(erg.typ, 'wiedereinstieg');
  assert.equal(erg.kg, 35);
});

test('viel Reserve: Hinweis, näher ans Limit zu gehen', () => {
  assert.match(regel([40, [9, 9], 'halten', { reserve: 3 }]).grund, /Reserve/);
  assert.equal(regel([40, [9, 9], 'halten', { reserve: 3 }]).typ, 'mehr');
  assert.equal(regel([40, [12, 12], 'halten', { reserve: 3 }]).typ, 'steigern');
});

test('Einstieg mit weniger Sätzen', () => {
  const e = { einheiten: 4, anteil: 2 / 3 };
  assert.deepEqual([3, 2].map((n) => sollSaetze(n, 0, e)), [2, 1]);
  assert.equal(sollSaetze(3, 4, e), 3);
});

test('Aufwärmen nur vor der ersten Übung einer Muskelgruppe', () => {
  const u = { gruppe: 'beine', schritt: 5 };
  assert.deepEqual(aufwaermsaetze(100, u, []), [{ kg: 40, wdh: 6 }, { kg: 80, wdh: 6 }]);
  assert.deepEqual(aufwaermsaetze(100, u, ['zug']), [{ kg: 60, wdh: 6 }]);
  assert.deepEqual(aufwaermsaetze(100, u, ['beine']), []);
  assert.deepEqual(aufwaermsaetze(0, u, []), []);
  assert.equal(aufwaermsaetze(null, u, [])[0].kg, null);
});

test('A und B wechseln, C ist dritte Einheit der Woche', () => {
  // 2027-03-01 ist ein Montag
  const e = (datum, tag) => ({ datum, tag });
  assert.equal(naechsterTag([], HEUTE), 'A');
  assert.equal(naechsterTag([e('2027-02-26', 'A')], HEUTE), 'B');
  const freitag = new Date('2027-03-05T18:00:00');
  const woche = [e('2027-03-01T18:00:00', 'B'), e('2027-03-03T18:00:00', 'A')];
  assert.equal(naechsterTag(woche, freitag), 'C');
  assert.equal(naechsterTag([...woche, e('2027-03-05T18:00:00', 'C')], new Date('2027-03-08T18:00:00')), 'B');
});

test('Runden ohne Gleitkommareste', () => {
  assert.equal(runde(42.3, 2.5), 42.5);
});

test('Übungskatalog ist vollständig', () => {
  for (const [id, u] of Object.entries(UEBUNGEN)) {
    assert.ok(u.alternativen.length && u.gruppe, id);
    for (const a of u.alternativen) assert.ok(UEBUNGEN[a] && a !== id, `${id} -> ${a}`);
  }
});

const plan = {
  art: 'plan', version: 1, name: 'Test', pauseSekunden: 90, einstieg: { einheiten: 0, anteil: 1 }, startgewichte: {},
  tage: { A: [['rudern', 3]], B: [['latzug', 3]], C: [['rudern', 2]] }, mobilitaet: [],
};

test('neuer Plan lässt den Verlauf unberührt', () => {
  const alt = { version: 1, plan: null, einheiten: [{ tag: 'A' }], ersatz: { rudern: 'latzug' } };
  const { art, daten } = einlesen(JSON.stringify(plan), alt);
  assert.equal(art, 'plan');
  assert.equal(daten.plan.name, 'Test');
  assert.deepEqual(daten.einheiten, alt.einheiten);
  assert.deepEqual(daten.ersatz, {});
});

test('fehlerhafte Dateien werden abgelehnt', () => {
  const kaputt = { ...plan, tage: { ...plan.tage, A: [['gibtsnicht', 3]] } };
  assert.throws(() => einlesen(JSON.stringify(kaputt), {}), /gibtsnicht/);
  assert.throws(() => einlesen(JSON.stringify({ ...plan, tage: undefined }), {}), /unvollständig/);
  assert.throws(() => einlesen('{"a":1}', {}), /keine Sicherung/);
});

const satz = (kg, wdh) => ({ kg, wdh });
const einheit = (datum, kg, geraet = '') => ({ datum, tag: 'A', uebungen: [{ uebung: 'latzug', geraet, saetze: [satz(kg, 10)] }] });

test('stärker nur im Vergleich zum selben Gerät', () => {
  const alt = [einheit('2027-03-01', 40)];
  assert.deepEqual(staerkerAls(alt, einheit('2027-03-04', 42.5)), ['latzug']);
  assert.deepEqual(staerkerAls(alt, einheit('2027-03-04', 40)), []);
  const schwererMitWeniger = { uebungen: [{ uebung: 'latzug', geraet: '', saetze: [satz(42.5, 6)] }] };
  assert.deepEqual(staerkerAls(alt, schwererMitWeniger), ['latzug']);
  assert.deepEqual(staerkerAls(alt, einheit('2027-03-04', 50, 'anderes')), []);
  assert.deepEqual(staerkerAls([], einheit('2027-03-04', 50)), []);
});

test('Kurven zeigen den Bestwert und nur Übungen mit Zuwachs', () => {
  const k = kurven([einheit('2027-03-01', 40), einheit('2027-03-04', 44), einheit('2027-03-08', 42), einheit('2027-03-04', 50, 'anderes')]);
  assert.equal(k.length, 1);
  assert.equal(k[0].prozent, 10);
  assert.equal(k[0].werte[2], k[0].werte[1]); // schwächerer Tag senkt den Bestwert nicht
});

test('Wochenserie: laufende Woche unterbricht nicht, eine Lücke schon', () => {
  const heute = new Date('2027-03-16T18:00:00'); // Dienstag
  const am = (...t) => t.map((d) => ({ datum: `${d}T18:00:00` }));
  assert.equal(wochenInFolge(am('2027-03-02', '2027-03-10'), heute), 2);
  assert.equal(wochenInFolge(am('2027-03-02', '2027-03-10', '2027-03-15'), heute), 3);
  assert.equal(wochenInFolge(am('2027-02-22', '2027-03-10'), heute), 1);
  assert.equal(wochenInFolge([], heute), 0);
});

test('Mobilität: Schritte vollständig, Figuren passen in Start- und Endstellung zusammen', () => {
  const liste = schritte(Object.keys(MOBILITAET));
  assert.equal(liste.length, 10);
  assert.ok(dauer(liste) >= 420 && dauer(liste) <= 540);
  for (const m of Object.values(MOBILITAET)) for (const [, von, bis] of m.linien) assert.equal(von.length, bis.length);
});
