# Raketen-Ronnies Tuning-Werkstatt (v7.7)

Interaktives, didaktisch begründetes **Offline-Escape-Game** für die Berufsschule (**FOS 11 Elektrotechnik / Mechatronik**), entwickelt im Rahmen eines Lehramts-Seminars.

## Schnellstart
- **Spielen (Schüleransicht):** `Start.html` (oder `index.html` für Web-/GitHub-Pages-Aufruf) öffnen.
- **Lehrer-Auswertung:** `lehrer_auswertung.html` öffnen (Mehrfach-Import der Schüler-`.json`-Diagnosedateien inkl. `v7.7`, `v7.6`, `v7.5` & Alt-JSONs, 7 Lernbarrieren, Transfer `T1`–`T5`, Kevins Akte `k1`–`k4`, **Impuls**-Nutzung & **Ablesefehler**, 23-Spalten-CSV `klassen_auswertung_ronnie_fos11_v7_7.csv` und A4-Hochformat-Druckbericht, inkl. Demo-Klassensatz mit 12 Datensätzen).
- **Anleitung:** `Anleitung.html` bzw. `README.txt`.

## Aufbau & Highlights (v7.7)
- **100 % statisch & offline-fähig:** Reines HTML, CSS und Vanilla-JavaScript – keine Frameworks, keine CDNs, keine externen Abhängigkeiten. Direkt per Doppelklick oder als entpackte **Moodle-ZIP** (`Raketen_Ronnie_Werkstatt_v7_7_FINAL.zip`, 79 Dateien) lauffähig.
- **23 Aufgaben + Vertiefung:** 4 Scooter-Systeme (`1.1`–`4.3`), ECU-Generalprobe mit Sprint-Testfahrt & Überraschungs-Effekt (`M.1`–`M.4`), Finale (`F.1`–`F.2`), 5 freiwillige Extra-Krimis (`E.1`–`E.5`), 5 Meister-Transfers (`T1`–`T5` inkl. präzisierter `T1`-Wackelkontakt-Analyse und Stromgrenze `P = I²·R`), Kevins Geheimakte (`k1`–`k4`) und 6 Werkstatt-Challenges (`C1`–`C6`).
- **Bildkonsistenz, offener Problemlösecharakter & Escape-Room-Belege (`v7.7`):**
  - Widerspruchsfreie Zeitlinie vor dem Finale (`ch1` nachmittags) und `4:3`-Briefing-Bild in `E.1`.
  - `1.2` Werkbank-Suchszene mit 3-Button-Statusleiste und präzisem CSS-Crop-Zoom direkt auf `szene_werkbank_12.jpeg` vor dem verpflichtenden 3-Felder-Mess-Notizblock (`0` Auto-Fill); `2.1`, `2.2` & `E.5` zeigen unbeschnittene `4:3`-Dokumente primär (Text-Lesehilfe eingeklappt).
  - `1.3` interaktives 4-Fächer-Ersatzteilregal, `3.1` Booster-Suchszene mit manuellem 2-Felder-Check (inkl. `180-Wh`-Ablenkerhinweis), `3.3` blaue `36-V`-Soll-Leitung mit Seitenschneider sowie gestaltete Belege für `4.1`–`4.3`, `F.2`, `E.2` & `E.3` ohne Formel-Spoiler.
- **Schrittweises Storytelling, Azubi-Sprache & `30-s`-Impuls (`v7.7`):** Kompakte 2–3-Karten-Briefings (inkl. einheitlichem 3-Karten-ECU-Deck ohne Spoiler auf `4 Fehler` oder `2.000 m`), authentische Azubi-/Werkstattsprache im Normal-Modus bei streng sachlicher und synchronisierter **`Klare Sprache`**-Umschaltung (`index.html` ↔ ECU), zeitverzögerter `30-s`-Impuls mit einklappbarem 4-Schritte-Werkstattplan.
- **Didaktik-Plus (`v7.7`) & konstruktive Fehlerkultur:** Protokollierung von `impulseUsed` und `logErrors` (`1.2` / `3.1`) ohne Punkte-/Coin-Abzug für `lehrer_auswertung.html`; Lompscher-Grenzprobe vor `3.2`, adaptiver 1-Klick-Rücksprung, gestufte Hinweise nach Zech (Stufe 1–3, ohne Lösungsspoiler), normgerechte DIN-EN-60617-Schaltpläne, Anti-Durchklick-Schutz, `Selbsttest-Bonus` und Autopilot-Freigabe erst nach 3 fehlgeschlagenen Fahrversuchen.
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
