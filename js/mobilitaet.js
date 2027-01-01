// Mobilitätsübungen ohne Geräte, mit animierten Figuren. Welche davon drankommen und wie lange, kann der Plan
// festlegen (Feld mobilitaet), sonst gilt STANDARD. Die IDs stehen in Plan-Dateien, also nicht umbenennen.
//
// Eine Figur besteht aus Linien, jeweils mit Punkten in Ausgangs- und Endstellung: [Klasse, [x, y, …], [x, y, …]].
// Klassen: 'aktiv' = wo es zieht oder arbeitet, 'hinten' = abgewandte Körperseite.
// Zeichenfläche 200 × 140, Boden bei y = 125.

export const MOBILITAET = {
  halbkniestand: {
    name: 'Halbkniestand, Arm nach oben', sekunden: 40, seiten: true, text: 'Gesäß anspannen, Becken vor, auf der knienden Seite lang nach oben strecken',
    kopf: [[80, 24], [101, 29]],
    linien: [
      ['aktiv', [80, 80, 66, 121], [98, 84, 66, 121]],
      ['', [66, 121, 36, 121], [66, 121, 36, 121]],
      ['', [80, 80, 116, 84, 114, 122, 128, 122], [98, 84, 126, 90, 114, 122, 128, 122]],
      ['', [80, 80, 80, 36], [98, 84, 98, 42]],
      ['', [80, 44, 92, 64, 80, 76], [98, 48, 84, 28, 84, 6]],
    ],
  },
  tiefe_hocke: {
    name: 'Freie tiefe Hocke', sekunden: 60, text: 'Fersen am Boden, Knie nach außen, Brust auf. Arme vor für die Balance',
    kopf: [[88, 20], [100, 58]],
    linien: [
      ['', [88, 76, 92, 100, 90, 122, 106, 122], [74, 111, 114, 94, 90, 122, 106, 122]],
      ['aktiv', [88, 76, 92, 100], [74, 111, 114, 94]],
      ['', [88, 76, 88, 32], [74, 111, 94, 70]],
      ['', [88, 40, 94, 60, 96, 80], [92, 76, 118, 80, 142, 74]],
    ],
  },
  sitz_90_90: {
    name: '90/90-Sitz', sekunden: 40, seiten: true, text: 'Mit langem Rücken über das vordere Schienbein',
    kopf: [[94, 46], [137, 66]],
    linien: [
      ['hinten', [90, 112, 56, 116, 34, 104], [90, 112, 56, 116, 34, 104]],
      ['aktiv', [90, 112, 138, 112], [90, 112, 138, 112]],
      ['', [138, 112, 112, 122, 100, 122], [138, 112, 112, 122, 100, 122]],
      ['', [90, 112, 93, 58], [90, 112, 127, 74]],
      ['', [93, 66, 112, 90, 124, 108], [124, 78, 142, 96, 158, 120]],
    ],
  },
  hund: {
    name: 'Herabschauender Hund', sekunden: 60, text: 'Fersen im Wechsel senken, Rücken lang, Knie dürfen gebeugt bleiben',
    kopf: [[130, 108], [130, 108]],
    linien: [
      ['hinten', [100, 50, 74, 86, 46, 120, 58, 123], [100, 50, 88, 90, 56, 110, 62, 123]],
      ['aktiv', [100, 50, 88, 90, 56, 110, 62, 123], [100, 50, 74, 86, 46, 120, 58, 123]],
      ['', [100, 50, 138, 90], [100, 50, 138, 90]],
      ['', [138, 90, 166, 122], [138, 90, 166, 122]],
    ],
  },
  aufdrehen: {
    name: 'Vierfüßler, Brustkorb aufdrehen', sekunden: 40, seiten: true, text: 'Arm unter dem Körper durch, dann langsam zur Decke öffnen. Blick folgt',
    kopf: [[142, 82], [142, 66]],
    linien: [
      ['', [62, 78, 60, 121, 30, 121], [62, 78, 60, 121, 30, 121]],
      ['aktiv', [62, 78, 122, 80], [62, 78, 122, 76]],
      ['hinten', [122, 80, 124, 121], [122, 76, 124, 121]],
      ['', [122, 80, 106, 98, 84, 108], [122, 76, 120, 48, 122, 20]],
    ],
  },
  brust_sinken: {
    name: 'Brust sinken lassen', sekunden: 45, text: 'Im Knien Arme lang nach vorn, Hüfte über den Knien, Brust zum Boden',
    kopf: [[138, 78], [128, 115]],
    linien: [
      ['', [62, 78, 60, 121, 30, 121], [62, 78, 60, 121, 30, 121]],
      ['', [62, 78, 118, 80], [62, 78, 112, 102]],
      ['aktiv', [118, 80, 120, 100, 122, 121], [112, 102, 142, 110, 172, 120]],
    ],
  },
  bein_strecken: {
    name: 'Bein strecken im Liegen', sekunden: 40, seiten: true, text: 'Oberschenkel senkrecht halten, dann das Knie strecken, bis es hinten leicht zieht',
    kopf: [[34, 113], [34, 113]],
    linien: [
      ['hinten', [110, 118, 146, 120, 182, 121, 184, 108], [110, 118, 146, 120, 182, 121, 184, 108]],
      ['', [110, 118, 50, 118], [110, 118, 50, 118]],
      ['', [112, 82, 146, 84, 148, 72], [112, 82, 116, 48, 104, 45]],
      ['aktiv', [110, 118, 112, 82], [110, 118, 112, 82]],
      ['', [56, 116, 78, 102, 106, 94], [56, 116, 78, 102, 106, 94]],
    ],
  },
  sprunggelenk: {
    name: 'Knie über die Zehen', sekunden: 40, seiten: true, text: 'Vordere Ferse bleibt am Boden, Knie gerade über die Zehen nach vorn schieben',
    kopf: [[84, 24], [107, 30]],
    linien: [
      ['hinten', [84, 82, 66, 121, 36, 121], [101, 88, 66, 121, 36, 121]],
      ['', [84, 82, 120, 84, 116, 122, 132, 122], [101, 88, 137, 91, 116, 122, 132, 122]],
      ['aktiv', [120, 84, 116, 122], [137, 91, 116, 122]],
      ['', [84, 82, 84, 38], [101, 88, 105, 44]],
      ['', [84, 46, 98, 66, 118, 78], [104, 52, 116, 74, 135, 85]],
    ],
  },
  seitbeuge: {
    name: 'Seitbeuge im Sitzen', sekunden: 40, seiten: true, text: 'Beide Seiten vom Po bleiben am Boden, mit langem Arm zur Seite neigen',
    kopf: [[100, 42], [127, 50]],
    linien: [
      ['', [100, 110, 62, 112, 96, 122], [100, 110, 62, 112, 96, 122]],
      ['', [100, 110, 138, 112, 104, 122], [100, 110, 138, 112, 104, 122]],
      ['aktiv', [100, 110, 100, 86, 100, 60], [100, 110, 104, 87, 116, 66]],
      ['', [100, 64, 118, 84, 128, 108], [116, 70, 138, 92, 156, 120]],
      ['', [100, 64, 80, 44, 84, 16], [114, 70, 106, 42, 134, 24]],
    ],
  },
  arme_ueberkopf: {
    name: 'Arme über den Kopf im Liegen', sekunden: 45, text: 'Rippen bleiben unten, Arme lang nach hinten Richtung Boden sinken lassen',
    kopf: [[44, 113], [44, 113]],
    linien: [
      ['', [118, 118, 142, 84, 156, 122, 170, 122], [118, 118, 142, 84, 156, 122, 170, 122]],
      ['', [118, 118, 62, 118], [118, 118, 62, 118]],
      ['aktiv', [64, 116, 64, 90, 64, 64], [64, 116, 40, 98, 14, 110]],
    ],
  },
  seitlicher_ausfallschritt: {
    name: 'Seitlicher Ausfallschritt', sekunden: 40, seiten: true, text: 'Ein Bein bleibt lang, über dem anderen die Hüfte nach hinten unten setzen',
    kopf: [[100, 16], [130, 39]],
    linien: [
      ['', [100, 72, 122, 97, 144, 122, 154, 122], [116, 94, 148, 92, 144, 122, 154, 122]],
      ['', [56, 122, 46, 122], [56, 122, 46, 122]],
      ['aktiv', [100, 72, 78, 97, 56, 122], [116, 94, 86, 108, 56, 122]],
      ['', [100, 72, 100, 30], [116, 94, 125, 53]],
      ['', [100, 38, 116, 54, 104, 64], [124, 60, 142, 74, 130, 84]],
    ],
  },
  katze_kuh: {
    name: 'Katze und Kuh', sekunden: 45, text: 'Rücken ruhig im Wechsel runden und wieder sinken lassen, ohne Schwung',
    kopf: [[142, 70], [142, 96]],
    linien: [
      ['', [62, 80, 60, 121, 30, 121], [62, 82, 60, 121, 30, 121]],
      ['', [122, 80, 124, 121], [122, 80, 124, 121]],
      ['aktiv', [62, 80, 76, 86, 92, 88, 108, 86, 122, 80], [62, 82, 74, 68, 92, 62, 110, 67, 122, 80]],
    ],
  },
};

// Ganzkörper in rund 8 Minuten. Aufbau wie in der Plan-Datei: Name -> [[ID, Sekunden pro Seite], …].
const STANDARD = { Ganzkörper: ['halbkniestand', 'tiefe_hocke', 'sitz_90_90', 'hund', 'aufdrehen', 'brust_sinken'].map((id) => [id, MOBILITAET[id].sekunden]) };

export const routinen = (plan) => plan?.mobilitaet ?? STANDARD;

// Eine Folge aus Ausgangsstellung, Bewegung, langem Halten und Zurück.
const ABLAUF = 'dur="6s" repeatCount="indefinite" keyTimes="0;.12;.38;.85;1" calcMode="spline" keySplines=".4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1"';

export function figur(id, gespiegelt = false) {
  const { name, kopf: [a, b], linien } = MOBILITAET[id];
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const weg = (attribut, von, bis) => (ruhig ? '' : `<animate attributeName="${attribut}" values="${von};${von};${bis};${bis};${von}" ${ABLAUF}/>`);
  return `<svg class="figur" viewBox="0 0 200 140" role="img" aria-label="${name}">
    <g ${gespiegelt ? 'transform="translate(200 0) scale(-1 1)"' : ''}>
      <line class="ding" x1="8" y1="128" x2="192" y2="128"/>
      ${linien.map(([klasse, von, bis]) => `<polyline class="${klasse}" points="${(ruhig ? bis : von).join(' ')}">${weg('points', von.join(' '), bis.join(' '))}</polyline>`).join('')}
      <circle cx="${(ruhig ? b : a)[0]}" cy="${(ruhig ? b : a)[1]}" r="10">${weg('cx', a[0], b[0])}${weg('cy', a[1], b[1])}</circle>
    </g></svg>`;
}

// Löst eine Routine in einzelne Halteschritte auf, mit kurzer Zeit zum Einrichten davor.
export function schritte(routine) {
  return routine.flatMap(([id, sekunden]) => {
    const { seiten } = MOBILITAET[id];
    return Array.from({ length: seiten ? 2 : 1 }, (_, n) => ({
      id, sekunden, bereit: n === 0 ? 8 : 5, gespiegelt: n === 1, zusatz: seiten ? ['Erste Seite', 'Andere Seite'][n] : '',
    }));
  });
}

export const dauer = (liste) => liste.reduce((summe, s) => summe + s.sekunden + s.bereit, 0);
