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
| GSAP (aanvullend hulpmiddel, niet uit de cursus) | de animaties van Finestar vertalen: Finestar gebruikt GSAP zelf; gratis licentie | alleen op de startpagina, in `src/animaties.ts` |
| localStorage + JSON | gegevens bewaren zonder server (Roast & Co. 4.4) | `src/opslag.ts` |
| PostgreSQL | relationele database uit de lessen | `database/` |
| Git + GitHub | versiebeheer en samenwerking | commit per stap |
| Netlify | gratis publicatie: bouwt de site en zet alleen de website online | `netlify.toml`, `npm run netlify` |

**Hoe de delen later kunnen samenwerken:** de interfaces in `src/types.ts` hebben dezelfde velden als de tabellen in de database. Later kan een API (met `fetch`, Roast & Co. stap 5) de functies in `opslag.ts` vervangen, zonder dat de pagina's moeten wijzigen.

## 4. Architectuur
```
App (Vite + TypeScript, Netlify)             Database (PostgreSQL, lokaal)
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
| donkere achtergrond (`#0b0d12`), lichte tekst | de hele site is donker: startpagina, zijbalk en werkruimte; kaarten zijn een tint lichter (`#141821`) |
| aankondigingsbalk en zwevende navigatie in een pil | amber balk *Demo met fictieve gegevens* en een pil-navigatie bovenaan de startpagina |
| hoge hero met dunne kolomlijnen en grote letters erachter | hero met zes kolomlijnen en de letters M-O-N-I-V-A; de titel staat onderaan links, de knoppen rechts |
| genummerde rijen (01, 02 …) met een accentlijn links, dunne lijnen en een pijl | *Wat zit erin* op de startpagina; de gekozen tab in de zijbalk krijgt dezelfde accentlijn |
| grote cijfers met een klein label eronder | *Cijfers die tellen*: de som achter veilig te besteden, met de echte cijfers uit de app |
| titels in hoofdletters in Anton, tekst in Inter Tight | dezelfde twee lettertypes (Google Fonts): alle titels en grote bedragen in Anton, de rest in Inter Tight |
| één amber accent (`#d28f3f`) | hetzelfde accent, voor knoppen, het belangrijkste bedrag en de gekozen tab; groen, geel en rood alleen voor de status van een budget |
| pil-knoppen met een rond pijltje, dunne randen, kleine afgeronde hoeken | `.btn`, `.btn-icoon` en `.kaart` in `style.css` |
| trage, zachte hover-overgangen | `transition duration-300` op knoppen, tabs en rijen |
| intro bij het laden, parallax-letters, tekst die oplicht en inhoud die in beeld schuift bij het scrollen, cijfers die optellen | dezelfde bewegingen op de startpagina, met GSAP (zoals Finestar); in de app blijft het rustig: een paneel schuift in beeld en balken vullen zich. Alles staat uit bij *minder beweging* |

## 7. Publicatie en budget
Netlify (https://moniva-budgetplanner.netlify.app), totaal **€0** (zie de technische documentatie).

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
