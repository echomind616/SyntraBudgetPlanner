# Projectvoorstel — Moniva

**Duo:** Jan & Angel · **Opdracht:** Syntra West, Full Stack Development — “Van idee tot live webapplicatie”
**Periode:** 30 november – 2 december 2026 · **Verdediging:** 3 december 2026

## 1. Probleemstelling en doelgroep
Veel studenten en starters weten aan het einde van de maand niet waar hun geld naartoe ging. Bankapps tonen transacties, maar geen antwoord op de vraag: *“Hoeveel kan ik vandaag nog uitgeven zonder in de problemen te komen?”*

**Doelgroep:** studenten met een beperkt maandbudget, jonge werknemers met hun eerste loon, en iedereen die wil sparen voor een concreet doel.

**Oplossing:** Moniva, een overzichtelijke budgetplanner die rekeningen, budgetten, vaste lasten en spaardoelen combineert en daaruit één bedrag berekent: *veilig te besteden*.

## 2. Functionaliteiten (minimaal)
- Dashboard met kerncijfers, grafiek en waarschuwingen
- Transacties: CRUD, zoeken, filteren, sorteren
- Budgetten per categorie en maand (CRUD)
- Spaardoelen met bijdragen (CRUD)
- Vaste lasten met vervaldagen en “betaald”-actie (CRUD)
- Rapporten met maandvergelijking en CSV-export
- Beheer van categorieën en rekeningen
- Formuliervalidatie, foutmeldingen en bevestigingen
- Twee businessregels: **budgetbewaking** en **veilig te besteden**

## 3. Technologieplan
| Technologie | Waarom | Waarvoor / hoe |
|---|---|---|
| HTML5 | Basis van elke webpagina, semantisch en toegankelijk | Structuur van `index.html` en `app.html` |
| CSS3 (custom properties, grid, flexbox, media queries) | Eigen Finestar-geïnspireerde huisstijl en responsiviteit | `css/style.css`, `css/landing.css` |
| Bootstrap 5 | Geleerd in de cursus; grid, modals, toasts en formulieren zonder alles zelf te bouwen | Layout-raster, modals voor formulieren, toastmeldingen |
| JavaScript (ES6+) | Interactiviteit, berekeningen en validatie zonder framework | Router, CRUD, businessregels, grafiek |
| localStorage | Gegevens bewaren zonder backend (toegelaten door de opdracht) | `js/store.js` |
| PostgreSQL | Relationele database uit de cursus (pgAdmin/psql) | Afzonderlijke database met 8 tabellen |
| Git + GitHub | Versiebeheer, samenwerking, bewijs van bijdragen | Commits per stap |
| GitHub Pages | Gratis publieke URL voor een statische site | Publicatie van de frontend |

**Samenwerking tussen de onderdelen:** de frontend bevat dezelfde tabellen als JavaScript-arrays (`accounts`, `categories`, `transactions`, …) met dezelfde velden en relaties als de SQL-tabellen. Later kan een API (bv. Node.js + Express) de `Store`-functies vervangen door HTTP-aanvragen naar de database, zonder dat de schermen moeten wijzigen.

## 4. Architectuur
```
Frontend (statisch, GitHub Pages)           Database (lokaal, PostgreSQL)
┌────────────────────────────────┐          ┌──────────────────────────────┐
│ pages/*.js  → schermen          │          │ schema.sql  tabellen, FK,    │
│ ui.js       → componenten       │          │             CHECK, triggers  │
│ calculations.js → businessregels│  zelfde  │ seed.sql    testgegevens     │
│ validation.js   → validatie     │ ◄──────► │ queries.sql demonstraties    │
│ store.js    → localStorage      │  model   │ views       zelfde formules  │
└────────────────────────────────┘          └──────────────────────────────┘
          geen live koppeling (niet vereist door de opdracht)
```

## 5. Gegevensmodel
8 tabellen: `users`, `accounts`, `categories`, `transactions`, `budgets`, `savings_goals`, `savings_contributions`, `recurring_payments`. Zie het ERD in de [technische documentatie](technische-documentatie.md#4-gegevensmodel-en-erd).

## 6. Vormgeving — vertaling van Finestar
| Finestar | Moniva |
|---|---|
| Donkere achtergrond, lichte tekst | Donkere zijbalk (#101510) + lichte werkruimte (#F3F5F0) |
| Anton + Inter Tight | Space Grotesk + Inter |
| Oranje accent #D28F3F | Bosgroen #285B42 + lime #C4E66A |
| Reuzegrote hoofdletterkoppen | Paginatitels en hero in grote hoofdletters |
| Kolommen letters met parallax | Kolommen cijfers en €-tekens met parallax |
| Afbeelding schaalt 1.00 → 1.30 | Euro-cirkel schaalt 1.00 → 1.30 |
| Vastgepinde elementen, fade-ins | Vastgepinde uitleg “veilig te besteden”, scroll-reveals |
| Pill-knoppen, dunne randen | Idem, met iets grotere kaarthoeken (14 px) |

Animaties in de app zelf zijn korter en rustiger (200–700 ms), omdat het een productiviteitstool is. `prefers-reduced-motion` wordt gerespecteerd.

## 7. Online publicatie en budget
Totaalbudget: **€ 0**. Zie het [kostenoverzicht](technische-documentatie.md#8-publicatie-en-kosten).

## 8. Planning en taakverdeling
| Dag | Jan | Angel |
|---|---|---|
| Ma 30/11 | Projectstructuur, design system, datalaag, businessregels | Databaseschema, ERD, testdata |
| Di 1/12 | Dashboard, transacties, budgetten | Spaardoelen, vaste lasten, rapporten, SQL-query's |
| Wo 2/12 | Landingspagina, responsiviteit, publicatie | Testplan uitvoeren, documentatie |
| Do 3/12 | Verdediging — beide kennen alle code | |

*(Taakverdeling aanpassen aan wat jullie effectief deden; elke commit toont wie wat deed.)*

## 9. Kwaliteitscontrole en testaanpak
- Na elke functie: manuele test in Chrome, Edge en Firefox
- Responsiviteit testen op 375 px, 768 px, 1024 px en 1440 px
- Database: schema + seed uitvoeren op beide laptops, alle query's en integriteitstests uitvoeren
- Wederzijdse code review vóór elke commit naar `main`
- Resultaten in [testplan.md](testplan.md)
