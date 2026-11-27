FANFARE QR-KASSA - RELEASE 1.1.1 - 27 NOVEMBER 2026
=====================================================

BELANGRIJK: DE BESTAANDE LINK BLIJFT DEZELFDE
https://lasoen.github.io/QR-code/

Dus: GEEN nieuwe link maken en de bestaande snelkoppelingen op iPhone/Android NIET verwijderen.
Publiceer de nieuwe bestanden gewoon opnieuw in dezelfde GitHub repository LASOEN/QR-code en dezelfde map /docs.

NIEUW IN 1.1.1
- Handmatig bedrag: druk op Ga/Enter en de app schuift direct naar de QR-code.
- Het bedragveld vraagt op ondersteunde mobiele toetsenborden expliciet om de actie Ga.
- Op oudere Android-toestellen zoals de Galaxy S8 staat naast het bedrag altijd een kleine knop QR ->.
- QR -> sluit het toetsenbord en schuift direct naar de QR-code; dus geen extra toetsenbordscherm nodig.
- Alle functies van 1.1.0 blijven behouden: compacte layout, automatische reset, beheerinstellingen en basisomschrijving + datum.


BANKGEGEVENS - ONGEWIJZIGD
Naam: KONINKLIJKE FANFARE NUT EN VERMAAK
IBAN: BE34 7373 0730 0790
Fabrieksstandaard basisomschrijving: Barontvangst
Automatische mededeling: Barontvangst JJJJMMDD (bv. Barontvangst 20261127)

EENVOUDIG PUBLICEREN VIA GITHUB WEBSITE
1. Ga naar https://github.com/LASOEN/QR-code
2. Open de map docs.
3. Kies Add file -> Upload files.
4. Upload de INHOUD van de nieuwe map docs, inclusief de map assets.
5. Bestaande bestanden met dezelfde naam moeten worden vervangen/overschreven.
6. Onderaan: Commit changes.
7. Settings -> Pages hoeft NIET opnieuw ingesteld te worden. Het blijft main + /docs.
8. Open daarna de bestaande link: https://lasoen.github.io/QR-code/
9. Controleer rechtsboven dat v1.1.1 zichtbaar is.
10. Open de app eenmaal met internet op elke vaste telefoon. De bestaande beginscherm-link neemt de update automatisch over.
11. Test daarna opnieuw in vliegtuigmodus.

PUBLICEREN MET GIT (als deze map lokaal al aan GitHub gekoppeld is)
Dubbelklik 03_PUBLICEREN.bat.

PATCH VAN 1.1.0 NAAR 1.1.1
Gebruik PATCH_1.1.0_NAAR_1.1.1.zip samen met 02_PATCH_EN_PUBLICATIE.bat als je lokaal v1.1.0 gebruikt.

BELANGRIJK BIJ ECHTE BETALINGEN
- De QR is EPC/SEPA, geen Payconiq-, Bancontact- of Wero-code.
- Een scan is geen betalingsbevestiging. Controleer de rekening.
- Controleer voor ingebruikname nogmaals naam, IBAN, bedrag en mededeling met een kleine testbetaling.
