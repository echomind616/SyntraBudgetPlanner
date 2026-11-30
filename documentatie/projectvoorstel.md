# Projectvoorstel — Moniva

**Duo:** Jan & Angel · **Opdracht:** Syntra West, Full Stack Development, "Van idee tot live webapplicatie"
**Periode:** 30 november – 2 december 2026 · **Verdediging:** 3 december 2026

## 1. Probleemstelling en doelgroep
Veel studenten en starters weten op het einde van de maand niet waar hun geld naartoe ging. Een bankapp toont transacties, maar geen antwoord op de vraag: *"Hoeveel kan ik deze maand nog uitgeven zonder in de problemen te komen?"*

**Doelgroep:** studenten met een klein maandbudget, starters met hun eerste loon, en iedereen die spaart voor een concreet doel.

**Oplossing:** Moniva, een eenvoudige budgetplanner die rekeningen, budgetten, vaste lasten en spaardoelen samenbrengt en daaruit één bedrag berekent: *veilig te besteden*.

## 2. Functionaliteiten
- Startpagina in de stijl van Finestar, met de knop *Open de app*
- Overzicht: veilig te besteden, inkomsten en uitgaven van de maand, budgetwaarschuwingen, vaste lasten die nog betaald moeten worden, laatste transacties
- Transacties: toevoegen, bekijken, bewerken, verwijderen, zoeken, filteren
- Budgetten per categorie en maand
- Spaardoelen met bijdragen
- Vaste lasten met de knop "Betaald"
- Rapport per maand en voor de laatste zes maanden
- Beheer van categorieën en rekeningen, demogegevens herstellen of alles wissen
- Formuliervalidatie, foutmeldingen en bevestigingen
- Twee businessregels: **budgetbewaking** en **veilig te besteden**

## 3. Technologieplan
| Technologie | Waarom | Hoe |
|---|---|---|
| HTML5 | structuur, toegankelijk (labels, `aria-*`) | één pagina `index.html` met zeven panelen |
| Tailwind CSS 4 + Bootstrap Icons | geleerd in Roast & Co. stap 1–2; eigen huisstijl met `@theme` | `src/style.css` |
| TypeScript | geleerd in Roast & Co. stap 7 en de TS-cursus H1–8; fouten vinden vóór de code draait | alle code in `src/*.ts` |
| Vite + npm | Roast & Co. stap 6: ontwikkelserver en build | `npm run dev`, `npm run build` |
| localStorage + JSON | gegevens bewaren zonder server (Roast & Co. 4.4) | `src/opslag.ts` |
| PostgreSQL | relationele database uit de lessen | `database/` |
| Git + GitHub + GitHub Pages | versiebeheer, samenwerking, gratis publicatie | commit per stap |

**Hoe de delen later kunnen samenwerken:** de interfaces in `src/types.ts` hebben dezelfde velden als de tabellen in de database. Later kan een API (met `fetch`, Roast & Co. stap 5) de functies in `opslag.ts` vervangen, zonder dat de pagina's moeten wijzigen.

## 4. Architectuur
```
App (Vite + TypeScript, GitHub Pages)        Database (PostgreSQL, lokaal)
  paginas/*.ts      schermen                   schema.sql   7 tabellen (3NV)
  berekeningen.ts   businessregels   ◄──────►  seed.sql     zelfde testgegevens
  opslag.ts         localStorage      zelfde   queries.sql  demonstratie
  types.ts          interfaces        model
            geen live koppeling (niet vereist door de opdracht)
```

## 5. Gegevensmodel
Genormaliseerd van een kasboek, een spaarboekje en een budgetplan tot **3NV**, zoals in de werkbon-oefening:
`REKENING`, `CATEGORIE`, `TRANSACTIE`, `BUDGET`, `VASTE_LAST`, `SPAARDOEL` en `SPAARBIJDRAGE` (7 tabellen, 8 relaties). Volledig in `database/Moniva_normalisatie.xlsx`.

## 6. Vormgeving: van Finestar naar Moniva
| Finestar | Moniva |
|---|---|
| donkere achtergrond, lichte tekst | donkere startpagina en zijbalk, lichte werkruimte |
| genummerde blokken (01, 02, 03) en lijsten met dunne lijnen en een pijl | *Hoe werkt het?* en *Wat zit erin?* op de startpagina |
| grote titels in hoofdletters | paginatitels in grote hoofdletters (Space Grotesk) |
| oranje accent | groen en lime |
| pill-knoppen, dunne randen | idem, met Tailwind-componenten `.btn` en `.kaart` |
| hover-overgangen | `transition` op knoppen en tabs |
| inhoud die in beeld schuift bij het scrollen | een paneel schuift zacht in beeld bij het openen van een tab; voortgangsbalken vullen zich (uit bij *minder beweging*) |

## 7. Publicatie en budget
GitHub Pages, totaal **€0** (zie de technische documentatie).

## 8. Planning en taakverdeling
| Dag | Jan | Angel |
|---|---|---|
| Ma 30/11 | projectopzet, huisstijl, gegevens en businessregels | normalisatie en ERD, `schema.sql` |
| Di 1/12 | overzicht, transacties, budgetten | spaardoelen, vaste lasten, rapport, `seed.sql`, `queries.sql` |
| Wo 2/12 | beheer, responsief, publicatie | testplan uitvoeren, documentatie |
| Do 3/12 | verdediging: beide kennen alle code | |

*(Pas de taakverdeling aan wat jullie echt deden.)*

## 9. Kwaliteit en testen
- `npm run check` na elke wijziging (TypeScript)
- testen in Chrome, Edge en Firefox, op 375 px, 768 px en 1280 px
- database op beide laptops: schema, testgegevens, alle query's en de integriteitstests
- resultaten in [testplan.md](testplan.md)
