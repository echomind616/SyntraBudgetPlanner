# Moniva — persoonlijke budgetplanner

> **Laat elke euro tellen.** Moniva toont in één oogopslag wat je hebt, wat er nog betaald moet worden en hoeveel je deze maand veilig kan uitgeven.

Schoolproject **Syntra West, Full Stack Development**, geïntegreerde praktijkopdracht (duo Jan & Angel, december 2026).
Gebouwd met enkel de leerstof uit **Roast & Co. (stap 1–7)** en **TypeScript (hoofdstuk 1–8)**. De stijl is geïnspireerd op de Finestar-template.

## Wat zit erin

| Onderdeel | Waar |
|---|---|
| De startpagina en de app (één pagina, 7 tabbladen) | `src/` (broncode) → gebouwd naar `index.html` + `assets/` |
| Huisstijl (Tailwind) | `src/style.css` |
| Afzonderlijke database (PostgreSQL) | `database/schema.sql`, `database/seed.sql`, `database/queries.sql` |
| Normalisatie en ERD | `database/Moniva_normalisatie.xlsx` en de tekening `database/ERD.svg` |
| Documentatie | `documentatie/` |
| Gebouwde site (voor Live Server; Netlify bouwt ze zelf) | `index.html` en `assets/` in de hoofdmap |

**Startpagina:** de site opent op een startpagina in de stijl van Finestar; *Open de app* brengt je naar het overzicht, het logo in de zijbalk brengt je terug.

**Tabbladen:** Overzicht · Transacties · Budgetten · Spaardoelen · Vaste lasten · Rapport · Beheer

**Eigen gegevens:** *Beheer → Alles wissen* maakt de app leeg, *Demogegevens herstellen* zet de demo terug.

**Businessregels**
1. **Budgetbewaking.** Na elke uitgave vergelijkt Moniva de uitgaven met het budget van die categorie en maand: *ok*, *bijna* (≥ 80%), *op* (100%) of *over* (> 100%).
2. **Veilig te besteden.** Saldo van je rekeningen − vaste lasten die deze maand nog betaald moeten worden − wat je deze maand nog wilt sparen.

## Lokaal starten

Je hebt **Node.js** (LTS) en **VS Code** nodig.

```powershell
npm install
```

**Bekijken met Live Server:** rechtsklik op `index.html` in de hoofdmap → *Open with Live Server*. Dat werkt meteen, ook zonder `npm install`.

**Code aanpassen:** de broncode staat in `src/` (ook `src/index.html`). De browser kan TypeScript en Tailwind niet zelf lezen; Vite zet ze om naar de `index.html` en de map `assets/` in de hoofdmap (Roast & Co. stap 6 en 7). Laat daarom tijdens het werken dit commando draaien:

```powershell
npm run watch
```

Bij elke keer opslaan bouwt Vite de site opnieuw, en Live Server ververst de pagina vanzelf.

> Pas `index.html` en `assets/` in de hoofdmap **nooit zelf** aan: die worden bij elke build overschreven. Werk altijd in `src/`.

| Commando | Wat het doet |
|---|---|
| `npm run watch` | bouwt opnieuw bij elke wijziging (samen met Live Server) |
| `npm run build` | TypeScript nakijken + de site één keer bouwen |
| `npm run check` | alleen TypeScript laten nakijken (`tsc`) |
| `npm run dev` | alternatief voor Live Server: de ontwikkelserver van Vite |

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

**Online op Supabase (optioneel):** in het dashboard → *SQL Editor* dezelfde scripts uitvoeren in de volgorde `schema.sql`, `seed.sql`, `supabase.sql` (dat laatste zet de beveiliging aan), en daarna `queries.sql` om te tonen.

De app is **niet** met de database verbonden (dat vraagt de opdracht niet). De app bewaart haar gegevens in `localStorage`; de database heeft dezelfde structuur en dezelfde testgegevens.

## Online (gratis, Netlify)

De site staat op **https://moniva-budgetplanner.netlify.app**.

- `netlify.toml` vertelt Netlify wat er online komt. `npm run netlify` bouwt de site en zet alleen de website (`index.html`, `favicon.svg`, `assets/`, `tutorial/`) in de map `netlify-site/`; de broncode, de database en de documentatie komen niet online.
- Netlify volgt GitHub niet vanzelf: na een wijziging aan de site moet ze opnieuw naar Netlify (een nieuwe *deploy*). Wie dat automatisch wil, koppelt de repository in het Netlify-dashboard (*Project configuration → Build & deploy → Link repository*); dan bouwt Netlify bij elke push naar `main`.

## Rondleiding
`tutorial/index.html` is een rondleiding van ongeveer twee minuten die zichzelf afspeelt (snelheid instelbaar van 1× tot 2×): een getekende aanwijzer bedient de **echte app** in een kader, met ondertitels. Open het bestand met Live Server, of online op `https://moniva-budgetplanner.netlify.app/tutorial/`. Met de stippen bovenaan spring je naar een scène (`?scene=3` kan ook). De rondleiding speelt met de demogegevens; je eigen gegevens worden opzijgezet en na afloop teruggezet.

## Documentatie
- [Overzicht van de aanpassingen](documentatie/aanpassingen.md)
- [Technische documentatie](documentatie/technische-documentatie.md)
- [Testplan en resultaten](documentatie/testplan.md)
- [Projectvoorstel](documentatie/projectvoorstel.md)
