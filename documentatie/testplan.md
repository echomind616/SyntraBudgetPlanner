# Testplan en testresultaten — Moniva

✅ geslaagd · ⏳ nog uit te voeren op beide laptops · ❌ fout gevonden
De ✅-tests zijn uitgevoerd op 30/11/2026 in Chrome (Windows 11), met verse demogegevens.

## 1. Transacties
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| T1 | Leeg formulier versturen | Browser houdt het formulier tegen, velden worden rood | Geweigerd | ✅ |
| T2 | Uitgave "Boodschappen" €20 toevoegen | Melding, transactie bovenaan de lijst | "Boodschappen: Budget overschreden met €6,20." | ✅ |
| T3 | Omschrijving `<b>test</b>` | Haakjes letterlijk zichtbaar | Letterlijk getoond | ✅ |
| T4 | Zoeken op "test" | Alleen die transactie | 1 transactie(s) | ✅ |
| T5 | Bewerken: bedrag aanpassen | Formulier gevuld, na bewaren nieuwe waarde | Formulier gevuld (knop "Wijziging bewaren"), €20 → €33,50 bewaard; Annuleren maakt leeg | ✅ |
| T6 | Verwijderen | Bevestiging, daarna weg | Bevestiging "Transactie … verwijderen?", daarna weg | ✅ |
| T7 | Filter Soort / Categorie / Maand | Juiste selectie | Inkomsten 3, Boodschappen 11, oktober 14, combinatie 6: gelijk aan de gegevens; zoeken negeert hoofdletters | ✅ |
| T8 | Bedrag 0 | "Vul een bedrag groter dan €0 in." of browserfout | Browser weigert (min 0,01); ook −5 en 12,345 geweigerd | ✅ |

## 2. Budgetten (businessregel 1)
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| B1 | Demo deze maand | Boodschappen 94% "Let op" | 94%, nog €13,80 over | ✅ |
| B2 | Uitgave boven de limiet | Rode balk, "Overschreden" | Zie T2 | ✅ |
| B3 | Tweede budget voor dezelfde categorie en maand | Foutmelding | "Voor deze categorie bestaat al een budget in deze maand." | ✅ |
| B4 | Budget bewerken en verwijderen | Werkt, transacties blijven | Bewerken en verwijderen werken, 26 transacties blijven | ✅ |
| B5 | Budget precies opgebruikt | "Opgebruikt" | Overig €25 van €25: "Opgebruikt", "Budget volledig opgebruikt." | ✅ |
| B6 | Schakelaar *Alleen wat aandacht vraagt* | Alleen budgetten op 80% of meer; is er geen, dan een melding | 4 kaarten → "Geen budgetten die aandacht vragen in december 2026." | ✅ |

## 3. Spaardoelen
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| S1 | Bijdrage €75 voor Citytrip | Saldo −75, "nog te sparen" −75, veilig gelijk | €1590,09 → €1590,09 | ✅ |
| S2 | Bijdrage groter dan nodig of groter dan saldo | Foutmelding | "Er staat niet genoeg geld op die rekening." en "Je hebt nog maar €825,00 nodig" | ✅ |
| S3 | Streefdatum in het verleden | Foutmelding | Verleden én vandaag geweigerd: "De streefdatum moet in de toekomst liggen." | ✅ |
| S4 | Doel verwijderen | Bijdragen weg, saldo terug hoger | Noodfonds weg met zijn 3 bijdragen, saldo €869,09 → €1569,09 | ✅ |

## 4. Vaste lasten (businessregel 2)
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| V1 | "Betalen" voor Gsm (€20) op het overzicht | Saldo −20, openstaand −20, veilig gelijk | €1685,09 → €1665,09; €20 → €0; veilig €1590,09 blijft | ✅ |
| V2 | Dag 31 ingeven | Geweigerd (1 tot 28) | Browser weigert (max 28); ook 0 en 2,5 geweigerd | ✅ |
| V3 | Schakelaar *Actief* uitzetten in de lijst | Status *Inactief*, telt niet meer mee bij "nog te betalen"; weer aanzetten herstelt dat | Huur studio: `actief` false en weer true, melding getoond; Gsm inactief: "nog te betalen" €20 → €0 | ✅ |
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
| C2 | Dubbele categorienaam | "Deze categorie bestaat al." | "Deze categorie bestaat al.", ook voor "loon" in kleine letters | ✅ |
| C3 | Demogegevens herstellen | Alles terug zoals bij de start | Terug naar 26 transacties, 8 budgetten, 2 spaardoelen, 5 vaste lasten | ✅ |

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

## 6c. De twee video's
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| W1 | `tutorial/index.html` volledig afspelen, met geluid | Zes stappen en het stukje Extra na elkaar, beginnend op het overzicht; eindkaart; elk geluidsfragment speelt; geen fouten in de console | Afgespeeld in ± 1 min 50 s op snelheid 2× (± 3,5 min op 1×); 30 van de 30 fragmenten gestart en uitgesproken; console leeg | ✅ |
| W2 | Eigen gegevens vóór de video | Na afloop staan ze er weer | Eigen gegevens en dashboardkeuze staan er na de eindkaart weer; de tijdelijke sleutel is weg | ✅ |
| W3 | `?scene=4` (of een stip aanklikken) | De video start bij die stap, met de gegevens van de vorige stappen | Start bij stap 4; de uitgave van stap 2 staat er en de betaling van stap 4 lukt | ✅ |
| W4 | Online versie van de video's | Werkt zoals lokaal | | ⏳ |
| W5 | `tutorial/database.html` volledig afspelen, met geluid | Zes stappen, de juiste tabellen en relaties lichten op en de camera zoomt erop in, eindkaart, geen fouten in de console | Afgespeeld in ± 2 min op snelheid 2× (± 4 min op 1×); 29 van de 29 fragmenten gestart en uitgesproken; per stap de verwachte tabellen (bv. stap 2: transactie, categorie, rekening en hun twee relaties); console leeg | ✅ |
| W7 | De cijfers in video 1 en video 2 | Dezelfde in de twee video's | Boodschappen na de uitgave van €40: €276,20 van €250, overschreden met €26,20, in de app en in de SQL | ✅ |
| W8 | De video in een laag venster (± 720 px hoog) | Het hele podium blijft in beeld | Podium van 65 tot 713 px in een venster van 722 px | ✅ |
| W6 | De SQL uit de animatie op de echte database | Zelfde uitkomsten en foutmeldingen | inkomen 1890,00 en uitgave 1116,68 voor november (12 rijen); 276,20 voor Boodschappen; `transactie_bedrag_check`, `budget_categorienr_maand_key`, `budget_categorienr_fkey`; 3 bijdragen mee verwijderd | ✅ |

## 7. Responsief en technisch
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| R1 | Smartphone 375 px | Hamburgermenu, geen horizontale scroll | Alle 7 tabbladen in orde | ✅ |
| R2 | Laptop ± 1000 px | Geen horizontale scroll | Alle 7 tabbladen in orde | ✅ |
| R3 | Console | Geen fouten | Geen fouten | ✅ |
| R4 | `npm run build` | Geen TypeScript-fouten | Gelukt | ✅ |
| R5 | Herladen | Gegevens blijven (localStorage) | Na herladen staan de wijzigingen er nog | ✅ |
| R6 | Online versie (Netlify) in de eigen browser nalopen | Werkt zoals lokaal | | ⏳ |
| R13 | Online versie op Netlify | Site en rondleiding laden; broncode en database zijn niet bereikbaar | `/`, `/tutorial/` en de assets geven 200; `/src/main.ts`, `/database/schema.sql` en `/package.json` geven 404 | ✅ |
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
| D12 | Query 7 met een spaardoel zonder bijdragen | Doel staat erbij met €0 en 0% | Eerst ontbrak het doel (gewone `JOIN`); na de fix met `LEFT JOIN` + `COALESCE` staat het erbij | ✅ |
| D13 | Omschrijving of naam met alleen spaties (transactie, categorie, rekening, vaste last, spaardoel) | CHECK-fout | `transactie_omschrijving_check`, `categorie_naam_check`, … (eerst aanvaard) | ✅ |
| D14 | Spaardoel Noodfonds (3 bijdragen) verwijderen | Doel en zijn bijdragen weg, zoals in de app | 4 → 1 bijdrage (`ON DELETE CASCADE`; eerst FOREIGN KEY-fout) | ✅ |
| D15 | Vaste last Huur verwijderen | Betalingen blijven, zonder koppeling, zoals in de app | 26 transacties, 2× huur met `vastelastnr` leeg (`ON DELETE SET NULL`; eerst FOREIGN KEY-fout) | ✅ |
| D16 | Te lange omschrijving, bedrag 100 miljoen, tekst als bedrag, 31 februari | Fout | Alle vier geweigerd door de kolomtypes | ✅ |
| D17 | `supabase.sql` (lokaal op PostgreSQL 18) | RLS staat aan op de 7 tabellen; `queries.sql` blijft werken | 7 × `rowsecurity = true`; alle query's lopen | ✅ |
| D18 | De scripts op Supabase zelf | 7 tabellen met de testgegevens, RLS aan | 2/8/5/8/26/2/4 rijen; november €1890,00 en €1116,68, saldo €1694,09 + €11,00 (zelfde als lokaal); 8 integriteitstests geweigerd | ✅ |
| D19 | De publieke API van Supabase met de publieke sleutel | Lezen geeft niets, schrijven wordt geweigerd | Lezen: lege lijst; schrijven: "violates row-level security policy" | ✅ |

## 9. Foute invoer in de app (getest op 30/11/2026 in Chrome)
| # | Test | Verwacht | Resultaat | Status |
|---|---|---|---|---|
| F1 | Omschrijving of naam met alleen spaties (transactie, spaardoel, vaste last, categorie) | Foutmelding | "Geef een omschrijving in." / "Geef … een naam." | ✅ |
| F2 | Dubbele rekeningnaam (ook in kleine letters) | Foutmelding | "Er bestaat al een rekening met deze naam." | ✅ |
| F3 | Negatief beginsaldo | Geweigerd | Browser weigert (min 0) | ✅ |
| F4 | `<b>test</b>` als omschrijving | Letterlijk getoond | Letterlijk, geen vette tekst | ✅ |
| F5 | Gebruikte vaste last (Huur) verwijderen | Betalingen blijven, zonder koppeling | 26 transacties, 2× huur zonder koppeling | ✅ |
| F6 | Budget of vaste last voor een inkomen-categorie | Niet mogelijk | Keuzelijst toont alleen uitgavencategorieën | ✅ |
| F7 | Tweede spaardoel met de naam "Noodfonds" (ook "NOODFONDS") | Foutmelding (database heeft `UNIQUE`) | Eerst aanvaard; na de fix: "Er bestaat al een spaardoel met deze naam." | ✅ |
| F8 | Bedrag van €100 000 000 | Geweigerd (database: max €99 999 999,99) | Eerst aanvaard; na de fix weigert de browser (`max="99999999.99"` op elk bedragveld). €99 999 999,99 mag wel | ✅ |
| F9 | Transactie op 1/1/2999 | Geweigerd | Eerst aanvaard; na de fix: "De datum mag niet meer dan een jaar in de toekomst liggen." Precies 1 jaar mag, 1 jaar + 1 dag niet | ✅ |
| F10 | Spaardoel met €500 per maand voor een doel van €100 | Geweigerd | Eerst aanvaard; na de fix: "Het bedrag per maand kan niet groter zijn dan het doelbedrag." Gelijk mag wel. Database: `CHECK (per_maand <= doelbedrag)` | ✅ |
| F11 | Console tijdens alle tests | Geen fouten | Geen fouten | ✅ |
