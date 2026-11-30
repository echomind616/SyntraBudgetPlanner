# Technische documentatie — Moniva

## 1. Technologiekeuzes
| Keuze | Reden | Alternatief dat we niet kozen |
|---|---|---|
| Vanilla JavaScript, geen framework | Aangeleerd in de cursus, geen build-stap, elke regel uitlegbaar | React/Vue: extra leercurve en build-tools |
| Bootstrap 5 (CDN) | Grid, modals, toasts, formulierstijlen; gekend uit de cursus | Alles zelf bouwen: meer tijd |
| Eigen SVG-grafiek | Geen extra bibliotheek, volledig te verklaren | Chart.js: extra afhankelijkheid |
| Eigen scroll-animaties (requestAnimationFrame + IntersectionObserver) | Finestar gebruikt GSAP; wij bouwen het lichter na zodat we het kunnen uitleggen | GSAP ScrollTrigger |
| localStorage | Opdracht vereist geen backend; gegevens blijven na herladen | IndexedDB: complexer |
| PostgreSQL | Relationele database uit de cursus (pgAdmin, pagila-voorbeeld) | MySQL |
| GitHub Pages | Gratis, statisch, gekoppeld aan de repository | Netlify, Vercel |

## 2. Mappenstructuur
```
Moniva/
├── index.html              Startpagina (marketing, scroll-animaties)
├── app.html                Applicatie (zijbalk + schermen)
├── assets/favicon.svg
├── css/
│   ├── style.css           Design system van de app
│   └── landing.css         Stijl van de startpagina
├── js/
│   ├── utils.js            Formatteren (€, datums), id's, escapeHtml
│   ├── calculations.js     ALLE berekeningen + businessregels (Calc, FinanceActions)
│   ├── seed.js             Fictieve demogegevens
│   ├── store.js            State + localStorage + generieke CRUD
│   ├── validation.js       Formuliervalidatie per formulier
│   ├── ui.js               Toasts, bevestiging, formulier-modal, velden, grafiek, CSV
│   ├── app.js              Opstart, hash-router, zijbalk
│   ├── landing.js          Scroll-effecten startpagina
│   └── pages/              Eén bestand per scherm
│       ├── dashboard.js  transactions.js  budgets.js  goals.js  recurring.js
│       └── reports.js    categories.js    accounts.js settings.js
├── database/
│   ├── schema.sql  seed.sql  queries.sql
│   └── tools/generate-seed.js
└── docs/
```

## 3. Frontendarchitectuur

### Lagen
1. **Gegevens** — `Store.data` bevat arrays die overeenkomen met de SQL-tabellen. `Store.save()` schrijft naar `localStorage` (sleutel `moniva-data-v1`) en verwittigt de app.
2. **Logica** — `Calc` (berekeningen) en `Validate` (validatie) lezen enkel gegevens; ze tekenen niets. Zo staat elke formule maar op één plek.
3. **Weergave** — elke pagina in `js/pages/` heeft een `render(root)`-functie die HTML opbouwt met template literals en event listeners koppelt.

### Navigatie (hash-router)
De URL-hash bepaalt de pagina: `app.html#budgetten` → `Pages.budgetten.render()`. Bij `hashchange` tekent `App.render()` de nieuwe pagina. Bij elke wijziging in de gegevens (`Store.onChange`) wordt de huidige pagina opnieuw getekend, zodat alle cijfers meteen kloppen.

### Gegevensstroom bij “transactie toevoegen”
```
Formulier → Validate.transaction() → fouten? toon onder veld
                                   → geen fouten → Store.add() → localStorage
                                                → Store.onChange → App.render()
                                                → Calc.budgetAlertFor() → waarschuwing (regel 1)
```

### Veiligheid
- Alle gebruikersinvoer wordt via `Utils.escapeHtml()` in de HTML gezet (geen XSS).
- Geen wachtwoorden of databasegegevens in de frontend. Het profiel is gesimuleerd; dit is **geen** echte beveiliging.

## 4. Gegevensmodel en ERD

```mermaid
erDiagram
    users ||--o{ accounts : "heeft"
    users ||--o{ categories : "heeft"
    users ||--o{ budgets : "stelt in"
    users ||--o{ savings_goals : "heeft"
    accounts ||--o{ transactions : "van rekening"
    accounts ||--o{ transactions : "naar rekening (overschrijving)"
    categories ||--o{ transactions : "categoriseert"
    categories ||--o{ budgets : "begrenst"
    categories ||--o{ recurring_payments : "categoriseert"
    accounts ||--o{ recurring_payments : "betaald via"
    recurring_payments ||--o{ transactions : "betaling van"
    savings_goals ||--o{ savings_contributions : "ontvangt"
    transactions ||--|| savings_contributions : "is bijdrage"

    users { int user_id PK
            varchar name
            varchar email UK }
    accounts { int account_id PK
               int user_id FK
               varchar account_name
               varchar account_type
               numeric initial_balance
               char currency
               bool is_active }
    categories { int category_id PK
                 int user_id FK
                 varchar category_name
                 varchar category_type
                 varchar icon
                 char colour }
    transactions { int transaction_id PK
                   int account_id FK
                   int to_account_id FK
                   int category_id FK
                   int recurring_id FK
                   varchar description
                   numeric amount
                   varchar transaction_type
                   date transaction_date
                   varchar payment_method }
    budgets { int budget_id PK
              int user_id FK
              int category_id FK
              smallint budget_month
              smallint budget_year
              numeric limit_amount }
    savings_goals { int goal_id PK
                    int user_id FK
                    varchar goal_name
                    numeric target_amount
                    numeric monthly_plan
                    date target_date }
    savings_contributions { int contribution_id PK
                            int goal_id FK
                            int transaction_id FK_UK }
    recurring_payments { int payment_id PK
                         int account_id FK
                         int category_id FK
                         varchar payment_name
                         numeric amount
                         varchar frequency
                         date next_due_date
                         bool is_active }
```

*(VS Code toont dit diagram met de extensie “Markdown Preview Mermaid Support”; GitHub toont het automatisch.)*

### Uitleg relaties
- Een **gebruiker** heeft meerdere rekeningen, categorieën, budgetten en spaardoelen (1-op-veel, `ON DELETE CASCADE`).
- Een **transactie** hoort bij één rekening. Een *overschrijving* heeft ook een doelrekening (`to_account_id`) en géén categorie; inkomsten/uitgaven hebben wél een categorie (CHECK `chk_tx_shape`).
- Een **budget** is uniek per categorie en maand (`UNIQUE (category_id, budget_year, budget_month)`).
- Een **spaarbijdrage** koppelt één overschrijving naar de spaarrekening aan een spaardoel. Zo verlaat het geld echt de betaalrekening en telt het nooit dubbel.
- Categorieën en rekeningen die nog gebruikt worden, kunnen niet verwijderd worden (`ON DELETE RESTRICT`). In de app moet je ze eerst verplaatsen (categorie) of op inactief zetten (rekening).

### Integriteitsregels
| Soort | Voorbeelden |
|---|---|
| PRIMARY KEY | elke tabel, `GENERATED BY DEFAULT AS IDENTITY` |
| FOREIGN KEY | 13 verwijzingen met CASCADE / RESTRICT / SET NULL |
| NOT NULL | alle verplichte velden |
| UNIQUE | e-mail, rekeningnaam per gebruiker, budget per categorie+maand, bijdrage per transactie |
| CHECK | bedragen > 0, types uit vaste lijst, kleur `#RRGGBB`, maand 1–12, vervaldag ≥ startdatum |
| TRIGGER | categorie past bij transactietype; budget/vaste last enkel op uitgavencategorie; bijdrage moet overschrijving naar spaarrekening zijn |
| NUMERIC(12,2) | geen `FLOAT` voor geld (geen afrondingsfouten) |

### Berekende waarden (niet opgeslagen)
- **Saldo** = beginsaldo + inkomsten − uitgaven − uitgaande + inkomende overschrijvingen (t.e.m. vandaag) → view `v_account_balances`, JS `Calc.accountBalance()`.
- **Gespaard bedrag** = som van de bijdragen → view `v_goal_progress`, JS `Calc.goalSaved()`.

## 5. Businessregels

### Regel 1 — Budgetbewaking
`Calc.budgetStatus(budget)` · SQL-view `v_budget_status`

| Uitgegeven t.o.v. limiet | Niveau | Melding |
|---|---|---|
| < drempel (80 %) | ok | “Nog € x beschikbaar.” |
| ≥ drempel | warning | “90% gebruikt — nog € 5,02 over.” |
| = 100 % | reached | “Budget volledig opgebruikt.” |
| > 100 % | exceeded | “Budget overschreden met € 25,34.” |

Wordt gecontroleerd na het toevoegen/bewerken van een uitgave, na het betalen van een vaste last en na het aanpassen van een budget. De drempel is instelbaar (Instellingen).

### Regel 2 — Veilig te besteden
`Calc.safeToSpend()` · SQL-query 10 in `queries.sql`

```
veilig = beschikbaar saldo
       − openstaande vaste lasten (komende 30 dagen, instelbaar)
       − nog te sparen deze maand
       − resterende budgetreserveringen deze maand
```

| Bedrag | Betekenis | Waarom geen dubbeltelling |
|---|---|---|
| Beschikbaar saldo | Betaalrekening + cash, transacties t.e.m. vandaag | Reeds betaalde uitgaven zitten er al in; spaargeld telt niet mee |
| Openstaande vaste lasten | Actieve vaste lasten met vervaldag ≤ vandaag + 30 dagen (ook achterstallige) | Pas bij “betaald” wordt een uitgave geboekt én schuift de vervaldag op → nooit tweemaal |
| Nog te sparen | Per doel: min(maandplan, resterend doelbedrag) − al gestort deze maand | Gestorte bijdragen zijn al van het saldo af |
| Budgetreserveringen | Per budget deze maand: max(0, limiet − uitgegeven − vaste lasten in dezelfde categorie deze maand) | Een vaste last wordt niet zowel als rekening als als budget afgetrokken |

Is het saldo ≤ 0 of het resultaat negatief, dan toont Moniva een waarschuwing (rode kaart) in plaats van een misleidend positief bedrag. Zonder rekeningen verschijnt “Voeg eerst een rekening toe”.

**Controle:** met de demodata op 30/11/2026 geven app en SQL hetzelfde resultaat: € 1.561,68.

## 6. Installatie en lokale werking

### Frontend
1. Clone de repository: `git clone <url>` en open de map in VS Code.
2. Installeer de aanbevolen extensie **Live Server**.
3. Rechtsklik op `index.html` → *Open with Live Server* (of open het bestand gewoon in de browser).
4. Internet is nodig voor de CDN’s (Bootstrap, iconen, lettertypes).
5. Demogegevens terugzetten: *Instellingen → Demogegevens herstellen*.

### Database-initialisatie (PostgreSQL 18, ook 14+)
```powershell
createdb -U postgres moniva
psql -U postgres -d moniva -f database/schema.sql
psql -U postgres -d moniva -f database/seed.sql
psql -U postgres -d moniva -f database/queries.sql
```
In pgAdmin: rechtsklik *Databases → Create → Database* (`moniva`), daarna *Query Tool* → bestand openen → uitvoeren (F5), in de volgorde schema → seed → queries.
`schema.sql` is herhaalbaar (verwijdert eerst de bestaande tabellen).

`seed.sql` aanpassen? Wijzig `js/seed.js` en voer `node database/tools/generate-seed.js` uit; zo blijven frontend en database gelijk.

## 7. Animaties (Finestar-vertaling)
| Effect bij Finestar | Moniva | Techniek |
|---|---|---|
| Sticky navbar | Sticky navigatie (startpagina) + topbar (app) | `position: sticky` |
| Letterkolommen met parallax (×0.2–×0.57) | Cijferkolommen, afwisselend op/neer, snelheid 0.22–0.55 | `transform` in `requestAnimationFrame` |
| Afbeelding schaal 1.00 → 1.30 | Euro-cirkel schaal 1.00 → 1.30 | scrollvoortgang van de hero |
| Overlay fade-in 0 → 1 | Overlay 0.35 → 1 | idem |
| Vastgepinde elementen | Hero (sticky 200vh) en “veilig te besteden”-kop | `position: sticky` |
| Sectie-reveals | Kaarten en stappen | `IntersectionObserver` |
| Hover-transities 0.3–0.45 s | Knoppen 220–250 ms, cubic-bezier | CSS `transition` |
| — | Count-up van bedragen, groeiende voortgangsbalken, lijn-animatie in grafiek | JS + CSS |

`prefers-reduced-motion: reduce` schakelt alle beweging uit.

## 8. Publicatie en kosten

### Publicatie via GitHub Pages
1. Push naar GitHub (`main`).
2. *Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save*.
3. URL: `https://<gebruikersnaam>.github.io/<repository>/`.

### Kostenoverzicht
| Dienst | Gebruik | Kost | Beperkingen / verborgen kosten |
|---|---|---|---|
| GitHub (repository) | Versiebeheer | € 0 | Gratis voor publieke en privé-repo’s |
| GitHub Pages | Hosting frontend | € 0 | Statisch; repo moet publiek zijn op een gratis account; 1 GB site, 100 GB bandbreedte/maand (zachte limiet); niet voor commercieel gebruik |
| jsDelivr CDN | Bootstrap + iconen | € 0 | Afhankelijk van externe dienst |
| Google Fonts | Space Grotesk, Inter | € 0 | Externe aanvraag naar Google (privacy: kan lokaal gehost worden) |
| PostgreSQL | Lokale database | € 0 | Open source |
| VS Code, pgAdmin, Git | Ontwikkeling | € 0 | — |
| Eigen domeinnaam (optioneel) | bv. moniva.be | ± € 10–15/jaar | **Niet** gebruikt |
| **Totaal** | | **€ 0** | |

Mogelijke toekomstige kosten: online database (bv. Supabase gratis tot 500 MB, daarna ± $25/maand), eigen domein, betalende hosting bij commercieel gebruik.

## 9. Gekende beperkingen
- Gegevens staan enkel in de browser van de gebruiker (andere browser/toestel = andere gegevens; wissen van browsergegevens = demo opnieuw).
- Geen echte login of meerdere gebruikers (gesimuleerd).
- Enkel EUR.
- Wekelijkse vaste lasten worden in de SQL-berekening van “veilig te besteden” vereenvoudigd (één keer geteld); in de app worden alle voorkomens binnen 30 dagen geteld.
- De frontend-demodata wordt relatief t.o.v. vandaag aangemaakt; de SQL-seed gebruikt vaste datums (juni–november 2026).
- Het verwijderen van een betaalde vaste-last-transactie zet de vervaldag niet terug.

## 10. Problemen en oplossingen
| Probleem | Oorzaak | Oplossing |
|---|---|---|
| Horizontale scrollbalk op laptopbreedte | Brede transactietabel | Tabellen in `.table-scroll`; op mobiel worden rijen kaartjes |
| Pagina bleef toch scrollen | `position: absolute` label (“Acties”) ontsnapte aan de scrollcontainer | `.table-scroll { position: relative }` |
| Alles animeerde opnieuw na elke wijziging | Hertekenen na `Store.save()` | Animaties enkel bij paginawissel (`no-anim`-klasse) |
| Vaste last dubbel afgetrokken in “veilig te besteden” | Zowel als rekening als in budgetreservering | Reservering verminderen met vaste lasten van dezelfde categorie |

## 11. Individuele bijdragen
Zie de Git-geschiedenis (`git log --author`). Vul aan wie welke onderdelen maakte en controleerde.
