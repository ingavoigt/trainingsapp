<p align="center"><img src="bilder/vorschau.png" alt="Trainingsapp: Krafttraining, Cardio und Mobilität. Passt sich deinem Fortschritt an."></p>

# Trainingsapp

Eine Web-App fürs iPhone, die beim Training mitdenkt: Sie schlägt Gewicht und Wiederholungen vor, passt beides an deinen Fortschritt an und führt dich Satz für Satz durch die Einheit. Ohne Konto, ohne Tracking, auch ohne Empfang.

**[Ausprobieren](#ausprobieren)** · [So entscheidet die App](#so-entscheidet-die-app) · [Technik](#technik) · [Studien](#wissenschaftliche-grundlage) · [Haftungsausschluss](#haftungsausschluss)

> [!IMPORTANT]
> Privates Freizeitprojekt für Fitness, kein Medizinprodukt und kein medizinischer Rat. Nutzung auf eigene Verantwortung, bitte lies vorher den [Haftungsausschluss](#haftungsausschluss).

<p align="center"><img src="bilder/demo.gif" width="300" alt="Kurzer Durchlauf: Einheit starten, aufwärmen, Satz abhaken, Pause, Verlauf, Mobilität"></p>
<p align="center"><sub>Alle Bilder zeigen erfundene Beispieldaten.</sub></p>

## Was sie kann

| | |
|---|---|
| **Klare Ziele** | Pro Satz eine Zahl. Schaffst du sie, steigt sie beim nächsten Mal, bis es für mehr Gewicht reicht. |
| **Dein Plan** | Einheiten, Übungen, Wiederholungen und Pausen sind frei wählbar. Den Plan erstellst du mit einer KI und einem fertigen [Prompt](PROMPT.md). |
| **Geräte** | Merkt sich Modell, Einstellung und Gewichte pro Übung und rechnet beim Wechsel um. |
| **Alltag** | Aufwärmsätze, Pausentimer, Übungstausch bei besetztem Gerät und ein Express-Training für wenig Zeit. |
| **Mobilität** | Eigene Routinen mit animierten Figuren zum Mitmachen. |
| **Fortschritt** | Wochenziel, Bestleistungen und Kraftkurven. Geht es länger nicht voran, schlägt die App einen neuen Plan vor. |

<p align="center">
  <img src="bilder/start.jpg" width="24%" alt="Startseite: Wochenziel, nächste Einheit, Express">
  <img src="bilder/training.jpg" width="24%" alt="Training: aktuelle Übung mit Gewicht, Wiederholungen und Pausentimer">
  <img src="bilder/mobilitaet.jpg" width="24%" alt="Mobilität: animierte Figur mit Countdown">
  <img src="bilder/verlauf.jpg" width="24%" alt="Verlauf: Kraftkurven pro Übung">
</p>

## Ausprobieren

Du darfst die App frei nutzen, kostenlos und ohne Anmeldung bei mir. Ich betreibe sie aber nicht für andere: Du startest deine eigene Kopie, und deine Daten bleiben bei dir.

**Nur ansehen, am Computer** (braucht Git und Python):

```bash
git clone https://github.com/ingavoigt/trainingsapp.git
cd trainingsapp
python3 -m http.server
```

Öffne dann `http://localhost:8000` und wähle als Plan die Datei `beispielplan.json` aus dem Ordner. Er zeigt nur, wie die App funktioniert, und ist keine Trainingsempfehlung.

**Auf dem iPhone benutzen** (braucht ein kostenloses GitHub-Konto):

1. **Kopie anlegen:** Klicke oben auf „Fork“. Wähle in deiner Kopie unter „Settings → Pages“ den Branch `main`. Nach ein paar Minuten steht dort die Adresse deiner App. Für das, was du veröffentlichst, bist du selbst verantwortlich.
2. **Plan erstellen:** Gib den [Prompt](PROMPT.md) einer KI deiner Wahl, beantworte ihre Fragen und speichere die Antwort als Datei mit der Endung `.json` in „Dateien“.
3. **Installieren:** Öffne deine Adresse in Safari und tippe auf „Teilen → Zum Home-Bildschirm“.
4. **Loslegen:** Öffne die App vom Home-Bildschirm und wähle deine Plan-Datei aus. Passende Gewichte findet sie beim ersten Training mit dir heraus, oder du trägst sie unter „Daten“ ein.

**Neuer Plan:** Exportiere deine Daten, gib sie zusammen mit dem Prompt deiner KI und lade die neue Datei unter „Daten“. Dein Verlauf bleibt erhalten.

Gemacht und getestet fürs iPhone. Andere Geräte mit aktuellem Browser sollten funktionieren, sind aber kaum getestet.

## So entscheidet die App

```mermaid
flowchart TD
  A[Übung beendet] --> B{Ziel in allen Sätzen geschafft?}
  B -- ja --> C{Obere Grenze erreicht?}
  C -- nein --> D[Mehr Wiederholungen]
  C -- ja --> E[Mehr Gewicht, weniger Wiederholungen]
  B -- nein --> F{Zweimal unter der unteren Grenze?}
  F -- ja --> G[Weniger Gewicht]
  F -- nein --> H{Länger kein Fortschritt?}
  H -- nein --> I[Gleiches Ziel noch einmal]
  H -- ja --> J[Eine leichtere Einheit]
  J -- hilft nicht --> K[Andere Übung vorschlagen]
```

Das Schema ist vereinfacht. Dazu kommen Regeln für lange Pausen, neue Geräte und unbekannte Startgewichte. Warum die App etwas vorschlägt, steht in ihr hinter dem „i“.

## Technik

Bewusst schlank: HTML, CSS und JavaScript, **ohne Framework, ohne Abhängigkeiten, ohne Build-Schritt**.

- **Offline:** Ein Service Worker hält die App auf dem Gerät. Sie lässt sich wie eine normale App auf dem Home-Bildschirm ablegen.
- **Privat:** Plan und Verlauf liegen nur im Speicher des Browsers. Eine Content Security Policy verbietet der App, Skripte von fremden Servern zu laden oder Daten an sie zu senden.
- **Getrennt:** Die Trainingslogik besteht aus reinen Funktionen ohne Oberfläche und ist mit automatischen Tests abgedeckt (`npm test`, braucht nur Node.js).
- **Geprüft:** Jede Plan-Datei wird beim Laden auf Fehler untersucht, bevor die App sie übernimmt.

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

<details>
<summary><b>Selbst anpassen</b></summary>

- **Nach jeder Änderung:** `VERSION` in `sw.js` erhöhen, sonst behalten Handys die alte Fassung.
- **Übungs-IDs nicht umbenennen:** Daran hängt der Verlauf.
- **Anderswo hosten:** Jeder Webspace mit HTTPS reicht.
- **Nie veröffentlichen:** Pläne, Exporte und Gesundheitsangaben gehören nicht ins Repository.

</details>

## Entstehung

Die App ist für mein eigenes Training entstanden. Idee, Anforderungen, Entscheidungen und das Ausprobieren im Studio kommen von mir. Code und Literaturrecherche sind vollständig mit [Claude](https://claude.com/claude-code) entstanden.

## Datenschutz

- Es gibt kein Konto, kein Tracking und keinen eigenen Server. Trainingsdaten bleiben auf deinem Gerät.
- Beim Laden sieht der Anbieter, bei dem deine Kopie liegt, deine IP-Adresse, wie jeder Webserver (bei GitHub Pages: [Datenschutzhinweise von GitHub](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement)).
- Ohne Export gibt es keine Sicherung. Löschst du die App oder ihre Websitedaten, ist der Verlauf weg.
- Der Plan entsteht außerhalb der App. Was du dafür einer KI erzählst, verarbeitet deren Anbieter.

## Wissenschaftliche Grundlage

Die App lässt dich nah ans Limit trainieren, mit ein bis zwei Wiederholungen Reserve: In einer großen Auswertung fiel der Muskelaufbau umso größer aus, je näher am Limit trainiert wurde, beim Kraftzuwachs war das nicht eindeutig ([Robinson et al. 2024](https://rke.abertay.ac.uk/en/publications/exploring-the-dose-response-relationship-between-estimated-resist/)). Für wenig Zeit werden vor allem Mehrgelenkübungen und mindestens vier Sätze pro Muskelgruppe und Woche empfohlen ([Iversen et al. 2021](https://pubmed.ncbi.nlm.nih.gov/34125411/)), daran orientiert sich das Express-Training. Übungen bleiben möglichst gleich, weil gezielte Abwechslung helfen kann, häufiges Wechseln aber eher schadet ([Kassiano et al. 2022](https://pubmed.ncbi.nlm.nih.gov/35438660/)).

Aufgewärmt wird direkt an der Übung mit 40 % und 80 % des Gewichts, getestet wurde das bei Bankdrücken und Kniebeuge ([Ribeiro et al. 2020](https://pubmed.ncbi.nlm.nih.gov/32971729/)). Ob allgemeines Aufwärmen davor zusätzlich hilft, ist uneinheitlich ([Übersicht von 2021](https://revistas.rcaap.pt/motricidade/article/view/21143)). Beim Cardio gelten 75 moderate Minuten pro Woche als Einstieg: Schon die Hälfte der üblichen Empfehlung brachte in Studien einen großen Teil des Nutzens ([Garcia et al. 2023](https://pubmed.ncbi.nlm.nih.gov/36854652/)). Beim Dehnen steigt der Nutzen bis etwa vier Minuten pro Einheit ([Ingram et al. 2025](https://pubmed.ncbi.nlm.nih.gov/39614059/)), die Standardroutine mit 40–60 Sekunden pro Position ist also ein Kompromiss.

Nicht alles ist direkt belegt. Faustregeln sind zum Beispiel, wann genau das Gewicht steigt oder sinkt, wie Testgewichte geschätzt werden, wie das Express-Training Übungen auswählt und ab wann ein Check-in fällig ist. Auch welche Mobilitätsübung wo am besten hilft, ist nur teilweise untersucht, die Zuordnung folgt der Anatomie.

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
