# Testplan en testresultaten — Moniva

✅ geslaagd · ⏳ nog uit te voeren op beide laptops
De ✅-tests zijn uitgevoerd op 30/11/2026 in Chrome (Windows 11), met verse demogegevens.

## 1. Transacties
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| T1 | Leeg formulier versturen | Browser houdt het formulier tegen, velden worden rood | Geweigerd | ✅ |
| T2 | Uitgave "Boodschappen" €20 toevoegen | Melding, transactie bovenaan de lijst | "Boodschappen: Budget overschreden met €6,20." | ✅ |
| T3 | Omschrijving `<b>test</b>` | Haakjes letterlijk zichtbaar | Letterlijk getoond | ✅ |
| T4 | Zoeken op "test" | Alleen die transactie | 1 transactie(s) | ✅ |
| T5 | Bewerken: bedrag aanpassen | Formulier gevuld, na bewaren nieuwe waarde | | ⏳ |
| T6 | Verwijderen | Bevestiging, daarna weg | | ⏳ |
| T7 | Filter Soort / Categorie / Maand | Juiste selectie | | ⏳ |
| T8 | Bedrag 0 | "Vul een bedrag groter dan €0 in." of browserfout | | ⏳ |

## 2. Budgetten (businessregel 1)
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| B1 | Demo deze maand | Boodschappen 94% "Let op" | 94%, nog €13,80 over | ✅ |
| B2 | Uitgave boven de limiet | Rode balk, "Overschreden" | Zie T2 | ✅ |
| B3 | Tweede budget voor dezelfde categorie en maand | Foutmelding | | ⏳ |
| B4 | Budget bewerken en verwijderen | Werkt, transacties blijven | | ⏳ |
| B5 | Budget precies opgebruikt | "Opgebruikt" | | ⏳ |
| B6 | Schakelaar *Alleen wat aandacht vraagt* | Alleen budgetten op 80% of meer; is er geen, dan een melding | 4 kaarten → "Geen budgetten die aandacht vragen in december 2026." | ✅ |

## 3. Spaardoelen
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| S1 | Bijdrage €75 voor Citytrip | Saldo −75, "nog te sparen" −75, veilig gelijk | €1590,09 → €1590,09 | ✅ |
| S2 | Bijdrage groter dan nodig of groter dan saldo | Foutmelding | | ⏳ |
| S3 | Streefdatum in het verleden | Foutmelding | | ⏳ |
| S4 | Doel verwijderen | Bijdragen weg, saldo terug hoger | | ⏳ |

## 4. Vaste lasten (businessregel 2)
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| V1 | "Betalen" voor Gsm (€20) op het overzicht | Saldo −20, openstaand −20, veilig gelijk | €1685,09 → €1665,09; €20 → €0; veilig €1590,09 blijft | ✅ |
| V2 | Dag 31 ingeven | Geweigerd (1 tot 28) | | ⏳ |
| V3 | Schakelaar *Actief* uitzetten in de lijst | Status *Inactief*, telt niet meer mee bij "nog te betalen"; weer aanzetten herstelt dat | Huur studio: `actief` false en weer true, melding getoond | ✅ |
| V4 | Schakelaar *Toon ook inactieve* uit | Inactieve vaste lasten verdwijnen uit de lijst | 5 rijen → 4 rijen | ✅ |
| V5 | Knop *Betalen* in de kolom *Deze maand* | Transactie erbij, status wordt *Betaald* | 16 → 17 transacties, 4 → 3 open | ✅ |

## 5. Overzicht en rapport
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| O1 | Inkomsten en uitgaven november | Gelijk aan SQL-query 2 | €1890,00 en €1116,68, ook in SQL | ✅ |
| O2 | Saldo | Gelijk aan SQL-query 8 | €1705,09 (1694,09 + 11,00) | ✅ |
| O3 | Rapport: uitgaven per categorie | Som = uitgaven van de maand | | ⏳ |
| O4 | Saldoverloop: het laatste punt | Gelijk aan *Saldo van je rekeningen* | €2231,77 in beide | ✅ |
| O5 | Saldoverloop: met de muis over de grafiek | Aanwijzer met datum en saldo van die dag | 19/11/2026 · €1146,17 | ✅ |
| O6 | Uitgaven per categorie | Vijf delen, de lijst telt op tot het totaal in het midden | 739,50 + 237,75 + 92,49 + 39,50 + 33,99 = €1143,23; 53% van de inkomsten | ✅ |
| O7 | *Dashboard aanpassen*: schakelaar *Saldoverloop* uit | Het blok verdwijnt, het andere blok krijgt de hele breedte | Verborgen; kaart van 396 px naar 938 px | ✅ |
| O8 | Herladen na O7 | De keuze is onthouden | Blok nog verborgen, schakelaar uit | ✅ |
| O9 | Overzicht op 500 px met beide grafieken | Geen horizontale scroll | Geen horizontale scroll | ✅ |

## 6. Beheer
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| C1 | Categorie "Loon" (in gebruik) verwijderen | Geweigerd met melding | "Loon wordt nog 2× gebruikt …" | ✅ |
| C2 | Dubbele categorienaam | "Deze categorie bestaat al." | | ⏳ |
| C3 | Demogegevens herstellen | Alles terug zoals bij de start | | ⏳ |

## 6b. Startpagina en gegevens wissen
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| L1 | De site openen | Startpagina zichtbaar, app verborgen, *Veilig te besteden* toont het echte bedrag | Startpagina, €1610,09 | ✅ |
| L2 | *Open de app* of een rij onder *Wat zit erin?* | De app opent op dat tabblad | Rij *Budgetten* opent Budgetten | ✅ |
| L3 | Logo in de zijbalk | Terug naar de startpagina | Startpagina zichtbaar | ✅ |
| L4 | Startpagina op 375 px | Geen horizontale scroll | Geen horizontale scroll | ✅ |
| C4 | *Alles wissen* in Beheer | Bevestiging, daarna zijn alle lijsten leeg; alle 7 tabbladen blijven werken | 0 records, alle tabbladen openen, console leeg | ✅ |
| C5 | Na *Alles wissen*: *Demogegevens herstellen* | De demo is terug | 2 rekeningen, 8 categorieën, 26 transacties | ✅ |
| C6 | Na *Alles wissen*: een eigen rekening, categorie en transactie toevoegen | Werkt, cijfers kloppen | | ⏳ |

## 6c. Rondleiding
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| W1 | `tutorial/index.html` volledig afspelen | Zeven scènes na elkaar, beginnend op het overzicht; eindkaart; geen fouten in de console | Afgespeeld in ± 1 min 50 s op snelheid 1,2×; de startpagina komt niet in beeld; console leeg | ✅ |
| W2 | Eigen gegevens vóór de rondleiding | Na afloop staan ze er weer | Eigen rekening en dashboardkeuze teruggezet | ✅ |
| W3 | Een stip aanklikken of `?scene=3` | De rondleiding start bij die scène | | ⏳ |
| W4 | Online versie van de rondleiding | Werkt zoals lokaal | | ⏳ |

## 7. Responsief en technisch
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| R1 | Smartphone 375 px | Hamburgermenu, geen horizontale scroll | Alle 7 tabbladen in orde | ✅ |
| R2 | Laptop ± 1000 px | Geen horizontale scroll | Alle 7 tabbladen in orde | ✅ |
| R3 | Console | Geen fouten | Geen fouten | ✅ |
| R4 | `npm run build` | Geen TypeScript-fouten | Gelukt | ✅ |
| R5 | Herladen | Gegevens blijven (localStorage) | | ⏳ |
| R6 | Online versie (GitHub Pages) | Werkt zoals lokaal | | ⏳ |
| R7 | Kapotte gegevens in localStorage (3 foute transacties, budget met limiet 0, `vasteLasten` geen lijst) | App blijft werken, foute records vallen weg | Overzicht getekend, console leeg | ✅ |
| R8 | *Minder beweging* aan in het besturingssysteem | Geen animaties | | ⏳ |
| R9 | Nieuwe huisstijl (donker, Anton, amber): alle 7 tabbladen en de startpagina op 375 px | Geen horizontale scroll, alles leesbaar | Geen horizontale scroll; transactie toevoegen werkt | ✅ |
| R10 | Animaties op de startpagina (GSAP) in Chrome | Intro speelt, cijfers tellen op, blokken schuiven in beeld, geen fouten in de console | Na 3 s alles zichtbaar; €372,98 → €1943,29; console leeg; ook op 500 px | ✅ |
| R11 | Zelfde in Edge en Firefox | Zelfde gedrag | | ⏳ |
| R12 | *Minder beweging* aan: startpagina | Alles staat er meteen, niets beweegt | Alles meteen zichtbaar, console leeg | ✅ |

## 8. Database (PostgreSQL 18)
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| D1 | schema.sql | 7 tabellen, geen fouten | Gelukt | ✅ |
| D2 | seed.sql | 2 rekeningen, 8 categorieën, 5 vaste lasten, 8 budgetten, 26 transacties, 2 spaardoelen, 4 bijdragen | Gelukt | ✅ |
| D3 | queries.sql | 10 query's + CRUD werken | Gelukt | ✅ |
| D4 | Negatief bedrag | CHECK-fout | `transactie_bedrag_check` | ✅ |
| D5 | Onbestaande categorie | FOREIGN KEY-fout | `transactie_categorienr_fkey` | ✅ |
| D6 | Dubbel budget (zelfde categorie en maand) | UNIQUE-fout | `budget_categorienr_maand_key` | ✅ |
| D7 | Gebruikte categorie verwijderen | FOREIGN KEY-fout | `budget_categorienr_fkey` | ✅ |
| D8 | Vaste last op dag 31 | CHECK-fout | `vaste_last_dag_check` | ✅ |
| D9 | Op de laptop van cursist 2 | Zelfde resultaten | | ⏳ |
| D10 | Budget met maand `banaan!` | CHECK-fout | `budget_maand_check` | ✅ |
| D11 | Categorie met kleur `rood` | CHECK-fout | `categorie_kleur_check` | ✅ |
