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
