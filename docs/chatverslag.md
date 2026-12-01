# Chatverslag – Moniva (SyntraBudgetPlanner)

**Datum:** 30 november 2026
**Project:** Syntra West, Full Stack Development – "Van idee tot live webapplicatie" (duo 4: Jan & Angel)
**Repository:** https://github.com/echomind616/SyntraBudgetPlanner
**Website:** https://echomind616.github.io/SyntraBudgetPlanner/

Dit verslag vat het gesprek met Claude (Claude Code) samen: wat er gevraagd werd, wat er gedaan werd en wat het resultaat was.

---

## 1. Projectvoorstel als PDF

**Vraag:** een volledig uitgewerkt projectvoorstel als mooi opgemaakte PDF, volgens fase 1 van de opdracht (`SyntraWest_Praktijkopdracht_Frontend_Database.pdf`), op basis van de website in `syntraBudgetPlanner.zip`.

**Wat er gebeurde:**
- De zip bevatte geen website, alleen een `README.md` en een `.git`-map.
- Een eerste voorstel werd daarom zelf bedacht (React, MySQL, login met rollen) en als PDF gemaakt via HTML en Chrome (headless).
- Op vraag werd de opmaak vereenvoudigd: wit, Calibri, eenvoudige tabellen, overzichtelijk.
- De PDF werd geopend in Adobe Acrobat.

## 2. Projectvoorstel aangepast aan de echte website

**Vraag:** geen login met gebruikers; de inhoud moet kloppen met de website die al gemaakt is.

**Wat er gebeurde:**
- De echte code stond op GitHub (`origin/main`), niet in de zip. Die versie werd bekeken.
- De echte app heet **Moniva**: één pagina met 7 tabbladen (Overzicht, Transacties, Budgetten, Spaardoelen, Vaste lasten, Rapport, Beheer), gebouwd met HTML, Tailwind CSS 4, Bootstrap Icons, TypeScript en Vite, met gegevens in `localStorage`. Een afzonderlijke PostgreSQL-database met 7 tabellen (3NV) en 8 relaties.
- Het voorstel werd volledig herschreven: probleemstelling, functionaliteiten, de 2 businessregels (budgetbewaking en "veilig te besteden"), technologieplan, architectuur, gegevensmodel, vormgeving (Finestar → Moniva), publicatie en budget (€0), planning, kwaliteitscontrole, testaanpak, samenwerking en AI.

**Resultaat:** `docs/Projectvoorstel_Moniva.pdf` (bron: `docs/projectvoorstel.html`).

## 3. Link van de website

**Vraag:** waar vind je in de repository de link waarop de website draait?

**Antwoord:** https://echomind616.github.io/SyntraBudgetPlanner/ (getest: werkt). Terug te vinden via **Settings → Pages**, of rechts bij **About** (tandwieltje → "Use your GitHub Pages website").

## 4. Database testen in PostgreSQL / TablePlus

**Vraag:** de ERD openen in TablePlus, SELECT-statements testen en controleren op fouten of bugs.

**Wat er gebeurde:**
- Database `moniva` aangemaakt in PostgreSQL 18; `schema.sql`, `seed.sql` en `queries.sql` uitgevoerd.
- TablePlus geopend met de database; `database/ERD.svg` geopend in Chrome (TablePlus op Windows tekent zelf geen ERD).
- Alle query's werken en de cijfers komen overeen met het testplan: inkomsten €1890,00, uitgaven €1116,68, saldo €1694,09 + €11,00, Boodschappen 94 %.
- Alle integriteitstests geven de verwachte fout (CHECK, FOREIGN KEY, PRIMARY KEY/UNIQUE).

**Gevonden fout:** query 7 (voortgang spaardoelen) gebruikte een gewone `JOIN`, waardoor een spaardoel zonder bijdragen uit het resultaat verdween.

## 5. Fout opgelost en gepusht

**Vraag:** de fout noteren, oplossen en pushen.

**Wat er gebeurde:**
- De lokale `main` werd bijgewerkt naar GitHub (er waren intussen nieuwere commits, o.a. `budgetnr` en CHECK op maand en kleur).
- Nieuwe branch `fix/query7-spaardoelen`.
- Query 7: `LEFT JOIN` + `COALESCE`, zoals query 4. Genoteerd als test **D12** in `testplan.md` en in `aanpassingen.md`.

**Commit:** `b13cfc4 fix(database): query 7 toont ook spaardoelen zonder bijdragen`

## 6. Testen op foute invoer in de database

**Vraag:** ook getest op foutieve data die fouten kan opleveren?

**31 tests op de database.** Correct geweigerd o.a.: te lange tekst, bedrag van 100 miljoen, tekst als bedrag, 31 februari, NULL, dubbele sleutels, onbestaande verwijzingen.

**Aanvaard maar eigenlijk fout:** naam of omschrijving met alleen spaties, 3 decimalen (afgerond), datums in 2999, `loon` naast `Loon`, en regels over meerdere tabellen (budget voor een inkomen-categorie, vaste last 2× betaald, saldo negatief, meer sparen dan het doel).

**Verschil app ↔ database:** de app laat toe een spaardoel met bijdragen of een vaste last met betalingen te verwijderen; de database weigerde dat.

## 7. Database gelijkgetrokken met de app

**Keuze:** de database doet hetzelfde als de app; regels die de app zelf ook niet afdwingt, worden niet toegevoegd.

- `CHECK (TRIM(...) <> '')` op elke naam en omschrijving (test D13).
- `ON DELETE CASCADE` op `spaarbijdrage.spaardoelnr` (test D14).
- `ON DELETE SET NULL` op `transactie.vastelastnr` (test D15).
- Gekende beperkingen aangevuld in de technische documentatie.

**Commit:** `db8be81 fix(database): geen lege namen, en verwijderen zoals in de app`

## 8. Browsertests van de app

**Vraag:** controleren of alles gepusht is, pullen en de tests in de browser uitvoeren.

**Wat er gebeurde:** de gebouwde site werd lokaal geserveerd (niet de online versie) en getest in Chrome.

**Geslaagd (15 tests uit het testplan):** T5–T8, B3–B5, S2–S4, V2, V3, C2, C3, R5. Geen fouten in de console.

**Foute invoer die de app aanvaardde:**
| # | Probleem |
|---|---|
| F7 | Tweede spaardoel met de naam "Noodfonds" (database heeft `UNIQUE`) |
| F8 | Bedrag van €100 000 000 (database: max €99 999 999,99) |
| F9 | Transactie in het jaar 2999 |
| F10 | €500 per maand voor een doel van €100 |

## 9. Fouten in de app opgelost

| # | Oplossing |
|---|---|
| F7 | Naam vergelijken met `.toLowerCase()` in `spaardoelen.ts`: "Er bestaat al een spaardoel met deze naam." |
| F8 | `max="99999999.99"` op alle 7 bedragvelden in `src/index.html` |
| F9 | Nieuwe functie `overEenJaar()` in `formatteer.ts`: een transactie mag hoogstens een jaar in de toekomst liggen |
| F10 | Controle in de app + `CHECK (per_maand <= doelbedrag)` in `schema.sql` |

- `npm install` en `npm run build` uitgevoerd (geen TypeScript-fouten).
- Opnieuw getest in Chrome en in PostgreSQL: de 4 fouten worden geweigerd, geldige grensgevallen werken nog.
- `testplan.md` (deel 9, F1–F11) en `aanpassingen.md` bijgewerkt.

**Commit:** `1df6dbb fix(app): foute invoer die de browsertest vond, geweigerd`

---

## Stand van zaken

**Branch `fix/query7-spaardoelen` op GitHub (nog niet in `main`):**
1. `b13cfc4` – query 7 toont ook spaardoelen zonder bijdragen
2. `db8be81` – geen lege namen, en verwijderen zoals in de app
3. `1df6dbb` – foute invoer in de app geweigerd, testplan ingevuld

**Nog te doen:**
- Pull request maken en mergen: https://github.com/echomind616/SyntraBudgetPlanner/pull/new/fix/query7-spaardoelen
- Daarna test R6 (online versie) uitvoeren.
- Nog open in het testplan: O3, C6, R8 en D9 (laptop van Angel).
- Projectvoorstel-PDF eventueel bijwerken met de nieuwe validaties.
- Taakverdeling in het projectvoorstel nakijken.
- De map `docs/` (PDF's en dit verslag) staat niet in git.
