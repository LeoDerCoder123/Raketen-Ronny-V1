# Raketen-Ronnies Tuning-Werkstatt (v7.6)

Interaktives, didaktisch begründetes **Offline-Escape-Game** für die Berufsschule (**FOS 11 Elektrotechnik / Mechatronik**), entwickelt im Rahmen eines Lehramts-Seminars.

## Schnellstart
- **Spielen (Schüleransicht):** `Start.html` (oder `index.html` für Web-/GitHub-Pages-Aufruf) öffnen.
- **Lehrer-Auswertung:** `lehrer_auswertung.html` öffnen (Mehrfach-Import der Schüler-`.json`-Diagnosedateien inkl. v7.6, v7.5 & Alt-JSONs, 7 Lernbarrieren, Transfer `T1`–`T5`, Kevins Akte `k1`–`k4`, CSV- und 2-Seiten-PDF-Druckexport, inkl. Demo-Klassensatz mit 12 Datensätzen).
- **Anleitung:** `Anleitung.html` bzw. `README.txt`.

## Aufbau & Highlights (v7.6)
- **100 % statisch & offline-fähig:** Reines HTML, CSS und Vanilla-JavaScript – keine Frameworks, keine CDNs, keine externen Abhängigkeiten. Direkt per Doppelklick oder als entpackte **Moodle-ZIP** lauffähig.
- **23 Aufgaben + Vertiefung:** 4 Scooter-Systeme (`1.1`–`4.3`), ECU-Generalprobe mit Sprint-Testfahrt & Überraschungs-Effekt (`M.1`–`M.4`), Finale (`F.1`–`F.2`), 5 freiwillige Extra-Krimis (`E.1`–`E.5`), 5 Meister-Transfers (`T1`–`T5` inkl. präzisierter `T1`-Wackelkontakt-Analyse und Stromgrenze `P = I²·R`), Kevins Geheimakte (`k1`–`k4`) und 6 Werkstatt-Challenges (`C1`–`C6`).
- **Offener Problemlösecharakter & aktive Indizien-Suche (`v7.6`):** Keine vorab eingeblendeten Gegeben-Listen oder Lösungsformeln zu Aufgabenbeginn; Indizien (`1.2` mit manuellem 3-Felder-Mess-Notizblock, zoombare Bilder `M.1`–`M.4`/`4.3`, Werkstatt-Dokumente, Typenschilder, Handbuch-, Bestell- und Lieferscheine) werden ohne Auto-Fill selbst abgelesen und eingetragen.
- **Schrittweises Storytelling & zeitverzögerter Impuls (`v7.6`):** Kompakte 2–3-Karten-Situationsbriefings vor Kapitel 1–4, Finale, Extra-Krimis (`E.1`–`E.5`) und ECU (`M.1`–`M.4`), jederzeit über `Story nochmal ansehen` wiederholbar; nach ~30 s Inaktivität (oder bei Stocken) erscheint ein dezenter, spoilerfreier Orientierungs-Impuls mit einklappbarem 4-Schritte-Werkstattplan unterhalb des Eingabefelds.
- **Didaktik & konstruktive Fehlerkultur:** Lompscher-Grenzprobe vor `3.2`, adaptiver 1-Klick-Rücksprung ab 2 Fehlversuchen, gestufte Hinweise nach Zech (Stufe 1–3, ohne Lösungsspoiler), `Klare Sprache`-Umschaltung, normgerechte DIN-EN-60617-Schaltpläne, Anti-Durchklick-Schutz, `Selbsttest-Bonus` und Autopilot-Freigabe erst nach 3 fehlgeschlagenen Fahrversuchen.
- **5 Minispiele (`0` Haupt-Coins, 100 % Werkstattsprache):** `10er-Schlüssel-Jagd` (inkl. `Stufe 2: Turbo-Schicht`), `Chef-Alarm` (`Meister-Radar`), `Prüfstand-Oszilloskop` (inkl. `Stufe 2: Profi-Kalibrierung`, Volt-Abweichung & `Leertaste`/`Enter`), `Schulweg-Sprint` (Endlos-Highscore mit `Serien-Multiplikator ×4`) und `Wuppertal-Surfers` (`100-%`-Bonusspiel).
- **Werkstatt-Ökonomie:** `800` reguläre Werkstatt-Coins (12 Shop-Items) + geheime `RR-67`-Meister-Prämie (`+67 Coins`).
- **Dozenten- / Präsentationsmodus:** Versteckt erreichbar über `Alt + Shift + M` (u. a. Kapitelsprünge, `100 % & 67-Demo`, sofortige Autopilot-Freigabe).

## Projektstruktur
- `Start.html` / `index.html` – Hauptspiel (byte-identisch)
- `ecu_content.js`, `ecu_highlight.js`, `ecu_highlight.css` – ECU-Generalprobe, Testfahrt-Engine, Debriefing & Challenges
- `lehrer_auswertung.html` – Offline-Auswertetool für Lehrkräfte
- `Anleitung.html`, `README.txt` – Übersicht & Spielanleitung
- `bilder/` – Comic-Illustrationen, DIN-/Werkstattgrafiken & Shop-Items
- `videos/` – Optionaler Intro-Clip (`intro_tor.mp4`) mit automatischem Bild-Fallback
