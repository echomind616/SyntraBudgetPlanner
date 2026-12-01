# Overzicht van de aanpassingen

De eerste versie gebruikte technieken die we nog niet gezien hebben. Deze versie is herschreven met enkel de leerstof uit **Roast & Co. (stap 1–7)** en **TypeScript (hoofdstuk 1–8)**. De database volgt de **ERD-opzet van Opdracht 2 (werkbon)**.

## 1. Technologie
| Was | Is nu | Waarom |
|---|---|---|
| Bootstrap 5 (CSS, modals, toasts) | **Tailwind CSS 4.3.3** met `@theme`, `@layer components` en `@apply` | Roast & Co. stap 1–2 |
| Bootstrap Icons via CDN | **Bootstrap Icons 1.13.1 als npm-pakket** | Roast & Co. stap 6 |
| gewone JavaScript-bestanden met `<script>` | **TypeScript-modules** met `import`/`export` | Roast & Co. stap 5 en 7 |
| openen met Live Server | **nog steeds Live Server** op `index.html`, maar de code staat in `src/` en Vite bouwt ze (`npm run watch`) | Roast & Co. stap 6 |
| — | **tsconfig.json** streng (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) | TypeScript H2 |

## 2. Code die we niet gezien hebben: verwijderd of vervangen
| Verwijderd | Vervangen door |
|---|---|
| zelfgemaakte SVG-grafiek | balkjes met een `div` en `style.width` |
| hash-router (`location.hash`, `hashchange`) | **tabs** met `role="tab"`, `aria-controls` en `hidden` (Roast & Co. 4.2) |
| Bootstrap-modals voor formulieren | **formulieren in de pagina zelf**; bewerken vult hetzelfde formulier |
| Bootstrap-toasts | één **meldingsvak** met `hidden` en `textContent` |
| `requestAnimationFrame`, `IntersectionObserver`, parallax, count-up | twee grafieken op het overzicht, zelf getekend als SVG (geen grafiekbibliotheek); in de app alleen CSS (`transition` en twee `@keyframes`); op de startpagina **GSAP met ScrollTrigger en SplitText**, in één bestand `src/animaties.ts` |
| `Intl.NumberFormat`, `toLocaleDateString` | eigen `formatteerBedrag()` en `formatteerDatum()` (zoals `formatteerPrijs` in 3.4) |
| `Store`-objecten met `listeners`, `Object.fromEntries`, `FormData` | gewone functies, `querySelector`, `.value` |
| `escapeHtml` met `innerHTML` | **`textContent` en `createElement`** voor alles wat de gebruiker typt (4.4) |
| landingspagina met scroll-animaties | een **startpagina in de compositie van Finestar**: HTML en Tailwind, met de animaties van GSAP (intro, parallax, onthullen, optellen) |
| bedragen als kommagetallen | **bedragen in cent** (`bedragInCent`), zoals `prijsInCent` in de TS-cursus |

## 3. Eenvoudiger en overzichtelijker
- **Eén pagina, 7 tabbladen** in plaats van 10 schermen: Overzicht, Transacties, Budgetten, Spaardoelen, Vaste lasten, Rapport, Beheer. Categorieën, rekeningen en instellingen zitten samen in *Beheer*; *Profiel* is weg.
- **Dashboard veel eenvoudiger:**
  - Eén grote kaart "Veilig te besteden" met de berekening in drie regels.
  - Eén kaart "Deze maand": inkomsten, uitgaven en totaal gespaard.
  - Alleen budgetten die **aandacht vragen** (≥ 80%), niet allemaal.
  - Alleen vaste lasten die **nog betaald moeten worden**, met de knop "Betaald".
  - De 5 laatste transacties.
  - Weg: grafiek, vergelijking met vorige maand in procent, uitgaven per categorie (staat nu in *Rapport*).
- **Formulier links, lijst rechts** op elke pagina: altijd zichtbaar, geen pop-ups.
- **Vaste lasten zijn alleen nog maandelijks** (dag 1 tot 28). "Betaald" boekt een uitgave; er is geen ingewikkelde vervaldatum-logica meer.
- **Overschrijvingen tussen rekeningen weg.** Spaargeld gaat via *spaarbijdragen* naar een spaardoel.
- **Veilig te besteden** heeft nog drie delen: saldo − openstaande vaste lasten − nog te sparen. De "budgetreserveringen" zijn weg, want die waren moeilijk uit te leggen.
- **Instellingen** (drempel 80%, horizon 30 dagen) zijn vaste waarden geworden.
- **Beheer zegt waar een categorie of rekening nog gebruikt wordt**, bv. "2 budgetten (oktober 2026, november 2026)" in plaats van "2× gebruikt". De pagina *Budgetten* toont maar één maand tegelijk, dus een budget uit een andere maand was anders onvindbaar.

## 4. Database (volgens de ERD-opzet van de les)
| Was | Is nu |
|---|---|
| Engelse tabelnamen (`users`, `transactions` …) | **Nederlandse namen** zoals in 3NV: `rekening`, `categorie`, `transactie`, `budget`, `vaste_last`, `spaardoel`, `spaarbijdrage` |
| 8 tabellen, met `users` | **7 tabellen**: er is maar één (gesimuleerde) gebruiker |
| `transaction_type` in de transactie | weg: **de soort volgt uit de categorie** (anders een omweg → schending van 3NV) |
| budget | eigen sleutel **`budgetnr`**, zoals elke andere tabel; `UNIQUE (categorienr, maand)` bewaakt één budget per categorie per maand |
| triggers, views, CTE's, `FILTER`, identity-kolommen | weg: enkel `CREATE TABLE`, `PRIMARY KEY`, `REFERENCES`, `NOT NULL`, `UNIQUE`, `CHECK`, `INSERT`, `SELECT … JOIN … GROUP BY` |
| generatorscript in JavaScript | weg: `seed.sql` is gewone SQL |
| — | **`Moniva_normalisatie.xlsx`**: Starttabel → 0NV → 1NV → 2NV → 3NV → ERD, in dezelfde opbouw als `Opdracht2_Werkbon_oplossing.xlsx` |
| — | **`ERD.svg`**: visuele ERD-tekening (7 tabellen, 8 relaties 1 — N), gelinkt vanuit README, technische documentatie en het blad ERD |
| query 7 (voortgang spaardoelen) met een gewone `JOIN`: een spaardoel zonder bijdragen verdween uit het resultaat | **`LEFT JOIN` + `COALESCE`**, zoals query 4: zo'n doel staat erbij met €0 en 0% (test D12) |
| een naam of omschrijving met alleen spaties werd aanvaard | **`CHECK (TRIM(...) <> '')`** op elke naam en omschrijving, zoals de app (test D13) |
| spaardoel of vaste last verwijderen gaf een fout in de database, terwijl de app het wel toelaat | **`ON DELETE CASCADE`** op de spaarbijdragen en **`ON DELETE SET NULL`** op `transactie.vastelastnr`: de database doet nu hetzelfde als de app (tests D14 en D15) |
| een spaardoel met meer per maand dan het doelbedrag werd aanvaard | **`CHECK (per_maand <= doelbedrag)`** in de database en dezelfde controle in de app (test F10) |

### Foute invoer in de app (gevonden bij het testen in de browser)
| Was | Is nu |
|---|---|
| twee spaardoelen met dezelfde naam mochten (de database weigert dat met `UNIQUE`) | `spaardoelen.ts` vergelijkt de naam met `.toLowerCase()`, zoals bij categorieën en rekeningen: "Er bestaat al een spaardoel met deze naam." (test F7) |
| een bedrag van €100 000 000 werd aanvaard (te groot voor `NUMERIC(10,2)`) | elk bedragveld heeft `max="99999999.99"` (test F8) |
| een transactie in het jaar 2999 werd aanvaard | een transactie mag hoogstens een jaar in de toekomst liggen: nieuwe functie `overEenJaar()` in `formatteer.ts` (test F9) |
| €500 per maand sparen voor een doel van €100 werd aanvaard | "Het bedrag per maand kan niet groter zijn dan het doelbedrag." (test F10) |

## 5. Mappen en bestanden
| Was | Is nu |
|---|---|
| `app.html` + `index.html` (landingspagina) | **`src/index.html`** (bron) → gebouwd naar **`index.html`** in de hoofdmap |
| `css/`, `js/`, `js/pages/` | **`src/`** en **`src/paginas/`** (TypeScript) |
| `docs/` = documentatie | **`documentatie/`** |
| `assets/favicon.svg` | `public/favicon.svg` (zo verwacht Vite het) |

## 6. Wat je zelf nog moet doen
1. `npm install` op beide laptops (Node.js LTS nodig).
2. Bekijken met Live Server op `index.html`; tijdens het aanpassen `npm run watch` laten draaien.
3. De site staat online op Netlify: https://moniva-budgetplanner.netlify.app (zie de README).
4. De ⏳-tests in het [testplan](testplan.md) uitvoeren, ook op de laptop van Angel.
5. De taakverdeling in het [projectvoorstel](projectvoorstel.md) aanpassen.
6. De database draait op **PostgreSQL**, zoals in de les (getest met PostgreSQL 18). Voer de scripts uit in pgAdmin of met `psql`, in de volgorde schema → seed → queries.
