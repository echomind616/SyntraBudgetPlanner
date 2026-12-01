-- =========================================================
-- Moniva — de database online op Supabase (PostgreSQL)
--
-- Supabase is gewoon PostgreSQL: schema.sql, seed.sql en queries.sql werken er
-- ongewijzigd. Dit script komt er ALLEEN op Supabase bij, na schema.sql en seed.sql.
--
-- Waarom? Supabase maakt van elke tabel in het schema "public" automatisch een
-- adres op het internet (een API). Zonder beveiliging kan iedereen met de publieke
-- sleutel de tabellen lezen en wijzigen. Row Level Security (RLS) zet dat dicht:
-- staat RLS aan en bestaat er geen enkele regel (policy), dan mag de API niets.
-- Wie in het Supabase-dashboard is aangemeld (de eigenaar), kan nog alles:
-- de SQL-editor en queries.sql blijven dus gewoon werken.
--
-- De app gebruikt Supabase niet (ze bewaart haar gegevens in de browser), dus
-- de API hoeft voor niemand open te staan.
--
-- Uitvoeren: in het Supabase-dashboard → SQL Editor, in deze volgorde:
--   1. schema.sql    2. seed.sql    3. supabase.sql    (daarna: queries.sql om te tonen)
-- =========================================================

ALTER TABLE rekening      ENABLE ROW LEVEL SECURITY;
ALTER TABLE categorie     ENABLE ROW LEVEL SECURITY;
ALTER TABLE vaste_last    ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget        ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactie    ENABLE ROW LEVEL SECURITY;
ALTER TABLE spaardoel     ENABLE ROW LEVEL SECURITY;
ALTER TABLE spaarbijdrage ENABLE ROW LEVEL SECURITY;

-- Nakijken: bij elke tabel moet "rowsecurity" op true staan
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
