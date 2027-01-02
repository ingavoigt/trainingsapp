import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { vorschlag, sollSaetze, naechsterTag, runde, umrechnen, aufwaermsaetze, obergrenze, hoch, runter, einrasten } from '../js/regeln.js';
import { UEBUNGEN, uebungenSetzen } from '../js/uebungen.js';
import { einlesen } from '../js/speicher.js';
import { staerkerAls, kurven, wochenInFolge } from '../js/fortschritt.js';
import { testgewicht, naechstesGewicht, nachTestsatz, MAX_TESTSAETZE, ANTWORTEN } from '../js/startwerte.js';
import { expressPlan, checkinUebungen, checkinStand } from '../js/planung.js';
import { MOBILITAET, routinen, schritte, dauer } from '../js/mobilitaet.js';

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

test('ein Satz fehlt am oberen Ende: noch nicht steigern', () => {
  assert.equal(regel([40, [12, 12, 11]]).kg, 40);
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
  assert.equal(regel([40, [10, 10]], [40, [10, 9]], [40, [10, 10]], [40, [11, 10]]).typ, 'mehr');
});

test('ein zusätzlicher schwächerer Satz gilt nicht als Stagnation', () => {
  assert.equal(regel([40, [10, 9]], [40, [10, 10, 8]], [40, [10, 10, 8]], [40, [10, 10, 8]]).typ, 'mehr');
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
  assert.equal(v.typ, 'mehr');
});

test('Gewicht gesenkt ist keine Stagnation', () => {
  const v = regel([40, [7, 7]], [40, [7, 7]], [37.5, [8, 8], 'senken'], [37.5, [9, 8]], [37.5, [9, 9]]);
  assert.equal(v.typ, 'mehr');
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

test('Das Ziel steigt von Mal zu Mal, dann steigt das Gewicht und das Ziel sinkt', () => {
  const v = []; const gewichte = []; const ziele = [];
  let naechste = { typ: 'start', kg: 40, wdh: 8 };
  for (let i = 0; i < 12; i += 1) {
    gewichte.push(naechste.kg); ziele.push(naechste.wdh);
    v.push({ datum: new Date(+HEUTE + i * 3 * 864e5).toISOString(), soll: 2, vorgabe: naechste, saetze: [1, 2].map(() => ({ kg: naechste.kg, wdh: naechste.wdh })) });
    naechste = vorschlag(v, uebung, new Date(+HEUTE + (i + 1) * 3 * 864e5));
  }
  assert.deepEqual(ziele.slice(0, 5), [8, 9, 10, 11, 12]);
  assert.equal(gewichte[5], 42.5);
  assert.ok(ziele[5] >= 8 && ziele[5] < 12);
  assert.ok(gewichte.at(-1) > 42.5);
});

test('Ziel verfehlt: gleiches Ziel noch einmal, bei viel Reserve zwei mehr', () => {
  const mitZiel = (wdh, extra = {}) => vorschlag(verlauf([40, wdh, 'mehr', { vorgabe: { typ: 'mehr', kg: 40, wdh: 10 }, ...extra }]), uebung, HEUTE);
  assert.equal(mitZiel([10, 10, 9]).wdh, 10);
  assert.equal(mitZiel([10, 10, 10]).wdh, 11);
  assert.equal(mitZiel([10, 10, 10], { reserve: 3 }).wdh, 12);
});

test('Große Gewichtsstufen brauchen mehr Wiederholungen, bevor es hochgeht', () => {
  assert.equal(obergrenze(60, uebung), 12);
  assert.ok(obergrenze(20, { ...uebung, schritt: 5 }) > 12);
  assert.equal(obergrenze(20, { ...uebung, schritt: 5, koerper: true }), 12);
  assert.equal(obergrenze(0, uebung), 12);
});

test('Ungleichmäßige Gewichtsstufen', () => {
  const s = [5, 12, 19];
  assert.deepEqual([hoch(5, s), hoch(19, s), runter(26, s), runter(5, s), runde(30, s), runde(0, s)], [12, 26, 19, 5, 33, 5]);
  assert.equal(vorschlag(verlauf([26, [17, 17]]), { ...uebung, schritt: s }, HEUTE).kg, 33);
});

test('Zurück am alten Gerät: Zuwachs vom anderen wird mitgenommen, auch nach langer Zeit', () => {
  const tag = (n, kg, wdh) => ({ datum: new Date(HEUTE - n * 864e5).toISOString(), soll: 2, vorgabe: { typ: 'mehr', kg, wdh }, saetze: [{ kg, wdh }, { kg, wdh }] });
  const a = [tag(40, 50, 10)];
  const b = [tag(36, 30, 10), tag(4, 33, 10)];
  const v = vorschlag(a, uebung, HEUTE, [b]);
  assert.deepEqual([v.typ, v.kg, v.wdh], ['geraet', 55, 10]);
  assert.equal(vorschlag(b, uebung, HEUTE, [a]).typ, 'mehr');
});

test('Übung lag lange: halber Zuwachs der Muskelgruppe statt Wiedereinstieg mit weniger Gewicht', () => {
  const tag = (n, kg) => ({ datum: new Date(HEUTE - n * 864e5).toISOString(), soll: 2, vorgabe: { typ: 'mehr', kg, wdh: 10 }, saetze: [{ kg, wdh: 10 }, { kg, wdh: 10 }] });
  const alt = [tag(60, 50)];
  const gruppe = [[tag(61, 100), tag(3, 120)], [tag(62, 20), tag(5, 24)], [tag(90, 30)]];
  const v = vorschlag(alt, uebung, HEUTE, [], gruppe);
  assert.deepEqual([v.typ, v.kg], ['geraet', 55]);
  assert.equal(vorschlag(alt, uebung, HEUTE, [], [[tag(90, 30)]]).typ, 'wiedereinstieg'); // Gruppe pausierte auch
  assert.equal(vorschlag([tag(10, 50)], uebung, HEUTE, [], gruppe).typ, 'mehr'); // kurze Pause: normale Steigerung
});

test('Selbst eingetippte Gewichte werden beim nächsten Vorschlag getroffen', () => {
  assert.equal(einrasten(22.5, [20, 22], 2.5, 20), 22);
  assert.equal(einrasten(22.5, [20, 25], 2.5, 20), 22.5);
  assert.equal(einrasten(24.5, [24], 2.5, 24), 24.5); // sonst bliebe die Steigerung aus
  assert.equal(einrasten(null, [20], 2.5), null);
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

const ABC = { tage: { A: 1, B: 1, C: 1 }, zusatz: ['C'] };

test('Zusatzeinheit kommt erst, wenn die anderen in der Woche dran waren', () => {
  // 2027-03-01 ist ein Montag
  const e = (datum, tag) => ({ datum, tag });
  assert.equal(naechsterTag([], HEUTE, ABC), 'A');
  assert.equal(naechsterTag([e('2027-02-26', 'A')], HEUTE, ABC), 'B');
  const freitag = new Date('2027-03-05T18:00:00');
  const woche = [e('2027-03-01T18:00:00', 'B'), e('2027-03-03T18:00:00', 'A')];
  assert.equal(naechsterTag(woche, freitag, ABC), 'C');
  assert.equal(naechsterTag([...woche, e('2027-03-05T18:00:00', 'C')], freitag, ABC), 'B');
  assert.equal(naechsterTag([...woche, e('2027-03-05T18:00:00', 'C')], new Date('2027-03-08T18:00:00'), ABC), 'B');
});

test('Beliebig viele Einheiten laufen reihum, auch über Wochen und nach einem Planwechsel', () => {
  for (let n = 1; n <= 8; n += 1) {
    const namen = Array.from({ length: n }, (_, i) => `Tag ${i + 1}`);
    const p = { tage: Object.fromEntries(namen.map((t) => [t, []])) };
    const einheiten = [{ datum: '2027-02-01', tag: 'gibt es nicht mehr' }];
    for (let i = 0; i < 2 * n; i += 1) {
      const tag = naechsterTag(einheiten, HEUTE, p);
      assert.equal(tag, namen[i % n]);
      einheiten.push({ datum: new Date(HEUTE - (40 - i) * 864e5 / 2).toISOString(), tag });
    }
  }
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
  tage: { A: [['rudern', 3]], B: [['latzug', 3]], C: [['rudern', 2]] },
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
  const liste = schritte(routinen(null)['Ganzkörper']);
  assert.equal(liste.length, 9);
  assert.ok(dauer(liste) >= 420 && dauer(liste) <= 540);
  for (const m of Object.values(MOBILITAET)) for (const [, von, bis] of m.linien) assert.equal(von.length, bis.length);
  const eigene = { Kurz: [['hund', 30], ['seitbeuge', 20]] };
  assert.equal(dauer(schritte(routinen({ mobilitaet: eigene }).Kurz)), 30 + 8 + 20 + 8 + 20 + 5);
});

test('Umrechnen: im Bereich bleibt das Gewicht, sonst wird es angepasst', () => {
  assert.equal(umrechnen(40, 10, uebung), 40);
  assert.equal(umrechnen(40, 20, uebung), 47.5);
  assert.equal(umrechnen(40, 5, uebung), 32.5);
});

test('Nach dem Check-in: Gewicht aus dem Ergebnis, danach zählt Stagnation neu', () => {
  const v = regel([40, [18], 'halten', { pruefung: true }]);
  assert.deepEqual([v.typ, v.kg], ['steigern', 47.5]);
  const nachher = regel([40, [16], 'halten', { pruefung: true }], [40, [10, 10]], [40, [10, 10]], [40, [10, 11]]);
  assert.equal(nachher.typ, 'mehr');
});

test('Testgewicht: bekannte Übungen derselben Gruppe vor Körperdaten, ohne beides offen', () => {
  const k = { kg: 80, geschlecht: 'm' };
  assert.equal(testgewicht('latzug', [], k), 30); // 80 * 0,6 * 0,6
  assert.equal(testgewicht('latzug', [{ uebung: 'rudern', kg: 60 }], k), 42.5);
  assert.equal(testgewicht('latzug', [{ uebung: 'beinpresse', kg: 200 }], k), 30);
  assert.equal(testgewicht('latzug', [], undefined), null);
});

test('Herantasten ändert das Gewicht immer um mindestens eine Stufe in die richtige Richtung', () => {
  for (const a of ANTWORTEN) for (const kg of [5, 20, 100]) {
    assert.equal(Math.sign(naechstesGewicht(kg, a, 5) - kg), Math.sign(a.faktor - 1), `${a.text} ${kg}`);
  }
});

test('Herantasten endet spätestens nach drei Testsätzen, auch wenn jeder zu leicht war', () => {
  for (const a of ANTWORTEN.filter((x) => x.weiter)) {
    let kg = 20; let nr = 1; let r;
    while ((r = nachTestsatz(kg, a, nr, 2.5)).weiter) { kg = r.kg; nr += 1; assert.ok(nr <= MAX_TESTSAETZE); }
    assert.equal(nr, MAX_TESTSAETZE);
    assert.ok(r.kg > kg && r.kg <= kg * 1.15 + 2.5); // letzter Schritt bleibt vorsichtig, weil danach Arbeitssätze folgen
  }
  assert.equal(nachTestsatz(40, ANTWORTEN[3], 1, 2.5).weiter, false);
});

const kandidaten = [['hipthrust', 3], ['beinpresse', 3], ['rudern', 3], ['brustpresse', 2], ['abduktion', 2], ['splitsquat', 3], ['latzug', 3], ['schulterpresse', 2]]
  .map(([id, saetze]) => ({ geplant: id, uebung: id, saetze }));
const express = (minuten, extra = {}) => expressPlan({ minuten, kandidaten, einheiten: [], heute: HEUTE, pause: 120, ...extra });
const gruppen = (w) => new Set(w.map((x) => UEBUNGEN[x.uebung].gruppe));

test('Express: mehr Zeit, mehr Sätze, und 40 Minuten decken den ganzen Körper ab', () => {
  const summe = (m) => express(m).reduce((n, w) => n + w.saetze, 0);
  for (const m of [25, 30, 40, 60]) assert.ok(summe(m + 10) > summe(m), `${m}`);
  assert.equal(gruppen(express(40)).size, 3);
  assert.equal(gruppen(express(20, { vorrang: ['hipthrust', 'beinpresse'] })).size, 2);
  assert.ok(summe(25) <= 6);
  // Gewichte erst herantasten kostet Zeit
  const neu = expressPlan({ minuten: 40, kandidaten: kandidaten.map((k) => ({ ...k, unbekannt: true })), einheiten: [], heute: HEUTE, pause: 120 });
  assert.ok(neu.length < express(40).length);
});

test('Express: Vorrang kommt aus dem Plan, sonst keiner', () => {
  assert.equal(express(40, { vorrang: ['latzug'] })[0].uebung, 'latzug');
  assert.equal(express(40, { vorrang: ['latzug'] })[0].saetze, 3);
});

test('Express: gestern trainierte Muskelgruppen kommen später', () => {
  const einheiten = [{ tag: 'A', datum: new Date(HEUTE - 864e5).toISOString(), uebungen: [{ uebung: 'hipthrust', saetze: [satz(100, 10)] }] }];
  assert.notEqual(UEBUNGEN[express(40, { einheiten })[0].uebung].gruppe, 'beine');
});

test('Express stört den Wechsel von A und B nicht', () => {
  const e = (datum, tag) => ({ datum, tag });
  const mittwoch = new Date('2027-03-03T18:00:00');
  assert.equal(naechsterTag([e('2027-03-01T18:00:00', 'A'), e('2027-03-02T18:00:00', 'Express')], mittwoch, ABC), 'B');
});

// werte: pro Übung die Wiederholungen mit 40 kg, eine Zahl je Einheit
const woche = (i) => new Date(HEUTE - (20 - i) * 4 * 864e5).toISOString();
const mitWerten = (werte, typ = () => 'halten') => Array.from({ length: Math.max(...Object.values(werte).map((w) => w.length)) }, (_, i) => ({
  tag: 'A', datum: woche(i), uebungen: Object.entries(werte).filter(([, w]) => w[i])
    .map(([uebung, w]) => ({ uebung, geraet: '', vorgabe: { typ: typ(i) }, saetze: [satz(40, w[i])] })),
}));
const stand = (einheiten, extra = {}) => checkinStand({ einheiten, planSeit: '2026-01-01', spaeter: null, heute: HEUTE, ...extra });
const FEST = [10, 10, 10, 10, 10, 10, 10];
const STEIGT = [8, 9, 9, 10, 10, 11, 12];

test('Check-in: nur wenn mehrere Übungen feststecken, nie nach Kalender', () => {
  assert.equal(stand(mitWerten({ rudern: FEST, latzug: FEST, beinpresse: STEIGT })), 'faellig');
  assert.equal(stand(mitWerten({ rudern: STEIGT, latzug: STEIGT })), null);
  assert.equal(stand(mitWerten({ rudern: FEST, latzug: STEIGT })), null);
  assert.equal(stand(mitWerten({ rudern: FEST, latzug: FEST, beinpresse: STEIGT, brustpresse: STEIGT, beinbeuger: STEIGT })), null);
  assert.equal(stand(mitWerten({ rudern: FEST.slice(1), latzug: FEST.slice(1) })), null); // noch zu früh
  assert.equal(stand(mitWerten({ rudern: FEST, latzug: FEST }, (i) => (i === 3 ? 'entlasten' : 'halten'))), null);
});

test('Check-in: verschieben, neuer Plan zählt neu, danach planen', () => {
  const e = mitWerten({ rudern: FEST, latzug: FEST });
  assert.equal(stand(e, { spaeter: '2027-03-10' }), null);
  assert.equal(stand(e, { planSeit: HEUTE }), null);
  assert.equal(stand([...e, { tag: 'Check-in', datum: HEUTE.toISOString(), uebungen: [] }]), 'planen');
  assert.deepEqual(checkinUebungen({ tage: { A: [['hipthrust', 3], ['beinpresse', 3], ['rudern', 3]], B: [['splitsquat', 3], ['rudern', 3]] } }), ['hipthrust', 'rudern', 'splitsquat']);
});

test('Achter-Split mit eigenen Übungen, Gruppen und Bereichen', () => {
  const split = {
    ...plan, wochenziel: 8, cardio: 2,
    uebungen: {
      bizepscurl: { name: 'Bizepscurl', gruppe: 'arme', bereich: [10, 15], schritt: 1, isolation: true, pause: 60 },
      beinpresse: { bereich: [5, 8] },
    },
    tage: Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`Einheit ${i + 1}`, [['beinpresse', 4], ['bizepscurl', 3], ['rudern', 4], ['brustpresse', 4]]])),
  };
  const { daten } = einlesen(JSON.stringify(split), { version: 1, einheiten: [] });
  uebungenSetzen(daten.uebungen);
  assert.deepEqual(UEBUNGEN.beinpresse.bereich, [5, 8]);
  assert.equal(UEBUNGEN.beinpresse.name, 'Beinpresse, tief');
  assert.ok(checkinUebungen(split).includes('bizepscurl') && checkinUebungen(split).length <= 6);
  assert.ok(expressPlan({ minuten: 60, kandidaten: [{ geplant: 'bizepscurl', uebung: 'bizepscurl', saetze: 3 }], einheiten: [], heute: HEUTE, pause: 120 }).length);

  // Nächster Plan ohne sie: eigene Übung bleibt für den Verlauf bekannt, die Katalogänderung verfällt.
  const danach = einlesen(JSON.stringify(plan), daten).daten;
  uebungenSetzen(danach.uebungen);
  assert.equal(UEBUNGEN.bizepscurl.name, 'Bizepscurl');
  assert.deepEqual(UEBUNGEN.beinpresse.bereich, [8, 12]);
  uebungenSetzen();
  assert.equal(UEBUNGEN.bizepscurl, undefined);
});

test('ungültige Angaben im Plan werden mit Begründung abgelehnt', () => {
  const mit = (x) => () => einlesen(JSON.stringify({ ...plan, ...x }), {});
  assert.throws(mit({ tage: {} }), /unvollständig/);
  assert.throws(mit({ tage: { Express: [['rudern', 3]] } }), /vergeben/);
  assert.throws(mit({ tage: { A: [['rudern', 0]] } }), /ungültig/);
  assert.throws(mit({ tage: { A: [['constructor', 3]] } }), /unbekannt/);
  assert.throws(mit({ zusatz: ['X'] }), /zusatz/);
  assert.throws(mit({ mobilitaet: {} }), /mobilitaet/);
  assert.throws(mit({ mobilitaet: { Kurz: [['spagat', 30]] } }), /spagat/);
  assert.throws(mit({ mobilitaet: { Kurz: [['hund', 5]] } }), /Kurz/);
  assert.doesNotThrow(mit({ mobilitaet: { Kurz: [['hund', 30]] } }));
  assert.throws(mit({ geraete: { X: { rudern: [5, 5] } } }), /Gewichtsstufen/);
  assert.doesNotThrow(mit({ geraete: { X: {}, Y: { standard: 4.5, rudern: [5, 12] } } }));
  assert.throws(mit({ wochenziel: 0 }), /wochenziel/);
  assert.throws(mit({ uebungen: { 'x" onclick="': { name: 'X', gruppe: 'x' } } }), /Kleinbuchstaben/);
  assert.throws(mit({ uebungen: { neu: { name: 'Neu' } } }), /gruppe/);
  assert.throws(mit({ uebungen: { neu: { name: 'Neu', gruppe: 'x', bereich: [12, 8] } } }), /bereich/);
  assert.throws(mit({ uebungen: { neu: { name: 'Neu', gruppe: 'x', alternativen: ['weg'] } } }), /weg/);
});

test('Prompt: Beispielplan lässt sich laden, der Prompt nennt genau die vorhandenen Übungen', () => {
  const prompt = readFileSync(new URL('../PROMPT.md', import.meta.url), 'utf8').match(/````text\n([\s\S]*?)````/)[1];
  const beispiel = prompt.slice(prompt.indexOf('\n{\n') + 1, prompt.lastIndexOf('}') + 1);
  assert.equal(einlesen(beispiel, {}).art, 'plan');
  const liste = prompt.match(/  Gruppe beine: [\s\S]*?(?=\n\nEIGENE)/)[0].replace(/\([^)]*\)|Gruppe \w+:/g, '');
  const ids = [...liste.matchAll(/[a-z]+(_[a-z]+)?/g)].map((m) => m[0]);
  assert.deepEqual(ids.sort(), Object.keys(UEBUNGEN).sort());
});

test('Der Beispielplan aus dem Repository lässt sich laden', () => {
  const text = readFileSync(new URL('../beispielplan.json', import.meta.url), 'utf8');
  assert.equal(einlesen(text, { uebungen: {} }).art, 'plan');
});
