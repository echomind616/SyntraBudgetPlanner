-- =========================================================
-- Moniva — fictieve testgegevens (PostgreSQL)
-- Dezelfde gegevens als de demo in de app, met als 'vandaag' 30 november 2026.
-- Uitvoeren NA schema.sql:  psql -U postgres -d moniva -f database/seed.sql
-- Volgorde: eerst de tabellen waarnaar verwezen wordt, dan de tabellen met vreemde sleutels.
-- =========================================================

INSERT INTO rekening (rekeningnr, naam, type, beginsaldo) VALUES
  (1, 'Zichtrekening', 'betaalrekening', 650.00),
  (2, 'Portemonnee', 'cash', 60.00);

INSERT INTO categorie (categorienr, naam, soort, kleur) VALUES
  (1, 'Loon', 'inkomen', '#9887ef'),
  (2, 'Bijverdienste', 'inkomen', '#eb6263'),
  (3, 'Wonen', 'uitgave', '#338ced'),
  (4, 'Boodschappen', 'uitgave', '#e76624'),
  (5, 'Vervoer', 'uitgave', '#00a888'),
  (6, 'Ontspanning', 'uitgave', '#d28e05'),
  (7, 'Abonnementen', 'uitgave', '#e24d8b'),
  (8, 'Overig', 'uitgave', '#0aac23');

INSERT INTO vaste_last (vastelastnr, naam, bedrag, dag, actief, categorienr, rekeningnr) VALUES
  (1, 'Huur studio', 690.00, 1, TRUE, 3, 1),
  (2, 'Internet en tv', 49.50, 5, TRUE, 3, 1),
  (3, 'Gsm-abonnement', 20.00, 20, TRUE, 7, 1),
  (4, 'Streamingdienst', 13.99, 12, TRUE, 7, 1),
  (5, 'Fitness', 29.99, 8, TRUE, 6, 1);

INSERT INTO budget (budgetnr, maand, limiet, categorienr) VALUES
  (1, '2026-10', 250.00, 4),
  (2, '2026-10', 60.00, 5),
  (3, '2026-10', 80.00, 6),
  (4, '2026-10', 40.00, 7),
  (5, '2026-11', 250.00, 4),
  (6, '2026-11', 60.00, 5),
  (7, '2026-11', 80.00, 6),
  (8, '2026-11', 40.00, 7);

INSERT INTO transactie (transactienr, datum, omschrijving, bedrag, categorienr, rekeningnr, vastelastnr) VALUES
  (1, '2026-10-01', 'Loon', 1890.00, 1, 1, NULL),
  (2, '2026-10-01', 'Huur studio', 690.00, 3, 1, 1),
  (3, '2026-10-02', 'Treinabonnement', 39.50, 5, 1, NULL),
  (4, '2026-10-03', 'Supermarkt', 62.40, 4, 1, NULL),
  (5, '2026-10-05', 'Internet en tv', 49.50, 3, 1, 2),
  (6, '2026-10-08', 'Fitness', 29.99, 6, 1, 5),
  (7, '2026-10-09', 'Cinema', 24.00, 6, 2, NULL),
  (8, '2026-10-10', 'Bakker en markt', 48.15, 4, 1, NULL),
  (9, '2026-10-12', 'Streamingdienst', 13.99, 7, 1, 4),
  (10, '2026-10-17', 'Supermarkt', 71.30, 4, 1, NULL),
  (11, '2026-10-18', 'Freelance webdesign', 250.00, 2, 1, NULL),
  (12, '2026-10-20', 'Gsm-abonnement', 20.00, 7, 1, 3),
  (13, '2026-10-22', 'Etentje met vrienden', 38.50, 6, 1, NULL),
  (14, '2026-10-24', 'Supermarkt', 55.90, 4, 1, NULL),
  (15, '2026-11-01', 'Loon', 1890.00, 1, 1, NULL),
  (16, '2026-11-01', 'Huur studio', 690.00, 3, 1, 1),
  (17, '2026-11-02', 'Treinabonnement', 39.50, 5, 1, NULL),
  (18, '2026-11-03', 'Supermarkt', 58.20, 4, 1, NULL),
  (19, '2026-11-05', 'Internet en tv', 49.50, 3, 1, 2),
  (20, '2026-11-08', 'Fitness', 29.99, 6, 1, 5),
  (21, '2026-11-10', 'Supermarkt', 66.75, 4, 1, NULL),
  (22, '2026-11-12', 'Streamingdienst', 13.99, 7, 1, 4),
  (23, '2026-11-14', 'Verjaardagscadeau', 25.00, 8, 2, NULL),
  (24, '2026-11-17', 'Bakker en markt', 49.90, 4, 1, NULL),
  (25, '2026-11-22', 'Etentje met vrienden', 32.50, 6, 1, NULL),
  (26, '2026-11-24', 'Supermarkt', 61.35, 4, 1, NULL);

INSERT INTO spaardoel (spaardoelnr, naam, doelbedrag, per_maand, streefdatum) VALUES
  (1, 'Noodfonds', 3000.00, 100.00, '2027-12-31'),
  (2, 'Citytrip Lissabon', 900.00, 75.00, '2027-06-30');

INSERT INTO spaarbijdrage (bijdragenr, datum, bedrag, spaardoelnr, rekeningnr) VALUES
  (1, '2026-09-02', 500.00, 1, 1),
  (2, '2026-10-02', 100.00, 1, 1),
  (3, '2026-10-02', 75.00, 2, 1),
  (4, '2026-11-02', 100.00, 1, 1);
