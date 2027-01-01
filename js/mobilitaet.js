// Ganzkörper-Mobilität ohne Geräte, mit animierten Figuren. Für alle gleich, deshalb hier und nicht im Plan.
//
// Eine Figur besteht aus Linien, jeweils mit Punkten in Ausgangs- und Endstellung: [Klasse, [x, y, …], [x, y, …]].
// Klassen: 'aktiv' = wo es zieht oder arbeitet, 'hinten' = abgewandte Körperseite.
// Zeichenfläche 200 × 140, Boden bei y = 125.

export const MOBILITAET = {
  'Halbkniestand, Arm nach oben': {
    sekunden: 40, seiten: true, text: 'Gesäß anspannen, Becken vor, auf der knienden Seite lang nach oben strecken',
    kopf: [[80, 24], [101, 29]],
    linien: [
      ['aktiv', [80, 80, 66, 121], [98, 84, 66, 121]],
      ['', [66, 121, 36, 121], [66, 121, 36, 121]],
      ['', [80, 80, 116, 84, 114, 122, 128, 122], [98, 84, 126, 90, 114, 122, 128, 122]],
      ['', [80, 80, 80, 36], [98, 84, 98, 42]],
      ['', [80, 44, 92, 64, 80, 76], [98, 48, 84, 28, 84, 6]],
    ],
  },
  'Freie tiefe Hocke': {
    sekunden: 60, text: 'Fersen am Boden, Knie nach außen, Brust auf. Arme vor für die Balance',
    kopf: [[88, 20], [100, 58]],
    linien: [
      ['', [88, 76, 92, 100, 90, 122, 106, 122], [74, 111, 114, 94, 90, 122, 106, 122]],
      ['aktiv', [88, 76, 92, 100], [74, 111, 114, 94]],
      ['', [88, 76, 88, 32], [74, 111, 94, 70]],
      ['', [88, 40, 94, 60, 96, 80], [92, 76, 118, 80, 142, 74]],
    ],
  },
  '90/90-Sitz': {
    sekunden: 40, seiten: true, text: 'Mit langem Rücken über das vordere Schienbein',
    kopf: [[94, 46], [137, 66]],
    linien: [
      ['hinten', [90, 112, 56, 116, 34, 104], [90, 112, 56, 116, 34, 104]],
      ['aktiv', [90, 112, 138, 112], [90, 112, 138, 112]],
      ['', [138, 112, 112, 122, 100, 122], [138, 112, 112, 122, 100, 122]],
      ['', [90, 112, 93, 58], [90, 112, 127, 74]],
      ['', [93, 66, 112, 90, 124, 108], [124, 78, 142, 96, 158, 120]],
    ],
  },
  'Herabschauender Hund': {
    sekunden: 60, text: 'Fersen im Wechsel senken, Rücken lang, Knie dürfen gebeugt bleiben',
    kopf: [[130, 108], [130, 108]],
    linien: [
      ['hinten', [100, 50, 74, 86, 46, 120, 58, 123], [100, 50, 88, 90, 56, 110, 62, 123]],
      ['aktiv', [100, 50, 88, 90, 56, 110, 62, 123], [100, 50, 74, 86, 46, 120, 58, 123]],
      ['', [100, 50, 138, 90], [100, 50, 138, 90]],
      ['', [138, 90, 166, 122], [138, 90, 166, 122]],
    ],
  },
  'Vierfüßler, Brustkorb aufdrehen': {
    sekunden: 40, seiten: true, text: 'Arm unter dem Körper durch, dann langsam zur Decke öffnen. Blick folgt',
    kopf: [[142, 82], [142, 66]],
    linien: [
      ['', [62, 78, 60, 121, 30, 121], [62, 78, 60, 121, 30, 121]],
      ['aktiv', [62, 78, 122, 80], [62, 78, 122, 76]],
      ['hinten', [122, 80, 124, 121], [122, 76, 124, 121]],
      ['', [122, 80, 106, 98, 84, 108], [122, 76, 120, 48, 122, 20]],
    ],
  },
  'Brust sinken lassen': {
    sekunden: 45, text: 'Im Knien Arme lang nach vorn, Hüfte über den Knien, Brust zum Boden',
    kopf: [[138, 78], [128, 115]],
    linien: [
      ['', [62, 78, 60, 121, 30, 121], [62, 78, 60, 121, 30, 121]],
      ['', [62, 78, 118, 80], [62, 78, 112, 102]],
      ['aktiv', [118, 80, 120, 100, 122, 121], [112, 102, 142, 110, 172, 120]],
    ],
  },
};

export const ROUTINE = Object.keys(MOBILITAET);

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
    const { sekunden, seiten } = MOBILITAET[name];
    return Array.from({ length: seiten ? 2 : 1 }, (_, n) => ({
      name, sekunden, bereit: n === 0 ? 8 : 5, gespiegelt: n === 1, zusatz: seiten ? ['Erste Seite', 'Andere Seite'][n] : '',
    }));
  });
}

export const dauer = (liste) => liste.reduce((summe, s) => summe + s.sekunden + s.bereit, 0);
