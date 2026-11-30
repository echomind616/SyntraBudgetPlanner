# Moniva — persoonlijke budgetplanner

> **Laat elke euro tellen.** Moniva toont in één oogopslag wat je hebt, wat er nog betaald moet worden en hoeveel je vandaag veilig kan uitgeven.

Schoolproject **Syntra West — Full Stack Development, geïntegreerde praktijkopdracht** (duo Jan & Angel, december 2026).
Visueel geïnspireerd door de Finestar-template (donkere navigatie, grote editoriale typografie, pill-knoppen, scroll-animaties), maar met eigen naam, inhoud, kleuren en lettertypes.

---

## Inhoud van het project

| Onderdeel | Waar |
|---|---|
| Startpagina (Finestar-stijl, scroll-animaties) | `index.html`, `css/landing.css`, `js/landing.js` |
| Applicatie (dashboard + 9 schermen) | `app.html`, `css/style.css`, `js/` |
| Afzonderlijke database (PostgreSQL) | `database/schema.sql`, `database/seed.sql`, `database/queries.sql` |
| Documentatie | `docs/` |

### Functionaliteiten
- **Overzicht**: totaal saldo, inkomsten, uitgaven, gespaard bedrag (met vergelijking vorige maand), *veilig te besteden*, cashflowgrafiek (7 d / 30 d / 6 m / 12 m), uitgaven per categorie, komende betalingen, recente transacties.
- **Transacties**: toevoegen, bekijken, bewerken, verwijderen; zoeken; filteren op type, categorie, rekening en maand; sorteren op datum of bedrag; CSV-export.
- **Budgetten**: CRUD per maand en categorie, vergelijking budget ↔ uitgaven, kopiëren van vorige maand.
- **Spaardoelen**: CRUD, bijdragen toevoegen/verwijderen, voortgang en benodigd bedrag per maand.
- **Vaste lasten**: CRUD, zoeken, filteren op status, (de)activeren, markeren als betaald.
- **Rapporten**: maand per maand, spaarquote, uitgaven per categorie, budgetprestaties, CSV-export.
- **Categorieën & rekeningen**: beheer met bescherming van gekoppelde gegevens.
- **Instellingen & profiel**: drempels van de businessregels, demogegevens herstellen, alles wissen, JSON-export.

### Businessregels
1. **Budgetbewaking** — bij elke uitgave wordt het budget van die categorie en maand herberekend. Waarschuwing vanaf 80 % (instelbaar), bij 100 % en bij overschrijding (“Budget overschreden met € 25,34.”).
2. **Veilig te besteden** — `beschikbaar saldo − openstaande vaste lasten − nog te sparen − resterende budgetreserveringen`, met regels tegen dubbeltelling. Zie [docs/technische-documentatie.md](docs/technische-documentatie.md#5-businessregels).

---

## Lokaal starten

**Frontend** — geen installatie of build nodig.

1. Open de map in **VS Code**.
2. Installeer de aanbevolen extensie **Live Server** (VS Code stelt dit voor).
3. Klik rechts op `index.html` → **Open with Live Server**.

Alternatief: dubbelklik `index.html` (werkt ook rechtstreeks in de browser). Een internetverbinding is nodig voor Bootstrap, Bootstrap Icons en de lettertypes (CDN).

**Database** — PostgreSQL (getest met versie 18):

```powershell
createdb -U postgres moniva
psql -U postgres -d moniva -f database/schema.sql
psql -U postgres -d moniva -f database/seed.sql
psql -U postgres -d moniva -f database/queries.sql
```

Of in **pgAdmin**: maak een database `moniva`, open de Query Tool en voer de drie bestanden na elkaar uit.

> De frontend is **niet** met de database verbonden (zoals de opdracht toelaat). De app gebruikt dezelfde fictieve gegevens in `localStorage`; de database toont dezelfde structuur en berekeningen in SQL.

---

## Online publiceren (gratis)

GitHub Pages: repository → **Settings → Pages** → *Deploy from a branch* → `main` / `(root)` → **Save**. Na ± 1 minuut staat de site op `https://<gebruikersnaam>.github.io/<repository>/`.
Meer info en alternatieven (Netlify, Vercel) in [docs/technische-documentatie.md](docs/technische-documentatie.md#8-publicatie-en-kosten).

---

## Technologie

HTML5 · CSS3 · Bootstrap 5.3 · Bootstrap Icons · JavaScript (ES6+, zonder framework) · localStorage · PostgreSQL 18 · Git/GitHub · GitHub Pages

## Documentatie
- [Projectvoorstel](docs/projectvoorstel.md)
- [Technische documentatie (architectuur, ERD, businessregels, installatie, kosten)](docs/technische-documentatie.md)
- [Testplan en testresultaten](docs/testplan.md)
