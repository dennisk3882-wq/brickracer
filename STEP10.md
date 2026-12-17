# Schritt 10 / 12 – Online-Multiplayer und Ranglisten
- Online-Räume mit 2–4 Spielern, öffentlichen Lobbys oder privatem Raumcode; Bereitstatus, Gastgeber, synchronisierter Serverstart.
- Lokale Fahrzeugphysik, synchronisierte Fahrzeugpositionen/-rotationen und Gegnerdarstellung, keine netzwerkübergreifende Kollisionsphysik. Zeitmessung und Rangfolge anhand der Serverzeit. Plausibilitätskontrollen (kein vollständiger serverautoritärer Physik-Replay).
- Rangliste je Rennstrecke. Signierte Rennbelege ermöglichen Wiederherstellung eigener Resultate nach einem Neustart. Free Redis ohne dauerhafte Disk-Persistenz; externe Bereitstellung separat. Offline-Spiel weiter verfügbar.
- Node-Server mit CORS, zufälligen Sitzungstokens, Inputvalidierung, Raumlimits, DNF bei Verbindungsverlust und Rate-Limit. Android Internet nur für die vorgesehenen HTTPS-API-Pfade; übrige externe WebView-Requests blockiert.
- Lokale HTTP-Tests sowie Zwei-Browser-Test und alle Vorgängertests als APK-Gate. Deployment ist unabhängig zu verifizieren; Render-Hobby-Limit von 25 Ressourcen bei Versuch erreicht.
