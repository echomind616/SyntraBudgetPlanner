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

**Bewust niet gebruikt** (nog niet gezien): React, Bootstrap CSS, `fetch`/API, grafiekbibliotheken, klassen voor de UI, generics buiten de hulpfunctie `zoek()`, databasetriggers en -views.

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
  grafieken.ts             de twee grafieken van het overzicht, als SVG
  voorkeuren.ts            welke blokken van het overzicht aan staan
  animaties.ts             de animaties van de startpagina (GSAP)
  berekeningen.ts        alle berekeningen + de twee businessregels
  dom.ts                 hulpfuncties: zoek, maak, maakKnop, vulKeuzelijst, toonMelding
  paginas/
    overzicht.ts  transacties.ts  budgetten.ts  spaardoelen.ts
    vastelasten.ts  rapport.ts  beheer.ts
database/
  schema.sql  seed.sql  queries.sql  Moniva_normalisatie.xlsx
documentatie/
index.html, assets/      gebouwde site (voor Live Server), gemaakt door Vite: niet zelf aanpassen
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

### Dashboard: grafieken en *Dashboard aanpassen*
Het overzicht heeft twee grafieken, getekend als SVG in `src/grafieken.ts`, zonder grafiekbibliotheek:

| Blok | Wat het toont | Waarom het nuttig is | Berekening |
|---|---|---|---|
| **Saldoverloop** | een lijn met het saldo van alle rekeningen per dag, de laatste 30 dagen | je ziet of je saldo stijgt of daalt, wat er in 30 dagen veranderde en op welke dag het het laagst stond | `saldoVerloop()` in `berekeningen.ts`: voor elke dag `totaalSaldo(datum)` |
| **Uitgaven per categorie** | een ring met de vijf grootste categorieën (de rest als *Andere*), het totaal in het midden en een lijst met bedrag en aandeel | je ziet waar je geld naartoe ging en hoeveel procent van je inkomsten je uitgaf | `uitgavenPerCategorieSinds()` en `totalenSinds()` |

Ga je met de muis of je vinger over het saldoverloop, dan toont een aanwijzer de datum en het saldo van die dag (`pointermove` op een doorzichtig vlak over de grafiek). In de ring is elk deel een `<circle>` waarvan maar een stuk van de rand getekend wordt (`stroke-dasharray`); de bedragen staan altijd ook als tekst in de lijst ernaast, zodat je de kleur niet nodig hebt om ze te lezen.

Met **Dashboard aanpassen** kies je welke blokken je ziet: saldoverloop, uitgaven per categorie, budgetten die aandacht vragen, nog te betalen en laatste transacties. Elk blok heeft in de HTML `data-blok="…"`, elke schakelaar `data-blok-schakelaar="…"`. De keuze staat in `src/voorkeuren.ts` en wordt bewaard in localStorage onder een eigen sleutel (`moniva-dashboard`). Het is een voorkeur van de gebruiker, geen gegeven van de budgetplanner: daarom staat ze niet in de database.

De demokleuren van de categorieën zijn vervangen door zes kleuren die op de donkere achtergrond goed te onderscheiden zijn, ook voor wie kleurenblind is (nagekeken met een script: helderheid, contrast en onderscheid tussen buren). Dezelfde kleuren staan in `seed.sql` en in het normalisatiebestand.

### De twee video's (`tutorial/`)
Twee losse pagina's die zichzelf afspelen en hetzelfde verhaal vertellen in dezelfde zes stappen: video 1 in de app, video 2 in de database. Ze horen niet bij de build van Vite: het is gewone HTML, CSS en JavaScript.

| Bestand | Wat het doet |
|---|---|
| `speler.js`, `speler.css` | De speler die de twee video's delen: de stappen na elkaar afspelen, de stem en de ondertitels, het doek tussen twee stappen (met de lijst van de zes stappen), en de knoppen voor snelheid, geluid, pauze en opnieuw bekijken. |
| `index.html` | Video 1: de stappen in de app. |
| `database.html` | Video 2: dezelfde stappen in de database. |
| `stem.json` | De teksten: per regel wat de stem zegt en wat de ondertitel toont. |
| `audio/<video>/<nummer>.mp3` | Eén geluidsfragment per regel, gemaakt met `maak-stem.mjs` (ElevenLabs). |

**Hoe de speler werkt.** Elke video roept `startSpeler({...})` aan met haar stappen. Een stap is een `async`-functie die regels van het verhaal afspeelt met `stap("2.1", id, actie)`: de stem van regel 2.1 start, de ondertitel verschijnt, de actie loopt, en de video wacht tot de stem uitgesproken is. Zo lopen beeld en stem altijd gelijk, ook op een andere snelheid. Wachten gebeurt in stukjes van 40 ms (`wacht`), zodat de video op pauze kan en meteen stopt als iemand een andere stap kiest. Ontbreekt een geluidsfragment of houdt de browser geluid tegen, dan speelt de video verder met alleen ondertitels.

**Video 1 (`index.html`)** toont de app in een `<iframe>` van 1280 × 720 en bedient ze zelf, als een schermopname die zichzelf afspeelt. Het script zoekt telkens een element in de app, beweegt een getekende aanwijzer ernaartoe en klikt of typt echt (`element.click()`, een `input`-event per letter). Zo toont de video altijd de app zoals ze nu is. De *camera* is een `<div>` rond het iframe: `zoom(element, 1.5)` zet er een CSS-`transform` op (verschuiven en vergroten) zodat het element in het midden komt, nooit voorbij de rand. De video speelt met vaste testgegevens (dezelfde als `database/seed.sql`, verschoven naar vorige en deze maand), zodat de cijfers kloppen met video 2. Voor het begin worden de gegevens uit localStorage opzijgezet onder één sleutel en na afloop (of bij het sluiten van de pagina) teruggezet. Wie niet bij stap 1 begint, krijgt de vorige stappen eerst zonder wachten afgespeeld achter het doek: zo staat bijvoorbeeld de uitgave van stap 2 er al als stap 3 begint.

**Video 2 (`database.html`)** toont het antwoord op de vraag uit de opdracht *hoe zouden frontend en database later kunnen samenwerken?* Bij elke stap staat links wat de gebruiker in de app doet en welke SQL daarbij hoort, en rechts licht in het echte ERD op welke tabellen en relaties meedoen; de camera zoomt daarop in (`focus`). De pagina laadt `database/ERD.svg` zelf (met `fetch`) en zoekt de onderdelen via `data-tabel="…"` en `data-relatie="…"` in die tekening. Een rij die toegevoegd wordt, reist naar haar tabel; een rij die geweigerd wordt, kleurt rood en keert terug, met de echte foutmelding van PostgreSQL erbij. Het is een simulatie: er wordt niets naar een database gestuurd. De SQL-statements, de uitkomsten (bv. €276,20 voor Boodschappen na de nieuwe uitgave) en de foutmeldingen zijn wel nagekeken op de echte database.

### Schakelaars
Een schakelaar is een gewone checkbox met `role="switch"`; de stijl (`.schakelaar` in `style.css`) volgt uit `:checked`, zonder JavaScript. Er zijn er drie soorten:
- **Actief** per vaste last (in de lijst en in het formulier): wijzigt het veld `actief`, in de database de kolom `vaste_last.actief BOOLEAN`. Een inactieve vaste last telt niet mee bij *nog te betalen* en dus niet bij *veilig te besteden*. In SQL: `UPDATE vaste_last SET actief = NOT actief WHERE vastelastnr = 3;`
- **Toon ook inactieve** boven de lijst: een filter, zoals `WHERE actief = TRUE`.
- **Alleen wat aandacht vraagt** op Budgetten: een filter op de status van businessregel 1, zoals query 5 met `HAVING`.

De schakelaars in de lijst worden gemaakt door `maakSchakelaar()` in `dom.ts` en afgehandeld met één `change`-luisteraar op de tabel (event delegation).

### Elementen zoeken
`zoek("#tx-bedrag", HTMLInputElement)` in `dom.ts` zoekt een element en kijkt met `instanceof` na of het van het verwachte soort is (narrowing, TypeScript hoofdstuk 6). Ontbreekt het element of is het een ander soort, dan staat er een duidelijke fout in de console.

### Huisstijl
Alle kleuren en lettertypes staan één keer in `@theme` in `style.css`: `nacht`, `paneel`, `paneel-licht` (achtergronden), `licht` en `grijs` (tekst), `lijn`, `accent` en de statuskleuren `goed`, `let-op` en `fout`. Elke variabele wordt een reeks Tailwind-classes (`bg-paneel`, `text-accent` …). De waarden zijn gemeten in de stylesheet van de Finestar-template. Anton heeft maar één dikte; daarom staat er nergens `font-bold` bij `font-display`.

### Animaties
Er zijn twee soorten, en ze staan allemaal uit voor wie in het besturingssysteem *minder beweging* vraagt.

**In de app: alleen CSS.** Twee kleine animaties in `style.css` (`@keyframes` in `@theme`): een paneel schuift zacht in beeld als je een tab opent (`animate-verschijn`), en de voortgangsbalken vullen zich (`animate-vul`, via `maakBalk()` in `dom.ts`). In de HTML staat er altijd `motion-safe:` voor.

**Op de startpagina: GSAP**, de animatiebibliotheek die de Finestar-template zelf gebruikt. GSAP staat niet in de cursus; we hebben het bewust toegevoegd om de bewegingen van Finestar te kunnen vertalen. Alles staat in één bestand, `src/animaties.ts`, en de pagina werkt ook zonder dat bestand.

| Functie in `animaties.ts` | Wat je ziet | Hoe |
|---|---|---|
| `heroIntro()` | bij het laden groeien de kolomlijnen, daarna komen de letters, de titel en de knoppen | `gsap.from()` met `stagger`; de titel wordt met `SplitText` in regels gesplitst |
| `letterKolommen()` | de grote letters M-O-N-I-V-A schuiven om en om op en neer terwijl je scrolt (parallax) | `ScrollTrigger` met `scrub: true` |
| `statement()` | de woorden van de grote zin worden één voor één helder | `SplitText` in woorden + `scrub` |
| `titels()` en `onthulBlokken()` | titels en blokken schuiven in beeld zodra ze zichtbaar worden | `ScrollTrigger` met `once: true`; een blok krijgt in de HTML de class `onthul` |
| `telCijfersOp()` | de vier bedragen tellen op van €0 | GSAP animeert een gewoon object `{ cent: 0 }`; het bedrag staat in `data-cent` |

`gsap.from()` beschrijft de *beginstand*: de pagina zelf staat in de eindstand. Faalt het script, dan is alles gewoon zichtbaar. `gsap.matchMedia()` zorgt dat niets start bij *minder beweging*. Het script is door GSAP gegroeid van 37 kB naar 160 kB (59 kB gecomprimeerd).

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

### De database online (Supabase)
Supabase is PostgreSQL in de cloud: `schema.sql`, `seed.sql` en `queries.sql` werken er ongewijzigd. Daarna komt `database/supabase.sql`: dat zet op elke tabel *Row Level Security* aan. Supabase geeft elke tabel namelijk automatisch een adres op het internet; zonder RLS kan iedereen met de publieke sleutel de gegevens lezen en wijzigen. Met RLS aan en zonder regels (policies) mag die API niets, terwijl de eigenaar in de SQL-editor nog alles kan. Er staat geen wachtwoord of geheime sleutel van Supabase in de repository.

### App ↔ database
| App (`types.ts`) | Database |
|---|---|
| `Rekening.id`, `beginsaldoInCent` | `rekening.rekeningnr`, `beginsaldo` (in euro) |
| `Transactie.categorieId`, `rekeningId`, `vasteLastId?` | `transactie.categorienr`, `rekeningnr`, `vastelastnr` (mag leeg) |
| `Budget.id`, `categorieId`, `maand`, `limietInCent` | `budget.budgetnr`, `categorienr`, `maand`, `limiet` (in euro) |

## 6. Installatie
Zie de [README](../README.md): `npm install`, `npm run dev`, de database met `psql` of pgAdmin.

## 7. Publicatie en kosten
Bij elke build zet `vite.config.ts` een versienummer achter de css en de js in `index.html` (bv. `index.css?v=1796114101637`). Zonder dat nummer combineerde de browser na een update soms de nieuwe pagina met de oude, bewaarde stijl, en zag de site er kapot uit tot je Ctrl+F5 deed.

| Dienst | Kost | Opmerking |
|---|---|---|
| Netlify (de publieke URL: https://moniva-budgetplanner.netlify.app) | €0 | gratis plan met een maandelijkse limiet op builds en verkeer; `netlify.toml` zegt wat er online komt: alleen de website (`npm run netlify` zet ze in `netlify-site/`), niet de broncode of de database |
| Supabase (de database ook online, optioneel) | €0 | gratis plan; een project dat een tijd niet gebruikt wordt, gaat in pauze en moet je in het dashboard weer starten. De app is er niet mee verbonden |
| GitHub | €0 | publieke repository voor de code en de samenwerking. GitHub Pages gebruiken we niet meer: de site staat alleen op Netlify |
| npm-pakketten (Vite, TypeScript, Tailwind, Bootstrap Icons) | €0 | open source |
| GSAP 3.15.1 met ScrollTrigger en SplitText | €0 | gratis *standard no charge license* (https://gsap.com/standard-license), ook voor de plugins |
| Google Fonts | €0 | Anton en Inter Tight |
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
