// Mobilitätsübungen mit animierter Figur. Welche davon dran sind, steht im Plan (über den Namen).
//
// Eine Figur besteht aus Linien, jeweils mit Punkten in Ausgangs- und Endstellung: [Klasse, [x, y, …], [x, y, …]].
// Klassen: 'aktiv' = wo es zieht, 'hinten' = abgewandte Körperseite, 'ding' = Wand, Band, Pfosten.
// Zeichenfläche 200 × 140, Boden bei y = 125.

export const MOBILITAET = {
  'Hüftbeuger im Halbkniestand': {
    sekunden: 45, seiten: true, text: 'Po anspannen, Becken nach vorn schieben',
    kopf: [[80, 24], [99, 28]],
    linien: [
      ['aktiv', [80, 80, 66, 121], [98, 84, 66, 121]],
      ['', [66, 121, 36, 121], [66, 121, 36, 121]],
      ['', [80, 80, 116, 84, 114, 122, 128, 122], [98, 84, 126, 90, 114, 122, 128, 122]],
      ['', [80, 80, 80, 36], [98, 84, 98, 40]],
      ['', [80, 44, 92, 64, 80, 76], [98, 48, 110, 68, 98, 80]],
    ],
  },
  '90/90-Sitz': {
    sekunden: 45, seiten: true, text: 'Mit langem Rücken über das vordere Schienbein',
    kopf: [[94, 46], [137, 66]],
    linien: [
      ['hinten', [90, 112, 56, 116, 34, 104], [90, 112, 56, 116, 34, 104]],
      ['aktiv', [90, 112, 138, 112], [90, 112, 138, 112]],
      ['', [138, 112, 112, 122, 100, 122], [138, 112, 112, 122, 100, 122]],
      ['', [90, 112, 93, 58], [90, 112, 127, 74]],
      ['', [93, 66, 112, 90, 124, 108], [124, 78, 142, 96, 158, 120]],
    ],
  },
  'Tiefe Hocke halten': {
    sekunden: 30, runden: 2, text: 'Festhalten, Fersen am Boden, Knie nach außen',
    kopf: [[88, 20], [100, 58]],
    linien: [
      ['ding', [156, 20, 156, 124], [156, 20, 156, 124]],
      ['', [88, 76, 92, 100, 90, 122, 106, 122], [74, 111, 114, 94, 90, 122, 106, 122]],
      ['aktiv', [88, 76, 92, 100], [74, 111, 114, 94]],
      ['', [88, 76, 88, 32], [74, 111, 94, 70]],
      ['', [88, 40, 120, 56, 156, 56], [92, 76, 124, 78, 156, 68]],
    ],
  },
  'Sprunggelenk an der Wand': {
    sekunden: 45, seiten: true, text: 'Knie zur Wand, Ferse bleibt unten',
    kopf: [[92, 24], [108, 27]],
    linien: [
      ['ding', [164, 8, 164, 124], [164, 8, 164, 124]],
      ['hinten', [90, 80, 74, 121, 44, 121], [106, 82, 76, 121, 46, 121]],
      ['', [90, 80, 128, 86], [106, 82, 158, 92]],
      ['aktiv', [128, 86, 126, 122], [158, 92, 126, 122]],
      ['', [122, 122, 144, 122], [122, 122, 144, 122]],
      ['', [90, 80, 92, 36], [106, 82, 108, 39]],
      ['', [92, 44, 126, 56, 164, 46], [108, 47, 136, 58, 164, 46]],
    ],
  },
  'Hintere Oberschenkel in Rückenlage': {
    sekunden: 45, seiten: true, text: 'Bein gestreckt heranziehen, anderes bleibt liegen',
    kopf: [[24, 112], [24, 112]],
    linien: [
      ['hinten', [96, 117, 138, 119, 180, 119], [96, 117, 138, 119, 180, 119]],
      ['', [36, 117, 96, 117], [36, 117, 96, 117]],
      ['aktiv', [96, 117, 126, 82], [96, 117, 102, 72]],
      ['', [126, 82, 154, 46], [102, 72, 108, 26]],
      ['ding', [84, 84, 154, 46], [72, 78, 108, 26]],
      ['', [44, 115, 64, 104, 84, 84], [44, 115, 56, 98, 72, 78]],
    ],
  },
};

// Eine Folge aus Ausgangsstellung, Bewegung, langem Halten und Zurück.
const ABLAUF = 'dur="6s" repeatCount="indefinite" keyTimes="0;.12;.38;.85;1" calcMode="spline" keySplines=".4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1"';

export function figur(name, gespiegelt = false) {
  const { kopf: [a, b], linien } = MOBILITAET[name];
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const weg = (attribut, von, bis) => (ruhig ? '' : `<animate attributeName="${attribut}" values="${von};${von};${bis};${bis};${von}" ${ABLAUF}/>`);
  return `<svg class="figur" viewBox="0 0 200 140" role="img" aria-label="${name}">
    <g ${gespiegelt ? 'transform="translate(200 0) scale(-1 1)"' : ''}>
      <line class="ding" x1="8" y1="128" x2="192" y2="128"/>
      ${linien.map(([klasse, von, bis]) => `<polyline class="${klasse}" points="${(ruhig ? bis : von).join(' ')}">${weg('points', von.join(' '), bis.join(' '))}</polyline>`).join('')}
      <circle cx="${(ruhig ? b : a)[0]}" cy="${(ruhig ? b : a)[1]}" r="10">${weg('cx', a[0], b[0])}${weg('cy', a[1], b[1])}</circle>
    </g></svg>`;
}

// Löst die Übungen in einzelne Halteschritte auf, mit kurzer Zeit zum Einrichten davor.
export function schritte(namen) {
  return namen.flatMap((name) => {
    const { sekunden, seiten, runden = 1 } = MOBILITAET[name];
    return Array.from({ length: seiten ? 2 : runden }, (_, n) => ({
      name, sekunden, bereit: n === 0 ? 8 : 5, gespiegelt: seiten && n === 1,
      zusatz: seiten ? ['Erste Seite', 'Andere Seite'][n] : `Runde ${n + 1} von ${runden}`,
    }));
  });
}

export const dauer = (liste) => liste.reduce((summe, s) => summe + s.sekunden + s.bereit, 0);
