# Technische documentatie — Moniva

## 1. Technologie en waar we het leerden

| Technologie | Waarvoor | Leerstof |
|---|---|---|
| HTML5 (semantisch, toegankelijk) | structuur van `index.html` | module 1 |
| Tailwind CSS 4.3.3 (`@theme`, `@layer components`, `@apply`, varianten zoals `hover:`, `aria-selected:`, `user-invalid:`) | volledige opmaak | Roast & Co. stap 1–2 |
| Bootstrap Icons 1.13.1 | iconen | Roast & Co. stap 1 |
| JavaScript: objecten, arrays, `for … of`, `filter`, `map`, `find`, `reduce`, `some`, `sort` | gegevens en berekeningen | Roast & Co. stap 3 |
| DOM: `querySelector`, `classList`, `hidden`, `createElement`, `textContent`, events, event delegation met `closest` en `dataset` | alle interactie | Roast & Co. stap 4 |
| Formulieren: `submit`, `preventDefault`, `required`, `reset()` | toevoegen en bewerken | Roast & Co. 2.5 en 4.4 |
| JSON + `localStorage` + `try … catch` | gegevens bewaren | Roast & Co. 4.4 |
| ES-modules (`import` / `export`) | code verdeeld over bestanden | Roast & Co. stap 5 |
| Node, npm, Vite | ontwikkelserver en build | Roast & Co. stap 6 |
| TypeScript: types, `interface`, literal unions, `readonly`, optionele velden, `unknown`, type predicates, `as const`, `instanceof` | elke regel code is getypeerd | Roast & Co. stap 7, TypeScript H1–8 |
| PostgreSQL | afzonderlijke database | lessen databanken |
| Normaliseren tot 3NV + ERD | gegevensmodel | Opdracht 2 (werkbon) |

**Bewust niet gebruikt** (nog niet gezien): React, Bootstrap CSS, `fetch`/API, grafiekbibliotheken, animatiebibliotheken, klassen voor de UI, generics buiten de hulpfunctie `zoek()`, databasetriggers en -views.

## 2. Mappenstructuur

```
src/index.html           de bron van de enige pagina: zijbalk met tabs + 7 panelen
src/
  main.ts                start: stijl inladen, hamburgermenu, tabs, pagina's starten
  style.css              Tailwind: @theme (kleuren, lettertypes) en componenten (.btn, .kaart, .veld, .tab …)
  types.ts               interfaces: één per tabel uit de database
  formatteer.ts          bedragen (cent → "€12,50") en datums
  startgegevens.ts       fictieve demogegevens
  opslag.ts              localStorage: laden (met controle) en bewaren
  berekeningen.ts        alle berekeningen + de twee businessregels
  dom.ts                 hulpfuncties: zoek, maak, maakKnop, vulKeuzelijst, toonMelding
  paginas/
    overzicht.ts  transacties.ts  budgetten.ts  spaardoelen.ts
    vastelasten.ts  rapport.ts  beheer.ts
database/
  schema.sql  seed.sql  queries.sql  Moniva_normalisatie.xlsx
documentatie/
index.html, assets/      gebouwde site (Live Server en GitHub Pages), gemaakt door Vite: niet zelf aanpassen
```

## 3. Hoe de app werkt

### Startpagina en app
`index.html` bevat twee blokken: `#landing` (de startpagina) en `#app` (de zijbalk en de zeven panelen). Er is er altijd maar één zichtbaar, met het attribuut `hidden`. `toonLanding()` en `toonApp()` in `main.ts` wisselen ze om. Elke knop met `data-open-tab="…"` opent de app op dat tabblad; het logo in de zijbalk gaat terug naar de startpagina. De kaart *Veilig te besteden* op de startpagina toont de echte cijfers (`paginas/landing.ts` gebruikt dezelfde functie `veiligTeBesteden`).

### Navigatie met tabs (Roast & Co. 4.2)
De knoppen in de zijbalk hebben `role="tab"` en `aria-controls="…"`. Bij een klik krijgt de gekozen tab `aria-selected="true"`, de andere `false`; het gekozen paneel krijgt `hidden = false`, de andere `hidden = true`. De stijl volgt uit `aria-selected:` in Tailwind. Daarna roept `main.ts` de functie `teken…()` van die pagina op, zodat de cijfers altijd actueel zijn.

### Gegevens
- `opslag.ts` heeft één object `gegevens` met zeven lijsten, dezelfde als de zeven tabellen van de database.
- Bij het starten: `JSON.parse(localStorage.getItem(...))` als `unknown`, daarna wordt elke lijst gefilterd met haar eigen type guard (`isRekening`, `isTransactie`, … zie TypeScript 7.3 en 7.5). Een record dat niet klopt, valt weg; de rest blijft. Is er niets of iets onleesbaars, dan worden de demogegevens geladen. Getest: met drie kapotte transacties in localStorage blijft de app werken, zonder fouten in de console.
- Na elke wijziging: `bewaar()` → `JSON.stringify` → `localStorage`.
- *Beheer → Alles wissen* (`wisAlles()`) maakt de zeven lijsten leeg, zodat je eigen testgegevens kan invoeren; *Demogegevens herstellen* (`herstelDemo()`) zet de demo terug.
- Bedragen staan in **cent** (`bedragInCent: 1250`), zoals `prijsInCent` in de TypeScript-cursus. Zo zijn er geen afrondingsfouten. Pas bij het tonen wordt het `€12,50`.

### Een pagina
Elke pagina in `src/paginas/` heeft twee functies:
- `start…()`: één keer bij het laden. Koppelt de event listeners: `submit` op het formulier, `click` op de lijst (event delegation), `input` op het zoekveld.
- `teken…()`: tekent de lijst opnieuw uit de gegevens. Eerst de gegevens wijzigen, dan opnieuw tekenen (Roast & Co. 4.3).

Toevoegen en bewerken gebruiken hetzelfde formulier. Bij *bewerken* worden de velden ingevuld en komt het id in een verborgen veld. Is dat veld leeg, dan is het een nieuw item.

### Elementen zoeken
`zoek("#tx-bedrag", HTMLInputElement)` in `dom.ts` zoekt een element en kijkt met `instanceof` na of het van het verwachte soort is (narrowing, TypeScript hoofdstuk 6). Ontbreekt het element of is het een ander soort, dan staat er een duidelijke fout in de console.

### Animaties
Twee kleine animaties in `style.css` (`@keyframes` in `@theme`), zonder JavaScript: een paneel schuift zacht in beeld als je een tab opent (`animate-verschijn`), en de voortgangsbalken vullen zich (`animate-vul`, via de hulpfunctie `maakBalk()` in `dom.ts`). In de HTML staat er altijd `motion-safe:` voor, zodat ze uit staan voor wie in het besturingssysteem minder beweging vraagt.

### Veiligheid
Alles wat een gebruiker typt, komt via `textContent` of `createElement` op de pagina, nooit via `innerHTML` (Roast & Co. 4.4, XSS). Getest: `<b>test</b>` verschijnt letterlijk.

## 4. Businessregels

### Regel 1: Budgetbewaking (`budgetStatus` in `berekeningen.ts`)
| Uitgegeven t.o.v. limiet | Status | Tekst |
|---|---|---|
| < 80% | `ok` | "Nog €… over." |
| ≥ 80% | `bijna` | "94% gebruikt, nog €13,80 over." |
| precies 100% | `op` | "Budget volledig opgebruikt." |
| > 100% | `over` | "Budget overschreden met €6,20." |

Wordt getoond op Budgetten en op het Overzicht, en meteen als melding na het bewaren van een uitgave.

### Regel 2: Veilig te besteden (`veiligTeBesteden` in `berekeningen.ts`)
```
veilig = saldo van alle rekeningen
       − actieve vaste lasten die deze maand nog niet betaald zijn
       − wat je deze maand nog wilt sparen (per doel: plan per maand − al gestort deze maand)
```
**Geen dubbeltelling:** klik je op *Betaald*, dan komt er een uitgave bij (het saldo daalt) en telt de vaste last niet meer als openstaand. Het resultaat blijft dus gelijk. Hetzelfde geldt voor een spaarbijdrage. Is het resultaat negatief, dan wordt het bedrag rood met een waarschuwing.

## 5. Database

### Normalisatie
Volledig uitgewerkt in `database/Moniva_normalisatie.xlsx`, in dezelfde opbouw als de werkbon-oefening:
- **Starttabel:** kasboek, spaarboekje en budgetplan.
- **0NV:** berekende kolommen geschrapt, sleutel en herhalende groep aangeduid.
- **1NV:** de herhalende groep wordt een aparte tabel.
- **2NV:** de sleutel wordt kleiner: `Transactienr`, `Bijdragenr` en `Budgetnr` zijn elk op zich al uniek.
- **3NV:** omwegen naar eigen tabellen.
- **ERD:** de relaties.

### Eindresultaat (3NV)
```
REKENING      (Rekeningnr PK, Naam, Type, Beginsaldo)
CATEGORIE     (Categorienr PK, Naam, Soort, Kleur)
VASTE_LAST    (Vastelastnr PK, Naam, Bedrag, Dag, Actief, Categorienr FK, Rekeningnr FK)
BUDGET        (Budgetnr PK, Maand, Limiet, Categorienr FK)
TRANSACTIE    (Transactienr PK, Datum, Omschrijving, Bedrag, Categorienr FK, Rekeningnr FK, Vastelastnr FK)
SPAARDOEL     (Spaardoelnr PK, Naam, Doelbedrag, Per maand, Streefdatum)
SPAARBIJDRAGE (Bijdragenr PK, Datum, Bedrag, Spaardoelnr FK, Rekeningnr FK)
```

### ERD (8 relaties, alle 1 — N)
Tekening: [database/ERD.svg](../database/ERD.svg)

![ERD van Moniva](../database/ERD.svg)

```mermaid
erDiagram
    REKENING ||--o{ TRANSACTIE : "heeft"
    CATEGORIE ||--o{ TRANSACTIE : "categoriseert"
    VASTE_LAST |o--o{ TRANSACTIE : "betaald via"
    CATEGORIE ||--o{ BUDGET : "begrenst"
    CATEGORIE ||--o{ VASTE_LAST : "categoriseert"
    REKENING ||--o{ VASTE_LAST : "betaalt"
    SPAARDOEL ||--o{ SPAARBIJDRAGE : "ontvangt"
    REKENING ||--o{ SPAARBIJDRAGE : "levert"
```

### Integriteit
- **PRIMARY KEY:** op elke tabel, telkens één eigen nummer (`budgetnr`, `transactienr`, …).
- **FOREIGN KEY:** 8 relaties. Een categorie of rekening die nog gebruikt wordt, kan niet verwijderd worden. De app doet hetzelfde met een melding.
- **Verwijderen zoals in de app:**
  - `spaarbijdrage.spaardoelnr` heeft `ON DELETE CASCADE`: verwijder je een spaardoel, dan verdwijnen ook de bijdragen (het geld komt terug op de rekening).
  - `transactie.vastelastnr` heeft `ON DELETE SET NULL`: verwijder je een vaste last, dan blijven de betalingen bewaard, maar zonder koppeling.
- **NOT NULL, UNIQUE en CHECK:** `UNIQUE (categorienr, maand)` op BUDGET: één budget per categorie per maand. Verder: bedragen > 0, dag tussen 1 en 28, soort is `inkomen` of `uitgave`, een maand heeft de vorm `2026-11` en een kleur de vorm `#285b42` (patroon met de operator `~`). Elke naam en omschrijving heeft `CHECK (TRIM(...) <> '')`: leeg of alleen spaties wordt geweigerd, net zoals de app met `.trim()`.

### App ↔ database
| App (`types.ts`) | Database |
|---|---|
| `Rekening.id`, `beginsaldoInCent` | `rekening.rekeningnr`, `beginsaldo` (in euro) |
| `Transactie.categorieId`, `rekeningId`, `vasteLastId?` | `transactie.categorienr`, `rekeningnr`, `vastelastnr` (mag leeg) |
| `Budget.id`, `categorieId`, `maand`, `limietInCent` | `budget.budgetnr`, `categorienr`, `maand`, `limiet` (in euro) |

## 6. Installatie
Zie de [README](../README.md): `npm install`, `npm run dev`, de database met `psql` of pgAdmin.

## 7. Publicatie en kosten
| Dienst | Kost | Opmerking |
|---|---|---|
| GitHub + GitHub Pages | €0 | publieke repository; `index.html` en `assets/` in de hoofdmap van `main` vormen de website |
| npm-pakketten (Vite, TypeScript, Tailwind, Bootstrap Icons) | €0 | open source |
| Google Fonts | €0 | Space Grotesk en Inter |
| PostgreSQL, pgAdmin, VS Code, Node | €0 | lokaal |
| **Totaal** | **€0** | |

## 8. Gekende beperkingen
- Gegevens staan alleen in de browser van de gebruiker (andere browser = andere gegevens).
- Geen login (de opdracht laat simuleren toe; er is één fictieve gebruiker).
- Alleen maandelijkse vaste lasten, op dag 1 tot 28.
- De database controleert niet of een spaarbijdrage groter is dan het saldo van de rekening, en niet of de betaling van een vaste last een uitgavencategorie heeft. Dat kan niet met een gewone CHECK (het gaat over meerdere tabellen); de app controleert het wel.
- Hetzelfde geldt voor: een budget of vaste last voor een inkomen-categorie, een vaste last die twee keer betaald wordt in dezelfde maand, een betaling met een ander bedrag dan de vaste last, en meer sparen dan het doelbedrag. Daarvoor zijn triggers nodig, die we nog niet gezien hebben.
- `UNIQUE` op namen let op hoofdletters: `loon` en `Loon` mogen in de database allebei. De app weigert dat wel (vergelijkt met `.toLowerCase()`).
- Een bedrag met 3 decimalen (12,345) wordt door `NUMERIC(10,2)` zonder melding afgerond naar 12,35. In de app kan dat niet, want bedragen staan in cent.
- Bedragen worden zonder duizendtalpunt getoond (€1610,09).
- De demogegevens in de app zijn relatief ("deze maand"); de SQL-testgegevens hebben vaste datums (oktober–november 2026).
