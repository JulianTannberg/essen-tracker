# Essen-Tracker – Technischer Projektstand

Stand: 03.12.2026. Diese Datei ist die öffentliche technische Dokumentation. Persönliche Ernährungsprofile, Gesundheitsdaten, Einkaufs- und Vorratsbestände, Bewertungen und private Planungsdetails gehören nicht in dieses Repository. Die private Projektdokumentation wird getrennt verwaltet.

## Architektur und nachgewiesener Stand
- Web-App/PWA im Repository `JulianTannberg/essen-tracker`.
- `index.html`: Hauptanwendung; bestehendes Essens- und Beschwerdetagebuch und dessen Daten erhalten.
- `kueche.html`: Küchenplaner; der lokale Speicherschlüssel `essenTracker.kitchen.v1` ist im aktuellen Quelltext vorhanden.
- `kitchen-block-library-v84.js`, `kitchen-block-library-v85.js`, `kitchen-recipe-pack-v98.js` und `rezeptkarte.html` sind im Repository vorhanden. Dateiversionen sind keine verifizierte Gesamtversion; aktive Einbindung und Laufzeitverhalten vor Änderungen prüfen.
- `sw.js`: Service Worker; Cache- und Offline-Verhalten bei Änderungen berücksichtigen.
- Historisch dokumentierter Funktionsumfang v75: Wochenplan mit drei Personenstatus, Bausteine, Einkaufsübersicht, Suche und Favoriten, Kochbuch mit Bewertungen und Kochhäufigkeit, eigene lokale Bilder, JSON-Import/Export der Textdaten. Aktueller Laufzeitstand noch nicht vollständig getestet.

## Fachliches Ziel und geplante Erweiterungen (nicht als implementiert bestätigt)
1. Wochenplanung vor dem Einkauf mit flexibel kombinierbaren Grundgerichten, individuellen Varianten, Vorräten, Angeboten und geplanten Verbrauchsfristen.
2. Bearbeitbare lokale Ernährungsprofile: Ernährungsweise, Vorlieben, Abneigungen und Unverträglichkeiten getrennt; Rezeptfilter und Varianten, ohne vorhandene Familienrezepte zu löschen.
3. Einfache Rezeptkarten mit Lebensmittelbausteinen, Mengen, Portionen, Garzeiten, Gerätewahl und Quellen. Airfryer, Thermomix, Drucktopf, Herd, Pfanne und weitere Geräte unterstützen. Neutrale eigene Rezeptvarianten erstellen; externe Quellen (z. B. Rezeptwelt, Cookidoo, REWE, Chefkoch) verlinken, Nutzungsrechte respektieren.
4. Einkaufsstatus offen / gekauft / gestrichen. Direkt beim Kauf produktspezifische Abfragen für Lagerort und Datumsangaben; feste Lagerorte und geschätzte Planungsfristen ohne unnötige Eingabe. Übernahme rückgängig machbar und gegen Duplikate geschützt.
5. Vorratsübersichten nach Lagerort; getrennte Packungen, grobe Restmengen, Kauf-/Öffnungs-/Einfrierdatum, nachträgliches Einfrieren, Auftauen, Verbrauch und Entsorgung.
6. Verbrauchsdatum, MHD und geschätzte Planungsfrist klar unterscheiden; fachlich geprüfte Regeln verwenden. Schätzungen sind keine Lebensmittelsicherheitsgarantie; keine unbekannten Daten erfinden.
7. Kamera-OCR als optionale lokale Eingabehilfe untersuchen; erkannte Datumsart und Datum stets bestätigen lassen. Manuelle Alternative, unsichere Erkennung, Kamera-Berechtigungen, Offline-Verhalten und Datenschutz testen. Keine kostenpflichtige API als Voraussetzung einplanen; Machbarkeit noch prüfen.
8. Wochenplan vor Einkauf erstellen, nach tatsächlichem Einkauf bei Bedarf anpassen; ältere geeignete Bestände priorisieren, passende Rezepte vorschlagen, Einkaufsbedarf aus vorhandenen und geplanten Mengen ableiten.
9. Bestände erst nach bestätigtem tatsächlichen Kochen oder Einzelverbrauch ändern, nie allein aufgrund der Wochenplanung. Restmengen einfach pflegen.
10. Weitere Altaufgaben prüfen: Bilder, Mengenberechnung, Gerätesynchronisierung, Rezept-Zeitpläne, Historienintegration und Angebotsübernahme.

## Umsetzung und Tests
- Zunächst aktuellen Code, aktive Skripte und Datenschema prüfen; bestehende Funktionen wiederverwenden.
- Lokale Datensicherung und abwärtsverträgliche Migrationen vor Änderungen. Keine privaten Daten in Code, Beispieldaten, Logs oder öffentliche Commits übernehmen.
- Zuerst Einkaufsstatus, manuelle Datumsangaben und Lagerverwaltung stabilisieren; OCR danach ergänzen. Anschließend Wochenplanung und Bestandsabzug verknüpfen.
- End-to-End: gekauft/gestrichen/rückgängig, automatische bzw. manuelle Lagerortwahl, Datum unbekannt, mehrere Packungen, Einfrieren/Auftauen, Verbrauch, Restmengen, Import/Export und Offline/Service-Worker-Update.
- Geräteabhängige Rezepte und OCR praktisch testen. Keine ungeprüfte Funktion als fertig kennzeichnen.

## Dokumentationspflege
Bei relevanten Entwicklungsentscheidungen diese README.md mit Datum aktualisieren. Vor Beginn eines neuen Entwicklungsdialogs aktuellen Repository-Stand und diese Datei lesen. Private Planungsdetails nur aus einer getrennten, zugriffsgeschützten Quelle beziehen. Technische Umsetzung und geplante Anforderungen klar unterscheiden.


## Historische Notiz
Version 35 entfernt den unerwünschten Rahmen-Effekt am Notizzettel, behält aber
die schiefe, angeklebte Optik mit Schatten bei.

## Geplante Spracheingabe (04.12.2026)
- Umfang: ausschließlich Essence Tracker; Änderungen an anderen Projekten separat behandeln.
- Vorschlag: optionale Mikrofon-Eingabe für freie Sätze; Sprache in Text umwandeln und mit einem geeigneten OpenAI-Textmodell in strukturierte, überprüfbare Eintragsvorschläge überführen (Tagebuch, Getränke, Gewicht, Beschwerden, Einkaufsliste). Keine Mengen, Zeitpunkte oder Angaben erfinden; bei Unklarheiten nachfragen. Vor dem Speichern bestätigen bzw. bearbeiten können; manuelle Eingabe bleibt erhalten.
- Qualität der Textverarbeitung und korrekte Zuordnung priorisieren; Spracherkennung separat auf Android testen. Modellwahl und Kosten vor Umsetzung prüfen.
- API-Schlüssel ausschließlich serverseitig in einem abgesicherten, zugriffsbeschränkten Endpunkt halten; keine Schlüssel im öffentlichen Repository oder Browser. Externe Verarbeitung von Gesundheitsdaten nur nach ausdrücklicher Freigabe und Datenschutzprüfung; lokale Alternative vorsehen. Kein neues Supabase-Projekt als Voraussetzung.
- Noch nicht implementiert; bestehende Daten, Offline-Funktion und Datensicherung schützen.

### Erster Entwicklungsstand – 04.12.2026
- Separater Entwicklungszweig `feature/voice-entry-preview`; nicht in die produktive App übernommen.
- `voice-entry-preview.js` ergänzt auf der Startseite eine Mikrofon-/Textmaske, einfache lokale regelbasierte Vorschläge und die Weitergabe einzelner Vorschläge an die bestehenden, manuell zu bestätigenden Eingabeformulare. Unklare Sätze bleiben manuell zuzuordnen; Datum und Uhrzeit sind prüfbar. Kein automatisches Speichern, keine neue Datenbank, keine OpenAI-Verbindung.
- Optionales Browser-Diktat mit Hinweis auf mögliche externe Audioverarbeitung; Tastatur-Diktat/Text als Alternative. Browser- und Android-Kompatibilität noch offen. Die eigentliche KI soll später kostengünstig strukturierte Daten statt ausgearbeiteter Texte liefern.
- Sieben synthetische Parser-Beispiele im Entwicklungsdialog bestanden (Gewicht, Essen, Getränk, Beschwerden, Verneinung, zusammengesetzte Mahlzeit, Wunsch statt tatsächlicher Einnahme). Noch keine Tests im echten Browser, kein API-Test und keine Freigabe als fertig. Vorschläge derzeit einzeln bestätigen. Einkaufslisten-Sprachbefehle und Stuhlgang-Details werden noch nicht automatisch erkannt.
- Entscheidung 04.12.2026: Zunächst die kostenlose regelbasierte Variante ohne OpenAI-API im Alltag testen. Ein KI-Endpunkt ist nur bei unzureichender Zuverlässigkeit erforderlich. Browser-/Android-Test in einer getrennten Preview-Umgebung; produktive App erst nach erfolgreichem Test ändern. Browser-Diktat kann extern verarbeitet werden. Snyo und Corvus sind nicht Teil dieser Umsetzung.

### Separater Sprachtest – 04.12.2026
- Testoberfläche im separaten öffentlichen Repository `JulianTannberg/essence-tracker-test` (`index.html`, Branch `main`). Kein Cloudflare, keine API, keine Übernahme echter Tagebuchdaten; eigener localStorage-Schlüssel `essenceTracker.voiceTest.20261204.v1`.
- Elf synthetische Parser-Testfälle zur Kategorie- und Mengenerkennung erfolgreich. Browser-Mikrofon, Bedienung und Speicherung auf dem tatsächlichen Gerät noch nicht praktisch geprüft. Browser-Diktat kann extern verarbeitet werden; Tastatur-Diktat und Texteingabe als Alternative.
- GitHub Pages im Testrepository über Settings → Pages → Deploy from a branch → main / (root) aktivieren. Bereitstellung noch nicht verifiziert. Produktionscode bleibt unverändert. Nach Praxistest entscheiden, ob regelbasierte Erkennung genügt und welche Anpassungen in den Tracker übernommen werden.

### Sprachtest v2 – 04.12.2026
- Erster Android-Praxistest: Diktat liefert Text; Gewicht laut Rückmeldung vermutlich erkannt. Zwei Fehler: Text blieb nach Übernahme stehen, Präsens bei Mahlzeiten nicht erkannt.
- Im separaten Testrepository korrigiert: Text nach Bearbeitung aller Vorschläge leeren, neues Diktat ersetzt alten Text (mit Rückfrage bei ungespeichertem Text), offene Vorschläge vor neuer Erkennung bearbeiten, Präsensformen für Essen und Trinken ergänzen.
- 13 synthetische Parser-Tests bestanden, zusätzlicher kombinierter Essens-/Getränkesatz geprüft; Skriptsyntax geprüft. Korrektur im echten Browser und Pages-Deployment noch nicht verifiziert. Produktionsapp unverändert, weiterhin keine OpenAI-API.

### Sprachtest v3 – 04.12.2026
- Android-Rückmeldung: Mahlzeit und Speichern grundsätzlich möglich, v2 zeigt Bereitschaft für neuen Eintrag; Diktat endet mitunter mitten im Sprechen, Aufnahmezustand nicht ausreichend sichtbar.
- Testseite v3: animierte Statusanzeige anhand Browser-Audio-/Sprachereignissen (keine echte Lautstärkemessung), fortlaufende Erkennung mit Zwischenergebnissen, begrenzte automatische Wiederverbindung nach Unterbrechung, explizites Beenden, Abbruch nach drei Minuten oder beim Verlassen der Seite. Browserabhängige Aussetzer bleiben möglich; erneuter Android-Test erforderlich.
- Mahlzeitenvorschlag anhand Uhrzeit: vor 11 Frühstück, vor 15 Mittag, vor 17 Snack, danach Abendessen. Explizite Mahlzeiten und manuelle Auswahl haben Vorrang. Gerichtsnamen als Freitext, keine Zuordnung zur Rezeptbibliothek oder Nährwertberechnung. Zehn Parser- und sechs Uhrzeit-Grenztests erfolgreich, JavaScript-Syntax geprüft; tatsächliche Mikrofonereignisse und Deployment nicht verifiziert. Produktionscode unverändert, keine OpenAI-API.

### Sprachtest v4 – 04.12.2026
- Nutzerfeedback: Manuelles Beenden der fortlaufenden Aufnahme störender als automatisches Ende; separate Aufnahme-Anzeige unerwünscht.
- Einzeldiktat mit automatischem browserseitigem Ende wiederhergestellt (`continuous=false`), keine automatische Wiederverbindung. Manuelles Stoppen weiterhin optional. Live-Zwischentext und animierte Balken im Diktierbutton; separates Anzeigefeld entfernt. Mahlzeitvorschläge und Parser aus v3 bleiben erhalten. Syntax und Konfiguration geprüft; Verhalten auf Android und Pages-Bereitstellung noch nicht verifiziert. Produktionsapp unverändert.

### Integration Spracheingabe v110 – 04.12.2026
- Nach positivem Testfeedback zur Essenszuordnung und automatischen Mahlzeit wurde Sprache als zusätzliche Kachel im bestehenden Plus-Menü der Hauptapp eingebunden (`voice-entry.js`). Kein zusätzlicher Inhalt auf der Startseite. Diktat endet automatisch, animierte Anzeige direkt im Button. Ohne OpenAI-API, Browser-Diktat kann extern verarbeitet werden.
- Lebensmittelaufzählungen werden bei eindeutiger Wörterbuchsegmentierung mit Kommas ergänzt (Grundwortschatz und bereits lokal erfasste Lebensmittel); unbekannte oder mehrdeutige Ausdrücke bleiben zur manuellen Prüfung erhalten. Gerichtsnamen werden nicht in erfundene Zutaten zerlegt. Kein automatischer Kochbuchabgleich.
- Nach Vorschau erfolgt die Übergabe an das vorhandene Eintragsformular; erst dessen Speichern schreibt in den bestehenden Datenspeicher. Vorhandene Kategorien, Mahlzeitlogik, Datenschema und manuelle Eingabe bleiben erhalten. Keine Migration. Cache-/Service-Worker-Version 110. Acht synthetische Tests zur Lebensmitteltrennung, sechs kombinierte Parser-/Format-Tests und JavaScript-Syntaxprüfung; echte Browser-/Speicherprüfung und GitHub-Pages-Auslieferung noch offen. Testrepository bleibt bestehen.

### Spracheingabe v111 – 04.12.2026
- Plus kurz antippen: bestehendes Auswahlmenü. Langdruck ab 500 ms: Mikrofonsymbol als Feedback, beim Loslassen Sprachdialog öffnen und Diktat direkt starten (Browserfreigabe erforderlich). Bewegung/Abbruch unterdrücken versehentliches Öffnen; Sprachkachel bleibt als Alternative und für Tastaturbedienung.
- Nach vollständigem finalen Diktat automatisch Vorschläge erzeugen. Bei Langdruck und einem erkannten Eintrag (Essen, Trinken, Gewicht, Beschwerde) am ausgewählten Datum direkt das vorhandene Eingabeformular öffnen. Andere Datumsangaben, mehrere/unklare Vorschläge sowie vorläufige oder fehlerhafte Erkennung bleiben prüfbar; keine automatische Speicherung. Einwilligungsdialog für Browser-Audio einmal pro Seiten-Sitzung, keine OpenAI-API.
- Vier simulierte Gestentests (kurz, lang, Bewegung, Abbruch) und JavaScript-Syntaxprüfung bestanden. Tatsächliches Langdruck-/Mikrofonverhalten auf Android, Bereitstellung und vollständiger Speichertest noch offen. Cache-Version 111; Datenschema unverändert.

### Spracheingabe v112 – 04.12.2026
- Android-Rückmeldung zu v111: kurzes Tippen öffnet Auswahl inklusive redundanter Sprachkachel; langes Drücken löst nur Vibration aus, kein Diktat. Ursache nicht abschließend verifiziert; native Langdruck-Geste bzw. Pointer-Abbruch wahrscheinlich.
- Separate Touch-Event-Behandlung mit nicht-passiven Listenern, Unterdrückung nativer Langdruck-/Klick-Gesten, Schwelle 450 ms und Bewegungstoleranz 24 px. Kurzer Touch öffnet das bestehende Auswahlmenü, langer Touch startet beim Loslassen den Sprachdialog; Mikrofon-Symbol zeigt erkannte Haltedauer an. Maus-/Stiftbedienung separat per Pointer-Events, Tastatur mit Umschalt+Enter. Sprachkachel auf Nutzerwunsch entfernt. Keine automatische Speicherung, kein neues Datenschema und keine OpenAI-API.
- Acht simulierte Touch-/Maus-Gestentests (kurz, lang, Bewegung, Abbruch) und Syntaxprüfung erfolgreich; tatsächliches Verhalten auf Samsung sowie Pages-Auslieferung nicht verifiziert. Service-Worker-Version 112.

### Android-Praxistest v112 – 04.12.2026
- Nutzerin bestätigt: kurzes Tippen öffnet das manuelle Auswahlmenü, langes Drücken öffnet die Spracheingabe. Screenshots bestätigen vorausgefülltes Essensformular mit Uhrzeit, Mahlzeit und drei getrennten Lebensmittelkarten. Bedienung in dieser Form beibehalten; kein Push-to-talk erforderlich.
- Endgültiges Speichern des Eintrags und weitere Kategorien wurden in dieser Rückmeldung nicht ausdrücklich bestätigt. Keine Codeänderung aufgrund dieser Rückmeldung.

### Spracheingabe v113 – 04.12.2026
- Praxistest: Langdruck und gespeicherter Mahlzeiteintrag auf Android bestätigt. Wiederkehrende app-eigene Einwilligungsabfrage stört.
- Nach ausdrücklicher Zustimmung zur möglichen externen Browser-Audioverarbeitung wird ausschließlich die Zustimmung lokal unter `essenceTracker.voiceConsent.v1` gespeichert, keine Audioaufnahme oder Tagebuchdaten in diesem Schlüssel. Unter Einstellungen → Spracheingabe jederzeit widerrufbar. Bei gesperrtem Browserspeicher nur Sitzungszustimmung. Browser-/OS-Mikrofonberechtigungen bleiben unabhängig; keine automatische Aufnahme beim App-Start. Zustimmung nicht nachträglich aus alter Sitzung ableiten.
- Fünf simulierte Speicherprüfungen erfolgreich (initial, speichern, Neuladen, Widerruf, blockierter Speicher), JavaScript-Syntax geprüft. Cache v113; echte Browserprüfung der neuen Einstellung und Auslieferung noch offen. Tagebuchschema unverändert, weiterhin keine OpenAI-API.

### Gewichtserinnerung v114 – 04.12.2026
- Gewichtskarte auf der Startseite bei fehlender gültiger Gewichtsmessung für den aktuellen Tag dezent ockerfarben hervorheben; zusätzlicher Text „Heute noch nicht eingetragen“. Letzten Messwert und Verlauf beibehalten, bei fehlender Historie Platzhalter anzeigen. Nach Speichern einer gültigen Messung normale Darstellung. Keine Bewertung der Gewichtsänderung, kein Wiegezwang, keine Push-Nachricht. Historische Tage und Einstellung zum Ausblenden der Karte respektieren.
- Lokalen Tageswechsel beim Wiederöffnen, Fokus und im Vordergrund alle 30 Sekunden prüfen; nur bei bisher angezeigtem aktuellen Tag in aktiver Heute-Ansicht und ohne offenen Dialog automatisch auf den neuen Tag wechseln. Keine Datenschemaänderung. Neun synthetische Tests der Erinnerungslogik und Syntaxprüfung erfolgreich; Darstellung, realer Tageswechsel und Pages-Auslieferung noch nicht praktisch geprüft. Cache v114.
- Fehlende Lebensmittelbilder sollen später gesammelt und gezielt ergänzt werden; keine Bildänderung in dieser Version.

### Spracheingabe v115 – 04.12.2026
- Android-Rückmeldung: nach fehlerhaftem Diktat lässt sich ein Textfeld antippen, aber die Tastatur erscheint nicht. Vorschau sperrte das Rohtextfeld bisher absichtlich. Jetzt nur während aktiver Aufnahme schreibgeschützt; nach Änderung Vorschläge verwerfen und neu erkennen. Bereits abgearbeitete Vorschläge werden aus dem Rohtext entfernt.
- Im per Sprache geöffneten Originalformular Textfeld explizit editierbar, `inputmode=text`, Datalist temporär entfernt (möglicher Android-IME-Konflikt, nicht abschließend nachgewiesen), beim Schließen wiederhergestellt. Zusätzlicher Korrekturbutton fokussiert Text- oder Gewichtsfeld direkt per Nutzerinteraktion. Keine Änderung der normalen manuellen Eingabe oder des Tagebuchschemas. JavaScript-Syntax und Codepfade geprüft; tatsächliches Tastaturverhalten und Auslieferung noch offen. Cache v115.
- Bildbibliothek: offene generische Lebensmittelmotive Matjes, gemischte Nüsse, Aufschnitt, Schokolade, Heringssalat, Burger, Hähnchenschnitzel, Steak, Weintrauben, Gyros, Krautsalat, Zaziki (Tsatsiki) und Kiwi sammeln. Zusätzlich allgemeine Symbolbilder für Obst und Süßigkeiten als Rückfallmotive vorsehen, wenn kein passendes Einzelbild vorhanden ist. Für Baguette und Fladenbrot zunächst das vorhandene allgemeine Brotmotiv wiederverwenden (vorgeschlagen); genaue Lebensmittelnamen im Tagebuch beibehalten; noch keine neuen Bilder erzeugt oder eingebunden.

### Lebensmittelbilder v116 – 04.12.2026
- Neue KI-generierte Fototafel `assets/kitchen-food-sprite-7.webp` (4 × 4, 384 × 384 px, 30.340 Bytes). In Tagebuch und Küchenplaner sind Matjes, Heringssalat, gemischte Nüsse, Aufschnitt, Schokolade, Burger, Hähnchenschnitzel, Steak, Weintrauben, Gyros, Krautsalat, Zaziki, Kiwi, allgemeines Obst und Süßigkeiten zugeordnet. 16. Brotmotiv als Reserve; Baguette, Fladenbrot und weitere Brotsorten verwenden das vorhandene Brotbild. Spezifische Motive behalten Vorrang; allgemeine Bilder nur bei bekannten Bezeichnungen, keine Ableitung von Ernährungskategorien. Namen, Einträge und eigene Fotos bleiben unverändert. Wortliste für Sprachtrennung um neue Lebensmittel erweitert.
- Bilddatei über Git-Blob-Prüfsumme verifiziert; 33 Namensprüfungen in beiden Ansichten, Sprite-Positionen, 3 Sprachtrennungsprüfungen und Syntax erfolgreich. Cache v116 enthält die Bildtafel. Live-Darstellung und Pages-Auslieferung noch praktisch zu prüfen.


### Zykluskalender v117 – 05.12.2026
- Optionale lokale Fruchtbarkeitsprognose im Monatskalender (standardmäßig aktiviert, abschaltbar unter Einstellungen → Periode & Prognose). Grundlage ist ausschließlich die bestehende aktuelle automatische oder manuelle Periodenprognose. Geschätzter Eisprung 14 Tage davor, geschätztes fruchtbares Fenster fünf Tage davor bis einschließlich Eisprung; die zwei Tage davor werden stärker hervorgehoben. Lila Markierungen und Stern, bestehende freie Ziele/Perioden-/Stuhlgangsymbole bleiben erhalten. Keine Prognose bei fehlender Grundlage oder rechnerisch übersprungenen Zyklen; tatsächliche Periodentage haben Vorrang. Keine historischen Prognosen speichern, keine externen Dienste, keine persönlichen Daten in Code. PDF-Druck unverändert.
- Orientierung, kein Nachweis eines Eisprungs und nicht zur Verhütung geeignet; auch regelmäßige Zyklen können abweichen. Quellen: https://www.familienplanung.de/kinderwunsch/schwanger-werden/schwanger-werden-der-eisprung-und-die-fruchtbaren-tage/ und https://www.asrm.org/practice-guidance/practice-committee-documents/optimizing-natural-fertility-a-committee-opinion-2021/ . Basaltemperatur, Zervixschleim und LH-Tests nicht implementiert.
- Elf synthetische Datums-/Klassifizierungstests erfolgreich; Service-Worker-Cache v117. Inline-JavaScript-Syntax geprüft. Echte Browserdarstellung, lokale Datenübernahme und Live-Auslieferung noch nicht praktisch verifiziert.

### Rezept-Erweiterung – 08.12.2026
- `kueche.html`: 25 zusätzliche, einzeln verlinkte Rezeptideen (18 vegane REWE-Rezepte, 4 vegane Thermomix-Rezeptwelt-Ideen und 3 AMC Cook & Go-Ideen mit Hinweis auf die Hersteller-App). Neun eigenständig formulierte Rezeptkarten für Alltagsgerichte, darunter Airfryer/Dual Zone und AMC als normaler Topf. Quellenlinks, Mengen und Richtzeiten; keine ungeprüften Druck- oder Thermomix-Programme.
- Einmaliger additiver lokaler Import, vorhandene Rezepte, Bewertungen, Menüs und Planungen bleiben erhalten. Keine persönlichen Daten, keine Fotos von Drittanbietern, keine automatische Bestellung. GitHub-Datei erneut gelesen: 25 Ideen, 9 Karten, alle verwendeten Karten-Bausteine im Standardkatalog geprüft. Kein realer Browsertest oder Nachweis der Hosting-Auslieferung; Service Worker bleibt unverändert (Online-Navigation ruft aktuelle Küchenseite ab).

### Druckbare Rezept-Erweiterung – 08.12.2026
- Nach Klarstellung des Druckziels weitere 18 eigenständig formulierte Rezeptkarten ergänzt; damit 27 neue vollständige Karten (9 + 18) für alle 25 zuvor verlinkten Gerichtsideen plus zwei weitere Gerichte. Die vorhandene Rezeptdruckfunktion und der Fotokärtchen-Export 10 × 15 cm mit QR bleiben unverändert. Drei neue neutrale Katalogbausteine bei Bedarf ergänzen (Sojagranulat, Risottoreis, Walnussöl). Einmaliger additiver Import; vorhandene lokale Daten bleiben erhalten.
- 27 eindeutige IDs, Zutaten- und Zubereitungsfelder im erneut geladenen GitHub-Stand geprüft. Drei nicht abrufbare Originalquellen bei den neuen Karten weggelassen; eigene Varianten statt behaupteter Herstellerrezepte. Thermomix-Angaben sind nicht getestete Richtwerte, Modell und Sicherheitsvorgaben prüfen; AMC ohne Druckprogramme. Noch keine neuen passenden Fotos, keine Bestellung, keine Live-/Browser-/Druckprüfung.

### Rezeptbilder – 08.12.2026 (Teil 1)
- Neun passende KI-generierte Beispielbilder als einzelne WebP-Dateien in `assets/` ergänzt. Zuordnung über feste Rezept-IDs; bestehende Karten ohne Standardbild erhalten dieses beim Öffnen der Küche. Eigene Fotos und vorhandene Kartenbilder haben Vorrang. Bestehende Druck- und QR-Exportfunktionen unverändert.
- Alle neun Git-Blob-Prüfsummen mit den lokal erzeugten Dateien abgeglichen. Bildgröße etwa 410 × 410 px; für Fotoabzüge nur eingeschränkte Detailauflösung. 18 weitere Motive noch nicht fertig (fehlerhafte Generierungen verworfen). Live-Auslieferung, Browser und Druck noch nicht geprüft.

### Fotokarten und weitere Rezeptbilder – 08.12.2026
- Fotokärtchen-Export: Überschrift „Unser Kochbuch“ entfernt, Foto vollständig eingepasst, QR unterhalb des Fotos, adaptive Zutatenliste ohne bisheriges Drei-Zutaten-Limit. Bei zu vielen Zutaten wird A4 als Alternative angeboten. Vollständige Gerichte zusätzlich als Menüs verknüpft; Bilder nur bei identischer Rezept-/Baustein-Zusammenstellung wiederverwenden. Fünf HelloFresh-Rezepte über lokalen Rezeptpaket-Import mit Bildern, keine Originalbilder im öffentlichen Repository.
- Weitere neun KI-Beispielbilder als WebP ergänzt (Burger, Sticky Tofu, Pilzragout, Tofu-Döner, Knuspertofu mit Dill, Nuggets, Kokoscurry, Bratkartoffeln, Soja-Bolognese). Alle Git-Blob-Prüfsummen geprüft; insgesamt 18 von 27 neuen Rezepten bebildert. Vorhandene Bilder werden nicht überschrieben. Bildgröße etwa 408 × 408 px; tatsächliche Druckqualität und Live-Darstellung nicht geprüft. Weitere neun Motive fehlen noch.


### MEMYO-Erscheinungsbild – 13.12.2026 (Entwicklungszweig, noch nicht live)
- Einstellungen → Erscheinungsbild: bestehendes Essence-/Naturdesign als Standard, optional Jahreskreis / Petrol & Gold mit Farbvorschau und sofortigem Wechsel. Die ursprünglichen hellen Farbwerte bleiben als CSS-Fallbacks erhalten; die Vorschaufarben stammen aus dem vorhandenen CSS (#f4eee3, #fbf6ee, #aab396, #6f7b5d, #2f2d29).
- Gemeinsame Farbrollen in `memyo-theme.css`, lokale Auswahl in `memyo-theme.js` unter `memyo.essence.appearance.v1`; keine Migration, keine Änderungen an bestehenden Datenspeichern, Rezepten oder Eintragslogik. Hauptapp und Küchenplaner teilen die Auswahl. Rezeptkarten: nur Werkzeugleiste und Seitenumgebung, Vorlage und Exportskript unverändert. Festivalzeit bleibt eigenständig unverändert.
- Dunkle UI-Farben nur am Bildschirm; semantische Statusfarben und kontraststärkere Eingabefeldrahmen ergänzen die vorgegebene Palette. Keine Filter auf Fotos, SVG oder Canvas; Druckregeln und Rezeptvorlage werden nicht umgefärbt. Weitere Designs über Theme-Registrierung, Farbsatz und Auswahlkarte ergänzbar.
- Cache v118; neue CSS-/JS-Dateien in Asset-Liste. Statische Prüfungen: 152 bzw. 45 CSS-Deklarationen mit reversiblen Fallbacks; vorhandene Skripte unverändert bis auf SW-Registrierung; Rezeptvorlage unverändert; fünf Kontrastpaarungen geprüft. Browser-/Android-/iPad-Tests, vollständige visuelle Kontrastprüfung, Druck-/Offline-Test und produktive Auslieferung stehen noch aus. Nicht in main übernehmen, bevor der Dark-Mode-Praxistest erfolgt ist.

- Nachprüfung: ursprüngliche CSS-Texte aller drei Seiten exakt aus den Fallbacks rekonstruierbar; keine beschädigten CSS-Variablenreferenzen. Sieben simulierte DOM-Tests erfolgreich (Standard, Wechsel, Wiederladen, Rückwechsel, ungültige Auswahl, blockierter Speicher, geräteinterne Tab-Synchronisation). Kein echter Browser-Test; lokaler Testcontainer kann GitHub nicht erreichen. Produktivstand bleibt unverändert.

### MEMYO-Designstandard – appübergreifende Entscheidung (13.12.2026)
- Nutzerwunsch: einheitliche, erweiterbare Designauswahl künftig in allen MEMYO-Apps. Je App bleibt das bisherige Erscheinungsbild die Standardeinstellung; Essence / Natur und Jahreskreis / Petrol & Gold als gemeinsame Designs anbieten. App-spezifische Statusfarben, Kontraste, Fotos, Grafiken und Exportvorlagen schützen. Je App lokale Auswahl und unabhängige Datenhaltung; kein zentraler Dienst oder kostenpflichtige API erforderlich. Umsetzung außerhalb des Essence Trackers noch offen; andere Repositories wurden nicht geändert.
- GitHub-Pages-Produktion nicht zum Testen auf einen anderen Branch umstellen. Separate Preview oder lokaler HTTP-Test mit isoliertem Speicher; danach erst Übernahme in die Hauptversion.

- Online-Testversion: Cloudflare Pages meldet am 13.12.2026 erfolgreiche Bereitstellung unter https://essence-design-test.pages.dev/ (separates Projekt `essence-design-test`, Entwicklungszweig `feature/memyo-appearance`). Eigener Browser-Speicher; produktive GitHub-Pages-App unverändert. Tatsächlicher UI-, Druck- und Offline-Praxistest weiterhin offen.

- Praxistest 13.12.2026 (Desktop): Nutzer-Screenshot zeigt Petrol-Navigation und einige dunkle Karten, aber hellen Hintergrund sowie helle Wohlbefinden-, Klebezettel- und Mondflächen. Ursache: verbleibende alte CSS-Regeln mit !important bzw. höherer Spezifität. Korrektur nur im Screen-Petrol-Theme (CSS v2, Cache v119): Hintergrund, Wohlbefinden inkl. Häkchen/Status, Klebezettel inkl. Text und Klebestreifen, Gedanken-Details, Mond-Bedienfläche, Datum und Abschnittstitel. Mondgrafik, Fotos, Original-CSS und Datenspeicher unverändert. Browser-Nachprüfung der korrigierten Fassung noch offen; keine Übernahme nach main.

### Fotorezeptkarten – Folgeanforderungen 13.12.2026 (noch nicht umgesetzt)
- Desktop-Praxistest: korrigiertes Petrol-Design der Startseite bestätigt; übrige Ansichten und Druck-/Offline-Regression noch prüfen. Fotokarten behalten unabhängig vom Theme ihre ursprüngliche helle Druckgestaltung.
- Fotokarten für Einzelrezepte und Menüs: vollständige Zutatenliste, vorhandenes exakt passendes Lebensmittelmotiv als gekennzeichnetes Beispielfoto, falls kein Rezeptfoto vorhanden ist, und kompakte Zubereitung mit bereits hinterlegten Temperaturen, Zeiten, Gerätemodi und ggf. Garkörben. Fehlende Angaben nicht erfinden; Herstellerangaben/erprobte Einstellungen berücksichtigen. Lesbarkeit bei 15 × 10 cm, QR und Foto erhalten. Keine ungefragten Datenänderungen.
- QR-Problem verifiziert: personalRecipeUrl() nutzt derzeit aktuelle Seitenadresse und lokale Rezept-/Menü-/Plan-ID; rezeptkarte.html benötigt den gerätespezifischen Küchen-Lokalspeicher. Vor Fotobestellung stabile produktive URLs mit eigenständiger Auflösung mitgelieferter Standardrezepte umsetzen; private/eigene Rezepte nur über ausdrücklich gewählte lokale Übertragung oder geschützte Synchronisation, keine Veröffentlichung persönlicher Daten. Keine Test-URLs auf dauerhaften Druckkarten. Bestehende QR-Links möglichst kompatibel halten; geräteübergreifend mit frischem Speicher testen.
- Nutzerwunsch: ZIP-Sammelexport der Fotokarten direkt im Kochbuch, auswählbar (Rezepte/Menüs, alle/einzelne), bestehende Canvas-Funktion für JPG in 1800 × 1200 px wiederverwenden, lokale ZIP-Erstellung, eindeutige Dateinamen, Fortschritt und Liste fehlender Bilder/Anleitungen bzw. Exportfehler. Keine externe API/kein neuer Dienst erforderlich. Erst QR-Ziele und Kartenvorlage korrigieren, dann Sammel-Export und Drucktest; aktuell nur geplant.
