<p align="center"><img src="bilder/vorschau.png" alt="Trainingsapp: Krafttraining, Cardio und Mobilität. Passt sich deinem Fortschritt an."></p>

# Trainingsapp

Mein privates Spaßprojekt, eine evidenzbasierte App für möglichst effizientes Training: **Krafttraining, Cardio und Mobilität**. Sie schlägt Gewichte und Wiederholungen vor, passt sich deinem Fortschritt an und sagt Bescheid, wenn ein neuer Plan sinnvoll ist.

Ich habe so eine App für mich selbst gesucht und stelle den Code hier zur Verfügung. Jeder kann sie mit wenigen Handgriffen selbst hosten.

Open Source · auf Deutsch · fürs iPhone · läuft offline · reines HTML, CSS und JavaScript\
Kein medizinischer Rat, siehe [Haftungsausschluss](#haftungsausschluss)

<p align="center">
  <img src="bilder/start.jpg" width="24%" alt="Startseite: Wochenziel, nächste Einheit, Express">
  <img src="bilder/training.jpg" width="24%" alt="Training: aktuelle Übung mit Gewicht, Wiederholungen und Pausentimer">
  <img src="bilder/mobilitaet.jpg" width="24%" alt="Mobilität: animierte Figur mit Countdown">
  <img src="bilder/verlauf.jpg" width="24%" alt="Verlauf: Kraftkurven pro Übung">
</p>
<p align="center"><sub>Beispieldaten</sub></p>

> **100 % gevibe-codet mit [Claude](https://claude.com/claude-code).** Idee, Anforderungen, Entscheidungen und das Ausprobieren im Studio sind von mir, Code und wissenschaftliche Recherche sind mit starker Unterstützung durch KI entstanden.

## Was die App kann

- **Dein Plan, deine Struktur:** individuell abgestimmt auf deine Ziele, deinen Split und deine Zeit, mit eigenen Übungen, Wiederholungsbereichen und Pausen.
- **Klare Ziele:** pro Satz eine Zahl. Schaffst du sie, steigt sie beim nächsten Mal, bis es für mehr Gewicht reicht.
- **Geräte:** merkt sich Modell, Einstellung und die Gewichte, die es dort wirklich gibt. Wechselst du das Gerät oder machst eine Übung länger nicht, passt die App das Gewicht an deine Kraftentwicklung an.
- **Krafttraining:** führt Satz für Satz durch die Einheit, mit Aufwärmsätzen, Pausentimer und Übungstausch, falls ein Gerät besetzt ist.
- **Mitdenken:** erhöht, hält oder senkt das Gewicht je nach deinen letzten Einheiten. Stockt eine Übung, folgt erst eine leichtere Einheit, dann ein Übungswechsel.
- **Startgewichte:** tastet sich bei neuen Übungen mit dir heran. Wer seine Gewichte kennt, trägt sie ein.
- **Express:** Du gibst deine Zeit an, die App stellt daraus das sinnvollste Training zusammen.
- **Mobilität:** eine oder mehrere eigene Routinen, zugeschnitten auf deine Zeit und deine Schwachstellen, sonst 8 Minuten für den ganzen Körper. Ohne Geräte, mit animierten Figuren zum Mitmachen.
- **Cardio:** zum Abhaken, so oft pro Woche, wie dein Plan es vorsieht.
- **Fortschritt:** Wochenziel, Bestleistungen und Kraftkurven.
- **Check-in:** Kommst du bei mindestens der Hälfte deiner Übungen trotz leichterer Einheit nicht weiter, schlägt die App eine Testeinheit und einen neuen Plan vor.

## Privacy first

- Plan und Trainingsdaten liegen **nur auf deinem Gerät**. Es gibt kein Konto, kein Tracking und keinen eigenen Server.
- Die App lädt nur ihre eigenen Dateien und läuft danach auch offline. Beim Laden sieht der Anbieter, bei dem deine Kopie liegt, deine IP-Adresse, wie jeder Webserver (bei GitHub Pages: [Datenschutzhinweise von GitHub](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement)).
- Ohne Export gibt es keine Sicherung. Löschst du die App oder ihre Websitedaten, ist der Verlauf weg. Exportiere ihn regelmäßig unter „Daten“.
- Der Plan entsteht außerhalb der App. Was du dafür einer KI erzählst, verarbeitet deren Anbieter.

## Loslegen

Hier gibt es den Code, keine fertig betriebene App. Selbst hosten geht aber mit wenigen Handgriffen und ohne Programmierkenntnisse. Du brauchst eine eigene Kopie, ein iPhone und eine KI deiner Wahl. Andere Geräte mit aktuellem Browser sollten funktionieren, sind aber nicht getestet.

1. **Eigene Kopie veröffentlichen:** Forke das Repository auf GitHub und wähle unter „Settings → Pages“ den Branch `main`. GitHub zeigt dir dort die Adresse deiner App. Für das, was du veröffentlichst, bist du selbst verantwortlich.
2. **Plan erstellen:** Kopiere den [Prompt](PROMPT.md) in deine KI und beantworte ihre Fragen. Nur zum Ausprobieren reicht der [Beispielplan](beispielplan.json), er ist keine Trainingsempfehlung.
3. **Plan speichern:** Sichere die Antwort als Datei mit der Endung `.json`, zum Beispiel `Trainingsplan_Inga.json`, in „Dateien“ auf dem iPhone.
4. **App installieren:** Öffne deine Adresse in Safari, tippe auf „Teilen“ und dann auf „Zum Home-Bildschirm“.
5. **Plan laden:** Öffne die App vom Home-Bildschirm und wähle die Plan-Datei aus.
6. **Startgewichte eintragen (optional):** unter „Daten“. Alles andere findet die App beim ersten Training mit dir heraus.

**Neuer Plan nach dem Check-in:** Exportiere deine Daten, gib sie deiner KI zusammen mit dem Prompt und lade die neue Plan-Datei unter „Daten“. Dein Verlauf bleibt erhalten.

## Wissenschaftliche Grundlage

Die App lässt dich nah ans Limit trainieren, setzt bei wenig Zeit auf Mehrgelenkübungen und wechselt Übungen nur, wenn es einen Grund gibt. Das stützt sich auf Studien. Nicht alles ist direkt belegt: Wann genau das Gewicht steigt oder sinkt, ist zum Beispiel eine Faustregel. Quellen und Einordnung stehen unter [Studien und Faustregeln](STUDIEN.md).

## Haftungsausschluss

Diese App ist ein privates Freizeitprojekt. Ich verschenke sie und verdiene nichts daran. Sie beruht auf eigener Trainingserfahrung, Recherche und KI und wurde nicht von Fachleuten aus Sportmedizin oder Trainingswissenschaft geprüft.

- **Haftung:** Es gilt die gesetzliche Regel für Geschenke. Danach hafte ich nur für Vorsatz und grobe Fahrlässigkeit ([§ 521 BGB](https://www.gesetze-im-internet.de/bgb/__521.html)) und für Mängel, die ich arglistig verschweige ([§ 523](https://www.gesetze-im-internet.de/bgb/__523.html), [§ 524 BGB](https://www.gesetze-im-internet.de/bgb/__524.html)).
- **Fehler sind möglich:** Vorschläge, Berechnungen, Quellenangaben und Pläne, die eine KI mit dem Prompt erstellt, können falsch sein. Auch Daten können verloren gehen. Prüfe, ob ein Vorschlag für dich passt, und nimm im Zweifel weniger Gewicht.
- **Deine Entscheidung:** Krafttraining kann zu Verletzungen führen. Du entscheidest selbst, welche Übungen und Gewichte du dir zutraust.
- **Kein medizinischer Rat:** Die App ist für Fitness und Freizeit gedacht, nicht zum Erkennen, Behandeln oder Vorbeugen von Krankheiten oder Verletzungen. Kläre Beschwerden, Vorerkrankungen oder eine Schwangerschaft vor dem Training ärztlich ab.
- **Bei Schmerzen, Schwindel oder Unwohlsein:** aufhören und ärztlichen Rat holen.
- **Keine Verbindung zu Herstellern:** Das Projekt gehört zu keinem Gerätehersteller, Studio oder App-Anbieter.

## Anpassen

Kein Build-Schritt, keine Abhängigkeiten, nur HTML, CSS und JavaScript.

```bash
git clone https://github.com/ingavoigt/trainingsapp.git
```

- **Lokal ansehen:** im Ordner `python3 -m http.server` starten und `http://localhost:8000` öffnen.
- **Anderswo hosten:** Jeder Webspace mit HTTPS reicht, ohne HTTPS gibt es keine Installation und keinen Offline-Betrieb.
- **Testen:** `npm test` (braucht nur Node.js)
- **Nach jeder Änderung:** `VERSION` in `sw.js` erhöhen, sonst behalten Handys die alte Fassung. Übungs-IDs nicht umbenennen, daran hängt der Verlauf.
- **Nie veröffentlichen:** Pläne, Exporte und Gesundheitsangaben gehören nicht ins Repository.

<details>
<summary>Aufbau des Codes</summary>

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

## Ausblick

Der Schwerpunkt liegt aktuell auf allgemeiner Fitness. Offen sind Erweiterungen für konkrete Sportevents, etwa einen Marathon oder Wettkämpfe, die Laufen und Kraft verbinden. Ideen und Beiträge sind willkommen.

## Lizenz

[MIT](LICENSE): Du darfst den Code frei nutzen, ändern und weitergeben, solange der Lizenztext dabei bleibt. Eine Garantie gibt es nicht, zur Haftung siehe [Haftungsausschluss](#haftungsausschluss).
