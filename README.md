# Moniva — persoonlijke budgetplanner

> **Laat elke euro tellen.** Moniva toont in één oogopslag wat je hebt, wat er nog betaald moet worden en hoeveel je deze maand veilig kan uitgeven.

Schoolproject **Syntra West, Full Stack Development**, geïntegreerde praktijkopdracht (duo Jan & Angel, december 2026).
Gebouwd met enkel de leerstof uit **Roast & Co. (stap 1–7)** en **TypeScript (hoofdstuk 1–8)**. De stijl is geïnspireerd op de Finestar-template.

## Wat zit erin

| Onderdeel | Waar |
|---|---|
| De app (één pagina, 7 tabbladen) | `index.html`, `src/` |
| Huisstijl (Tailwind) | `src/style.css` |
| Afzonderlijke database (PostgreSQL) | `database/schema.sql`, `database/seed.sql`, `database/queries.sql` |
| Normalisatie en ERD | `database/Moniva_normalisatie.xlsx` |
| Documentatie | `documentatie/` |
| Gebouwde site (voor GitHub Pages) | `docs/` (wordt gemaakt door `npm run build`) |

**Tabbladen:** Overzicht · Transacties · Budgetten · Spaardoelen · Vaste lasten · Rapport · Beheer

**Businessregels**
1. **Budgetbewaking.** Na elke uitgave vergelijkt Moniva de uitgaven met het budget van die categorie en maand: *ok*, *bijna* (≥ 80%), *op* (100%) of *over* (> 100%).
2. **Veilig te besteden.** Saldo van je rekeningen − vaste lasten die deze maand nog betaald moeten worden − wat je deze maand nog wilt sparen.

## Lokaal starten

Je hebt **Node.js** (LTS) en **VS Code** nodig.

```powershell
npm install
```

```powershell
npm run dev
```

Open daarna de link die in de terminal verschijnt (meestal `http://localhost:5173`).

> Let op: **Live Server werkt niet meer** voor dit project. De browser kan TypeScript en Tailwind niet zelf lezen; Vite zet ze om (Roast & Co. stap 6 en 7).

| Commando | Wat het doet |
|---|---|
| `npm run dev` | ontwikkelserver, de pagina ververst bij elke wijziging |
| `npm run check` | TypeScript kijkt alle code na (`tsc`) |
| `npm run build` | nakijken + de site bouwen in de map `docs/` |
| `npm run preview` | de gebouwde site lokaal bekijken |

## Database

PostgreSQL (getest met versie 18), in pgAdmin of met `psql`:

```powershell
createdb -U postgres moniva
```

```powershell
psql -U postgres -d moniva -f database/schema.sql
```

```powershell
psql -U postgres -d moniva -f database/seed.sql
```

```powershell
psql -U postgres -d moniva -f database/queries.sql
```

De app is **niet** met de database verbonden (dat vraagt de opdracht niet). De app bewaart haar gegevens in `localStorage`; de database heeft dezelfde structuur en dezelfde testgegevens.

## Online zetten (gratis, GitHub Pages)

1. `npm run build` en commit de map `docs/`.
2. Op GitHub: **Settings → Pages → Deploy from a branch → `main` / `/docs` → Save**.
3. Na ongeveer een minuut staat de site op `https://echomind616.github.io/SyntraBudgetPlanner/`.

## Documentatie
- [Overzicht van de aanpassingen](documentatie/aanpassingen.md)
- [Technische documentatie](documentatie/technische-documentatie.md)
- [Testplan en resultaten](documentatie/testplan.md)
- [Projectvoorstel](documentatie/projectvoorstel.md)
