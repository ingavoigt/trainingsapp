<p align="center"><img src="bilder/vorschau.png" alt="Trainingsapp: Krafttraining, Cardio und Mobilität. Passt sich deinem Fortschritt an."></p>

# Trainingsapp

Eine evidenzbasierte Trainings-App fürs iPhone: für **Krafttraining, Cardio und Mobilität**, ohne Konto und ohne Tracking. Sie schlägt Gewichte und Wiederholungen vor und passt sie an deinen Fortschritt an.

Das ist ein privates Projekt. Ich habe so eine App für mein eigenes Training gesucht, sie dann mit [Claude](https://claude.com/claude-code) gebaut und stelle den Code hier frei zur Verfügung. Mit wenigen Handgriffen kannst du sie selbst hosten und nutzen.

<p align="center">
  <img src="bilder/start.jpg" width="24%" alt="Startseite: Wochenziel, nächste Einheit, Express">
  <img src="bilder/training.jpg" width="24%" alt="Training: aktuelle Übung mit Gewicht, Wiederholungen und Pausentimer">
  <img src="bilder/mobilitaet.jpg" width="24%" alt="Mobilität: animierte Figur mit Countdown">
  <img src="bilder/verlauf.jpg" width="24%" alt="Verlauf: Kraftkurven pro Übung">
</p>
<p align="center"><sub>Beispieldaten</sub></p>

> Kein Medizinprodukt und kein medizinischer Rat. Nutzung auf eigene Verantwortung, siehe [Haftungsausschluss](#haftungsausschluss).

## Was sie kann

- **Mitdenken:** Schaffst du dein Ziel, steigt es beim nächsten Mal. Stockt es, wird es leichter oder die App schlägt eine andere Übung vor.
- **Dein Plan:** Einheiten, Übungen und Pausen bestimmst du. Den Plan erstellst du mit einer KI und einem fertigen [Prompt](PROMPT.md).
- **Durchs Training führen:** mit Aufwärmsätzen, Pausentimer, Übungstausch und Express-Training für wenig Zeit.
- **Mobilität:** Routinen mit animierten Figuren zum Mitmachen.
- **Privat bleiben:** Deine Daten liegen nur auf deinem Gerät. Die App läuft auch offline.

## Selbst hosten

Du brauchst ein kostenloses GitHub-Konto und ein iPhone, aber keine Programmierkenntnisse.

1. **Kopie anlegen:** Klicke oben auf „Fork“. Wähle in deiner Kopie unter „Settings → Pages“ den Branch `main`. Nach ein paar Minuten steht dort die Adresse deiner App.
2. **Plan erstellen:** Gib den [Prompt](PROMPT.md) einer KI deiner Wahl und speichere ihre Antwort als `.json`-Datei. Zum Ausprobieren reicht der [Beispielplan](beispielplan.json), er ist keine Trainingsempfehlung.
3. **Installieren:** Öffne deine Adresse in Safari, tippe auf „Teilen → Zum Home-Bildschirm“ und wähle in der App deine Plan-Datei aus.

Für deine Kopie bist du selbst verantwortlich. Veröffentliche darin keine Pläne, Exporte oder Gesundheitsangaben. Sichere deinen Verlauf ab und zu unter „Daten“, sonst ist er weg, wenn du die App löschst.

<details>
<summary><b>Datenschutz im Detail</b></summary>

- Die App selbst schickt keine Trainingsdaten an einen Server.
- Beim Laden sieht der Anbieter, bei dem deine Kopie liegt, deine IP-Adresse, wie jeder Webserver (bei GitHub Pages: [Datenschutzhinweise von GitHub](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement)).
- Was du einer KI für deinen Plan erzählst, verarbeitet deren Anbieter.

</details>

<details>
<summary><b>Für Entwickler</b></summary>

HTML, CSS und JavaScript ohne Framework, Abhängigkeiten oder Build-Schritt. Lokal starten mit `python3 -m http.server`, testen mit `npm test`. Nach jeder Änderung `VERSION` in `sw.js` erhöhen, sonst behalten Handys die alte Fassung. Übungs-IDs nicht umbenennen, daran hängt der Verlauf.

| Datei | Aufgabe |
|---|---|
| `js/uebungen.js` | Übungskatalog |
| `js/regeln.js` | Anpassung von Gewicht und Wiederholungen |
| `js/startwerte.js` | Startgewichte schätzen und herantasten |
| `js/planung.js` | Express-Training zusammenstellen, Check-in erkennen |
| `js/fortschritt.js` | Auswertung für Verlauf und Abschluss |
| `js/mobilitaet.js` | Mobilitätsübungen mit Zeiten und Figuren |
| `js/speicher.js` | Laden, Sichern, Export und Import |
| `js/app.js` | Anzeige und Bedienung |
| `sw.js` | Offline-Betrieb und Updates |

</details>

## Wissenschaftliche Grundlage

Die App orientiert sich an Studien, zum Beispiel dazu, wie nah am Limit man trainiert, wie viele Sätze sich lohnen und wie man sich aufwärmt. Nicht alles ist direkt belegt, einige Regeln sind Faustregeln.

<details>
<summary><b>Studien und Faustregeln im Detail</b></summary>

Die App lässt dich nah ans Limit trainieren, mit ein bis zwei Wiederholungen Reserve: In einer großen Auswertung fiel der Muskelaufbau umso größer aus, je näher am Limit trainiert wurde, beim Kraftzuwachs war das nicht eindeutig ([Robinson et al. 2024](https://rke.abertay.ac.uk/en/publications/exploring-the-dose-response-relationship-between-estimated-resist/)). Für wenig Zeit werden vor allem Mehrgelenkübungen und mindestens vier Sätze pro Muskelgruppe und Woche empfohlen ([Iversen et al. 2021](https://pubmed.ncbi.nlm.nih.gov/34125411/)), daran orientiert sich das Express-Training. Übungen bleiben möglichst gleich, weil gezielte Abwechslung helfen kann, häufiges Wechseln aber eher schadet ([Kassiano et al. 2022](https://pubmed.ncbi.nlm.nih.gov/35438660/)).

Aufgewärmt wird direkt an der Übung mit 40 % und 80 % des Gewichts, getestet wurde das bei Bankdrücken und Kniebeuge ([Ribeiro et al. 2020](https://pubmed.ncbi.nlm.nih.gov/32971729/)). Ob allgemeines Aufwärmen davor zusätzlich hilft, ist uneinheitlich ([Übersicht von 2021](https://revistas.rcaap.pt/motricidade/article/view/21143)). Beim Cardio gelten 75 moderate Minuten pro Woche als Einstieg: Schon die Hälfte der üblichen Empfehlung brachte in Studien einen großen Teil des Nutzens ([Garcia et al. 2023](https://pubmed.ncbi.nlm.nih.gov/36854652/)). Beim Dehnen steigt der Nutzen bis etwa vier Minuten pro Einheit ([Ingram et al. 2025](https://pubmed.ncbi.nlm.nih.gov/39614059/)), die Standardroutine mit 40–60 Sekunden pro Position ist also ein Kompromiss.

Nicht alles ist direkt belegt. Faustregeln sind zum Beispiel, wann genau das Gewicht steigt oder sinkt, wie Testgewichte geschätzt werden, wie das Express-Training Übungen auswählt und ab wann ein Check-in fällig ist. Auch welche Mobilitätsübung wo am besten hilft, ist nur teilweise untersucht, die Zuordnung folgt der Anatomie.

</details>

## Haftungsausschluss

Diese App ist ein privates Freizeitprojekt. Ich verschenke sie und verdiene nichts daran. Sie beruht auf eigener Trainingserfahrung, Recherche und KI und wurde nicht von Fachleuten aus Sportmedizin oder Trainingswissenschaft geprüft.

- **Haftung:** Es gilt die gesetzliche Regel für Geschenke. Danach hafte ich nur für Vorsatz und grobe Fahrlässigkeit ([§ 521 BGB](https://www.gesetze-im-internet.de/bgb/__521.html)) und für Mängel, die ich arglistig verschweige ([§ 523](https://www.gesetze-im-internet.de/bgb/__523.html), [§ 524 BGB](https://www.gesetze-im-internet.de/bgb/__524.html)).
- **Fehler sind möglich:** Vorschläge, Berechnungen, Quellenangaben und Pläne, die eine KI mit dem Prompt erstellt, können falsch sein. Auch Daten können verloren gehen. Prüfe, ob ein Vorschlag für dich passt, und nimm im Zweifel weniger Gewicht.
- **Deine Entscheidung:** Krafttraining kann zu Verletzungen führen. Du entscheidest selbst, welche Übungen und Gewichte du dir zutraust.
- **Kein medizinischer Rat:** Die App ist für Fitness und Freizeit gedacht, nicht zum Erkennen, Behandeln oder Vorbeugen von Krankheiten oder Verletzungen. Kläre Beschwerden, Vorerkrankungen oder eine Schwangerschaft vor dem Training ärztlich ab.
- **Bei Schmerzen, Schwindel oder Unwohlsein:** aufhören und ärztlichen Rat holen.
- **Keine Verbindung zu Herstellern:** Das Projekt gehört zu keinem Gerätehersteller, Studio oder App-Anbieter.

## Lizenz

[MIT](LICENSE): Du darfst den Code frei nutzen, ändern und weitergeben, solange der Lizenztext dabei bleibt. Eine Garantie gibt es nicht, zur Haftung siehe [Haftungsausschluss](#haftungsausschluss).
