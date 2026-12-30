/* ==========================================================================
   ecu_content.js (v2.1.3) – Finale, spoilerfreie Content-Quelle (Pakete 1–3)
   Für „Raketen-Ronnies Tuning-Werkstatt“ (Start.html + ecu_highlight.js)
   - Doppelsprachig: Werkstatt-Comic-Stil & Klare Sprache (inkl. hintsExportPlain)
   - Zero-Spoiler-OBD-Feedback (Hattie & Timperley) & Zech-Hilfen (Stufe 1–3)
   - M.2 Teil (b) erst nach Teil (a) entsperrt (kein „ebenfalls“-Spoiler)
   - 2.000-m-Teststrecke (4 Sektoren, Walkie-Talkie, gemappte Sounds, 6 Hindernisse)
   - 1-Minuten-Debriefing, Merkblatt, 6 Challenges (C1–C6) & 800+67-Shop-Ökonomie
   100 % offline-fähig (klassisches Script, kein ES-Modul, kein fetch).
   Einbindung in Start.html: <script src="ecu_content.js"></script>
   ========================================================================== */
window.ECU_CONTENT = {
  "meta": {
    "version": "2.1.3",
    "packagesIncluded": [
      "Paket 1: Story, Dialoge, 8 Indizien, spoilerfreies OBD-Feedback, Zech-Hilfen & Glossar",
      "Paket 2: 2.000-m-Teststrecke, Walkie-Talkie-Funk, gemappte Sounds & 6 Halle-4-Hindernisse",
      "Paket 3: Debriefing-Abnahmeprotokoll, Persönliches Merkblatt, 6 Werkstatt-Challenges & RR-67-Finale"
    ],
    "trackLengthMeters": 2000,
    "sectorLengthMeters": 500,
    "storeKeyTarget": "ronnie_comic_escape_v7",
    "currency": {
      "story4Systems": 200,
      "ecuHighlight": 100,
      "finale": 50,
      "extraCases": 330,
      "freeChallenges": 45,
      "itemChallenges": 75,
      "regularTotal": 800,
      "rr67Premium": 67,
      "shopTier1Total": 200,
      "shopTier2Total": 600,
      "shopAll12Total": 800,
      "rewardPerModule": 25,
      "auraBase": {
        "M.1": 60,
        "M.2": 60,
        "M.3": 60,
        "M.4": 80
      },
      "pruefProfiBonusAura": 35
    },
    "metaCode": {
      "K1": 4,
      "K2": 10,
      "K3": 20
    },
    "hintPolicy": {
      "model": "Gestufte Hilfen nach Zech (1998)",
      "level1Immediate": true,
      "readCooldownSeconds": 8,
      "minAttemptsForLevel3": 1,
      "level3MustBeAnalogyOnly": true,
      "neverRevealSolutions": true,
      "noPenaltyForHintUse": true,
      "noSubmitCooldownInEcu": true
    },
    "offlineSafe": true
  },
  "ui": {
    "togglePlainLang": {
      "labelOff": "Klare Sprache: AUS (Werkstatt-Stil)",
      "labelOn": "Klare Sprache: AN (Leicht verständlich)",
      "tooltip": "Wechselt zwischen lockerem Comic-Werkstatt-Ton und kurzen, sachlichen Sätzen."
    },
    "topbarCoins": {
      "displayFormat": "{coins} Coins",
      "tooltipFormat": "Guthaben: {coins} Coins · Gesamt verdient: {earned} / 800 (+67 RR-67-Prämie bei 100 %)"
    },
    "probeModes": {
      "arcade": {
        "label": "Selbst fahren",
        "desc": {
          "normal": "Du springst (W / Leertaste / ↑) und duckst dich (S / ↓) selbst über und unter Hindernissen (3 Herzen). Ein Fahrfehler ist kein Rechenfehler!",
          "plain": "Du springst und duckst dich selbst (3 Herzen). Ein Fahrfehler ist kein Rechenfehler."
        }
      },
      "autopilot": {
        "label": "Autopilot (Ronnie fährt)",
        "desc": {
          "normal": "Ronnie steuert sicher über alle Hindernisse – du schaust nur auf die Testfahrt und die Technik.",
          "plain": "Ronnie fährt für dich. Du schaust nur auf die Testfahrt."
        }
      }
    },
    "buttons": {
      "startTestRun": {
        "normal": "Übernehmen & testen",
        "plain": "Prüfen & fahren"
      },
      "retryRun": {
        "normal": "Nochmal losfahren",
        "plain": "Nochmal fahren"
      },
      "switchAutopilot": {
        "normal": "Auf Autopilot (Ronnie fährt) wechseln",
        "plain": "Autopilot einschalten"
      },
      "openObd": {
        "normal": "OBD-Diagnose auslesen",
        "plain": "Fehlermeldung ansehen"
      },
      "saveSetting": {
        "normal": "In die ECU übernehmen",
        "plain": "Wert speichern"
      },
      "inspectClue": {
        "normal": "Indiz untersuchen",
        "plain": "Hinweis öffnen"
      },
      "selfCheckBonusBadge": {
        "normal": "Selbsttest-Bonus aktiv (+35 Aura)",
        "plain": "Selbstkontrolle genutzt (+35 Aura)"
      }
    },
    "pruefProfiBanner": {
      "normal": "Stark geprüft! Du hast deinen Wert selbst gegengecheckt – dafür gibt’s den Selbsttest-Bonus (+35 Aura).",
      "plain": "Sehr gut! Du hast dein Ergebnis selbst kontrolliert. Dafür bekommst du den Selbsttest-Bonus (+35 Aura)."
    }
  },
  "briefing": {
    "title": {
      "normal": "Nachmittags hinter Halle 4: Die erste Probefahrt!",
      "plain": "Testfahrt hinter Halle 4: Hält der Roller?"
    },
    "step2Title": {
      "normal": "So läuft die Probefahrt hinter Halle 4",
      "plain": "So läuft die Testfahrt ab"
    },
    "bannerCaption": {
      "normal": "Alle 4 Scooter-Systeme stehen – bevor es morgen früh um 07:25 Uhr ernst wird, schickt Onkel Ronnie Emilio erstmal auf seine private Teststrecke hinter Halle 4.",
      "plain": "Licht, Hinterrad, Booster und Halterung sind fertig. Jetzt testet Emilio den Roller auf der Teststrecke hinter der Werkstatt."
    },
    "introDialog": [
      {
        "speaker": "ronnie",
        "normal": "Licht, Hinterrad, Booster und CNC-Halterung sitzen! Aber die offene ECU-App auf Kevins Handy aus der Fundkiste bestätigt meinen Verdacht: Der Typ war gestern heimlich am Bordcomputer dran. Bevor es morgen früh ernst wird, testen wir sofort hinter Halle 4, ob alles wirklich hält!",
        "plain": "Alle 4 Systeme am Roller sind repariert. Auf Kevins Handy war aber eine ECU-App offen – er war gestern am Bordcomputer. Lass uns auf der Teststrecke prüfen, ob alles wirklich hält."
      },
      {
        "speaker": "emilio",
        "normal": "Na super… Kevins ‚5-Minuten-Pause‘ kennen wir ja! Dann lieber jetzt hinter Halle 4 liegen bleiben als morgen um 07:28 Uhr vorm Schultor. Wie läuft der Test?",
        "plain": "Gut, dass wir das jetzt testen und nicht morgen früh auf dem Schulweg. Wie funktioniert der Test?"
      },
      {
        "speaker": "ronnie",
        "normal": "Einfach losdüsen! Sobald ein ECU-Wert murkst, bleibt der Roller stehen und mein OBD-Gerät zeigt dir die Spur. Indizien checken, Wert einstellen und weiterfahren – hoffentlich hält danach alles!",
        "plain": "Starte die Testfahrt. Wenn ein Wert falsch ist, stoppt der Roller und zeigt eine Fehlermeldung. Lies die 2 Hinweise, stelle den richtigen Wert ein und fahr weiter."
      }
    ],
    "rulesBox": {
      "title": {
        "normal": "Spielregeln für die Generalprobe",
        "plain": "Wichtige Regeln für die Testfahrt"
      },
      "items": [
        {
          "normal": "<b>Fehlersuche gehört dazu:</b> Wenn eine Einstellung noch nicht passt, zeigt dir das Diagnosegerät direkt die Spur.",
          "plain": "<b>Keine Angst vor Fehlern:</b> Falsche Eingaben geben dir Hinweise zum Weiterdenken."
        },
        {
          "normal": "<b>Brauchst du einen Anstoß?</b> Schau kurz in die Tipps – erst eine Denkrichtung, später ein ähnliches Beispiel.",
          "plain": "<b>Tipps bei Bedarf:</b> Schau in die Tipps. Sie zeigen dir den Weg, nie die fertige Lösung."
        },
        {
          "normal": "<b>Praktisch gerechnet:</b> Komma und Punkt funktionieren beide; „Klare Sprache“ schaltet auf kürzere Sätze um.",
          "plain": "<b>Einfach eingeben:</b> Komma und Punkt gehen beide. „Klare Sprache“ macht die Texte kürzer."
        }
      ]
    },
    "partnerHint": {
      "title": {
        "normal": "Zu zweit am Gerät?",
        "plain": "Hinweis für Partnerarbeit"
      },
      "text": {
        "normal": "Perfekte Rollenverteilung: Person A übernimmt die ECU-Diagnose (Indizien suchen & nachrechnen), Person B steuert die Probefahrt über den Parcours. Nach jedem bestandenen Sektor wird getauscht!",
        "plain": "Arbeitet ihr zu zweit? Eine Person löst die Aufgabe am Bordcomputer. Die andere Person steuert die Probefahrt. Wechselt nach jedem Abschnitt die Rollen."
      }
    }
  },
  "glossary": {
    "uebersetzung": {
      "term": "Übersetzung",
      "short": {
        "normal": "Verhältnis, wie oft sich die Motorwelle dreht, wenn das Hinterrad exakt 1 Umdrehung schafft.",
        "plain": "Wie oft dreht sich der Motor, während sich das Rad 1-mal dreht?"
      },
      "example": "Beispiel: 1 Fahrrad (f) hat 2 Räder (w) → w = 2 · f."
    },
    "bedeutungskonstanz": {
      "term": "Bedeutungskonstanz",
      "short": {
        "normal": "Derselbe Buchstabe steht innerhalb einer Gleichung überall für genau dieselbe Zahl – verschiedene Buchstaben dürfen aber verschieden ODER gleich sein.",
        "plain": "Ein gleicher Buchstabe bedeutet in einer Gleichung immer die gleiche Zahl. Zwei verschiedene Buchstaben dürfen auch gleich sein."
      },
      "example": "Beispiel: In k + k = 8 muss jedes k = 4 sein. In a + b = 6 ist a = 3, b = 3 erlaubt."
    },
    "distributivgesetz": {
      "term": "Distributivgesetz",
      "short": {
        "normal": "Steht eine Zahl vor einer Klammer, wird sie fair mit JEDEM Summanden in der Klammer malgenommen – niemand wird vergessen.",
        "plain": "Eine Zahl vor der Klammer wird mit jedem Teil in der Klammer malgenommen."
      },
      "example": "Beispiel: 2 · (x + 3) = 2 · x + 2 · 3 = 2x + 6."
    },
    "minusklammer": {
      "term": "Minus-Klammer",
      "short": {
        "normal": "Steht ein Minus direkt vor einer Klammer, dreht es beim Weglassen der Klammer JEDES Vorzeichen darin um.",
        "plain": "Ein Minus vor der Klammer dreht alle Vorzeichen in der Klammer um."
      },
      "example": "Beispiel: − (x − 5) = − x + 5 (aus − 5 wird + 5)."
    },
    "aequivalenz": {
      "term": "Äquivalenz",
      "short": {
        "normal": "Zwei Formeln oder Terme sind äquivalent, wenn sie denselben Zusammenhang zeigen und für jede Testzahl dasselbe Ergebnis liefern.",
        "plain": "Zwei Formeln sind äquivalent, wenn sie gleichwertig sind – nur anders umgestellt."
      },
      "example": "Beispiel: 2 = 6 / 3, 3 = 6 / 2 und 6 = 2 · 3 sind alle äquivalent."
    },
    "veraenderliche": {
      "term": "Veränderliche",
      "short": {
        "normal": "Eine Variable als Regler: Du änderst ihren Wert absichtlich und beobachtest, wie eine andere Größe darauf reagiert.",
        "plain": "Eine Größe, deren Wert man ändert, um die Wirkung auf eine andere Größe zu sehen."
      },
      "example": "Beispiel: Bei 100 / n wird das Ergebnis doppelt so groß, wenn n halbiert wird."
    },
    "gek": {
      "term": "Malpunkt in 2a",
      "short": {
        "normal": "Zwischen Zahl und Buchstabe klebt ein unsichtbares Malzeichen – Ziffern werden beim Einsetzen niemals einfach aneinandergeklebt!",
        "plain": "Zwischen Zahl und Buchstabe steht immer ein Malzeichen. Ziffern werden nicht nebeneinandergeschrieben."
      },
      "example": "Beispiel: Für x = 4 ist 3x = 3 · 4 = 12 (nicht 34!)."
    }
  },
  "sectors": [
    {
      "id": "M.1",
      "index": 1,
      "startM": 0,
      "endM": 500,
      "name": {
        "normal": "Hofausfahrt & Anfahr-Gerade",
        "plain": "Abschnitt 1: Hofausfahrt (0–500 m)"
      },
      "surface": "asphalt_yard",
      "bgTint": "#E5E7EB",
      "accent": "#2563EB",
      "obdCode": "E01",
      "symptomTitle": {
        "normal": "OBD E01 · Motor dreht im Leerlauf durch!",
        "plain": "Fehler E01: Übersetzung falsch eingestellt"
      },
      "symptomText": {
        "normal": "Bei 500 m heult der Motor wie ein Rasenmäher auf, aber das Hinterrad kriecht kaum vorwärts. Auf dem Tacho blinkt orange: „Übersetzungsverhältnis unplausibel – Notlauf aktiv!“",
        "plain": "Bei 500 Metern dreht der Motor zu schnell, aber der Roller fährt zu langsam. Die Anzeige meldet: Fehler E01 – Übersetzung prüfen."
      },
      "breakdownFx": {
        "smoke": "light_white",
        "sound": "err",
        "led": "amber_blink"
      },
      "checkpointText": {
        "normal": "Sauber rausgeballert! Die Übersetzung greift – ab zur Steigungsrampe!",
        "plain": "Abschnitt 1 geschafft! Die Übersetzung stimmt. Weiter zu Abschnitt 2."
      }
    },
    {
      "id": "M.2",
      "index": 2,
      "startM": 500,
      "endM": 1000,
      "name": {
        "normal": "Ronnies Steigungsrampe",
        "plain": "Abschnitt 2: Steigungsrampe (500–1.000 m)"
      },
      "surface": "ramp_concrete",
      "bgTint": "#DBEAFE",
      "accent": "#0284C7",
      "obdCode": "E02",
      "symptomTitle": {
        "normal": "OBD E02 · BMS-Notabschaltung am Berg!",
        "plain": "Fehler E02: Batteriebank falsch eingestellt"
      },
      "symptomText": {
        "normal": "Durch die 500 m fliegt Emilio sauber durch – aber mitten auf der Rampe bei 1.000 m sackt der Schub abrupt ab! Das Batteriemanagementsystem (BMS) piept: „Zellen-Ungleichgewicht & ungültiger Balancer-Strom.“",
        "plain": "Bei 1.000 Metern verliert der Roller an der Steigung Kraft. Die Batterie-Anzeige meldet: Fehler E02 – Zellspannung und Strom in Ampere prüfen."
      },
      "breakdownFx": {
        "smoke": "electric_puff",
        "sound": "alarm",
        "led": "red_double"
      },
      "checkpointText": {
        "normal": "Volle Berg-Power! Alle drei x-Zellen ziehen jetzt sauber und gleichmäßig – weiter in den Slalom!",
        "plain": "Abschnitt 2 geschafft! Die Batteriebank stimmt. Weiter zu Abschnitt 3."
      }
    },
    {
      "id": "M.3",
      "index": 3,
      "startM": 1000,
      "endM": 1500,
      "name": {
        "normal": "Baustellen-Slalom",
        "plain": "Abschnitt 3: Baustellen-Slalom (1.000–1.500 m)"
      },
      "surface": "slalom_gravel",
      "bgTint": "#FEF3C7",
      "accent": "#D97706",
      "obdCode": "E03",
      "symptomTitle": {
        "normal": "OBD E03 · Sensorkabel zu kurz – Bremse riegelt ab!",
        "plain": "Fehler E03: Sensorkabel-Formel falsch"
      },
      "symptomText": {
        "normal": "Die Rampe ist Geschichte! Doch beim scharfen Einlenken um die Hütchen bei 1.500 m zieht das zu kurz zugeschnittene Sensorkabel am Stecker und löst die Sicherheitsbremse aus. In der Werkstatt siehst du den Grund: Kevins ECU-Zuschnittskript rechnet mit einem falschen Klammerterm!",
        "plain": "Bei 1.500 Metern bremst der Roller in der Kurve ab. Das Sensorkabel wurde zu kurz zugeschnitten, weil Kevins Klammerterm im Programm falsch ist. Fehler E03 prüfen."
      },
      "breakdownFx": {
        "smoke": "brake_dust",
        "sound": "zap",
        "led": "orange_fast"
      },
      "checkpointText": {
        "normal": "Kein Ziehen, kein Ruckeln – das Sensorkabel läuft geschmeidig durch jede Kurve! Nur noch die Vollgas-Gerade!",
        "plain": "Abschnitt 3 geschafft! Das Sensorkabel passt perfekt. Weiter zu Abschnitt 4."
      }
    },
    {
      "id": "M.4",
      "index": 4,
      "startM": 1500,
      "endM": 2000,
      "name": {
        "normal": "Vollgas-Gerade & Abnahme-Tor",
        "plain": "Abschnitt 4: Zielgerade (1.500–2.000 m)"
      },
      "surface": "finish_straight",
      "bgTint": "#DCFCE7",
      "accent": "#16A34A",
      "obdCode": "E04",
      "symptomTitle": {
        "normal": "OBD E04 · Meister-Sperre drosselt kurz vorm Ziel!",
        "plain": "Fehler E04: Meister-Sperre aktiv"
      },
      "symptomText": {
        "normal": "Direkt am Zieltor! Da greift Ronnies eingebauter Sicherheits-Schutz vor Vollgas: Die ECU regelt ruhig herunter und meldet „MEISTER-SPERRE AKTIV – Prüfcode + Formel-Check + Last-Vorhersage abschließen, um volle Leistung freizugeben.“",
        "plain": "Direkt am Zieltor regelt Ronnies Sicherheits-Sperre den Roller herunter. Schließe Code, Formel-Check und Last-Frage ab, um volle Leistung freizugeben."
      },
      "breakdownFx": {
        "smoke": "none_lock",
        "sound": "relay",
        "led": "blue_solid"
      },
      "checkpointText": {
        "normal": "ZIEL! 2.000 / 2.000 Meter – Raketen-Ronnie schwenkt die grüne Abnahme-Flagge! Morgen um 07:25 Uhr kann kommen!",
        "plain": "Ziel erreicht! Alle 2.000 Meter sind bestanden. Der Roller ist bereit für die Fahrt zur Schule morgen früh."
      }
    }
  ],
  "modules": {
    "M.1": {
      "id": "M.1",
      "sectorIndex": 1,
      "tag": {
        "normal": "Sektor 1 (500 m) · Übersetzungs-Stecker",
        "plain": "Modul M.1 (500 m) · Verhältnis-Gleichung"
      },
      "title": {
        "normal": "Codier-Stecker am Riemengetriebe",
        "plain": "Die richtige Gleichung finden"
      },
      "glossaryTerms": [
        "uebersetzung"
      ],
      "clues": [
        {
          "id": "m1_plate",
          "img": "ecu_m1_getriebe",
          "aspect": "4 / 3",
          "label": {
            "normal": "Typenschild Riemengetriebe",
            "plain": "Hinweis 1: Typenschild am Getriebe"
          },
          "foundBadge": "✓ Angesehen",
          "text": {
            "normal": "Schau dir das Alu-Typenschild mitten am Hinterrad-Riemen im Zoom genau an: Dort stehen das Übersetzungsverhältnis und welche Welle sich pro Radumdrehung wie oft dreht.",
            "plain": "Schau im Bild auf das Metall-Schild am Getriebe. Dort liest du ab, wie oft sich der Motor (m) bei einer Rad-Umdrehung (r) dreht."
          },
          "zoom": {
            "views": [
              {
                "id": "plate",
                "label": "Typenschild",
                "cx": 50.6,
                "cy": 46.3,
                "scale": 2.3,
                "boxes": [
                  {
                    "left": 40.5,
                    "top": 37.2,
                    "width": 20.2,
                    "height": 18.2,
                    "tag": "Typenschild"
                  }
                ]
              }
            ]
          }
        },
        {
          "id": "m1_note",
          "img": "ecu_m1_getriebe",
          "aspect": "4 / 3",
          "label": {
            "normal": "Kevins fettiger Schmier-Zettel",
            "plain": "Hinweis 2: Kevins Notizzettel"
          },
          "foundBadge": "✓ Angesehen",
          "text": {
            "normal": "Unten rechts am Kabelbaum klebt ein gelber Notizzettel von Kevin. Lies im Zoom nach, welchen Stecker er einfach aus der Satzreihenfolge übernommen hat.",
            "plain": "Schau im Bild auf den gelben Notizzettel rechts. Dort steht, welchen Stecker Kevin eingesteckt hat."
          },
          "zoom": {
            "views": [
              {
                "id": "note",
                "label": "Kevins Zettel",
                "cx": 74.2,
                "cy": 64.2,
                "scale": 2.15,
                "boxes": [
                  {
                    "left": 63.4,
                    "top": 49.5,
                    "width": 21.6,
                    "height": 29.5,
                    "tag": "Kevins Zettel"
                  }
                ]
              }
            ]
          }
        }
      ],
      "prompt": {
        "normal": "Kevins eingesteckter Codier-Stecker würgt die Übersetzung ab! Prüfe Typenschild und Notizzettel oben im Bild und stecke den richtigen Codier-Stecker für Radumdrehungen (<b>r</b>) und Motorumdrehungen (<b>m</b>) ein.",
        "plain": "Kevins Stecker passt nicht zur Übersetzung. Lies die Daten oben im Bild ab und wähle den richtigen Codier-Stecker für Rad (<b>r</b>) und Motor (<b>m</b>)."
      },
      "options": [
        {
          "id": "A",
          "label": "4 · m = r",
          "correct": false,
          "errorKey": "m1_vao"
        },
        {
          "id": "B",
          "label": "m = 4 · r",
          "correct": true
        },
        {
          "id": "C",
          "label": "m = r + 4",
          "correct": false,
          "errorKey": "m1_add"
        },
        {
          "id": "D",
          "label": "4 · r = m + 1",
          "correct": false,
          "errorKey": "m1_dist"
        }
      ],
      "paths": {
        "probier": {
          "tabLabel": {
            "normal": "Handkurbel & Tabelle",
            "plain": "Weg 1: Mit Zahlen testen"
          },
          "instruction": {
            "normal": "Dreh das Hinterrad mit der Kurbel weiter (r = 1, 2, 3) und schau dir an, wie oft die Motorwelle mitläuft. Prüfe danach deinen gewählten Stecker für <b>r = 2</b>!",
            "plain": "Drehe das Rad schrittweise weiter (1, 2, 3). Zähle die Motor-Umdrehungen in der Tabelle. Teste dann deinen Stecker mit <b>r = 2</b>."
          },
          "selfCheckBtnLabel": {
            "normal": "Stecker mit r = 2 testen",
            "plain": "Mit r = 2 prüfen"
          }
        },
        "struktur": {
          "tabLabel": {
            "normal": "Verhältnis-Check",
            "plain": "Weg 2: Größen vergleichen"
          },
          "questions": [
            {
              "id": "q1",
              "q": {
                "normal": "Welche Zahl ist größer: die Motorumdrehungen (m) oder die Radumdrehungen (r)?",
                "plain": "Was ist größer: m (Motor) oder r (Rad)?"
              },
              "choices": [
                {
                  "id": "m",
                  "label": "m (Motorumdrehungen)",
                  "correct": true
                },
                {
                  "id": "r",
                  "label": "r (Radumdrehungen)",
                  "correct": false
                }
              ],
              "feedbackOk": {
                "normal": "Genau: Während das Rad 1× dreht, saust der Motor schon 4× herum – m ist also größer!",
                "plain": "Richtig: Der Motor dreht öfter als das Rad. Also ist m größer."
              },
              "feedbackWrong": {
                "normal": "Schau nochmal aufs Typenschild: Wer schafft in derselben Zeit mehr Umdrehungen – Rad oder Motor?",
                "plain": "Schau noch einmal auf das Typenschild: Dreht sich das Rad oder der Motor öfter?"
              }
            },
            {
              "id": "q2",
              "q": {
                "normal": "Mit welcher Rechenart kommst du von der kleineren Zahl (r) auf die größere Zahl (m)?",
                "plain": "Wie rechnest du von r auf m?"
              },
              "choices": [
                {
                  "id": "mul4",
                  "label": "r mal 4 rechnen",
                  "correct": true
                },
                {
                  "id": "div4",
                  "label": "r durch 4 teilen",
                  "correct": false
                },
                {
                  "id": "add4",
                  "label": "r plus 4 rechnen",
                  "correct": false
                }
              ],
              "feedbackOk": {
                "normal": "Passt! Du vervierfachst die kleinere Zahl r, um auf die größere Zahl m zu kommen – jetzt kannst du den passenden Stecker zuordnen!",
                "plain": "Richtig: Du rechnest r mal 4. Wähle jetzt oben den passenden Stecker."
              },
              "feedbackWrong": {
                "normal": "Teste deine Idee kurz mit r = 2 Radumdrehungen – verdoppelt sich das Ergebnis von r = 1 auf r = 2?",
                "plain": "Teste mit r = 2: Passt deine Rechenart zu einer 4:1-Übersetzung?"
              }
            }
          ]
        }
      },
      "obdFeedback": {
        "m1_vao": {
          "normal": "<b>OBD E01 (Wortreihenfolge-Falle!):</b> Dein Stecker übernimmt einfach die Reihenfolge aus dem Text („4“ vor „m“). Mach die Zahlenprobe für <b>r = 2</b> an der Handkurbel: Wie oft muss sich der Motor drehen – und was liefert dein Stecker <code>4 · m = 2</code>? Prüfe, welche Zahl größer sein muss!",
          "plain": "<b>Fehler E01:</b> Diese Gleichung folgt nur der Wortreihenfolge im Satz. Teste <b>r = 2</b> an der Kurbel: Welche Zahl muss größer sein – Motor (m) oder Rad (r)? Passt <code>4 · m = 2</code> dazu?"
        },
        "m1_add": {
          "normal": "<b>OBD E01 (Plus statt Mal!):</b> Bei <code>r + 4</code> kommen immer nur 4 Umdrehungen dazu. Dreh die Handkurbel mal auf <b>r = 2</b> und <b>r = 3</b> und vergleiche die Tabelle mit dem Wert von <code>r + 4</code>!",
          "plain": "<b>Fehler E01:</b> Bei <code>r + 4</code> wird nur 4 addiert. Vergleiche für <b>r = 2</b> den Wert von <code>r + 4</code> mit deiner Kurbel-Tabelle."
        },
        "m1_dist": {
          "normal": "<b>OBD E01 (Waage hängt schief!):</b> Setze das erste Wertepaar aus der Kurbel (für <b>r = 1</b>) links und rechts vom Gleichheitszeichen ein – ergeben beide Seiten wirklich dieselbe Zahl?",
          "plain": "<b>Fehler E01:</b> Teste das Wertepaar für <b>r = 1</b> auf beiden Seiten der Gleichung. Sind linke und rechte Seite gleich?"
        }
      },
      "hints": [
        "Frage dich zuerst: Stehen die Buchstaben r und m für die Bauteile selbst oder für die ANZAHL der Umdrehungen? Mach eine kurze Zahlenprobe!",
        "Lege an der Handkurbel eine kleine Tabelle für r = 1, 2 und 3 an und prüfe, welche Gleichung alle drei Zeilen gleichzeitig erfüllt.",
        "Ähnliches Beispiel: Auf 1 Fahrrad (f) kommen 2 Räder (w). Bei 3 Fahrrädern hat man 6 Räder – die größere Anzahl steht allein: w = 2 · f (nicht 2 · w = f, denn sonst wären es bei f = 3 nur 1,5 Räder)."
      ],
      "hintsPlain": [
        "r ist die Zahl der Rad-Umdrehungen. m ist die Zahl der Motor-Umdrehungen. Teste jede Gleichung mit einer echten Zahl.",
        "Drehe die Kurbel für r = 1, 2 und 3 und schreibe die Paare auf. Prüfe dann, welche Gleichung zu allen Zeilen passt.",
        "Anderes Beispiel: 1 Fahrrad (f) hat 2 Räder (w). Bei 3 Fahrrädern rechnet man 2 · 3 = 6 Räder. Darum gilt w = 2 · f."
      ],
      "successDialog": {
        "speaker": "ronnie",
        "normal": "BÄM! Steck-Klick, <b>m = 4 · r</b> sitzt! Hab mir <b>Kennwert K1 = 4</b> vorsichtshalber auf dein Klemmbrett notiert – jetzt fahren wir weiter und schauen, ob die Kiste hält!",
        "plain": "Richtig! Die Gleichung lautet <b>m = 4 · r</b>. Auf deinem Notizzettel steht jetzt <b>K1 = 4</b>. Mal sehen, ob es jetzt rund läuft!"
      },
      "metaNoteLabel": "K1 = 4 (Übersetzung)"
    },
    "M.2": {
      "id": "M.2",
      "sectorIndex": 2,
      "tag": {
        "normal": "Sektor 2 (1.000 m) · 3-Zellen-Batteriebank",
        "plain": "Modul M.2 (1.000 m) · Gleiche Variable & Einheit"
      },
      "title": {
        "normal": "BMS-Kalibrierung & Balancer-Strom",
        "plain": "Zellspannung x und Strom in Ampere"
      },
      "glossaryTerms": [
        "bedeutungskonstanz"
      ],
      "partBLockedUntilPartASolved": true,
      "clues": [
        {
          "id": "m2_diagram",
          "img": "ecu_m2_bms",
          "aspect": "16 / 9",
          "label": {
            "normal": "BMS-Platinenansicht (Symbolbild)",
            "plain": "Hinweis 1: Batterie-Platine"
          },
          "foundBadge": "✓ Angesehen",
          "text": {
            "normal": "Sieh dir auf der BMS-Platine den geschalteten Zellenblock in der Mitte und rechts oben den separaten Mess-Abgriff im Zoom genau an: Dort stehen die Zellbezeichnungen, die Gesamtspannung und der Anschluss für Teil (b).",
            "plain": "Schau dir im Bild die Zellen in der Mitte und den Mess-Anschluss rechts oben genau an. Dort stehen die gesuchten Angaben."
          },
          "zoom": {
            "views": [
              {
                "id": "cells",
                "label": "Zellenblock",
                "cx": 49.9,
                "cy": 54.9,
                "scale": 1.48,
                "boxes": [
                  {
                    "left": 24.4,
                    "top": 33.8,
                    "width": 51.0,
                    "height": 42.2,
                    "tag": "Zellenblock"
                  }
                ]
              },
              {
                "id": "ypin",
                "label": "Mess-Abgriff",
                "cx": 83.5,
                "cy": 36.8,
                "scale": 2.2,
                "boxes": [
                  {
                    "left": 77.0,
                    "top": 31.5,
                    "width": 13.0,
                    "height": 10.5,
                    "tag": "Mess-Abgriff"
                  }
                ]
              }
            ]
          }
        },
        {
          "id": "m2_sticker",
          "img": "ecu_m2_bms",
          "aspect": "16 / 9",
          "label": {
            "normal": "Kevins Zettel & Balancer-Aufkleber",
            "plain": "Hinweis 2: Zettel & Aufkleber"
          },
          "foundBadge": "✓ Angesehen",
          "text": {
            "normal": "Rechts hängt Kevins Notizzettel, links unten klebt ein metallischer Strom-Aufkleber auf der Platine. Zoome beide Stellen heran, um Kevins Rechnung und den gesuchten Balancer-Strom abzulesen (für die ECU in Ampere A umrechnen!).",
            "plain": "Schau rechts auf Kevins Zettel und links unten auf den Strom-Aufkleber. Lies dort Kevins Rechnung und den Balancer-Strom ab (in Ampere A umrechnen)."
          },
          "zoom": {
            "views": [
              {
                "id": "both",
                "label": "Beide Fundstücke",
                "cx": 60.5,
                "cy": 64.5,
                "scale": 1.25,
                "boxes": [
                  {
                    "left": 74.8,
                    "top": 44.5,
                    "width": 22.2,
                    "height": 32.5,
                    "tag": "Kevins Zettel"
                  },
                  {
                    "left": 24.0,
                    "top": 74.5,
                    "width": 16.2,
                    "height": 9.5,
                    "tag": "Strom-Aufkleber"
                  }
                ]
              },
              {
                "id": "note",
                "label": "Notizzettel",
                "cx": 85.9,
                "cy": 60.8,
                "scale": 1.95,
                "boxes": [
                  {
                    "left": 74.8,
                    "top": 44.5,
                    "width": 22.2,
                    "height": 32.5,
                    "tag": "Notizzettel"
                  }
                ]
              },
              {
                "id": "ibal",
                "label": "Strom-Aufkleber",
                "cx": 32.1,
                "cy": 79.2,
                "scale": 2.25,
                "boxes": [
                  {
                    "left": 24.0,
                    "top": 74.5,
                    "width": 16.2,
                    "height": 9.5,
                    "tag": "Strom-Aufkleber"
                  }
                ]
              }
            ]
          }
        }
      ],
      "prompt": {
        "normal": "Korrigier Kevins BMS-Einträge Schritt für Schritt: <b>(a)</b> Zellspannung <b>x</b> aus der Reihenschaltung auf der Platine bestimmen → danach öffnen sich <b>(b)</b> Nebenausgang <b>y</b> und <b>(c)</b> Balancer-Strom laut Platinen-Aufkleber in <b>Ampere (A)</b>.",
        "plain": "Löse Schritt für Schritt: <b>(a)</b> Berechne die Zellspannung <b>x</b> aus den Daten auf der Platine. Danach öffnen sich <b>(b)</b> der Check zu <b>y</b> und <b>(c)</b> der Balancer-Strom in <b>Ampere (A)</b>."
      },
      "partBPrompt": {
        "normal": "Am separaten Mess-Abgriff <b>y</b> misst das BMS ebenfalls <b>10 V</b> – genau derselbe Wert wie dein <b>x</b>. Kevin hat diesen Ausgang gesperrt, weil er meinte, verschiedene Buchstaben dürften niemals dieselbe Zahl haben. Stimmt das – oder darf <b>y</b> denselben Wert wie <b>x</b> haben?",
        "plain": "Am Ausgang <b>y</b> liegen auch 10 V an – die gleiche Zahl wie bei <b>x</b>. Kevin hat ihn gesperrt, weil er dachte, zwei verschiedene Buchstaben müssen verschiedene Zahlen haben. Darf <b>y</b> denselben Wert wie <b>x</b> haben?"
      },
      "expected": {
        "x": 10,
        "yAllowed": true,
        "iBalA": 0.25
      },
      "partBOptions": [
        {
          "id": "yes",
          "correct": true,
          "label": {
            "normal": "Ja – verschiedene Buchstaben (x und y) dürfen denselben Wert haben (nur gleiche Buchstaben müssen gleich sein).",
            "plain": "Ja, verschiedene Buchstaben dürfen zufällig die gleiche Zahl haben."
          }
        },
        {
          "id": "no",
          "correct": false,
          "label": {
            "normal": "Nein – verschiedene Buchstaben müssen in der Mathematik zwingend verschiedene Zahlen sein.",
            "plain": "Nein, verschiedene Buchstaben müssen immer verschiedene Zahlen haben."
          }
        },
        {
          "id": "half",
          "correct": false,
          "label": {
            "normal": "Nur wenn y halb so groß ist wie x, sonst darf man den Buchstaben nicht verwenden.",
            "plain": "Nur wenn y genau die Hälfte von x ist."
          }
        },
        {
          "id": "same_only",
          "correct": false,
          "label": {
            "normal": "Nur dann, wenn x und y auf derselben Seite vom Gleichheitszeichen stehen.",
            "plain": "Nur wenn beide Buchstaben links vom „=“ stehen."
          }
        }
      ],
      "paths": {
        "probier": {
          "tabLabel": {
            "normal": "Gekoppelte Balken-Waage",
            "plain": "Weg 1: Waage-Schieberegler"
          },
          "instruction": {
            "normal": "Beweg den Regler für <b>x</b> (4 bis 15 V). Alle 3 x-Blöcke wachsen und schrumpfen <b>gleichzeitig</b>! Stoppe genau dann, wenn <code>x + x + x + 6</code> die grüne 36-V-Marke trifft.",
            "plain": "Schiebe den Regler für <b>x</b>. Alle drei x-Zellen ändern sich gleich. Suche die Stelle, bei der die Summe genau <b>36 V</b> ist."
          },
          "selfCheckBtnLabel": {
            "normal": "36-V-Probe einloggen",
            "plain": "Summe prüfen"
          }
        },
        "struktur": {
          "tabLabel": {
            "normal": "Gleichung umstellen",
            "plain": "Weg 2: Schrittweise rechnen"
          },
          "steps": [
            {
              "lbl": "Schritt 1",
              "math": "Gleiche x-Teile zusammenfassen: x + x + x = 3 · x"
            },
            {
              "lbl": "Schritt 2",
              "math": "Festes 6-V-Modul auf beiden Seiten abziehen (− 6)"
            },
            {
              "lbl": "Schritt 3",
              "math": "Restspannung gleichmäßig auf die 3 x-Zellen aufteilen (: 3)"
            }
          ],
          "checkQ": {
            "q": {
              "normal": "Kurz-Check: Welcher allererste Umformungsschritt trennt die 3 x-Zellen sauber vom festen 6-V-Modul?",
              "plain": "Kurz-Check: Was machst du auf beiden Seiten zuerst?"
            },
            "choices": [
              {
                "id": "sub6",
                "label": "Auf beiden Seiten − 6 rechnen",
                "correct": true
              },
              {
                "id": "div3",
                "label": "Sofort nur 36 durch 3 teilen",
                "correct": false
              },
              {
                "id": "add6",
                "label": "Auf beiden Seiten + 6 rechnen",
                "correct": false
              }
            ],
            "feedbackOk": {
              "normal": "Genau! Erst das feste 6-V-Modul abziehen (Rest durch 3 teilen) — und für mA → A durch 1.000 teilen.",
              "plain": "Richtig! Zuerst − 6 rechnen, dann den Rest durch 3 teilen."
            },
            "feedbackWrong": {
              "normal": "Achtung: Die 6 V stehen mit Plus daneben — welche Gegenrechnung löst + 6 zuerst auf?",
              "plain": "Schau auf das „+ 6“. Welche Rechnung hebt „+ 6“ wieder auf?"
            }
          }
        }
      },
      "obdFeedback": {
        "m2_x12": {
          "normal": "<b>OBD E02 (Stützmodul übersehen!):</b> Mach die Gegenprobe: Wenn jede der 3 x-Zellen 12 V hat, was ergibt <code>12 + 12 + 12</code> plus das feste <code>6-V</code>-Modul? Ziehe zuerst das feste Modul von 36 V ab!",
          "plain": "<b>Fehler E02:</b> Mach die Probe mit 12: <code>12 + 12 + 12 + 6</code> ist mehr als 36 V. Ziehe zuerst 6 V von 36 V ab."
        },
        "m2_x30": {
          "normal": "<b>OBD E02 (Summe statt Einzelzelle!):</b> 30 V verteilen sich auf <b>alle drei</b> x-Zellen zusammen (<code>3 · x = 30</code>). Wie viel Volt entfallen auf <b>eine</b> einzelne x-Zelle?",
          "plain": "<b>Fehler E02:</b> 30 V ist der Wert für alle 3 Zellen zusammen. Teile diese Spannung noch auf 3 gleiche Zellen auf."
        },
        "m2_wwa": {
          "normal": "<b>OBD E02 (Mehrfach-Eintrag!):</b> Du hast mehrere Zahlen eingetippt. Weil <b>x</b> innerhalb einer Gleichung eine einzige feste Variable ist, trag deine Zahl bitte einfach <b>einmal</b> ein!",
          "plain": "<b>Fehler E02:</b> Du hast mehrere Zahlen eingetragen. Schreibe den Wert für x nur <b>einmal</b> auf."
        },
        "m2_xOther": {
          "normal": "<b>OBD E02:</b> Mach die Gegenprobe an der Balken-Waage: Ergeben drei gleich große x-Blöcke plus 6 V zusammen genau 36 V?",
          "plain": "<b>Fehler E02:</b> Rechne deine Zahl 3-mal zusammen und addiere 6. Kommt genau 36 heraus?"
        },
        "m2_yNo": {
          "normal": "<b>OBD E02 (Buchstaben-Check):</b> Gute Vorsicht – aber denk an das Beispiel <code>a + b = 6</code>: <b>Gleiche</b> Buchstaben (x und x) <b>müssen</b> immer gleich sein. <b>Verschiedene</b> Buchstaben (wie a und b, z. B. 3 und 3) <b>dürfen</b> verschieden ODER zufällig gleich sein!",
          "plain": "<b>Fehler E02:</b> Beispiel <code>a + b = 6</code>: Hier darf a = 3 und b = 3 sein. Verschiedene Buchstaben dürfen denselben Wert haben – nur gleiche Buchstaben müssen gleich sein."
        },
        "m2_i250": {
          "normal": "<b>OBD E02 (Einheit noch in mA!):</b> 250 A wäre so stark wie ein Schweißgerät! Das Präfix <b>milli (m)</b> bedeutet Tausendstel (<code>1 A = 1.000 mA</code>). Rechne zuerst in Ampere um.",
          "plain": "<b>Fehler E02:</b> Das ist noch in mA. Teile den mA-Wert durch 1.000, um Ampere (A) zu bekommen."
        },
        "m2_i25": {
          "normal": "<b>OBD E02 (Stellenwert-Check!):</b> Da hast du durch 100 geteilt – das „m“ (milli) bedeutet aber Tausendstel (durch <b>1.000</b> teilen).",
          "plain": "<b>Fehler E02:</b> Du hast durch 100 geteilt. Für mA nach A musst du durch <b>1.000</b> teilen."
        },
        "m2_i0025": {
          "normal": "<b>OBD E02 (Eine Null zu viel!):</b> Prüfe rückwärts: <code>0,025 · 1.000</code> ergibt nur <code>25 mA</code> – da fehlt noch ein Faktor 10! Schieb das Komma eine Stelle nach rechts.",
          "plain": "<b>Fehler E02:</b> Rückwärtsprobe: <code>0,025 · 1.000 = 25 mA</code>. Das ist 10-mal zu klein. Verschiebe das Komma eine Stelle nach rechts."
        },
        "m2_iHuge": {
          "normal": "<b>OBD E02 (Richtung vertauscht!):</b> Von der kleinen Einheit (mA) zur größeren Einheit (A) wird die Zahl kleiner – also <b>teilen</b> durch 1.000, nicht malnehmen!",
          "plain": "<b>Fehler E02:</b> Du hast mit 1.000 malgenommen. Von mA nach A musst du durch 1.000 teilen."
        },
        "m2_iPending": {
          "normal": "<b>OBD E02:</b> Trage zuerst den umgerechneten Stromwert in Ampere (A) ein.",
          "plain": "<b>Fehler E02:</b> Trage zuerst den umgerechneten Stromwert in Ampere (A) ein."
        },
        "m2_i25_ten": {
          "normal": "<b>OBD E02 (Stellenwert-Check!):</b> Da hast du durch 10 geteilt – das „m“ (milli) bedeutet aber Tausendstel (<code>: 1.000</code>). Mach die Gegenprobe mit <code>· 1.000</code>!",
          "plain": "<b>Fehler E02:</b> Du hast durch 10 geteilt. Für <code>mA → A</code> musst du durch <b>1.000</b> teilen. Prüfe rückwärts mit <code>· 1.000</code>."
        },
        "m2_iOther": {
          "normal": "<b>OBD E02:</b> Schau noch einmal auf den Strom-Aufkleber und rechne mit der Regel <code>mA → A</code> (<code>: 1.000</code>). Prüfe deinen Wert danach rückwärts mit der Gegenprobe (<code>· 1.000</code>).",
          "plain": "<b>Fehler E02:</b> Lies den Wert auf dem Strom-Aufkleber ab, rechne mit <code>mA → A</code> (<code>: 1.000</code>) und prüfe rückwärts mit <code>· 1.000</code>."
        }
      },
      "hints": [
        "Prüfe zuerst: Warum sind drei verschiedene Werte für denselben Buchstaben x verboten, obwohl die Summe stimmt? Und achte beim Strom auf das Präfix milli (= 1/1000).",
        "Trenne zuerst den festen Spannungsanteil von den gleichen Unbekannten, bevor du aufteilst. Achte beim Strom auf das Präfix milli (= Tausendstel).",
        "Ähnliches Beispiel: Bei a + a + a + 5 = 20 ziehst du erst 5 ab (3a = 15) und teilst durch 3 (a = 5). Ein anderer Buchstabe b darf trotzdem auch 5 sein! Und 400 mA sind 400 : 1.000 = 0,4 A."
      ],
      "hintsPlain": [
        "Ein gleicher Buchstabe x darf nur eine einzige Zahl haben. Bei mA musst du erst in Ampere (A) umrechnen.",
        "Trenne zuerst den festen Anteil von den 3 gleichen x-Teilen. Denke beim Strom an milli (= Tausendstel).",
        "Anderes Beispiel: a + a + a + 5 = 20. Erst 20 − 5 = 15, dann 15 : 3 = 5. Also ist a = 5. Und 400 mA = 0,4 A."
      ],
      "successDialog": {
        "speaker": "emilio",
        "normal": "Endlich zieht die Batterie sauber den Berg hoch! <b>x = 10 V</b> und <b>I<sub>bal</sub> = 0,25 A</b> stehen. Klemmbrett ergänzt: <b>K2 = 10</b> – hoffentlich war’s das jetzt!",
        "plain": "Richtig! <b>x = 10 V</b>, y darf 10 V sein und <b>I<sub>bal</sub> = 0,25 A</b>. Auf deinem Notizzettel steht jetzt <b>K2 = 10</b>."
      },
      "metaNoteLabel": "K2 = 10 (Zellspannung)"
    },
    "M.3": {
      "id": "M.3",
      "sectorIndex": 3,
      "tag": {
        "normal": "Sektor 3 (1.500 m) · Brems- & Sensorkabel-Skript",
        "plain": "Modul M.3 (1.500 m) · Klammern & Minuszeichen"
      },
      "title": {
        "normal": "Kevins Klammerterm reparieren",
        "plain": "Zwei Fehler im Term finden und korrigieren"
      },
      "glossaryTerms": [
        "distributivgesetz",
        "minusklammer",
        "gek"
      ],
      "clues": [
        {
          "id": "m3_manual",
          "img": "ecu_m3_platine",
          "aspect": "4 / 3",
          "label": {
            "normal": "Original-Werkstatthandbuch",
            "plain": "Hinweis 1: Werkstatthandbuch"
          },
          "foundBadge": "✓ Angesehen",
          "text": {
            "normal": "Schau im Zoom auf die linke Seite des aufgeschlagenen Werkstatthandbuchs: Oben an der Skizze steht Emilios gemessenes Rahmenmaß <b>a</b>, unten im Kasten die originale Sensorkabel-Formel <b>L(a)</b>.",
            "plain": "Schau links im Bild auf das aufgeschlagene Handbuch. Oben liest du Emilios Rahmenmaß <b>a</b> ab, unten die richtige Formel <b>L(a)</b>."
          },
          "zoom": {
            "views": [
              {
                "id": "page",
                "label": "Seite 42",
                "cx": 31.0,
                "cy": 61.0,
                "scale": 1.35,
                "boxes": [
                  {
                    "left": 24.5,
                    "top": 38.5,
                    "width": 17.5,
                    "height": 18.0,
                    "tag": "Rahmenmaß"
                  },
                  {
                    "left": 13.2,
                    "top": 65.5,
                    "width": 37.0,
                    "height": 20.5,
                    "tag": "Handbuch-Formel"
                  }
                ]
              },
              {
                "id": "formula",
                "label": "Handbuch-Formel",
                "cx": 31.7,
                "cy": 75.8,
                "scale": 2.05,
                "boxes": [
                  {
                    "left": 13.2,
                    "top": 65.5,
                    "width": 37.0,
                    "height": 20.5,
                    "tag": "Handbuch-Formel"
                  }
                ]
              }
            ]
          }
        },
        {
          "id": "m3_script",
          "img": "ecu_m3_platine",
          "aspect": "4 / 3",
          "label": {
            "normal": "Kevins ECU-Code-Ausdruck",
            "plain": "Hinweis 2: Kevins Ausdruck"
          },
          "foundBadge": "✓ Angesehen",
          "text": {
            "normal": "Zoome rechts auf das dunkle ECU-Display und den angeklebten Zettel darunter: Dort siehst du genau, wie Kevin die Klammern aufgelöst hat und welcher kurze Term aktuell in der ECU steht.",
            "plain": "Schau rechts auf das ECU-Display und den Notizzettel. Dort steht Kevins fehlerhafte Rechnung."
          },
          "zoom": {
            "views": [
              {
                "id": "both",
                "label": "LCD & Zettel",
                "cx": 74.5,
                "cy": 64.5,
                "scale": 1.65,
                "boxes": [
                  {
                    "left": 59.8,
                    "top": 40.0,
                    "width": 30.2,
                    "height": 22.8,
                    "tag": "ECU-Display"
                  },
                  {
                    "left": 66.8,
                    "top": 64.2,
                    "width": 19.6,
                    "height": 25.5,
                    "tag": "Kevins Zettel"
                  }
                ]
              },
              {
                "id": "lcd",
                "label": "ECU-Display",
                "cx": 74.9,
                "cy": 51.4,
                "scale": 2.25,
                "boxes": [
                  {
                    "left": 59.8,
                    "top": 40.0,
                    "width": 30.2,
                    "height": 22.8,
                    "tag": "ECU-Display"
                  }
                ]
              },
              {
                "id": "note",
                "label": "Kevins Zettel",
                "cx": 76.6,
                "cy": 77.0,
                "scale": 2.2,
                "boxes": [
                  {
                    "left": 66.8,
                    "top": 64.2,
                    "width": 19.6,
                    "height": 25.5,
                    "tag": "Kevins Zettel"
                  }
                ]
              }
            ]
          }
        }
      ],
      "prompt": {
        "normal": "Repariere Kevins Klammer-Skript: <b>(1)</b> Die <b>2 falschen Bausteine</b> markieren → <b>(2)</b> Kurzform <code>[__]·a [+ / −] [__]</code> bauen → <b>(3)</b> Kabellänge <b>L(a)</b> für Emilios gemessenes Rahmenmaß <b>a</b> (siehe Handbuch-Skizze) berechnen.",
        "plain": "<b>(1)</b> 2 falsche Teile anklicken → <b>(2)</b> Kurzform <code>[__]·a [+ / −] [__]</code> bauen → <b>(3)</b> Kabellänge für Emilios gemessenes Rahmenmaß <b>a</b> (siehe Handbuch-Skizze) ausrechnen."
      },
      "step3LockedUntilStep2Solved": true,
      "termBuilder": {
        "signOptions": [
          "+",
          "-"
        ],
        "defaultSign": "+"
      },
      "spotChips": [
        {
          "id": "c1",
          "text": "3a",
          "wrong": false
        },
        {
          "id": "c2",
          "text": "+ 2",
          "wrong": true,
          "reasonAfterSolve": "Distributivgesetz: 3 · 2 = + 6 (nicht + 2)!"
        },
        {
          "id": "c3",
          "text": "− a",
          "wrong": false
        },
        {
          "id": "c4",
          "text": "− 4",
          "wrong": true,
          "reasonAfterSolve": "Minus-Klammer: − (− 4) = + 4 (nicht − 4)!"
        }
      ],
      "expected": {
        "coefA": 2,
        "sign": "+",
        "constAbs": 10,
        "constVal": 10,
        "lengthAt5": 20
      },
      "paths": {
        "probier": {
          "tabLabel": {
            "normal": "Live-Einsetz-Tester",
            "plain": "Weg 1: Zahl einsetzen & testen"
          },
          "instruction": {
            "normal": "Starte mit einer neutralen Probezahl für <b>a</b> (z. B. 2, 4 oder 10) und prüfe live, ob dein Term und <code>3·(a+2) − (a−4)</code> denselben Wert liefern!",
            "plain": "Teste deinen Term mit einer eigenen Zahl für <b>a</b> (z. B. 2 oder 4). Stimmen beide Ergebnisse überein?"
          },
          "selfCheckBtnLabel": {
            "normal": "Gleichwertigkeit testen",
            "plain": "Ergebnisse vergleichen"
          }
        },
        "struktur": {
          "tabLabel": {
            "normal": "Klammer-Regel-Hilfe",
            "plain": "Weg 2: Klammer-Regeln Schritt für Schritt"
          },
          "steps": [
            {
              "lbl": "Regel 1 (Distributivgesetz)",
              "math": "Faktor vor der 1. Klammer mit BEIDEN Teilen darin multiplizieren."
            },
            {
              "lbl": "Regel 2 (Minus-Klammer)",
              "math": "Minus vor der 2. Klammer dreht JEDES Vorzeichen darin um."
            },
            {
              "lbl": "Regel 3 (Zusammenfassen)",
              "math": "Alle a-Terme zusammenfassen und alle reinen Zahlen zusammenfassen."
            }
          ],
          "checkQ": {
            "q": {
              "normal": "Kurz-Check: Was passiert beim Auflösen der Minus-Klammer „… − (a − 4)“ mit dem „− 4“?",
              "plain": "Kurz-Check: Was wird aus „− 4“ in der Minus-Klammer „− (a − 4)“?"
            },
            "choices": [
              {
                "id": "plus4",
                "label": "Es dreht sich zu + 4 um",
                "correct": true
              },
              {
                "id": "minus4",
                "label": "Es bleibt bei − 4",
                "correct": false
              },
              {
                "id": "zero",
                "label": "Es fällt komplett weg",
                "correct": false
              }
            ],
            "feedbackOk": {
              "normal": "Genau! Minus vor der Klammer dreht jedes Vorzeichen darin um — und vorne nicht vergessen: 3 mit beiden Summanden malnehmen!",
              "plain": "Richtig! Das Minus vor der Klammer dreht „− 4“ zu „+ 4“ um."
            },
            "feedbackWrong": {
              "normal": "Denk an die Regel: Ein Minus vor der Klammer wirkt wie „× (−1)“ und dreht jedes Vorzeichen darin um.",
              "plain": "Ein Minus vor der Klammer dreht alle Vorzeichen darin um. Probier es nochmal!"
            }
          }
        }
      },
      "obdFeedback": {
        "m3_spotWrong": {
          "normal": "<b>OBD E03 (Noch nicht die 2 faulen Chips!):</b> Geh jede Klammer einzeln durch: Wurde in der 1. Klammer wirklich jeder Teil mit 3 malgenommen? Und was macht das Minus vor der 2. Klammer mit jedem Vorzeichen darin?",
          "plain": "<b>Fehler E03:</b> Das ist noch nicht das richtige Paar. Prüfe alle 4 Bausteine einzeln mit dem Distributivgesetz (1. Klammer) und der Minus-Klammer-Regel (2. Klammer)."
        },
        "m3_2a_m2": {
          "normal": "<b>OBD E03 (Beide Klammer-Fallen!):</b> Das entspricht noch Kevins altem Term! Prüfe im Live-Einsetz-Tester mit einer eigenen Probezahl (z. B. <b>a = 3</b>): Liefert dein Term dasselbe Ergebnis wie der Originalterm? Prüfe beide Klammern genau!",
          "plain": "<b>Fehler E03:</b> Teste deinen Term im Einsetz-Tester (z. B. mit <b>a = 3</b>). Das Ergebnis passt nicht zum Originalterm. Überprüfe beide Klammern."
        },
        "m3_2a_p2": {
          "normal": "<b>OBD E03 (Erste Klammer top, zweite Klammer hakt!):</b> Die erste Klammer hast du sauber ausmultipliziert! Schau jetzt auf das Minus direkt vor der zweiten Klammer: Was passiert mit einem Minuszeichen innerhalb einer Minus-Klammer? Prüfe danach mit dem Einsetz-Tester.",
          "plain": "<b>Fehler E03:</b> Die erste Klammer stimmt schon. Prüfe jetzt das Minus vor der zweiten Klammer: Ein Minus vor der Klammer dreht jedes Vorzeichen darin um."
        },
        "m3_2a_p6": {
          "normal": "<b>OBD E03 (Minus-Klammer top, erste Klammer hakt!):</b> Die Vorzeichen der zweiten Klammer sitzen! Schau jetzt auf den Faktor vor der ersten Klammer: Wurde wirklich jeder Summand in der Klammer multipliziert?",
          "plain": "<b>Fehler E03:</b> Die zweite Klammer stimmt schon. Prüfe jetzt die erste Klammer: Wurde auch die zweite Zahl in der Klammer mit 3 malgenommen?"
        },
        "m3_4a_p10": {
          "normal": "<b>OBD E03 (Vorzeichen bei den a-Termen!):</b> Dein Zahlenanteil hinten passt schon! Schau dir vorne nochmal das Zeichen direkt vor der zweiten Klammer an – werden die beiden a-Teile addiert oder subtrahiert?",
          "plain": "<b>Fehler E03:</b> Die Zahl hinten stimmt schon. Schau aber vorne auf das Minus vor der zweiten Klammer: Werden die a-Teile addiert oder subtrahiert?"
        },
        "m3_termOther": {
          "normal": "<b>OBD E03:</b> Teste deinen Term im Live-Einsetz-Tester mit zwei eigenen Probezahlen (z. B. <b>a = 1</b> und <b>a = 4</b>): Stimmen dein Term und der Originalterm jedes Mal überein?",
          "plain": "<b>Fehler E03:</b> Vergleiche deinen Term im Einsetz-Tester mit dem Originalterm (z. B. für <b>a = 1</b> und <b>a = 4</b>)."
        },
        "m3_gek35": {
          "normal": "<b>OBD E03 (Kleb-Falle bei Zahl + Variable!):</b> Achtung – zwischen Zahl und Buchstabe steht ein unsichtbares <b>Malzeichen</b> (Beispiel: <code>3x</code> bei <code>x = 4</code> ist <code>3 · 4 = 12</code>, nicht <code>34</code>!). Prüfe dein Einsetzen für das <b>Rahmenmaß a aus dem Handbuch</b> nochmal.",
          "plain": "<b>Fehler E03:</b> Zwischen Zahl und Buchstabe steht immer ein <b>Malzeichen</b> (Beispiel: <code>3x</code> für <code>x = 4</code> ist <code>3 · 4 = 12</code>, nicht <code>34</code>). Rechne nochmal mit dem <b>Rahmenmaß a aus dem Handbuch</b>."
        },
        "m3_lenShort": {
          "normal": "<b>OBD E03:</b> Prüfe deinen Rechenweg: Hast du das Rahmenmaß <b>a</b> aus der Handbuch-Skizze wirklich in deinen <b>korrigierten</b> Term aus Schritt 2 eingesetzt und Punkt-vor-Strich beachtet?",
          "plain": "<b>Fehler E03:</b> Setze das Rahmenmaß <b>a</b> aus der Handbuch-Skizze in deinen richtigen Term aus Schritt 2 ein. Rechne erst Mal, dann Plus."
        },
        "m3_lenOther": {
          "normal": "<b>OBD E03:</b> Kontrolliere Schritt für Schritt: Erst den Faktor mit dem <b>Rahmenmaß a aus dem Handbuch</b> multiplizieren, dann die hintere Zahl addieren – und vergleiche zur Sicherheit mit dem Originalterm!",
          "plain": "<b>Fehler E03:</b> Rechne in deinem Term aus Schritt 2 zuerst die Mal-Aufgabe mit dem <b>Rahmenmaß a aus dem Handbuch</b> und addiere danach die hintere Zahl."
        }
      },
      "hints": [
        "Löse beide Klammern getrennt voneinander auf und kontrolliere dein Zwischenergebnis sofort mit einer einfachen Probezahl im Originalterm.",
        "Zwei Regeln greifen hier zusammen: (1) Faktor vor der Klammer mit jedem Summanden darin malnehmen. (2) Minus vor der Klammer dreht jedes Vorzeichen darin um. Danach a-Teile und Zahlen getrennt zusammenfassen.",
        "Ähnliches Beispiel: 2 · (x + 3) − (x − 5) = 2x + 6 − x + 5 = x + 11. Probe für x = 2: Original 2 · 5 − (−3) = 13; Kurzform 2 + 11 = 13 ✓. Und 2x heißt immer 2 · x!"
      ],
      "hintsPlain": [
        "Löse erst die erste Klammer und dann die zweite Klammer auf. Prüfe deinen Term mit einer eigenen Zahl im Einsetz-Tester.",
        "1. Regel: Zahl vor der Klammer mit beiden Teilen darin malnehmen. 2. Regel: Minus vor der Klammer dreht alle Vorzeichen darin um. Dann sortieren.",
        "Anderes Beispiel: 2 · (x + 3) − (x − 5) = 2x + 6 − x + 5 = x + 11. Test mit x = 2: 2 · 5 − (−3) = 13 und 2 + 11 = 13."
      ],
      "successDialog": {
        "speaker": "ronnie",
        "normal": "Sauber rausoperiert! Aus Kevins Stummel-Skript wurde <b>2a + 10</b> – macht bei a = 5 genau <b>20 cm</b> Kabel. Ich schreib noch <b>K3 = 20</b> aufs Klemmbrett – sieht endlich nach freier Fahrt aus!",
        "plain": "Richtig! Der richtige Term ist <b>2a + 10</b>. Für a = 5 sind das <b>20 cm</b>. Auf deinem Notizzettel steht jetzt <b>K3 = 20</b>."
      },
      "metaNoteLabel": "K3 = 20 (Kabellänge)"
    },
    "M.4": {
      "id": "M.4",
      "sectorIndex": 4,
      "tag": {
        "normal": "Sektor 4 (2.000 m) · Formelfamilie & Meister-Sperre",
        "plain": "Modul M.4 (2.000 m) · PIN, Formelfamilie & Regler"
      },
      "title": {
        "normal": "Meister-Sperre vor dem Abnahme-Tor",
        "plain": "Das letzte Schloss knacken"
      },
      "glossaryTerms": [
        "aequivalenz",
        "veraenderliche"
      ],
      "clues": [
        {
          "id": "m4_notes",
          "img": "ecu_m4_matrix",
          "aspect": "4 / 3",
          "label": {
            "normal": "Werkstatt-Klemmbrett (K1–K3)",
            "plain": "Hinweis 1: Deine 3 Notizzettel"
          },
          "foundBadge": "✓ Angesehen",
          "text": {
            "normal": "Auf dem beleuchteten ECU-Lock blinken 3 leere Felder: <code>[ K1 ] − [ K2 ] − [ K3 ]</code>. Oben am Klemmbrett hängen genau deine 3 gesammelten Kennwerte aus Sektor 1, Sektor 2 und Sektor 3 – einfach in der richtigen Reihenfolge eintippen!",
            "plain": "Das Schloss braucht deine 3 bisherigen Ergebnisse aus Sektor 1 (K1), Sektor 2 (K2) und Sektor 3 (K3). Sie stehen oben auf deinen Notizzetteln."
          },
          "zoom": {
            "views": [
              {
                "id": "pin",
                "label": "ECU-Display",
                "cx": 35.2,
                "cy": 26.5,
                "scale": 1.95,
                "boxes": [
                  {
                    "left": 14.5,
                    "top": 10.5,
                    "width": 41.5,
                    "height": 32.0,
                    "tag": "ECU-Display"
                  }
                ]
              }
            ]
          }
        },
        {
          "id": "m4_cards",
          "img": "ecu_m4_matrix",
          "aspect": "4 / 3",
          "label": {
            "normal": "Prüfstand-Formelbuch & Lastregler",
            "plain": "Hinweis 2: Formeln & Testzahlen"
          },
          "foundBadge": "✓ Angesehen",
          "text": {
            "normal": "Zwischen Display und Formelkarten klebt oben ein gelber Test-Zettel von Ronnie. Zoome heran, um das Dreierpack-Testbeispiel abzulesen, mit dem du die 6 Formelkarten prüfen kannst.",
            "plain": "Schau im Zoom auf den kleinen gelben Test-Zettel oben in der Mitte. Dort stehen die Testzahlen für die 6 Formelkarten."
          },
          "zoom": {
            "views": [
              {
                "id": "all",
                "label": "Zettel & 6 Karten",
                "cx": 52.0,
                "cy": 60.5,
                "scale": 1.15,
                "boxes": [
                  {
                    "left": 47.6,
                    "top": 26.2,
                    "width": 18.6,
                    "height": 23.2,
                    "tag": "Test-Zettel"
                  },
                  {
                    "left": 10.2,
                    "top": 49.6,
                    "width": 84.5,
                    "height": 45.8,
                    "tag": "6 Formelkarten"
                  }
                ]
              },
              {
                "id": "test",
                "label": "Test-Zettel",
                "cx": 56.9,
                "cy": 37.8,
                "scale": 2.35,
                "boxes": [
                  {
                    "left": 47.6,
                    "top": 26.2,
                    "width": 18.6,
                    "height": 23.2,
                    "tag": "Test-Zettel"
                  }
                ]
              }
            ]
          }
        }
      ],
      "prompt": {
        "normal": "Knack die Meister-Sperre in 3 Stufen: <b>(a)</b> 3er-Code vom Klemmbrett → <b>(b)</b> die <b>3 äquivalenten Formeln</b> wählen → <b>(c)</b> Verhalten am Lastregler vorhersagen.",
        "plain": "3 Schritte zum Ziel: <b>(a)</b> Code <b>K1 − K2 − K3</b> → <b>(b)</b> die <b>3 richtigen Formeln</b> wählen → <b>(c)</b> Regler-Frage beantworten."
      },
      "expected": {
        "pin": [
          4,
          10,
          20
        ],
        "correctCards": [
          "f1",
          "f2",
          "f3"
        ],
        "dynOptionId": "double"
      },
      "formulaCards": [
        {
          "id": "f1",
          "math": "P = U² / R",
          "correct": true
        },
        {
          "id": "f2",
          "math": "R = U² / P",
          "correct": true
        },
        {
          "id": "f3",
          "math": "U = √(P · R)",
          "correct": true
        },
        {
          "id": "f4",
          "math": "R = P / U²",
          "correct": false,
          "errorKey": "m4_nenner"
        },
        {
          "id": "f5",
          "math": "R = P · U²",
          "correct": false,
          "errorKey": "m4_mult"
        },
        {
          "id": "f6",
          "math": "U = P / R",
          "correct": false,
          "errorKey": "m4_nosqrt"
        }
      ],
      "dynQuestion": {
        "prompt": {
          "normal": "Am Lastregler bleibt die Akkuspannung fest bei <b>U = 36 V</b>. Der Widerstand <b>R</b> wird als Veränderliche halbiert (von <b>72 Ω</b> auf <b>36 Ω</b>). Was passiert mit der Leistung <b>P = U² / R</b>?",
          "plain": "Die Spannung bleibt <b>U = 36 V</b>. Der Widerstand <b>R</b> wird halb so groß (von <b>72 Ω</b> auf <b>36 Ω</b>). Wie ändert sich die Leistung <b>P</b>?"
        },
        "options": [
          {
            "id": "half",
            "correct": false,
            "label": {
              "normal": "Sie halbiert sich auf 9 W.",
              "plain": "Sie wird halb so groß (9 W)."
            },
            "errorKey": "m4_dynHalf"
          },
          {
            "id": "same",
            "correct": false,
            "label": {
              "normal": "Sie bleibt genau bei 18 W.",
              "plain": "Sie bleibt gleich (18 W)."
            },
            "errorKey": "m4_dynSame"
          },
          {
            "id": "double",
            "correct": true,
            "label": {
              "normal": "Sie verdoppelt sich auf 36 W.",
              "plain": "Sie wird doppelt so groß (36 W)."
            }
          },
          {
            "id": "quad",
            "correct": false,
            "label": {
              "normal": "Sie vervierfacht sich auf 72 W.",
              "plain": "Sie wird 4-mal so groß (72 W)."
            },
            "errorKey": "m4_dynQuad"
          }
        ]
      },
      "paths": {
        "probier": {
          "tabLabel": {
            "normal": "Dreifach-Zahlenprobe",
            "plain": "Weg 1: Mit Zahlen prüfen"
          },
          "instruction": {
            "normal": "Klick eine Formelkarte an: Die Prüfbox setzt <b>U = 6 V, R = 2 Ω, P = 18 W</b> links und rechts ein – vergleiche dann selbst, ob beide Seiten gleich sind!",
            "plain": "Klick eine Karte an. Die Prüfbox rechnet links und rechts mit <b>U = 6, R = 2, P = 18</b> aus. Vergleiche selbst, ob beide Seiten gleich sind."
          },
          "selfCheckBtnLabel": {
            "normal": "Karte mit U=6, R=2, P=18 testen",
            "plain": "Zahlenprobe starten"
          }
        },
        "struktur": {
          "tabLabel": {
            "normal": "Waage-Umformer",
            "plain": "Weg 2: Formel schrittweise umstellen"
          },
          "steps": [
            {
              "lbl": "Regel 1 (Nenner hochholen)",
              "math": "Steht eine Größe im Nenner, multipliziere zuerst beide Seiten mit genau dieser Größe."
            },
            {
              "lbl": "Regel 2 (Faktor lösen)",
              "math": "Stehen zwei Größen mit Mal nebeneinander, teile durch die Größe, die weg soll."
            },
            {
              "lbl": "Regel 3 (Quadrat lösen)",
              "math": "Um ein Quadrat aufzulösen, wende auf beiden Seiten die Gegenoperation (Wurzel) an."
            }
          ],
          "checkQ": {
            "q": {
              "normal": "Kurz-Check: Wenn eine gesuchte Größe unten im Bruch (Nenner) steht — wie holst du sie im ersten Schritt nach oben?",
              "plain": "Kurz-Check: Eine Größe steht unten im Bruch. Was machst du zuerst?"
            },
            "choices": [
              {
                "id": "mulDen",
                "label": "Beide Seiten mit dieser Größe malnehmen",
                "correct": true
              },
              {
                "id": "divDen",
                "label": "Beide Seiten durch diese Größe teilen",
                "correct": false
              },
              {
                "id": "subDen",
                "label": "Diese Größe auf beiden Seiten abziehen",
                "correct": false
              }
            ],
            "feedbackOk": {
              "normal": "Stark! Ein Bruchstrich bedeutet Geteilt — die Gegenrechnung „Malnehmen“ holt den Nenner sauber nach oben.",
              "plain": "Richtig! Die Gegenrechnung zu Geteilt ist Malnehmen."
            },
            "feedbackWrong": {
              "normal": "Ein Bruchstrich steht für Geteilt. Welche Rechenart macht Geteilt rückgängig?",
              "plain": "Ein Bruch ist Geteilt. Überlege: Was hebt Geteilt wieder auf?"
            }
          }
        }
      },
      "obdFeedback": {
        "m4_pinWrong": {
          "normal": "<b>OBD E04 (Code stimmt noch nicht!):</b> Schau oben auf deine 3 gesammelten Klemmbrett-Chips aus Sektor 1 (<b>K1</b>), Sektor 2 (<b>K2</b>) und Sektor 3 (<b>K3</b>) und übernimm sie in genau dieser Reihenfolge.",
          "plain": "<b>Fehler E04:</b> Lies die 3 Zahlen oben auf deinen Notizzetteln ab: erst K1, dann K2, dann K3."
        },
        "m4_nenner": {
          "normal": "<b>OBD E04 (Nenner-Falle!):</b> Eine deiner gewählten Karten scheitert an der Zahlenprobe (<code>U = 6, R = 2, P = 18</code>) – linke und rechte Seite passen dort nicht zusammen! Hol die Größe im Nenner zuerst mit der Waage-Regel nach oben.",
          "plain": "<b>Fehler E04:</b> Eine gewählte Karte passt nicht zum Zahlen-Beispiel (<code>U = 6, R = 2, P = 18</code>). Hole beim Umstellen die Größe unten im Bruch zuerst nach oben."
        },
        "m4_mult": {
          "normal": "<b>OBD E04 (Gegenoperation prüfen!):</b> Prüfe deine gewählten Karten mit dem Dreifach-Test (<code>U = 6, R = 2, P = 18</code>)! Wenn zwei Größen mit Mal verbunden sind, welche Rechenart löst diese Verbindung wieder auf?",
          "plain": "<b>Fehler E04:</b> Teste deine Karten mit <code>U = 6, R = 2, P = 18</code>. Eine Mal-Verbindung löst man durch Teilen auf."
        },
        "m4_nosqrt": {
          "normal": "<b>OBD E04 (Quadrat übersehen!):</b> Prüfe deine Karten mit dem Dreifach-Test (<code>U = 6, R = 2, P = 18</code>)! In der Ausgangsformel steht eine Größe im Quadrat – welche Umkehroperation hebt ein Quadrat wieder auf?",
          "plain": "<b>Fehler E04:</b> Teste deine Karten mit <code>U = 6, R = 2, P = 18</code>. In der Formel steht ein Quadrat – überlege, welche Rechenart ein Quadrat rückgängig macht."
        },
        "m4_cardCount": {
          "normal": "<b>OBD E04:</b> Markiere bitte exakt <b>3</b> Formelkarten, die alle dasselbe Gesetz beschreiben.",
          "plain": "<b>Fehler E04:</b> Bitte wähle genau <b>3</b> Karten aus."
        },
        "m4_dynHalf": {
          "normal": "<b>OBD E04 (Achtung Nenner!):</b> R steht unten im Bruch! Mach eine kleine Zahlen-Probe: Was passiert bei <code>100 : 10 = 10</code>, wenn du unten halbierst auf <code>100 : 5</code>? Wird das Ergebnis kleiner oder größer?",
          "plain": "<b>Fehler E04:</b> R steht unten im Bruch. Beispiel: <code>100 : 10 = 10</code>, aber <code>100 : 5 = 20</code>. Wenn die untere Zahl halb so groß wird, wird das Ergebnis größer."
        },
        "m4_dynSame": {
          "normal": "<b>OBD E04:</b> Wenn sich der Widerstand im Nenner ändert, fließt bei gleicher Spannung ein anderer Strom – die Leistung bleibt also nicht konstant!",
          "plain": "<b>Fehler E04:</b> Wenn R kleiner wird, fließt mehr Strom. Deshalb ändert sich die Leistung P."
        },
        "m4_dynQuad": {
          "normal": "<b>OBD E04 (Quadrat-Check!):</b> Eine Vervierfachung entsteht nur, wenn eine <b>quadrierte</b> Größe verdoppelt wird (wie U² in Schritt 3.3). Steht R in der Formel mit oder ohne Quadrat?",
          "plain": "<b>Fehler E04:</b> 4-mal so groß wird es nur bei einem Quadrat (wie bei U²). Schau nach: Steht bei R ein Quadrat oder nicht?"
        }
      },
      "hints": [
        "Alle 3 richtigen Formeln sind nur verschiedene Ansichten desselben Gesetzes – prüfe jede Karte einzeln mit dem Dreifach-Test U = 6, R = 2 und P = 18.",
        "Starte bei der Ausgangsformel und hole zuerst die Größe aus dem Nenner per Multiplikation nach oben. Für den Regler: Überlege an einem einfachen Bruch, was passiert, wenn der Nenner halb so groß wird.",
        "Ähnliches Beispiel: Bei a = b² / c (z. B. b = 4, c = 2, a = 8) sind c = b² / a und b = √(a · c) nur Umstellungen derselben Gleichung. Halbiert sich der Nenner c auf 1, verdoppelt sich a auf 16."
      ],
      "hintsPlain": [
        "Prüfe jede der 6 Karten mit den Testzahlen U = 6, R = 2 und P = 18.",
        "Hole zuerst die Größe unten aus dem Bruch nach oben. Beim Regler hilft ein kleines Beispiel wie 100 : 10 vs. 100 : 5.",
        "Anderes Beispiel: Bei a = b² / c (mit b = 4, c = 2, a = 8) passen auch c = b² / a und b = √(a · c). Wird c halbiert (1), verdoppelt sich a (16)."
      ],
      "successDialog": {
        "speaker": "ronnie",
        "normal": "GRÜNE FLAGGE!! 2.000 Meter ohne Mucken, alle vier ECU-Macken ausgeräuchert! Damit ist dein Scooter offiziell straßenfit – der <b>Meister-Shop</b> und der <b>07:25-Uhr-Ernstfall für morgen früh (F.1)</b> sind ab sofort frei. Respekt, Atze!",
        "plain": "Geschafft! Alle 4 Fehler im Bordcomputer sind behoben und die 2.000-Meter-Testfahrt ist bestanden. Jetzt sind der <b>Meister-Shop</b> und die <b>Schulfahrt (F.1)</b> freigeschaltet."
      }
    }
  },
  "hintsExport": {
    "M.1": [
      "Frage dich zuerst: Stehen die Buchstaben r und m für die Bauteile selbst oder für die ANZAHL der Umdrehungen? Mach eine kurze Zahlenprobe!",
      "Lege an der Handkurbel eine kleine Tabelle für r = 1, 2 und 3 an und prüfe, welche Gleichung alle drei Zeilen gleichzeitig erfüllt.",
      "Ähnliches Beispiel: Auf 1 Fahrrad (f) kommen 2 Räder (w). Bei 3 Fahrrädern hat man 6 Räder – die größere Anzahl steht allein: w = 2 · f (nicht 2 · w = f, denn sonst wären es bei f = 3 nur 1,5 Räder)."
    ],
    "M.2": [
      "Prüfe zuerst: Warum sind drei verschiedene Werte für denselben Buchstaben x verboten, obwohl die Summe stimmt? Und achte beim Strom auf das Präfix milli (= 1/1000).",
      "Trenne zuerst den festen Spannungsanteil von den gleichen Unbekannten, bevor du aufteilst. Achte beim Strom auf das Präfix milli (= Tausendstel).",
      "Ähnliches Beispiel: Bei a + a + a + 5 = 20 ziehst du erst 5 ab (3a = 15) und teilst durch 3 (a = 5). Ein anderer Buchstabe b darf trotzdem auch 5 sein! Und 400 mA sind 400 : 1.000 = 0,4 A."
    ],
    "M.3": [
      "Löse beide Klammern getrennt voneinander auf und kontrolliere dein Zwischenergebnis sofort mit einer einfachen Probezahl im Originalterm.",
      "Zwei Regeln greifen hier zusammen: (1) Faktor vor der Klammer mit jedem Summanden darin malnehmen. (2) Minus vor der Klammer dreht jedes Vorzeichen darin um. Danach a-Teile und Zahlen getrennt zusammenfassen.",
      "Ähnliches Beispiel: 2 · (x + 3) − (x − 5) = 2x + 6 − x + 5 = x + 11. Probe für x = 2: Original 2 · 5 − (−3) = 13; Kurzform 2 + 11 = 13 ✓. Und 2x heißt immer 2 · x!"
    ],
    "M.4": [
      "Alle 3 richtigen Formeln sind nur verschiedene Ansichten desselben Gesetzes – prüfe jede Karte einzeln mit dem Dreifach-Test U = 6, R = 2 und P = 18.",
      "Starte bei der Ausgangsformel und hole zuerst die Größe aus dem Nenner per Multiplikation nach oben. Für den Regler: Überlege an einem einfachen Bruch, was passiert, wenn der Nenner halb so groß wird.",
      "Ähnliches Beispiel: Bei a = b² / c (z. B. b = 4, c = 2, a = 8) sind c = b² / a und b = √(a · c) nur Umstellungen derselben Gleichung. Halbiert sich der Nenner c auf 1, verdoppelt sich a auf 16."
    ]
  },
  "hintsExportPlain": {
    "M.1": [
      "r ist die Zahl der Rad-Umdrehungen. m ist die Zahl der Motor-Umdrehungen. Teste jede Gleichung mit einer echten Zahl.",
      "Drehe die Kurbel für r = 1, 2 und 3 und schreibe die Paare auf. Prüfe dann, welche Gleichung zu allen Zeilen passt.",
      "Ähnliches Beispiel: 1 Fahrrad (f) hat 2 Räder (w). Bei 3 Fahrrädern rechnet man 2 · 3 = 6 Räder. Darum gilt w = 2 · f."
    ],
    "M.2": [
      "Ein gleicher Buchstabe x darf nur eine einzige Zahl haben. Bei mA musst du erst in Ampere (A) umrechnen.",
      "Trenne zuerst den festen Anteil von den 3 gleichen x-Teilen. Denke beim Strom an milli (= Tausendstel).",
      "Ähnliches Beispiel: a + a + a + 5 = 20. Erst 20 − 5 = 15, dann 15 : 3 = 5. Also ist a = 5. Und 400 mA = 0,4 A."
    ],
    "M.3": [
      "Löse erst die erste Klammer und dann die zweite Klammer auf. Prüfe deinen Term mit einer eigenen Zahl im Einsetz-Tester.",
      "1. Regel: Zahl vor der Klammer mit beiden Teilen darin malnehmen. 2. Regel: Minus vor der Klammer dreht alle Vorzeichen darin um. Dann sortieren.",
      "Ähnliches Beispiel: 2 · (x + 3) − (x − 5) = 2x + 6 − x + 5 = x + 11. Test mit x = 2: 2 · 5 − (−3) = 13 und 2 + 11 = 13."
    ],
    "M.4": [
      "Prüfe jede der 6 Karten mit den Testzahlen U = 6, R = 2 und P = 18.",
      "Hole zuerst die Größe unten aus dem Bruch nach oben. Beim Regler hilft ein kleines Beispiel wie 100 : 10 vs. 100 : 5.",
      "Ähnliches Beispiel: Bei a = b² / c (mit b = 4, c = 2, a = 8) passen auch c = b² / a und b = √(a · c). Wird c halbiert (1), verdoppelt sich a (16)."
    ]
  },
  "testDriveAtmosphere": {
    "radioLines": {
      "start": [
        {
          "normal": "📻 Ronnie funkt: „Walkie-Talkie steht, Helm sitzt – gib ihm die Sporen, Atze!“",
          "plain": "Funkspruch: „Die Testfahrt startet. Viel Erfolg!“"
        },
        {
          "normal": "📻 Ronnie funkt: „Ich steh mit der Stoppuhr am Tor. Erstmal schauen, wie weit Kevins Murks dich lässt!“",
          "plain": "Funkspruch: „Achte darauf, an welchem Abschnitt der Roller stoppt.“"
        }
      ],
      "sectorClear": {
        "1": {
          "normal": "📻 Ronnie funkt: „WOOHOO! 500 Meter geknackt! Jetzt ab auf meine Steigungsrampe!“",
          "plain": "Funkspruch: „500 Meter geschafft! Weiter auf die Rampe.“"
        },
        "2": {
          "normal": "📻 Ronnie funkt: „Berg wie ein Brett hochgezogen! Aufpassen, im Slalom liegen Kevins Hütchen!“",
          "plain": "Funkspruch: „1.000 Meter geschafft! Jetzt kommt der Slalom.“"
        },
        "3": {
          "normal": "📻 Ronnie funkt: „Wie auf Schienen durch die Baustelle! Letzte Gerade bis zum Abnahme-Tor!“",
          "plain": "Funkspruch: „1.500 Meter geschafft! Jetzt zur Zielgeraden.“"
        }
      },
      "breakdown": {
        "M.1": {
          "normal": "📻 Ronnie funkt: „Au weia, 500 m und schon Leerlauf-Geheul! Komm rein, wir lesen OBD E01 aus!“",
          "plain": "Funkspruch: „Stopp bei 500 m (Fehler E01). Öffne die Fehlermeldung.“"
        },
        "M.2": {
          "normal": "📻 Ronnie funkt: „Schade, am Berg fehlt plötzlich Power – OBD E02 wartet auf der Box!“",
          "plain": "Funkspruch: „Stopp bei 1.000 m (Fehler E02). Öffne die Fehlermeldung.“"
        },
        "M.3": {
          "normal": "📻 Ronnie funkt: „Fast durch gewesen! Im Slalom hat’s Sensorkabel gezwickt – ab an OBD E03!“",
          "plain": "Funkspruch: „Stopp bei 1.500 m (Fehler E03). Öffne die Fehlermeldung.“"
        },
        "M.4": {
          "normal": "📻 Ronnie funkt: „Direkt am Zieltor abgeriegelt! Jetzt nur noch die Meister-Sperre (OBD E04) knacken!“",
          "plain": "Funkspruch: „Stopp direkt am Zieltor (Fehler E04). Öffne das letzte Schloss.“"
        }
      },
      "autopilotActive": {
        "normal": "📻 Ronnie funkt: „Autopilot aktiv – ich übernehme das Steuer! Schau entspannt auf die Testfahrt und die Technik.“",
        "plain": "Funkspruch: „Autopilot ist an. Du musst nichts steuern.“"
      },
      "finishWin": [
        {
          "normal": "📻 Ronnie brüllt ins Funkgerät: „JAWOLL!! 2.000 METER VOLLE LOTTE! Abnahme bestanden – Meister-Shop und der 07:25-Uhr-Ernstfall für morgen früh sind frei!“",
          "plain": "Funkspruch: „Ziel erreicht! Die 2.000-Meter-Testfahrt ist bestanden.“"
        }
      ]
    },
    "obstacles": [
      {
        "id": "oil_bucket",
        "name": "Kevins offener Öleimer",
        "icon": "🪣",
        "color": "#475569",
        "accent": "#FACC15",
        "action": "jump",
        "minSector": 1,
        "hitLine": {
          "normal": "Autsch – genau in Kevins vergessenen Öleimer gerumpelt! <b>Kein Rechenfehler!</b> Deine ECU-Werte bleiben sicher gespeichert.",
          "plain": "Du hast einen Öleimer getroffen. Das ist <b>kein Rechenfehler</b>. Deine gespeicherten Werte bleiben erhalten."
        },
        "sprite": "bilder/obs_oil_bucket.png"
      },
      {
        "id": "cone_pair",
        "name": "Lose Baustellen-Pylone",
        "icon": "🚧",
        "color": "#EA580C",
        "accent": "#FFFFFF",
        "action": "jump",
        "minSector": 1,
        "hitLine": {
          "normal": "Boing! Die Pylone fliegt halb durchs Viertel – <b>kein Rechenfehler!</b> Einfach nochmal durchstarten.",
          "plain": "Du hast eine Pylone umgefahren. Das ist <b>kein Rechenfehler</b>. Du kannst sofort wieder starten."
        },
        "sprite": "bilder/obs_cone_pair.png"
      },
      {
        "id": "puddle",
        "name": "Verdächtige Werkstatt-Pfütze",
        "icon": "💧",
        "color": "#0284C7",
        "accent": "#BAE6FD",
        "action": "jump",
        "minSector": 2,
        "hitLine": {
          "normal": "Platsch – Ronnies Hof-Pfütze hat gespritzt! <b>Kein Rechenfehler!</b> Deine Diagnose sitzt weiterhin.",
          "plain": "Du bist durch eine Pfütze gefahren. Das ist <b>kein Rechenfehler</b>. Deine Einstellungen bleiben gespeichert."
        },
        "sprite": "bilder/obs_puddle.png"
      },
      {
        "id": "cable_ramp",
        "name": "Gelbe Kabelbrücke",
        "icon": "⚡",
        "color": "#EAB308",
        "accent": "#18181B",
        "action": "jump",
        "minSector": 2,
        "hitLine": {
          "normal": "Rumpel! Zu spät über die Kabelbrücke gesprungen – <b>kein Rechenfehler!</b> Gleich nochmal durchstarten.",
          "plain": "Du bist an der Kabelbrücke hängengeblieben. Das ist <b>kein Rechenfehler</b>."
        },
        "sprite": "bilder/obs_cable_ramp.png"
      },
      {
        "id": "crate",
        "name": "Kiste „RONNIE STRONG“",
        "icon": "📦",
        "color": "#2563EB",
        "accent": "#FEF08A",
        "action": "jump",
        "minSector": 3,
        "hitLine": {
          "normal": "Klong! Die 0,49-€-Kiste hat dich erwischt – <b>kein Rechenfehler!</b> Deine ECU behält alle richtigen Zahlen.",
          "plain": "Du hast eine Kiste gestreift. Das ist <b>kein Rechenfehler</b>. Deine Zahlen bleiben gespeichert."
        },
        "sprite": "bilder/obs_crate.png"
      },
      {
        "id": "pothole",
        "name": "Fieses Schlagloch im Asphalt",
        "icon": "🕳️",
        "color": "#334155",
        "accent": "#94A3B8",
        "action": "jump",
        "minSector": 3,
        "hitLine": {
          "normal": "Holper! Das tiefe Schlagloch hinter Halle 4 hat gesessen – <b>kein Rechenfehler!</b> Gleich nochmal probieren!",
          "plain": "Du bist in ein Schlagloch gefahren. Das ist <b>kein Rechenfehler</b>. Versuche es einfach nochmal."
        },
        "sprite": "bilder/obs_pothole.png"
      }
    ],
    "collisionFooter": {
      "normal": "Hinweis: Ein Fahrfehler zieht dir weder Coins noch Aura ab. Ab 3 Fahrversuchen kannst du Ronnie (Autopilot) ans Steuer lassen.",
      "plain": "Kein Abzug von Punkten oder Coins. Nach 3 Versuchen kannst du den Autopilot nutzen."
    }
  },
  "debriefing": {
    "title": {
      "normal": "Werkstatt-Rückblick &amp; Abnahmeprotokoll",
      "plain": "Werkstatt-Rückblick (kurz)"
    },
    "intro": {
      "speaker": "ronnie",
      "normal": "Bevor ich den Abnahme-Stempel draufknall, machen echte Profis immer kurz Rückblick: Was lief heute stabil, und worauf achtest du beim nächsten echten Werkstatt-Fall zuerst? Danach spuckt mein Drucker direkt dein persönliches Merkblatt aus!",
      "plain": "Super gemacht! Überlege zum Schluss kurz: Was hast du heute gelernt und worauf willst du beim nächsten Rechnen besonders achten? Danach bekommst du dein persönliches Merkblatt."
    },
    "plusQuestion": {
      "normal": "PLUS (+) – Welche Hürden hast du heute sicher geknackt? (Mehrfachauswahl)",
      "plain": "PLUS (+) – Was kannst du heute sicher? (Du kannst mehrere Punkte wählen)"
    },
    "plusOptions": [
      {
        "id": "vao",
        "normal": "Formelzeichen & Einheiten sauber trennen (nicht nur Wörter abschreiben)",
        "plain": "Buchstaben und Einheiten klar unterscheiden"
      },
      {
        "id": "units",
        "normal": "Einheiten vor dem Rechnen umwandeln (mA→A, cm→m, mW→W)",
        "plain": "Einheiten vor dem Rechnen umrechnen"
      },
      {
        "id": "constancy",
        "normal": "Bedeutungskonstanz: Gleicher Buchstabe = gleicher Wert",
        "plain": "Gleicher Buchstabe bedeutet immer dieselbe Zahl"
      },
      {
        "id": "brackets",
        "normal": "Klammern & Vorzeichen mit einer Probezahl selbst prüfen",
        "plain": "Klammern und Minuszeichen mit einer Zahl testen"
      },
      {
        "id": "denom",
        "normal": "Nenner zuerst hochholen & Formeln als eine Familie verstehen",
        "plain": "Größe unten im Bruch zuerst nach oben holen"
      },
      {
        "id": "percent",
        "normal": "Prozent-/Reserve-Rechnungen mit Rückwärtsprobe absichern",
        "plain": "Ergebnisse am Ende mit einer Gegenprobe prüfen"
      }
    ],
    "deltaQuestion": {
      "normal": "DELTA (Δ) – Deine goldene Regel #1 für die nächste Mathe-/Technik-Aufgabe:",
      "plain": "DELTA (Δ) – Worauf achtest du beim nächsten Mal zuerst?"
    },
    "deltaOptions": [
      {
        "id": "d_units",
        "normal": "Erst alle Einheiten (mA, cm, mW) auf Grundeinheiten umrechnen, dann tippen.",
        "plain": "Ich rechne zuerst alle Einheiten um."
      },
      {
        "id": "d_probe",
        "normal": "Bei Termen und Gleichungen immer kurz eine einfache Probezahl einsetzen.",
        "plain": "Ich teste meine Gleichung immer mit einer einfachen Zahl."
      },
      {
        "id": "d_denom",
        "normal": "Bei Brüchen die gesuchte Größe immer zuerst aus dem Nenner hochholen.",
        "plain": "Ich hole gesuchte Größen zuerst aus dem Nenner."
      },
      {
        "id": "d_text",
        "normal": "Verhältnis-Sätze nie blind in Wortreihenfolge als Gleichung abschreiben.",
        "plain": "Ich schreibe Sätze nicht einfach Wort für Wort als Gleichung ab."
      }
    ],
    "deltaCustomPlaceholder": {
      "normal": "Optional: Eigener kurzer Merksatz (z. B. „Auf das Malzeichen bei 2a achten!“)",
      "plain": "Optional: Dein eigener Merksatz..."
    },
    "confidenceQuestion": {
      "normal": "Selbsteinschätzung: Wie sicher fühlst du dich jetzt beim Umstellen & Prüfen von Formeln?",
      "plain": "Wie sicher bist du jetzt beim Rechnen mit Formeln?"
    },
    "confidenceScale": [
      {
        "val": 1,
        "label": "1 · Noch unsicher"
      },
      {
        "val": 2,
        "label": "2 · Mit Tipps ok"
      },
      {
        "val": 3,
        "label": "3 · Ziemlich sicher"
      },
      {
        "val": 4,
        "label": "4 · Sehr sicher"
      }
    ],
    "saveBtn": {
      "normal": "Abnahmeprotokoll speichern & Merkblatt anzeigen",
      "plain": "Speichern und Merkblatt anzeigen"
    },
    "savedToast": "Werkstatt-Abnahmeprotokoll gespeichert! Dein persönliches Merkblatt steht bereit.",
    "cheatSheetTitle": "Dein persönliches Werkstatt-Merkblatt (4 goldene Prüfregeln)",
    "cheatSheetRules": [
      {
        "num": 1,
        "title": "Einheiten zuerst!",
        "text": "mA → A (: 1.000) · mW → W (: 1.000) · cm → m (: 100) · m/s → km/h (· 3,6)."
      },
      {
        "num": 2,
        "title": "Zahlenprobe schlägt Raten!",
        "text": "Setze eine einfache Zahl ein (z. B. 1, 2 oder 5) – bei Verhältnissen, Klammern und Formeln fliegt jeder Fehler sofort auf."
      },
      {
        "num": 3,
        "title": "Gleicher Buchstabe = gleicher Wert",
        "text": "Jedes x in einer Gleichung hat denselben Wert; verschiedene Buchstaben (x, y) dürfen aber trotzdem gleich sein."
      },
      {
        "num": 4,
        "title": "Nenner- & Klammer-Schutz",
        "text": "Gesuchte Größe im Nenner zuerst mit Mal hochholen; bei Klammern jeden Summanden malnehmen und bei Minus-Klammern alle Vorzeichen umdrehen."
      }
    ]
  },
  "challenges": {
    "drawerTitle": "Werkstatt-Challenges (6/6 für 100 %)",
    "drawerIntro": {
      "normal": "Alle 6 Challenges zusammen bringen <b>120 Extra-Coins</b> – und sind alle ohne fiesen Zeitdruck machbar (Minigames zählen über beliebig viele Runden zusammen!).",
      "plain": "Diese 6 Extra-Aufgaben bringen zusammen <b>120 Coins</b>. Bei den Minispielen werden alle Runden zusammengezählt."
    },
    "list": [
      {
        "id": "C1",
        "title": "Farbcode-Meister",
        "coins": 20,
        "aura": 40,
        "type": "item",
        "requiredItem": "wagen",
        "icon": "trophy",
        "desc": {
          "normal": "Stelle am Widerstands-Farbcode-Dekoder im Goldenen Werkzeugwagen exakt <b>60 Ω</b> (Scheinwerfer aus Kap. 1) ODER <b>72 Ω</b> (Entladewiderstand aus Kap. 3) ein und klicke auf „Widerstand prüfen“.",
          "plain": "Öffne den Goldenen Werkzeugwagen und stelle am Farbcode-Dekoder genau <b>60 Ω</b> oder <b>72 Ω</b> ein."
        },
        "acceptedOhms": [
          60,
          72
        ],
        "rejectedDefaultOhm": 1000,
        "checkButtonLabel": "Widerstand für Challenge C1 prüfen",
        "feedbackDefault": "1 kΩ ist der Start-Standardwert des Dekoders! Dreh die Farbringe auf 60 Ω (Kap. 1) oder 72 Ω (Kap. 3).",
        "feedbackWrong": "Aktuell eingestellt: {val}. Gesucht sind exakt 60 Ω (Scheinwerfer) oder 72 Ω (Booster-Entladewiderstand) – denk an Ring 3 als Multiplikator (×1 Ω)!",
        "feedbackOk": "Volltreffer! Exakt {val} sauber per Farbring dekodiert – +20 Coins für Challenge C1!"
      },
      {
        "id": "C2",
        "title": "Prüfstand-Kalibrierer",
        "coins": 20,
        "aura": 40,
        "type": "free",
        "requiredItem": null,
        "icon": "scope",
        "desc": {
          "normal": "Meistere erst die 3 Sicherheitsregeln (DIN VDE 0105-100) am Hauptschalter links an der Wand und kalibriere danach das Goldene Multimeter am Oszilloskop (alle 3 Runden auf 36,0 V treffen).",
          "plain": "Löse das Hauptschalter-Rätsel links an der Wand. Triff danach am Oszilloskop alle 3 Runden."
        }
      },
      {
        "id": "C3",
        "title": "Fehler-Detektiv",
        "coins": 25,
        "aura": 40,
        "type": "free",
        "requiredItem": null,
        "icon": "clip",
        "desc": {
          "normal": "Öffne Kevins rote Geheimakte links an der Garagenwand und entlarve alle 4 typischen Rechenfehler.",
          "plain": "Öffne Kevins rote Akte an der Wand und löse alle 4 Fehler-Checks."
        }
      },
      {
        "id": "C4",
        "title": "Kühlschrank-Detektiv",
        "coins": 15,
        "aura": 30,
        "type": "item",
        "requiredItem": "fridge",
        "icon": "fridge",
        "desc": {
          "normal": "Untersuche im Mini-Kühlschrank sowohl das Dienstags-Pausenbrot als auch Kevins geheimen Zettel und entlarve per Kurz-Check, welcher Fehler auf dem Zettel steckt.",
          "plain": "Schau dir im Mini-Kühlschrank das Pausenbrot und Kevins Zettel an. Wähle dann aus, welchen Fehler Kevin auf dem Zettel gemacht hat."
        },
        "fridgeQuestion": {
          "prompt": {
            "normal": "Spurensuche am Zettel: Warum ist der Scheinwerfer laut Kevins Notiz abgeraucht?",
            "plain": "Welcher Fehler steckt auf Kevins Zettel?"
          },
          "options": [
            {
              "id": "a",
              "correct": true,
              "label": "Er hat 300 mA nicht in 0,3 A umgerechnet, sondern direkt durch 300 geteilt."
            },
            {
              "id": "b",
              "correct": false,
              "label": "Er hat 12 V und 3 V addiert statt subtrahiert."
            },
            {
              "id": "c",
              "correct": false,
              "label": "Er hat das Gleichheitszeichen weggelassen."
            }
          ],
          "feedbackWrong": "Schau nochmal auf Kevins Rechnung auf dem Zettel: Welche Einheit steht hinter den 300?",
          "feedbackOk": "Emilio: „Aha! Kevin hat bei 300 mA einfach durch 300 geteilt – Faktor 1.000 daneben! +15 Coins für Challenge C4!“"
        }
      },
      {
        "id": "C5",
        "title": "10er-Schlüssel-Sammler",
        "coins": 20,
        "aura": 35,
        "type": "item",
        "requiredItem": "tools",
        "icon": "wrench",
        "cumulativeTarget": 12,
        "desc": {
          "normal": "Finde im Minispiel an der Werkzeugwand insgesamt <b>12× den 10er-Schlüssel</b> – alle gespielten Runden werden fair zusammengezählt!",
          "plain": "Klicke im Werkzeugwand-Minispiel insgesamt <b>12-mal den 10er-Schlüssel</b> an (über beliebig viele Runden)."
        }
      },
      {
        "id": "C6",
        "title": "Meister-Radar-Tarnprofi",
        "coins": 20,
        "aura": 35,
        "type": "item",
        "requiredItem": "radar",
        "icon": "radar",
        "cumulativeTarget": 100,
        "desc": {
          "normal": "Sammle im Meister-Radar-Minispiel insgesamt <b>100 Tarn-Punkte</b> – über beliebig viele Runden hinweg!",
          "plain": "Sammle im Meister-Radar-Spiel insgesamt <b>100 Punkte</b> (alle Runden zählen zusammen)."
        }
      }
    ]
  },
  "shopAndFinale": {
    "tier1Header": "Bereich 1 · Werkstatt-Basics (sofort kaufbar · 200 Coins)",
    "tier2Header": "Bereich 2 · Meister-Ausrüstung & Minigames (600 Coins)",
    "tier2LockedBanner": {
      "normal": "🔒 Meister-Shop noch gesperrt! Bestehe zuerst die <b>Probefahrt / ECU-Test</b> hinter Halle 4.",
      "plain": "🔒 Dieser Shop-Bereich wird frei, sobald du die <b>Probefahrt hinter Halle 4</b> bestanden hast."
    },
    "plate67LockedReason": {
      "normal": "🔒 Krönendes Final-Item: Erst kaufbar, wenn alle 11 anderen Werkstatt-Items in Halle 4 stehen!",
      "plain": "🔒 Erst kaufbar, wenn du die anderen 11 Gegenstände gekauft hast."
    },
    "rr67PremiumPopup": {
      "title": "🏆 GEHEIME RR-67 MEISTER-PRÄMIE FREIGESCHALTET!",
      "speaker": "ronnie",
      "normal": "Alle 23 Aufgaben, alle 6 Challenges und alle 12/12 Werkstatt-Teile bezahlt – Konto exakt auf 0! Weil du 100 % abgeliefert hast, leg ich dir noch meine geheime <b>RR-67 Meister-Prämie (+67 Coins)</b> bar auf die Werkbank. Six-Seven-Legende!!",
      "plain": "100 % erreicht! Du hast alle Aufgaben, alle 6 Challenges und alle 12 Gegenstände geschafft. Als Belohnung schenkt dir Onkel Ronnie die <b>RR-67 Prämie (+67 Coins)</b>!"
    },
    "polaroidBack1998": {
      "heading": "Ronnies Notiz (1998):",
      "body": "„Wer alle <b>800 Werkstatt-Coins</b> (alle Aufgaben &amp; 6 Challenges) holt und alle <b>12 Teile</b> in Halle 4 aufstellt, schaltet meine geheime <b>RR-67-Prämie (+67 Rest-Coins)</b> frei – das alte Geheimnis von <code>RR-67</code>!“"
    }
  }
};
