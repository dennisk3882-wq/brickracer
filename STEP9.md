# Schritt 9 / 12 – Computergegner und Rennsimulation
Ursprünglicher Plan: Computergegner und Rennsimulation. Keine neuen Roadmap-Schritte.

- Drei aus vorhandenen Bauteilen konstruierte, physikalisch unterschiedlich ausgelegte Gegner (Blitz, Sechsrad, Gelände); Rennen mit 1–3 Gegnern.
- Deterministische KI: Streckenführung, Lenkstrategie, Überholspurwahl, Reaktionszeit, Kurven-/Traktionsplanung, begrenztes Radbremsmoment und physikalischer Motor auf Motorstrecken. Keine Geschwindigkeits- oder Masseboni, keine direkte Positionsänderung. Virtuelle Motor-/Bremsmodelle sind keine gemessenen realen Teile.
- Physikalischer Spielermotor und -bremse; Schwerkraftmodi ohne Motorantrieb der KI. Drei Fahrkönnen-Profile. Die alte 1D-Vergleichssimulation bleibt ohne Lenk-/Bremssteuerung vorhanden.
- Einzelrennen, Solo-Zeitrennen, Stunt/Crash als Einzelfahrzeugprüfung. Runden-/Sektorzeiten, Zieleinlauf, DNF, lokale Rennhistorie, vergleichbare Bestzeit anhand Fahrzeug und Einstellungen, JSON-Export.
- Abnahme: 15 Unit-Tests, vorherige Tests, Chromium/Rapier-Prüfung mit tatsächlicher Bewegung und Motorenergie, vollständiges Zeitrennen, Android-Build/Signatur. Handset-Test separat.
