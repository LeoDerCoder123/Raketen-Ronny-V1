# Raketen-Ronnies Tuning-Werkstatt (v7.4.6)

Interaktives, didaktisch begründetes **Offline-Escape-Game** für die Berufsschule (**FOS 11 Elektrotechnik / Mechatronik**), entwickelt im Rahmen eines Lehramts-Seminars.

## Schnellstart
- **Spielen (Schüleransicht):** `Start.html` (oder `index.html` für Web-/GitHub-Pages-Aufruf) öffnen.
- **Lehrer-Auswertung:** `lehrer_auswertung.html` öffnen (Mehrfach-Import der Schüler-`.json`-Diagnosedateien, 7 Lernbarrieren, CSV- und 2-Seiten-PDF-Druckexport, inkl. Demo-Klassensatz mit 12 Datensätzen).
- **Anleitung:** `Anleitung.html` bzw. `README.txt`.

## Aufbau & Highlights
- **100 % statisch & offline-fähig:** Reines HTML, CSS und Vanilla-JavaScript – keine Frameworks, keine CDNs, keine externen Abhängigkeiten. Direkt per Doppelklick oder als entpackte **Moodle-ZIP** lauffähig.
- **23 Aufgaben in Story & Vertiefung:** 4 Scooter-Systeme (`1.1`–`4.3`), ECU-Generalprobe mit Sprint-Testfahrt & Überraschungs-Effekt (`M.1`–`M.4`), Finale (`F.1`–`F.2`) sowie 5 freiwillige Extra-Krimis (`E.1`–`E.5`) und 6 Werkstatt-Challenges (`C1`–`C6`).
- **7 Lernbarrieren & konstruktive Fehlerkultur:** Gestufte Hinweise (Stufe 1–3, ohne Lösungsspoiler), `Klare Sprache`-Umschaltung, normgerechte DIN-EN-60617-Schaltpläne, Anti-Durchklick-Schutz, `Selbsttest-Bonus` und Autopilot-Freigabe erst nach 3 fehlgeschlagenen Fahrversuchen.
- **Werkstatt-Ökonomie:** `800` reguläre Werkstatt-Coins (12 Shop-Items) + geheime `RR-67`-Meister-Prämie (`+67 Coins`).
- **Dozenten- / Präsentationsmodus:** Versteckt erreichbar über `Alt + Shift + M` (u. a. Kapitelsprünge, 12/12-Garage, sofortige Autopilot-Freigabe).

## Projektstruktur
- `Start.html` / `index.html` – Hauptspiel (byte-identisch)
- `ecu_content.js`, `ecu_highlight.js`, `ecu_highlight.css` – ECU-Generalprobe, Testfahrt-Engine, Debriefing & Challenges
- `lehrer_auswertung.html` – Offline-Auswertetool für Lehrkräfte
- `Anleitung.html`, `README.txt` – Übersicht & Spielanleitung
- `bilder/` – Comic-Illustrationen, DIN-/Werkstattgrafiken & Shop-Items
- `videos/` – Optionaler Intro-Clip (`intro_tor.mp4`) mit automatischem Bild-Fallback
