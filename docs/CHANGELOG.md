# Versiegeschiedenis - Fanfare QR-Kassa

## v1.1.1 - 27 november 2026

**Betere invoer op oudere smartphones.**

- Handmatig bedrag invoeren kan nu worden afgerond met de toetsenbordactie **Ga/Enter** waar het toestel die aanbiedt.
- Het bedragveld gebruikt `enterkeyhint=go` zodat ondersteunde Android- en iPhone-toetsenborden rechtstreeks een Ga-knop tonen.
- Naast het bedrag staat een compacte knop **QR →** als vaste fallback voor toestellen zoals de Galaxy S8 waar de numerieke toetsenbordactie niet rechtstreeks zichtbaar is.
- Na **Ga/Enter** of **QR →** sluit het toetsenbord en scrollt de app automatisch naar het QR-scherm, hetzelfde gedrag als bij de knoppen €2/€5/€10/€20.
- Alle functies uit v1.1.0 blijven behouden: compacte mobiele layout, automatische reset, beheerbare standaardmededeling en dezelfde GitHub Pages-link.

## v1.1.0 - 27 november 2026

**Compactere mobiele bediening + beheerinstellingen.**

- Donkerblauwe hoofding op smartphone ongeveer gehalveerd in hoogte.
- Invoerscherm compacter zodat bedrag, mededeling en snelle bedragen zonder onnodig scrollen zichtbaar zijn.
- QR-code op smartphone verkleind zodat rekeninggegevens sneller mee in beeld staan.
- Knop **Nieuwe betaling** bovenaan het QR-scherm geplaatst en compacter gemaakt.
- Automatische nieuwe betaling toegevoegd; standaard na 30 seconden nadat een geldige QR-code zichtbaar is.
- Beheerder kan lokaal per smartphone de automatische reset instellen van 0 t/m 600 seconden; 0 schakelt de automatische reset uit.
- Beheerder kan lokaal per smartphone de basis van de standaardmededeling instellen.
- De app voegt aan die basis alleen de lokale datum toe in formaat `JJJJMMDD`, bv. `Barontvangst 20261127`; geen sessiecode of volgnummer.
- Gebruiker kan de mededeling voor één betaling vrij aanpassen; de aangepaste tekst wordt onmiddellijk in de EPC/SEPA-QR-code verwerkt.
- Na handmatige of automatische reset wordt de beheerdersstandaard opnieuw geladen.
- Beheerinstellingen worden lokaal bewaard en blijven behouden na app-updates.
- Updategedrag verbeterd: dezelfde bestaande GitHub Pages-link en bestaande beginscherm-snelkoppelingen blijven werken; bij internetverbinding neemt de nieuwe service worker automatisch over.

## v1.0.0 - 6 november 2026

**Eerste versie.**

- Offline werkende webapp voor Android en iPhone, na eenmalige installatie via HTTPS.
- Vaste begunstigde en IBAN van Koninklijke Fanfare Nut en Vermaak.
- Standaard mededeling `Barontvangst`, rechtstreeks wijzigbaar.
- EPC SCT QR-code (BCD, versie 002, UTF-8), automatisch opnieuw opgebouwd bij invoer.
- Snelle bedragknoppen, grote mobiele interface, opnieuw beginnen met één tik.
- Geen provider, transactiekosten, cookies, bankkoppeling of valse bevestiging.
- Eenvoudige Windows-scripts voor eerste publicatie, toekomstige patches en updates.

### Versiebeheerregels

1. Nooit bestaande versie overschrijven zonder hoger versienummer.
2. Alle gewijzigde bestanden opnemen in patch, met SHA256 en een expliciete bronversie.
3. `VERSIE.txt`, `docs/version.json`, `docs/assets/config.js` en `docs/sw.js` samen aanpassen.
4. Betalingsgegevens niet wijzigen zonder expliciete goedkeuring.
5. Na patch automatisch een veiligheidskopie bewaren; vervolgens expliciet publiceren.
6. Alle updates testen op Android, iPhone, online én offline. Zonder live-banktest nooit beweren dat een bankbetaling is bevestigd.
