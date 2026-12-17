# Schritt 7/12 – abgeschlossene Abnahme des vereinbarten Vorschauumfangs

Stand: 17.12.2026. Abgenommener Code-Commit: 2f55d0c2a14f478ad60c6bf3c86a537956e3a4a4, GitHub Actions 50060973856 (success).

- 307 Modulprüfungen in 13 Testsuiten erfolgreich.
- Original-LDraw-Starter, Stirnradpfad, Motormontage, Stromkreis, Differenzial, Federbein und Lenkung: Chromium-Integrationsprüfungen erfolgreich.
- Original-Klauengetriebe: vollständige Baugruppe erkannt, beide Übersetzungen 1:1 und 1,67:1, Neutralstellung und Abschaltung bei Teileverlust bestätigt.
- Original-Zahnstangenlenkung: Führung, Ritzel, zwei Spurstangen und beide Radträger erkannt, Links-/Rechtsbewegung erfolgreich.
- Gemeinsames dreirädriges Referenzfahrzeug mit 43 Originalteilen: gültiger Aufbau, Antriebskraft, Lenkung, echte Rapier-Simulationsschritte und Abschaltung bei Teileverlust im selben Modell erfolgreich.
- APK gebaut, v2-Signatur geprüft, veröffentlicht: https://github.com/dennisk3882-wq/brickracer/releases/tag/brickracer-v0.17.17-preview-test-50060973856

Der festgelegte Vorschauumfang von Schritt 7 ist abgenommen. Keine weiteren Unterpunkte hinzufügen oder Schritt 7 wieder öffnen, außer bei einer konkreten Regression oder ausdrücklich neu beauftragter Funktion. Schritt 8 wurde noch nicht begonnen.
Abgrenzung: geometrisch-kinematische Mechanik mit geschätzten Kontakt-/Kraftparametern und speziellen Originalteil-Passprofilen, keine vollständige Zahnflanken-, Klauen- oder reale Montagezertifizierung. Die gemeinsame Referenz nutzt einen virtuellen Motor und drei Räder; das Gerät Samsung S26 Ultra wurde nicht physisch getestet.

## Verlauf (historische Zwischenstände)
Die nachfolgenden Einträge dokumentieren frühere Vorschauen; deren damalige offene Abnahmepunkte sind durch den obigen Abschlussstand überholt, soweit sie den vereinbarten Umfang betreffen.

# Schritt 7 – Preview 0.17.17

Unveränderte 0.16-Quelle, Rapier 0.21.0, isolierte App-ID .step7.
Geometrische Stirnradprüfung: bekannte Zähnezahl, parallele Achsen, Achsabstand, axiale Überlappung, eindeutiger formschlüssiger Shadow-Sitz und Lagerung. Nur einfache außenverzahnte Stirnräder; Modul 1 mm angenommen. Kein Zahnflankenkontakt, keine Garantie der realen Montage.
Virtueller Motor am manuell gewählten Eingang; eindeutiger unverzweigter Pfad zur gewählten realen Drehgruppe, Übersetzung aus den tatsächlichen Zahnrädern; sperrt bei fehlendem Pfad oder Bauteilverlust.
Tests: mechanics17, drive17, mesh17. Offen: weitere Zahnradtypen, dynamische Wellenkopplung bei mehreren Ausgängen, Wellen-/Zahnradträgheit im Pfad, echte Motormontage, Differenzialgehäuse/Innenmechanik, Schaltgetriebe, mechanische Lenkung, Federung, Bauteilanimation, Persistenz, End-to-End- und Android-Tests. Keine Fertigmeldung.

## Federung und Darstellung
Reduziertes masseloses Federungsmodell für einzeln rotierende Räder, Reifen-/Federsteifigkeit in Reihe, implizite Kontaktdämpfung, geschätzter Federweg, Anschlag und Dämpfungsverlust. Die Bewegung der Räder und die Ackermann-Winkel werden im Rennrenderer angezeigt. Keine separaten ungefederten Radmassen, keine physisch montierten Federbeine oder animierten Lenkgestänge; keine unabhängige Federung starrer gemeinsamer Wellen. Test: suspension17. Android-Praxistest weiterhin offen.

## Schaltung, Animation, Speicher
Virtuelles Vierganggetriebe mit Leerlauf, Zugkraftunterbrechung und Wiedereinkuppeln während des Rennens. Geometrischer fester Stirnradpfad bleibt gesperrt gegen Gangwechsel. Erkannte parallele Zahnrad-/Wellenpfade drehen sich kinematisch mit der Ausgangswelle. Fahrzeugbezogene lokale Speicherung für bis zu 20 exakte unveränderte Modelle; nicht Bestandteil der exportierten Modelldatei. Keine animierte Schaltklaue, kein realer Schaltmechanismus; keine Zahnkontaktkräfte. Tests: transmission17. Gerätetest offen.

## Motoranschluss und Modelldatei
Konservativer Anschlusskandidat: Motorname, eindeutiger keyed Shadow-Sitz auf Technic-Achse, Verbindung zu mindestens einem nichtrotierenden Chassisteil. Optionaler Sperrmodus verlangt Kandidat und intakte Teile. Keine Bestätigung des inneren Motorausgangs oder elektrischer Verkabelung, keine Herstellerkennlinien. JSON-Modellexport speichert Mechanik als versioniertes Zusatzfeld; Import validiert es nach bestehender Modellprüfung. Ältere Dateien bleiben kompatibel. Renderer-Patch 0.17.3 korrigiert (doppelter Anker). Tests: mount17.

## Differenzialabtriebe
Zusätzlicher konservativer Modus: Differential-Namenskandidat, zwei koaxiale formschlüssige Anschlüsse auf gegenüberliegenden Seiten, getrennte Drehgruppen und externe Radlager. Auswahl nur bei eindeutigem intaktem Hinterachs-Kandidaten. Ideales offenes Differenzial (gleiche Abtriebsmomente, Korbdrehzahl als Mittelwert); Kandidatenvisualisierung mit Korbdrehzahl. Motor-Eingang bleibt virtuell; kein Nachweis der Innenverzahnung oder der Korblagerung. Zusammengesetzte Gehäuse ohne passende Shadow-Daten werden nicht erkannt. Der bisherige virtuelle Modus bleibt verfügbar. Tests: differential17. Fehler bei neutraler Einstellung und fehlendem Zahnradpfad korrigiert.

Radprüfer: Für eindeutig geometrisch passende Differenzialabtriebe wird nur der zugehörige Kreuzloch-Lock entfernt und der Korb nicht doppelt als Wellenmasse geführt. Andere Achsblockaden, Lageranforderungen und Drehhüllenkollisionen bleiben unverändert. Kein reales LDraw-Testfahrzeug validiert.

## Planare Spurstangenlenkung
Konservativer Kandidat aus zwei getrennten vorderen Radgruppen, Radträgern mit vertikalen runden Pin-Drehpunkten zum Chassis und einer gemeinsamen Spurstange mit zwei weiteren Pin-Gelenken. Viergelenkkinematik per Kreisschnitt, konstante Spurstangenlänge, begrenzter Lenkwinkel, visualisierte Radträger, Räder und Spurstange. Bei Mehrdeutigkeit oder Teileverlust gesperrt. Eingang bleibt virtuell, keine Zahnstangen-/Ritzelkraft, kein 3D-Kollisions- oder Gelenkspielnachweis; keine geprüfte LDraw-Referenzbaugruppe. Frontfederung im geometrischen Lenkmodus für erkannte Räder deaktiviert, um widersprüchliche Bewegungen zu vermeiden. Tests: steering17.

## Kombiniertes Mechanikpaket
Drei geschätzte Batterieprofile mit SOC, Spannungsabfall und Stromgrenze; optional eindeutige Batterie- und Motorbauteile sowie explizite virtuelle Verkabelung, kein realer Steckerkontaktnachweis. Federbein-Kandidaten aus runden Querachsen-Pins, Chassis, Schwingarm und Dämpfer; begrenzte virtuelle Radfederung, kinematische Schwingarm- und teleskopierende Dämpferdarstellung, keine unabhängigen Rapier-Gelenke. Zahnstangen-Ritzel-Kandidaten aus geschätzter Teilungslinie und geometrischem Abstand; virtueller Lenkeingang, kinematische Animation, keine Kontaktkraft. Keine geprüften vollständigen Originalbaugruppen. Mechanikeinstellungen beim ersten tatsächlichen Rennreset laden. Tests: systems17.

Verpflichtender Chromium-Integrationstest vor der APK-Erstellung: Laden von Bibliothek/Rapier, Rennreset, Motorleistung und Energie, Stromkreissperre, Simulationsschritte, Renderer, Gangwechsel und Modell-JSON-Roundtrip. Kein Android-Gerätetest und keine validierte Original-Mechanikbaugruppe. Ergebnis erst nach erfolgreichem CI-Lauf.

## Integrationskorrekturen
Originalstarter lädt fehlende Geometrie bedarfsgerecht aus dem lokalen Archiv. Browser-Gate fordert echte Rapier-Schritte und prüft das Originalstartermodell samt Kollisionsprüfung. Montierte Motorkandidaten dürfen nur bei eindeutiger Welle und externer Lagerung den spezifischen Achslock lösen. Getriebepfad berücksichtigt auf den Abtrieb reflektierte Trägheit nicht bereits enthaltener Wellen und Zahnräder. Lenkkontaktpunkt und Schwingarm-Radposition folgen der Kinematik; Motorfahrzeuge warten im Leerlauf ohne Stillstandabbruch. Keine vollständigen nativen Gelenke oder Original-Getriebeprüfstände nachgewiesen.

## Originalgetriebe-Prüfstand
Katalognamen mit LDraw-Doppelabständen und ID-Suffix, 24-Zahn-Stirnräder mit Achsloch sowie parallel kämmende Double-Bevel-Räder werden unterstützt. Kegelrad-/Schnecken-/Kupplungsverbindungen bleiben ausgeschlossen. Nur nach geometrischer Teilkreisprüfung ist die Zahnüberlappung im Editor zulässig; Zahnflankenphase und -kontakt bleiben approximiert. Original-Prüfstand nutzt tatsächliche Geometrie, Shadow-Achssitze und Lager aus der Bibliothek; CI fordert einen gültigen 8/24-Zahn-Pfad und einen Originalstarter-Rennlauf. Erfolg erst nach CI.

## Gekoppelte Drehgruppen
Zusammenhängende, eindeutige baumförmige Stirnradstränge koppeln die tatsächlichen Rad-/Wellen-Drehgruppen per gemeinsamer generalisierter Drehkoordinate. Gesamtträgheit reflektiert alle gekoppelten Gruppen und weitere Wellen/Zahnräder; Kontaktimpulse und Lagerreibung wirken auf die gesamte Kette. Motorleistung wird an der ausgewählten Ausgangswelle eingespeist. Geschlossene/mehrdeutige Pfade werden konservativ abgelehnt; ein Bruch sperrt den Strang. Zahnflanken, Spiel und Schlupfkupplungen nicht modelliert. Modultest coupling17; Originalteile-Browserprüfung weiterhin zwingend.

Prüfstand erhöht (24-Zahn-Rad benötigt mehr Bodenfreiheit als Starter-Reifenradius). Browser prüft zusätzlich die reale Kopplungsroutine mit den aus Originalteilen ermittelten Wellen und Übersetzungen.

## Geometrische Kraftübersetzung und Rack-Lenkung
Federbeine mit horizontalen X-/Z-Schwingachsen, tatsächlicher geometrischer Dämpferweg und Hebelübersetzung. Effektive Radfedersteifigkeit/Dämpfung folgen dem quadrierten Übersetzungsverhältnis am Neutralpunkt; Federweg wird durch Dämpferhub und Kinematik begrenzt. Separater Zahnstangenmodus für zwei Spurstangen: geometrischer Kreisschnitt bei vorgegebenem Rackweg, konstante Stangenlängen, beide Radwinkel und Animation. Erforderliche Halter-/Pinion-/Anschlusskandidaten; Kontakt und Führungsgeometrie approximiert. Keine validierten vollständigen Rack-/Federbein-Originalmodelle. Tests systems17/racklink17.

## Original-Differenzial und Federbein-Prüfstände
Prüfstand-Suche verwendet unveränderte LDraw-Geometrien 65414c01, 15459, 73129 und echte Shadow-Sitzprofile. Keine Geometrieattrappen. Browser prüft eindeutige Anschlüsse, externe Lager, Kollisionsfreiheit, Drehmomentaufteilung und Schadensabschaltung bzw. Federweg, Bewegung und Schadensabschaltung. Freigabe erst bei bestandenen Prüfständen. Schwingachse ist eine Linie (axialer Versatz der Anlenkung zulässig).
## Elektrische Topologie
Explizite Wahl von Original-Stromquelle, Motor und optionaler Verlängerung; PF/PU/9V-Familienprüfung, Mindestabstand der Teilmittelpunkte gegen Leitungslänge, Polung, geschätzter Leitungswiderstand und Abschaltung bei Verlust. Bei geometrischem Motormodus muss der verkabelte Motor auch der montierte sein. Logische Verkabelung, keine vermessene Steckerkontakt- oder Kabelführungssimulation. Tests mit Originalteilen 58119/58120/58118.

## Integrierte Lenkzapfen
Lenkerkennung unterstützt Originalradträger mit integrierten runden Drehzapfen und gemischte formschlüssige Achs-/runde Pin-Verbindungen an Lenkhebeln, inklusive Technic Beam als Spurstange. Mehrere koaxiale Lager bilden einen Drehpunkt. Original-Prüfstand 4261/43093/32524 fordert kollisionsfreie Montage, starre Spurstangenlänge und Abschaltung bei Teileverlust.
## Originalmotor-Prüfstand
Motor 58120, formschlüssiger Originalachsanschluss und Chassis-Montage werden über echte Shadow-Profile geprüft. Motor-Body-/Case-/Axle-Hub-Einzelteile werden nicht mehr als vollständiger Motor eingestuft. APK wird vor Release zusätzlich als Actions-Artefakt gesichert.

## Zweigang-Klauengetriebe (geometrische Vorschau)
Zwei tatsächlich kämmende Stirnradpaare mit gemeinsamem Eingang und zwei frei drehenden Kupplungsrädern am Ausgang, formschlüssiger Rillenverbinder, mittige Schaltmuffe und Schaltgabel-Anschluss. Nur eindeutiger Aufbau, getrennte Eingangs-/Ausgangswellen, beide Seiten des Rings, zwei Übersetzungen. Schaltfolge trennt alten Gang, fährt über Neutral und kuppelt den neuen Gang ein; Verschiebung der Muffe und Raddrehungen visualisiert. Ohne passende Originalgeometrie oder bei Teileverlust bleibt Antrieb gesperrt. Kein dynamischer Zahnflanken-/Klauenkontakt, kein vollständiger LDraw-Schaltprüfstand validiert. Modultests dogbox17. Android-Build zuletzt vor Runner-Zuweisung abgebrochen, keine Freigabe erteilt.
