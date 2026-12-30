====================================================================
  Raketen-Ronnies Tuning-Werkstatt – Version 7.7.6 (Offline / Moodle)
====================================================================

ARCHIV-PAKET
- Dateiname: Raketen_Ronnie_Werkstatt_v7_7_FINAL.zip
- Top-Ordner im Archiv: Raketen_Ronnie_Werkstatt_v7_7/ (87 Dateien)

SCHNELLSTART
1. Diese ZIP-Datei vollständig entpacken (nicht direkt aus der Vorschau starten).
2. Die Datei „Start.html“ per Doppelklick im Browser öffnen
   (Chrome, Edge, Firefox oder Safari).
3. Keine Internetverbindung, kein Server und keine Installation nötig.

INHALT DIESES PAKETS (87 Distributionsdateien)
- Start.html              Das komplette Escape Game für Lernende
- Anleitung.html          Übersicht, Lehrer-Leitfaden & Checkliste
- lehrer_auswertung.html  Klassen-Auswertung für exportierte JSON-Dateien
- README.txt              Dieser Schnellstart & Versionsüberblick
- ecu_content.js          Aufgaben, Texte & Indizien der ECU-Generalprobe
- ecu_highlight.js        Steuerung der ECU-Generalprobe & Probefahrt
- ecu_highlight.css       Design & Layout der ECU-Generalprobe
- bilder/                 Comic-Bilder, Items & Hintergründe (77 Dateien)
- videos/                 Optionale Kurzvideos & Hinweise (3 Dateien)

NEUERUNGEN IN VERSION 7.7.6
- Aktueller Ausbaustand (Ergänzungen zu v7.7):
  * Heft-Schreibweise in 3.2 (.eq-board mit |-Spalte).
  * 8 neue Ligne-Claire-Illustrationen: szene_booster_31, regal_13,
    szene_kabelbox_33, messzettel_41, fundbuero_zettel_43,
    auftragszettel_e2, story_uebergang_ecu, story_epilog_klassenchat.
  * Offenes Motiv bestellschein_e3.jpeg nutzt derzeit einen sauberen
    Ligne-Claire-SVG-Fallback (0 Fehler).
  * Challenges C2 (Prüfstand-Kalibrierer) & C4 (Kühlschrank-Detektiv)
    synchron mit ecu_content.js; RetryLock-System für Lehrkräfte
    dokumentiert.

NEUERUNGEN IN VERSION 7.7
- Story- & Bildkonsistenz ohne Widersprüche:
  * Widerspruchsfreie Zeitlinie vor dem Finale (ch1 nachmittags in
    Halle 4) sowie konsistentes 4:3-Briefing-Bild in E.1 (krimi_akku).
  * 1.2 Werkbank-Suchszene ohne doppelte Altkarten: schlanke 3-Button-
    Statusleiste und präzise CSS-Crop-Lupe direkt auf
    szene_werkbank_12.jpeg (100 % identisch zum Suchbild) vor dem
    verpflichtenden Mess-Notizblock.
  * 2.1, 2.2 & E.5 zeigen unbeschnittene 4:3-Dokumente primär; die
    Text-Lesehilfe liegt kompakt eingeklappt im <details>-Block.
  * Einheitliches 3-Karten-Briefing-Deck in der ECU-Generalprobe
    ohne Vorab-Spoiler zu „4 Fehlern“ oder „2.000 m“.
- Escape-Room-Rätsel auf einheitlichem Niveau (1.3, 3.1–3.3, 4.1–4.3,
  F.2, E.2, E.3):
  * 1.3: Interaktives 4-Fächer-Ersatzteilregal (10 Ω, 30 Ω LEER,
    60 Ω / 2 W, 100 Ω) mit spoilerfreiem Ablenker-Feedback.
  * 3.1: Booster-Suchszene am Scooter-Heck mit 3 Fundorten und
    manuellem 2-Felder-Check (U = 36 V, P = 720 W inkl. 180-Wh-
    Ablenkerhinweis); 3.3 mit blauer 36-V-Soll-Leitung & Seitenschneider.
  * 4.1–4.3, F.2, E.2 & E.3: Gestaltete Werkstattbelege (Fräsauftrag,
    abgerissenes Fundbüro-Etikett, Fahrtenbuch, Auftragszettel,
    Bestellschein #4092) ohne vorweggenommene Formeln/Ergebnisse.
- Lebendige Azubi-/Werkstattsprache & „Klare Sprache“:
  * Authentischer, humorvoller Azubi-Ton im Normal-Modus; „Klare Sprache“
    schaltet ECU-Module, Briefings, Hilfstexte & zentrale Aufgaben-
    Einleitungen auf sachliche, kürzere Sätze um.
  * Nahtlose Story-Brücken bis zum F.2-Klassenchat-Epilog.
- Didaktik-Plus in Diagnose & Lehrer-Auswertung (v7.7):
  * Protokollierung von 30-s-Impuls-Nutzung (impulseUsed) und
    Ablesefehlern in 1.2 / 3.1 (logErrors) ohne Coins-/Punktabzug.
  * lehrer_auswertung.html mit Impuls-/Ablesefehler-Anzeige, v7.7-Demo-
    Klassensatz, 23-Spalten-CSV (klassen_auswertung_ronnie_fos11_v7_7.csv),
    A4-Hochformat-Druck und voller Abwärtskompatibilität (v7.4–v7.7.6).

BEWÄHRTE BASIS AUS VERSION 7.6 & 7.5
- Kompakte 2–3-Schritt-Situationsbriefings vor Kapitel 1–4, Finale,
  Extra-Krimis (E.1–E.5) und in der ECU-Generalprobe (3-Schritt-Deck),
  jederzeit über „Story nochmal ansehen“ wieder aufrufbar.
- Offener Problemlösecharakter in allen 23 Aufgaben: Keine vorab
  eingeblendeten Gegeben-Listen oder Lösungsformeln zu Aufgabenbeginn;
  Werte in Schaltplänen/Skizzen erscheinen erst nach Sichtung der Belege.
- Zeitverzögerte Hilfestellung (~30 Sekunden Inaktivität / bei Stocken):
  Dezenter, spoilerfreier Orientierungs-Impuls mit einklappbarem
  4-Schritte-Werkstattplan unterhalb des Eingabefelds – zusätzlich zu
  den 3-stufigen Hilfen ohne Lösungsspoiler und dem 1-Klick-Rücksprung.
- Fachliche Korrekturen in 1.1(b) (alle drei Protokollfehler inkl.
  fehlendem V) und Meister-Transfer T1 („Wackelkontakt-Check“ mit
  Reihen-Parallel-Topologie, U_LED = 3 V und Leistungsbilanz).

BEWÄHRTE BASIS AUS VERSION 7.5 & 7.4.6
- 800+67-Coin-Bilanz (18 Pflichtaufgaben + 5 Extra-Krimis + 6 Challenges
  = 800 Shop-Coins für 12 Items + 67 RR-67-Prämie), Stromgrenz-Vertiefung
  P = I²·R (k4 & T5) sowie Grenzprobe vor 3.2.
- Aufgewertete Minispiele (0 Haupt-Coins, 100 % deutsche Werkstattsprache):
  * Prüfstand-Oszilloskop (Stufe 2: Profi-Kalibrierung, 5 Runden).
  * 10er-Schlüssel-Jagd (Stufe 2: Turbo-Schicht, 25 s).
  * Schulweg-Sprint & Wuppertal-Surfers (Serien-Multiplikator bis ×4,
    Blitz-Schub, 1,5-km-Checkpoints & Knapp-Ausweich-Bonus).
- Optimiert für Smartphone-Hochformat, iPad und Desktop (44-px-Touchflächen,
  überlappungsfreie Garagen-Anzeige, voll lesbare Spielbanner & DIN-Pläne).
- Präzise kalibrierte gelbe Markierungen auf allen Indiz-Bildern (M.1–M.4)
  sowie strikt lineare Probefahrt-Sperre: Jedes ECU-Rätsel schaltet erst
  nach der echten Panne auf der Teststrecke frei.
- Animierter „Chef-Alarm“ (Meister-Radar) ohne Spoiler-Balken, mit
  5 Alarm-Stufen, Fehlalarm-Bluffs, Kombo und Türschatten statt
  schlichter Lampe.
- Durchgängige, natürliche Werkstatt-Sprache ohne Fachjargon für Lernende.
- Aufgeräumte ECU-Ansicht: kompakter Fortschritts-Streifen (M.1–M.4)
  und einklappbare Fachbegriffe.
- Eigene, zentrierte Probefahrt-Ansicht als Fenster mit Auto-Pause bei
  Tab-Wechsel, Escape zum Schließen und Leertaste ohne Hintergrund-Scrollen.
- Echte Überraschung bei der Probefahrt: Vorab wird nicht verraten,
  dass 4 Fehler kommen – erst unterwegs deckt ein nahtloser Testlauf
  ohne Zwischenstopp (bei 500 / 1.000 / 1.500 m) die nächste Störung auf.
- Actionreiche Probefahrt mit Schulweg-Sprint-Steuerung: Doppelsprung
  (W / Space), Ducken unter gelben Schildern (S / ↓), Tempo (A / D),
  3 Herzen, Sterne & RONNIE-STRONG-Turbo-Schild (~18 s Fahrt, ca. 11 s
  bei direkter Wiederholung nach einem Rechenfehler) plus Auto-Ausweichen
  im Autopilot und sanftes Ausrollen mit 4 Pannen-Symptomen (E01–E04).
- Nach Finale F.2: „Endlos-Highscore-Modus: Schulweg-Sprint“ ohne
  Streckenlimit – mit 4 Tempostufen, Schul-Checkpoints alle 1,5 km,
  Serien-Multiplikator (×1 bis ×4) und dauerhafter Rekord-Speicherung.
- Faire Autopilot-Regel: „Autopilot (Ronnie fährt)“ schaltet sich erst
  nach 3 fehlgeschlagenen Fahrversuchen frei (bleibt auch beim Neuladen
  erhalten).
- Verbesserter Schutz gegen blindes Durchklicken: neutrale Auswahl +
  bewusster „Prüfen“-Button, steigende Nachdenkpause (5 s → 12 s → 25 s),
  Einheiten-Warnung (z. B. mA im Ω-Feld) und 4 Antwortoptionen bei M.2 (b).
- RetryLock-System (für Lehrkräfte): stille Sperren (120 s bei Transfers,
  Akte, safety & C4; 45 s nach 2 echten Fehlern bei C1), automatische
  Entsperrung nach 1 anderen gelösten Aufgabe. Lernende sehen ohne
  Countdown nur: „⏳ Noch kurz gesperrt – komm später noch mal wieder!“
- Neues spoilerfreies BMS-Platinenbild (ecu_m2_bms.jpeg) mit „y = ?“.

HINWEIS FÜR LEHRKRÄFTE (DOZENTEN-MODUS)
Mit der Tastenkombination Alt + Shift + M öffnet sich unten eine
versteckte Leiste zum schnellen Springen und Präsentieren. Dort liegen
auch:
- Das didaktische Konzept & die 7 Lernbarrieren (für Lehrkräfte/Seminar)
- „ECU Direkt prüfen“ (nur für schnelle Kontrollen / Demos)
- „Autopilot-Freigabe“ (sofortiger Autopilot für Lernende mit
  motorischen Einschränkungen oder beim Testen)
- „🏁 Schultor-Triumph“, „📁 Kevins Akte“, „🔓 Sperren frei“ & „🔄 Reset“
- „100 % & 67-Demo“ (voll ausgebaute 12/12-Garage mit 67 Rest-Coins)

MOODLE-EINBINDUNG
Das entpackte Verzeichnis in Moodle als Aktivität „Datei“ hochladen,
dort entpacken und „Start.html“ als Hauptdatei festlegen. Lernende laden
am Ende über „Diagnose → JSON herunterladen“ ihre Auswertedatei in
eine Moodle-Aufgabe hoch; diese Dateien lassen sich gemeinsam in
„lehrer_auswertung.html“ einlesen (inkl. CSV-Export & Druckbericht).

Viel Spaß beim Tüfteln und Testen in Halle 4!
