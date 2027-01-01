# Trainingsapp

Mein privates Spaßprojekt, eine App für möglichst effizientes Training auf wissenschaftlicher Grundlage: **Krafttraining, Cardio und Mobilität**. Sie schlägt Gewichte und Wiederholungen vor, passt sich deinem Fortschritt an und sagt Bescheid, wenn ein neuer Plan sinnvoll ist.

Open Source zum Selbsthosten · Oberfläche auf Deutsch · gemacht fürs iPhone · [Haftungsausschluss](#haftungsausschluss)

<p align="center">
  <img src="bilder/start.jpg" width="24%" alt="Startseite: Woche komplett, nächste Einheit, Express">
  <img src="bilder/training.jpg" width="24%" alt="Training: aktuelle Übung mit Gewicht und Wiederholungen">
  <img src="bilder/mobilitaet.jpg" width="24%" alt="Mobilität: animierte Figur mit Countdown">
  <img src="bilder/verlauf.jpg" width="24%" alt="Verlauf: Kraftkurven pro Übung">
</p>
<p align="center"><sub>Beispieldaten</sub></p>

> **100 % gevibe-codet mit [Claude](https://claude.com/claude-code).** Code und wissenschaftliche Recherche sind mit starker Unterstützung durch KI entstanden.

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
- **Check-in:** Kommst du bei mindestens der Hälfte deiner Übungen trotz leichterer Einheit nicht weiter, schlägt die App eine Testeinheit und einen neuen Plan vor. Einen festen Kalender gibt es dafür nicht.

## Privacy first

- Plan und Trainingsdaten liegen **nur auf deinem Gerät**. Es gibt kein Konto, kein Tracking und keinen eigenen Server.
- Die App lädt nur ihre eigenen Dateien und läuft danach auch offline. Beim Laden sieht der Anbieter, bei dem deine Kopie liegt, deine IP-Adresse, wie jeder Webserver (bei GitHub Pages: [Datenschutzhinweise von GitHub](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement)).
- Ohne Export gibt es keine Sicherung. Löschst du die App oder ihre Websitedaten, ist der Verlauf weg. Exportiere ihn regelmäßig unter „Daten“.
- Der Plan entsteht außerhalb der App. Was du dafür einer KI erzählst, verarbeitet deren Anbieter.

## Loslegen

Hier gibt es den Code, keine fertig betriebene App. Du brauchst eine eigene Kopie, ein iPhone und eine KI deiner Wahl. Andere Geräte mit aktuellem Browser sollten funktionieren, sind aber nicht getestet.

1. **Eigene Kopie veröffentlichen:** Forke das Repository auf GitHub und wähle unter „Settings → Pages“ den Branch `main`. GitHub zeigt dir dort die Adresse deiner App. Für das, was du veröffentlichst, bist du selbst verantwortlich.
2. **Plan erstellen:** Kopiere den [Prompt](#prompt-für-deinen-trainingsplan) in deine KI und beantworte ihre Fragen.
3. **Plan speichern:** Sichere die Antwort als Datei mit der Endung `.json`, zum Beispiel `Trainingsplan_Inga.json`, in „Dateien“ auf dem iPhone.
4. **App installieren:** Öffne deine Adresse in Safari, tippe auf „Teilen“ und dann auf „Zum Home-Bildschirm“.
5. **Plan laden:** Öffne die App vom Home-Bildschirm und wähle die Plan-Datei aus.
6. **Startgewichte eintragen (optional):** unter „Daten“. Alles andere findet die App beim ersten Training mit dir heraus.

**Neuer Plan nach dem Check-in:** Exportiere deine Daten, gib sie deiner KI zusammen mit dem Prompt und lade die neue Plan-Datei unter „Daten“. Dein Verlauf bleibt erhalten.

## Prompt für deinen Trainingsplan

````text
Du bist ein erfahrener Trainingswissenschaftler. Erstelle mit mir einen Trainingsplan für eine App, die den Plan als JSON-Datei einliest.

ABLAUF
1. Interviewe mich zuerst. Stelle immer nur eine Frage auf einmal und hake nach, wenn etwas unklar ist. Frage nach:
   - Zielen und Prioritäten (z. B. bestimmte Muskelgruppen, Kraft, allgemeine Gesundheit)
   - Trainingserfahrung und aktuellem Stand
   - Einheiten pro Woche (auch mehr als eine pro Tag ist möglich) und Zeit pro Einheit
   - Gewünschter Aufteilung, falls ich eine habe (z. B. Ganzkörper, Push/Pull/Beine, einzelne Muskelgruppen), und Cardio
   - Verletzungen, Schmerzen, Erkrankungen und ärztlichen Vorgaben
   - Geräten, die ich nutzen kann, und Übungen, die ich nicht mag
   - Gewichten, die ich schon kenne (mit Wiederholungen)
   - Mobilität: wie viel Zeit ich dafür habe und wie oft, wo ich mich steif fühle, was ich gern können möchte (z. B. tiefe Hocke) und welche Bewegungen wehtun
   - Körpergewicht und Geschlecht (freiwillig, nur zum Schätzen der ersten Testgewichte)
2. Falls ich dir einen Datenexport der App gebe: Werte zuerst den Verlauf aus (Fortschritt, Stillstand, ausgelassene Übungen, Einheit "Check-in") und frage nur, was daraus nicht hervorgeht. Behalte Übungen, die gut laufen.
3. Fasse den Plan kurz zusammen und begründe ihn nach aktueller Studienlage. Sage ehrlich, was gut belegt ist und was eine Faustregel ist. Warte auf mein Okay.
4. Gib danach nur das fertige JSON in einem Codeblock aus, ohne Kommentare darin.

Bei Warnzeichen oder ungeklärten Beschwerden: Rate mir zu ärztlicher Abklärung und plane nichts, was sie provozieren könnte.

WAS DIE APP SELBST MACHT
Gewichtssteigerung, Entlastung und Aufwärmsätze. Plane Aufteilung, Übungen, Sätze, Wiederholungsbereiche, Pausen, die Anzahl der Cardio-Einheiten und die Mobilität.

REGELN FÜR DEN PLAN
- Anzahl, Namen, Reihenfolge und Inhalt der Einheiten sind völlig frei. Richte alles nach mir aus, nicht nach dem Beispiel. Passt mein Wunsch nicht zu meinem Stand oder meiner Erholung, sage es und schlage eine Alternative vor, die Entscheidung liegt bei mir.
- Die App geht die Einheiten in der Reihenfolge der Datei reihum durch und macht in der nächsten Woche dort weiter. Achte darauf, dass Muskelgruppen zwischen aufeinanderfolgenden Einheiten genug Erholung haben.
- Wichtige Übungen zuerst. Die erste Übung jeder Muskelgruppe in einer Einheit nutzt die App als Test im Check-in (höchstens sechs insgesamt).
- Jede Übung höchstens einmal pro Einheit, in verschiedenen Einheiten gern mehrfach.

ÜBUNGEN IM KATALOG (IDs genau so schreiben)
Standard sind 8–12 Wiederholungen, bei abduktion und abduktion_kabel 12–20, bei hyperextension 10–15.
  Gruppe beine: hipthrust (Hip Thrust Maschine), beinpresse, splitsquat (Bulgarian Split Squat), stepup, ausfallschritt (rückwärts), hueftstrecken (am Kabel), kickback_maschine, abduktion (Maschine), abduktion_kabel, beinbeuger (sitzend), beinbeuger_liegend, hyperextension (45°-Bank, mit Körpergewicht)
  Gruppe zug: rudern (Maschine, brustgestützt), rudern_kabel, rudern_bank (Kurzhanteln auf Schrägbank), latzug, latzug_kabel (einarmig)
  Gruppe druck: brustpresse (Maschine), schraegbank (Kurzhanteln), liegestuetz, schulterpresse (Maschine), schulter_kh (Kurzhanteln, sitzend)

EIGENE ÜBUNGEN (Feld "uebungen")
Fehlt eine Übung, ergänze sie. Die ID besteht aus Kleinbuchstaben, Ziffern und _. Angaben:
- name, gruppe: Pflicht. gruppe ist beine, zug, druck oder eine eigene, z. B. "arme". Die App wärmt einmal pro Gruppe auf
- bereich: Wiederholungen [min, max], sonst [8, 12]. Die App zeigt daraus immer eine feste Zielzahl: Sie startet unten, steigt von Mal zu Mal und fällt nach oben hin mit mehr Gewicht wieder
- schritt: kleinste Gewichtsstufe in kg, sonst 2.5
- hinweis: ein kurzer Satz zur Ausführung und dazu, wie das Gewicht eingetragen wird
- alternativen: IDs ähnlicher Übungen zum Tauschen
- pause: eigene Pause in Sekunden
- isolation: true, wenn nur ein Gelenk arbeitet. einseitig: true, wenn jede Seite einzeln trainiert wird. maschine: true bei Geräten und Kabelzügen, weil sich die Gewichte je nach Modell unterscheiden. koerper: true, wenn der eigene Körper mitbewegt wird (z. B. Ausfallschritte)
- start: 0 bei Übungen mit Körpergewicht
Übungen aus dem Katalog kannst du genauso anpassen. Nenne dann nur, was sich ändert, z. B. "beinpresse": { "bereich": [5, 8], "pause": 180 }.

MOBILITÄT (Feld "mobilitaet")
Stelle mir eine oder mehrere Routinen zusammen, z. B. eine kurze und eine längere. Angeboten werden sie nach dem Krafttraining und jederzeit einzeln. Nur diese Übungen sind möglich, jede hat eine Animation. Mit * läuft jede Seite einzeln:
- halbkniestand*: Hüftbeuger, seitlicher Rumpf
- tiefe_hocke: Hüfte, Sprunggelenke
- sitz_90_90*: Gesäß, Hüftdrehung
- hund (herabschauender Hund): Waden, hintere Oberschenkel, Schultern
- aufdrehen* (im Vierfüßlerstand): Drehung der Brustwirbelsäule
- brust_sinken: Schultern, Streckung der Brustwirbelsäule
- bein_strecken* (im Liegen): hintere Oberschenkel
- sprunggelenk*: Sprunggelenk, Knie über die Zehen
- seitbeuge* (im Sitzen): seitlicher Rumpf
- arme_ueberkopf (im Liegen): Schultern
- seitlicher_ausfallschritt*: Innenschenkel
- katze_kuh: Wirbelsäule beugen und strecken
Gib pro Übung 10–300 Sekunden an, bei * pro Seite. Üblich sind 30–60. Zum Einrichten kommen 8 Sekunden pro Übung dazu, bei * noch einmal 5. Rechne die Gesamtzeit nach. Lass weg, was mir wehtut.

FELDER
- art, version: immer "plan" und 1
- name: wie mich die App begrüßt
- stand: heutiges Datum, JJJJ-MM-TT
- wochenziel: Krafteinheiten pro Woche. Darf kleiner oder größer sein als die Anzahl der Einheiten in tage
- cardio: Cardio-Einheiten pro Woche, 0 blendet Cardio aus
- pauseSekunden: übliche Pause zwischen den Sätzen
- einstieg: In den ersten "einheiten" Trainings wird nur der "anteil" der Sätze gemacht. Für Erfahrene: einheiten 0, anteil 1
- koerper: kg und geschlecht ("w" oder "m"). Weglassen, wenn ich es nicht angeben will
- startgewichte: nur Gewichte, die ich kenne und mit denen ich den Wiederholungsbereich der Übung schaffe, in kg. Kurzhanteln: bei rudern_bank, schraegbank und schulter_kh pro Hantel, bei splitsquat, stepup und ausfallschritt insgesamt. Kabelübungen mit einem Bein oder Arm: pro Seite. Nichts schätzen, sonst {}
- vorrang: Übungs-IDs, die bei wenig Zeit zuerst kommen sollen, sonst []
- zusatz: Namen von Einheiten, die erst drankommen, wenn in der Woche alle anderen erledigt sind, sonst []
- uebungen: eigene oder angepasste Übungen, sonst {}
- geraete: Gerätemodelle, die ich nutze, mit ihren Gewichtsstufen in kg, z. B. { "Modell X": { "standard": 5, "beinpresse": [5, 12, 19] } }. Eine Zahl ist eine feste Stufe, eine Liste nennt die ersten Gewichte, danach geht es im letzten Abstand weiter. Nur belegte oder abgelesene Werte, sonst {}
- mobilitaet: pro Routine ein Name und eine Liste aus [Übungs-ID, Sekunden]. Die wichtigste Routine zuerst. Weglassen, wenn die 8-Minuten-Routine der App für den ganzen Körper passt
- tage: pro Einheit ein Name und eine Liste aus [Übungs-ID, Anzahl Sätze]. Kurze Namen wählen, nicht "Express" oder "Check-in"

BEISPIEL (nur das Format, nicht der Inhalt)
{
  "art": "plan",
  "version": 1,
  "name": "Inga",
  "stand": "2027-01-01",
  "wochenziel": 4,
  "cardio": 1,
  "pauseSekunden": 120,
  "einstieg": { "einheiten": 4, "anteil": 0.67 },
  "koerper": { "kg": 75, "geschlecht": "m" },
  "startgewichte": { "latzug": 50 },
  "vorrang": ["beinpresse", "rudern"],
  "zusatz": [],
  "geraete": {},
  "uebungen": {
    "bizepscurl": { "name": "Bizepscurl am Kabel", "gruppe": "arme", "bereich": [10, 15], "schritt": 2.5, "hinweis": "Ellbogen bleiben am Körper.", "pause": 90, "isolation": true },
    "beinpresse": { "bereich": [6, 10], "pause": 180 }
  },
  "tage": {
    "Oberkörper": [["rudern", 3], ["brustpresse", 3], ["latzug", 3], ["schulterpresse", 2], ["bizepscurl", 2]],
    "Unterkörper": [["beinpresse", 3], ["splitsquat", 3], ["beinbeuger", 3], ["abduktion", 2]]
  },
  "mobilitaet": {
    "Kurz": [["tiefe_hocke", 60], ["halbkniestand", 40], ["brust_sinken", 45]]
  }
}

Beginne jetzt mit deiner ersten Frage.
````

## Wissenschaftliche Grundlage

Die App lässt dich nah ans Limit trainieren, mit ein bis zwei Wiederholungen Reserve: In einer großen Auswertung fiel der Muskelaufbau umso größer aus, je näher am Limit trainiert wurde, beim Kraftzuwachs war das nicht eindeutig ([Robinson et al. 2024](https://rke.abertay.ac.uk/en/publications/exploring-the-dose-response-relationship-between-estimated-resist/)). Für wenig Zeit werden vor allem Mehrgelenkübungen und mindestens vier Sätze pro Muskelgruppe und Woche empfohlen ([Iversen et al. 2021](https://pubmed.ncbi.nlm.nih.gov/34125411/)), daran orientiert sich das Express-Training. Übungen bleiben möglichst gleich, weil gezielte Abwechslung helfen kann, häufiges Wechseln aber eher schadet ([Kassiano et al. 2022](https://pubmed.ncbi.nlm.nih.gov/35438660/)).

Aufgewärmt wird direkt an der Übung mit 40 % und 80 % des Gewichts, getestet wurde das bei Bankdrücken und Kniebeuge ([Ribeiro et al. 2020](https://pubmed.ncbi.nlm.nih.gov/32971729/)). Ob allgemeines Aufwärmen davor zusätzlich hilft, ist uneinheitlich ([Übersicht von 2021](https://revistas.rcaap.pt/motricidade/article/view/21143)). Beim Cardio gelten 75 moderate Minuten pro Woche als Einstieg: Schon die Hälfte der üblichen Empfehlung ging in Studien mit einem geringeren Risiko für Herz-Kreislauf-Erkrankungen und frühen Tod einher ([Garcia et al. 2023](https://pubmed.ncbi.nlm.nih.gov/36854652/)). Beim Dehnen steigt der Nutzen bis etwa vier Minuten pro Einheit ([Ingram et al. 2025](https://pubmed.ncbi.nlm.nih.gov/39614059/)), die Standardroutine mit 40–60 Sekunden pro Position ist also ein Kompromiss.

Nicht alles ist direkt belegt. Faustregeln sind zum Beispiel, wann genau das Gewicht steigt oder sinkt, wie Testgewichte geschätzt werden, wie das Express-Training Übungen auswählt und ab wann ein Check-in fällig ist. Auch welche Mobilitätsübung bei welcher Schwachstelle am besten hilft, ist nur teilweise untersucht, die Zuordnung folgt der Anatomie.

## Haftungsausschluss

Diese App ist ein privates Freizeitprojekt. Ich verschenke sie und verdiene nichts daran. Sie beruht auf eigener Trainingserfahrung, Recherche und KI und wurde nicht von Fachleuten aus Sportmedizin oder Trainingswissenschaft geprüft.

- **Haftung:** Es gilt die gesetzliche Regel für Geschenke. Danach hafte ich nur für Vorsatz und grobe Fahrlässigkeit ([§ 521 BGB](https://www.gesetze-im-internet.de/bgb/__521.html)) und für Mängel, die ich arglistig verschweige ([§ 523](https://www.gesetze-im-internet.de/bgb/__523.html), [§ 524 BGB](https://www.gesetze-im-internet.de/bgb/__524.html)).
- **Fehler sind möglich:** Vorschläge, Berechnungen, Quellenangaben und Pläne, die eine KI mit dem Prompt erstellt, können falsch sein. Auch Daten können verloren gehen. Prüfe, ob ein Vorschlag für dich passt, und nimm im Zweifel weniger Gewicht.
- **Deine Entscheidung:** Krafttraining kann zu Verletzungen führen. Du entscheidest selbst, welche Übungen und Gewichte du dir zutraust.
- **Kein medizinischer Rat:** Die App ist für Fitness und Freizeit gedacht, nicht zum Erkennen, Behandeln oder Vorbeugen von Krankheiten oder Verletzungen. Kläre Beschwerden, Vorerkrankungen oder eine Schwangerschaft vor dem Training ärztlich ab.
- **Bei Schmerzen, Schwindel oder Unwohlsein:** aufhören und ärztlichen Rat holen.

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

## Ausblick

Der Schwerpunkt liegt aktuell auf allgemeiner Fitness. Offen sind Erweiterungen für konkrete Sportevents, etwa einen Marathon oder Wettkämpfe, die Laufen und Kraft verbinden. Ideen und Beiträge sind willkommen.

## Lizenz

[MIT](LICENSE): Du darfst den Code frei nutzen, ändern und weitergeben, solange der Lizenztext dabei bleibt. Eine Garantie gibt es nicht, zur Haftung siehe [Haftungsausschluss](#haftungsausschluss).
