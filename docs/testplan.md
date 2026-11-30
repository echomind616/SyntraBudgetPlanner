# Testplan en testresultaten — Moniva

**Status-legende:** ✅ geslaagd · ❌ gefaald · ⏳ nog uit te voeren
Tests met ✅ werden uitgevoerd op 30/11/2026 (Chrome, Windows 11). Voer de ⏳-tests uit op beide laptops en vul de kolom “Werkelijk resultaat” aan.

## 1. Transacties
| # | Test | Verwacht resultaat | Werkelijk resultaat | Status |
|---|---|---|---|---|
| T1 | Leeg formulier verzenden | Foutmeldingen bij omschrijving, bedrag en categorie | Drie foutmeldingen onder de velden | ✅ |
| T2 | Uitgave toevoegen (Boodschappen, € 60) | Toast “Transactie toegevoegd.”, transactie bovenaan, totalen aangepast | Zoals verwacht | ✅ |
| T3 | Inkomen toevoegen | Enkel inkomstencategorieën in de lijst; inkomsten stijgen | | ⏳ |
| T4 | Overschrijving zicht → spaar | Geen categorieveld; totaal saldo gelijk, beschikbaar saldo daalt | | ⏳ |
| T5 | Transactie bewerken | Wijziging zichtbaar, toast “Je wijzigingen zijn bewaard.” | | ⏳ |
| T6 | Transactie verwijderen | Bevestigingsvenster; na bevestigen verdwenen | | ⏳ |
| T7 | Zoeken op “super” | Enkel transacties met “super” | | ⏳ |
| T8 | Filter op categorie + maand | Enkel overeenkomende transacties, teller klopt | | ⏳ |
| T9 | Sorteren op bedrag | Hoog → laag, tweede klik laag → hoog | | ⏳ |
| T10 | Bedrag 0 of −5 | “Vul een geldig bedrag groter dan € 0 in.” | | ⏳ |
| T11 | Bedrag 10,999 | “Gebruik maximaal 2 cijfers na de komma.” | | ⏳ |
| T12 | Overschrijving naar dezelfde rekening | “Van- en naar-rekening moeten verschillend zijn.” | | ⏳ |

## 2. Budgetten (businessregel 1)
| # | Test | Verwacht resultaat | Werkelijk resultaat | Status |
|---|---|---|---|---|
| B1 | Budget aanmaken | Kaart verschijnt met 0–x % | | ⏳ |
| B2 | Tweede budget zelfde categorie + maand | “Er bestaat al een budget voor deze categorie in deze maand.” | | ⏳ |
| B3 | Budget bewerken | Nieuwe limiet en percentage | | ⏳ |
| B4 | Budget verwijderen | Bevestiging, kaart verdwijnt, transacties blijven | | ⏳ |
| B5 | Uitgaven tot ≥ 80 % | Oranje balk, badge “Let op”, waarschuwing op dashboard | Demo: Abonnementen 90 %, Boodschappen 89 % | ✅ |
| B6 | Uitgaven precies 100 % | Badge “Bereikt”, “Budget volledig opgebruikt.” | | ⏳ |
| B7 | Uitgave boven limiet | Rode balk, toast “Budget overschreden met € x.” | Boodschappen: “Budget overschreden met € 25,34.” | ✅ |
| B8 | Drempel in Instellingen op 70 % | Meer budgetten krijgen “Let op” | | ⏳ |

## 3. Spaardoelen
| # | Test | Verwacht resultaat | Werkelijk resultaat | Status |
|---|---|---|---|---|
| S1 | Doel aanmaken | Kaart met 0 % | | ⏳ |
| S2 | Doelbedrag 0 of datum in verleden | Foutmelding | | ⏳ |
| S3 | Bijdrage toevoegen (€ 100) | Voortgang stijgt; beschikbaar saldo en “veilig te besteden” dalen met € 100 | Veilig: 1.536,34 → 1.436,34 | ✅ |
| S4 | Bijdrage groter dan resterend bedrag | “Je hebt nog maar € x nodig voor dit doel.” | | ⏳ |
| S5 | Bijdrage groter dan saldo rekening | “Onvoldoende saldo op …” | | ⏳ |
| S6 | Bijdrage verwijderen | Bedrag terug op bronrekening | | ⏳ |
| S7 | Doel bewerken met doel < gespaard | Foutmelding | | ⏳ |

## 4. Vaste lasten (businessregel 2)
| # | Test | Verwacht resultaat | Werkelijk resultaat | Status |
|---|---|---|---|---|
| R1 | Vaste last aanmaken | Verschijnt in lijst en bij komende betalingen | | ⏳ |
| R2 | Vervaldag vóór startdatum | Foutmelding | | ⏳ |
| R3 | Vaste last bewerken | Wijziging zichtbaar | | ⏳ |
| R4 | Markeren als betaald (huur € 690) | Uitgave geboekt, vervaldag +1 maand, saldo −690, openstaand −690, **veilig te besteden ongewijzigd** | Beschikbaar 2.425,02 → 1.735,02; openstaand 803,48 → 113,48; veilig 1.536,34 → 1.536,34 | ✅ |
| R5 | Vaste last deactiveren | Telt niet meer mee in “veilig te besteden” | | ⏳ |
| R6 | Zoeken + filter “Binnenkort” | Correcte selectie | | ⏳ |

## 5. Dashboard
| # | Test | Verwacht resultaat | Werkelijk resultaat | Status |
|---|---|---|---|---|
| D1 | Maandtotalen | Gelijk aan SQL-query 4 (nov.: inkomsten 2.182,36, uitgaven 1.405,63) | Zoals verwacht | ✅ |
| D2 | Veilig te besteden | Gelijk aan SQL-query 10 (€ 1.561,68 bij verse demodata) | App en SQL: € 1.561,68 | ✅ |
| D3 | Uitgaven per categorie | Som = maanduitgaven | € 1.405,63 | ✅ |
| D4 | Grafiek 7 d / 30 d / 6 m / 12 m | Grafiek wisselt, totalen onder grafiek kloppen | | ⏳ |
| D5 | Alles wissen (Instellingen) | Lege toestanden, “Voeg eerst een rekening toe” | | ⏳ |

## 6. Categorieën en rekeningen
| # | Test | Verwacht resultaat | Werkelijk resultaat | Status |
|---|---|---|---|---|
| C1 | Categorie in gebruik verwijderen | Venster om eerst te verplaatsen | | ⏳ |
| C2 | Dubbele categorienaam | “Deze categorie bestaat al.” | | ⏳ |
| A1 | Rekening in gebruik verwijderen | Voorstel om op inactief te zetten | | ⏳ |
| A2 | Negatief beginsaldo | Foutmelding | | ⏳ |

## 7. Responsiviteit en browsers
| # | Test | Verwacht resultaat | Werkelijk resultaat | Status |
|---|---|---|---|---|
| U1 | Smartphone 375 px | Hamburgermenu, één kolom, geen horizontale scroll | Alle 10 schermen zonder horizontale scroll | ✅ |
| U2 | Tablet 768 px | Inschuifbare zijbalk, twee kolommen | | ⏳ |
| U3 | Laptop 1009–1280 px | Volledige zijbalk, tabellen scrollen binnen kaart | Geen horizontale scroll | ✅ |
| U4 | Desktop 1440 px+ | Meerkolommig dashboard | | ⏳ |
| U5 | Firefox, Edge, Safari | Zelfde werking | | ⏳ |
| U6 | Herladen van de pagina | Ingevoerde gegevens blijven bestaan | | ⏳ |
| U7 | Online URL (GitHub Pages) | Zelfde werking als lokaal | | ⏳ |

## 8. Database (PostgreSQL 18)
| # | Test | Verwacht resultaat | Werkelijk resultaat | Status |
|---|---|---|---|---|
| DB1 | `schema.sql` uitvoeren | 8 tabellen, 3 views, 4 triggers, geen fouten | Zoals verwacht | ✅ |
| DB2 | `seed.sql` uitvoeren | 1 gebruiker, 3 rekeningen, 11 categorieën, 137 transacties, 10 budgetten, 3 doelen, 18 bijdragen, 6 vaste lasten | Zoals verwacht | ✅ |
| DB3 | `queries.sql` uitvoeren | Alle 10 query’s geven resultaat; CRUD-blok wordt teruggedraaid | Zoals verwacht | ✅ |
| DB4 | Negatief bedrag | Fout `chk_tx_amount` | Zoals verwacht | ✅ |
| DB5 | Onbestaande rekening | Fout foreign key | Zoals verwacht | ✅ |
| DB6 | Inkomstencategorie bij uitgave | Fout uit trigger | “Categorie 1 past niet bij transactietype uitgave” | ✅ |
| DB7 | Dubbel budget | Fout `uq_budgets_period` | Zoals verwacht | ✅ |
| DB8 | Categorie in gebruik verwijderen | Fout RESTRICT | Zoals verwacht | ✅ |
| DB9 | Dubbel e-mailadres | Fout `users_email_key` | Zoals verwacht | ✅ |
| DB10 | Op laptop van cursist 2 | Zelfde resultaten | | ⏳ |
