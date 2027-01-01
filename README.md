# Trainingsapp

Web-App fürs iPhone, ohne Build-Schritt und ohne Abhängigkeiten. Trainingsdaten bleiben auf dem Handy.

| Datei | Aufgabe |
|---|---|
| `js/uebungen.js` | Allgemeiner Übungskatalog |
| `js/regeln.js` | Anpassungslogik, reine Funktionen |
| `js/startwerte.js` | Startgewichte schätzen und herantasten |
| `js/planung.js` | Express-Training zusammenstellen, Check-in erkennen |
| `js/fortschritt.js` | Auswertung für Verlauf und Abschluss, reine Funktionen |
| `js/mobilitaet.js` | Mobilitätsübungen: Zeiten, Hinweise, animierte Figuren |
| `js/speicher.js` | Laden, Sichern, Export, Import von Plan und Sicherung |
| `js/app.js` | Anzeige und Bedienung |
| `sw.js` | Offline-Betrieb und Updates |

- **Testen:** `npm test`
- **Plan ändern:** Plan-Datei (JSON, liegt nicht hier) anpassen und in der App unter „Daten“ laden. Ohne Veröffentlichung.
- **App ändern:** danach `VERSION` in `sw.js` erhöhen und veröffentlichen. Übungs-IDs nicht umbenennen, daran hängt der Verlauf.
- **Check-in:** in der App unter „Daten“ exportieren, sichern, Claude die Datei lesen lassen.
- Der Code wird veröffentlicht: keine Pläne, Exporte oder Gesundheitsangaben in diesen Ordner.
