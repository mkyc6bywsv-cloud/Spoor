# Spoor — PWA MVP

Een Nederlandstalige, mobile-first Progressive Web App voor een persoonlijke tijdlijn.

## Publiceren via GitHub Pages
1. Upload de **inhoud** van deze map naar de root van je GitHub-repository.
2. Open de repository op GitHub → **Settings** → **Pages**.
3. Bij **Build and deployment** kies je **Deploy from a branch**.
4. Kies branch `main`, map `/ (root)` en druk **Save**.
5. Wacht tot GitHub Pages de website publiceert. De URL is meestal `https://mkyc6bywsv-cloud.github.io/Spoor/`.

## Installeren op iPhone
1. Open de gepubliceerde URL in Safari.
2. Tik op Deel (vierkant met pijl omhoog).
3. Kies **Zet op beginscherm** en bevestig.

## Wat zit erin
- Tijdlijn met toevoegen, bewerken, verwijderen en zoeken
- Datum, categorie, plek, verhaal en optionele foto
- Overzicht van plekken, tellingen en eenvoudige inzichten
- JSON-export en import voor back-ups
- Service worker voor de app-shell/offline openen
- PWA-manifest en app-icoon

## Privacy en beperkingen
- De gegevens worden lokaal in de browser op dit apparaat bewaard; er is geen account, cloudsync of server.
- Foto's worden als data-URL in browseropslag bewaard; de app beperkt uploads tot 4 MB per foto. Browseropslag is niet gegarandeerd en kan door iOS worden gewist. Exporteer regelmatig een back-up.
- Deze MVP vraagt geen achtergrondlocatie en volgt je niet.
- GitHub Pages publiceert de appbestanden op internet. Zet nooit persoonlijke dagboekgegevens, foto's, wachtwoorden of API-sleutels in de repository.
- Dit is een PWA, geen native Swift-app. Voor echte iOS-integraties, betrouwbare cloudback-up/synchronisatie, accounts, versleuteling en automatische locatiegeschiedenis is een aparte backend en verdere ontwikkeling nodig.

## Lokaal testen
Serveer de map via een lokale HTTP-server; service workers werken niet vanaf `file://`.
