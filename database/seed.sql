-- =========================================================
-- Moniva — fictieve testgegevens (PostgreSQL)
-- Gegenereerd door database/tools/generate-seed.js
-- Referentiedatum: 30 november 2026 (zelfde data als de frontend-demo)
-- Uitvoeren NA schema.sql:  psql -U postgres -d moniva -f database/seed.sql
-- =========================================================

BEGIN;

-- Gebruiker
INSERT INTO users (user_id, name, email, created_at) VALUES (1, 'Lotte Vermeulen', 'lotte.vermeulen@voorbeeld.be', '2026-06-01');

-- Rekeningen
INSERT INTO accounts (account_id, user_id, account_name, account_type, initial_balance, currency, is_active) VALUES
  (1, 1, 'Zichtrekening', 'betaalrekening', 420.00, 'EUR', true),
  (2, 1, 'Spaarrekening', 'spaarrekening', 2400.00, 'EUR', true),
  (3, 1, 'Portemonnee', 'cash', 80.00, 'EUR', true);

-- Categorieën
INSERT INTO categories (category_id, user_id, category_name, category_type, icon, colour) VALUES
  (1, 1, 'Loon', 'inkomen', 'bi-briefcase', '#285B42'),
  (2, 1, 'Bijverdienste', 'inkomen', 'bi-stars', '#36875C'),
  (3, 1, 'Overig inkomen', 'inkomen', 'bi-plus-circle', '#8FAF7E'),
  (4, 1, 'Wonen', 'uitgave', 'bi-house-door', '#285B42'),
  (5, 1, 'Boodschappen', 'uitgave', 'bi-basket', '#9CC23F'),
  (6, 1, 'Vervoer', 'uitgave', 'bi-bicycle', '#4E7C63'),
  (7, 1, 'Ontspanning', 'uitgave', 'bi-music-note-beamed', '#D69A38'),
  (8, 1, 'Shopping', 'uitgave', 'bi-bag', '#B5651D'),
  (9, 1, 'Abonnementen', 'uitgave', 'bi-arrow-repeat', '#6E8F5E'),
  (10, 1, 'Gezondheid', 'uitgave', 'bi-heart-pulse', '#C94B4B'),
  (11, 1, 'Overig', 'uitgave', 'bi-three-dots', '#8A9488');

-- Vaste lasten
INSERT INTO recurring_payments (payment_id, account_id, category_id, payment_name, amount, frequency, start_date, next_due_date, is_active) VALUES
  (1, 1, 4, 'Huur studio', 690.00, 'maandelijks', '2026-06-01', '2026-12-01', true),
  (2, 1, 4, 'Internet & tv', 49.50, 'maandelijks', '2026-06-05', '2026-12-05', true),
  (3, 1, 9, 'Streamingdienst', 13.99, 'maandelijks', '2026-06-12', '2026-12-12', true),
  (4, 1, 9, 'Gsm-abonnement', 20.00, 'maandelijks', '2026-06-20', '2026-12-20', true),
  (5, 1, 10, 'Fitness', 29.99, 'maandelijks', '2026-06-08', '2026-12-08', true),
  (6, 1, 4, 'Familiale verzekering', 96.00, 'driemaandelijks', '2026-08-15', '2027-02-15', true);

-- Transacties (inkomsten, uitgaven en overschrijvingen)
INSERT INTO transactions (transaction_id, account_id, to_account_id, category_id, recurring_id, description, amount, transaction_type, transaction_date, payment_method, notes) VALUES
  (1, 1, NULL, 1, NULL, 'Loon', 1890.00, 'inkomen', '2026-06-01', 'overschrijving', NULL),
  (2, 1, NULL, 4, 1, 'Huur studio', 690.00, 'uitgave', '2026-06-01', 'domiciliëring', NULL),
  (3, 1, NULL, 4, 2, 'Internet & tv', 49.50, 'uitgave', '2026-06-05', 'domiciliëring', NULL),
  (4, 1, NULL, 9, 3, 'Streamingdienst', 13.99, 'uitgave', '2026-06-12', 'domiciliëring', NULL),
  (5, 1, NULL, 9, 4, 'Gsm-abonnement', 20.00, 'uitgave', '2026-06-20', 'domiciliëring', NULL),
  (6, 1, NULL, 10, 5, 'Fitness', 29.99, 'uitgave', '2026-06-08', 'domiciliëring', NULL),
  (7, 1, NULL, 5, NULL, 'Supermarkt', 49.39, 'uitgave', '2026-06-03', 'bankkaart', NULL),
  (8, 1, NULL, 5, NULL, 'Buurtwinkel', 30.47, 'uitgave', '2026-06-07', 'bankkaart', NULL),
  (9, 1, NULL, 5, NULL, 'Bakker', 34.05, 'uitgave', '2026-06-11', 'bankkaart', NULL),
  (10, 1, NULL, 5, NULL, 'Markt', 31.07, 'uitgave', '2026-06-16', 'bankkaart', NULL),
  (11, 1, NULL, 5, NULL, 'Biowinkel', 66.43, 'uitgave', '2026-06-21', 'bankkaart', NULL),
  (12, 1, NULL, 5, NULL, 'Supermarkt', 58.90, 'uitgave', '2026-06-26', 'bankkaart', NULL),
  (13, 1, NULL, 6, NULL, 'Treinabonnement', 39.50, 'uitgave', '2026-06-02', 'bankkaart', NULL),
  (14, 1, NULL, 6, NULL, 'Fietsonderhoud', 34.75, 'uitgave', '2026-06-19', 'bankkaart', NULL),
  (15, 3, NULL, 7, NULL, 'Cinema', 51.25, 'uitgave', '2026-06-09', 'cash', NULL),
  (16, 1, NULL, 7, NULL, 'Etentje met vrienden', 58.56, 'uitgave', '2026-06-23', 'bankkaart', NULL),
  (17, 1, NULL, 8, NULL, 'Kledingwinkel', 137.68, 'uitgave', '2026-06-14', 'bankkaart', NULL),
  (18, 1, NULL, 9, NULL, 'Muziekdienst', 10.99, 'uitgave', '2026-06-04', 'bankkaart', NULL),
  (19, 1, 2, NULL, NULL, 'Spaarbijdrage: Noodfonds', 150.00, 'overschrijving', '2026-06-02', 'overschrijving', NULL),
  (20, 1, 2, NULL, NULL, 'Spaarbijdrage: Citytrip Lissabon', 75.00, 'overschrijving', '2026-06-02', 'overschrijving', NULL),
  (21, 1, 2, NULL, NULL, 'Spaarbijdrage: Nieuwe laptop', 50.00, 'overschrijving', '2026-06-02', 'overschrijving', NULL),
  (22, 1, 3, NULL, NULL, 'Geld afhalen', 60.00, 'overschrijving', '2026-06-08', 'cash', NULL),
  (23, 1, NULL, 1, NULL, 'Loon', 1890.00, 'inkomen', '2026-07-01', 'overschrijving', NULL),
  (24, 1, NULL, 2, NULL, 'Freelance webdesign', 174.17, 'inkomen', '2026-07-18', 'overschrijving', NULL),
  (25, 1, NULL, 4, 1, 'Huur studio', 690.00, 'uitgave', '2026-07-01', 'domiciliëring', NULL),
  (26, 1, NULL, 4, 2, 'Internet & tv', 49.50, 'uitgave', '2026-07-05', 'domiciliëring', NULL),
  (27, 1, NULL, 9, 3, 'Streamingdienst', 13.99, 'uitgave', '2026-07-12', 'domiciliëring', NULL),
  (28, 1, NULL, 9, 4, 'Gsm-abonnement', 20.00, 'uitgave', '2026-07-20', 'domiciliëring', NULL),
  (29, 1, NULL, 10, 5, 'Fitness', 29.99, 'uitgave', '2026-07-08', 'domiciliëring', NULL),
  (30, 1, NULL, 5, NULL, 'Supermarkt', 33.92, 'uitgave', '2026-07-03', 'bankkaart', NULL),
  (31, 1, NULL, 5, NULL, 'Buurtwinkel', 34.36, 'uitgave', '2026-07-07', 'bankkaart', NULL),
  (32, 1, NULL, 5, NULL, 'Bakker', 48.84, 'uitgave', '2026-07-11', 'bankkaart', NULL),
  (33, 1, NULL, 5, NULL, 'Markt', 51.82, 'uitgave', '2026-07-16', 'bankkaart', NULL),
  (34, 1, NULL, 5, NULL, 'Biowinkel', 47.61, 'uitgave', '2026-07-21', 'bankkaart', NULL),
  (35, 1, NULL, 5, NULL, 'Supermarkt', 32.97, 'uitgave', '2026-07-26', 'bankkaart', NULL),
  (36, 1, NULL, 6, NULL, 'Treinabonnement', 39.50, 'uitgave', '2026-07-02', 'bankkaart', NULL),
  (37, 1, NULL, 6, NULL, 'Fietsonderhoud', 38.40, 'uitgave', '2026-07-19', 'bankkaart', NULL),
  (38, 3, NULL, 7, NULL, 'Concertticket', 52.60, 'uitgave', '2026-07-09', 'cash', NULL),
  (39, 1, NULL, 7, NULL, 'Bowling', 33.89, 'uitgave', '2026-07-23', 'bankkaart', NULL),
  (40, 1, NULL, 8, NULL, 'Boekhandel', 114.65, 'uitgave', '2026-07-14', 'bankkaart', NULL),
  (41, 1, NULL, 9, NULL, 'Muziekdienst', 10.99, 'uitgave', '2026-07-04', 'bankkaart', NULL),
  (42, 1, 2, NULL, NULL, 'Spaarbijdrage: Noodfonds', 150.00, 'overschrijving', '2026-07-02', 'overschrijving', NULL),
  (43, 1, 2, NULL, NULL, 'Spaarbijdrage: Citytrip Lissabon', 75.00, 'overschrijving', '2026-07-02', 'overschrijving', NULL),
  (44, 1, 2, NULL, NULL, 'Spaarbijdrage: Nieuwe laptop', 50.00, 'overschrijving', '2026-07-02', 'overschrijving', NULL),
  (45, 1, 3, NULL, NULL, 'Geld afhalen', 60.00, 'overschrijving', '2026-07-08', 'cash', NULL),
  (46, 1, NULL, 1, NULL, 'Loon', 1890.00, 'inkomen', '2026-08-01', 'overschrijving', NULL),
  (47, 1, NULL, 4, 1, 'Huur studio', 690.00, 'uitgave', '2026-08-01', 'domiciliëring', NULL),
  (48, 1, NULL, 4, 2, 'Internet & tv', 49.50, 'uitgave', '2026-08-05', 'domiciliëring', NULL),
  (49, 1, NULL, 9, 3, 'Streamingdienst', 13.99, 'uitgave', '2026-08-12', 'domiciliëring', NULL),
  (50, 1, NULL, 9, 4, 'Gsm-abonnement', 20.00, 'uitgave', '2026-08-20', 'domiciliëring', NULL),
  (51, 1, NULL, 10, 5, 'Fitness', 29.99, 'uitgave', '2026-08-08', 'domiciliëring', NULL),
  (52, 1, NULL, 4, 6, 'Familiale verzekering', 96.00, 'uitgave', '2026-08-15', 'domiciliëring', NULL),
  (53, 1, NULL, 5, NULL, 'Supermarkt', 62.31, 'uitgave', '2026-08-03', 'bankkaart', NULL),
  (54, 1, NULL, 5, NULL, 'Buurtwinkel', 32.57, 'uitgave', '2026-08-07', 'bankkaart', NULL),
  (55, 1, NULL, 5, NULL, 'Bakker', 30.99, 'uitgave', '2026-08-11', 'bankkaart', NULL),
  (56, 1, NULL, 5, NULL, 'Markt', 50.11, 'uitgave', '2026-08-16', 'bankkaart', NULL),
  (57, 1, NULL, 5, NULL, 'Biowinkel', 33.78, 'uitgave', '2026-08-21', 'bankkaart', NULL),
  (58, 1, NULL, 5, NULL, 'Supermarkt', 34.62, 'uitgave', '2026-08-26', 'bankkaart', NULL),
  (59, 1, NULL, 6, NULL, 'Treinabonnement', 39.50, 'uitgave', '2026-08-02', 'bankkaart', NULL),
  (60, 1, NULL, 6, NULL, 'Fietsonderhoud', 28.62, 'uitgave', '2026-08-19', 'bankkaart', NULL),
  (61, 3, NULL, 7, NULL, 'Etentje met vrienden', 18.22, 'uitgave', '2026-08-09', 'cash', NULL),
  (62, 1, NULL, 7, NULL, 'Café', 54.50, 'uitgave', '2026-08-23', 'bankkaart', NULL),
  (63, 1, NULL, 8, NULL, 'Elektronicazaak', 97.18, 'uitgave', '2026-08-14', 'bankkaart', NULL),
  (64, 1, NULL, 9, NULL, 'Muziekdienst', 10.99, 'uitgave', '2026-08-04', 'bankkaart', NULL),
  (65, 1, 2, NULL, NULL, 'Spaarbijdrage: Noodfonds', 150.00, 'overschrijving', '2026-08-02', 'overschrijving', NULL),
  (66, 1, 2, NULL, NULL, 'Spaarbijdrage: Citytrip Lissabon', 75.00, 'overschrijving', '2026-08-02', 'overschrijving', NULL),
  (67, 1, 2, NULL, NULL, 'Spaarbijdrage: Nieuwe laptop', 50.00, 'overschrijving', '2026-08-02', 'overschrijving', NULL),
  (68, 1, 3, NULL, NULL, 'Geld afhalen', 60.00, 'overschrijving', '2026-08-08', 'cash', NULL),
  (69, 1, NULL, 1, NULL, 'Loon', 1890.00, 'inkomen', '2026-09-01', 'overschrijving', NULL),
  (70, 1, NULL, 2, NULL, 'Freelance webdesign', 203.40, 'inkomen', '2026-09-18', 'overschrijving', NULL),
  (71, 1, NULL, 4, 1, 'Huur studio', 690.00, 'uitgave', '2026-09-01', 'domiciliëring', NULL),
  (72, 1, NULL, 4, 2, 'Internet & tv', 49.50, 'uitgave', '2026-09-05', 'domiciliëring', NULL),
  (73, 1, NULL, 9, 3, 'Streamingdienst', 13.99, 'uitgave', '2026-09-12', 'domiciliëring', NULL),
  (74, 1, NULL, 9, 4, 'Gsm-abonnement', 20.00, 'uitgave', '2026-09-20', 'domiciliëring', NULL),
  (75, 1, NULL, 10, 5, 'Fitness', 29.99, 'uitgave', '2026-09-08', 'domiciliëring', NULL),
  (76, 1, NULL, 5, NULL, 'Supermarkt', 52.16, 'uitgave', '2026-09-03', 'bankkaart', NULL),
  (77, 1, NULL, 5, NULL, 'Buurtwinkel', 58.47, 'uitgave', '2026-09-07', 'bankkaart', NULL),
  (78, 1, NULL, 5, NULL, 'Bakker', 65.08, 'uitgave', '2026-09-11', 'bankkaart', NULL),
  (79, 1, NULL, 5, NULL, 'Markt', 28.58, 'uitgave', '2026-09-16', 'bankkaart', NULL),
  (80, 1, NULL, 5, NULL, 'Biowinkel', 54.02, 'uitgave', '2026-09-21', 'bankkaart', NULL),
  (81, 1, NULL, 5, NULL, 'Supermarkt', 55.21, 'uitgave', '2026-09-26', 'bankkaart', NULL),
  (82, 1, NULL, 6, NULL, 'Treinabonnement', 39.50, 'uitgave', '2026-09-02', 'bankkaart', NULL),
  (83, 1, NULL, 6, NULL, 'Fietsonderhoud', 19.53, 'uitgave', '2026-09-19', 'bankkaart', NULL),
  (84, 3, NULL, 7, NULL, 'Bowling', 51.90, 'uitgave', '2026-09-09', 'cash', NULL),
  (85, 1, NULL, 7, NULL, 'Cinema', 34.69, 'uitgave', '2026-09-23', 'bankkaart', NULL),
  (86, 1, NULL, 8, NULL, 'Schoenenwinkel', 128.24, 'uitgave', '2026-09-14', 'bankkaart', NULL),
  (87, 1, NULL, 9, NULL, 'Muziekdienst', 10.99, 'uitgave', '2026-09-04', 'bankkaart', NULL),
  (88, 1, 2, NULL, NULL, 'Spaarbijdrage: Noodfonds', 150.00, 'overschrijving', '2026-09-02', 'overschrijving', NULL),
  (89, 1, 2, NULL, NULL, 'Spaarbijdrage: Citytrip Lissabon', 75.00, 'overschrijving', '2026-09-02', 'overschrijving', NULL),
  (90, 1, 2, NULL, NULL, 'Spaarbijdrage: Nieuwe laptop', 50.00, 'overschrijving', '2026-09-02', 'overschrijving', NULL),
  (91, 1, 3, NULL, NULL, 'Geld afhalen', 60.00, 'overschrijving', '2026-09-08', 'cash', NULL),
  (92, 1, NULL, 1, NULL, 'Loon', 1890.00, 'inkomen', '2026-10-01', 'overschrijving', NULL),
  (93, 1, NULL, 4, 1, 'Huur studio', 690.00, 'uitgave', '2026-10-01', 'domiciliëring', NULL),
  (94, 1, NULL, 4, 2, 'Internet & tv', 49.50, 'uitgave', '2026-10-05', 'domiciliëring', NULL),
  (95, 1, NULL, 9, 3, 'Streamingdienst', 13.99, 'uitgave', '2026-10-12', 'domiciliëring', NULL),
  (96, 1, NULL, 9, 4, 'Gsm-abonnement', 20.00, 'uitgave', '2026-10-20', 'domiciliëring', NULL),
  (97, 1, NULL, 10, 5, 'Fitness', 29.99, 'uitgave', '2026-10-08', 'domiciliëring', NULL),
  (98, 1, NULL, 5, NULL, 'Supermarkt', 68.70, 'uitgave', '2026-10-03', 'bankkaart', NULL),
  (99, 1, NULL, 5, NULL, 'Buurtwinkel', 57.85, 'uitgave', '2026-10-07', 'bankkaart', NULL),
  (100, 1, NULL, 5, NULL, 'Bakker', 67.69, 'uitgave', '2026-10-11', 'bankkaart', NULL),
  (101, 1, NULL, 5, NULL, 'Markt', 40.09, 'uitgave', '2026-10-16', 'bankkaart', NULL),
  (102, 1, NULL, 5, NULL, 'Biowinkel', 48.30, 'uitgave', '2026-10-21', 'bankkaart', NULL),
  (103, 1, NULL, 5, NULL, 'Supermarkt', 56.99, 'uitgave', '2026-10-26', 'bankkaart', NULL),
  (104, 1, NULL, 6, NULL, 'Treinabonnement', 39.50, 'uitgave', '2026-10-02', 'bankkaart', NULL),
  (105, 1, NULL, 6, NULL, 'Fietsonderhoud', 32.19, 'uitgave', '2026-10-19', 'bankkaart', NULL),
  (106, 3, NULL, 7, NULL, 'Café', 43.56, 'uitgave', '2026-10-09', 'cash', NULL),
  (107, 1, NULL, 7, NULL, 'Concertticket', 48.55, 'uitgave', '2026-10-23', 'bankkaart', NULL),
  (108, 1, NULL, 8, NULL, 'Kledingwinkel', 107.12, 'uitgave', '2026-10-14', 'bankkaart', NULL),
  (109, 1, NULL, 9, NULL, 'Muziekdienst', 10.99, 'uitgave', '2026-10-04', 'bankkaart', NULL),
  (110, 1, 2, NULL, NULL, 'Spaarbijdrage: Noodfonds', 150.00, 'overschrijving', '2026-10-02', 'overschrijving', NULL),
  (111, 1, 2, NULL, NULL, 'Spaarbijdrage: Citytrip Lissabon', 75.00, 'overschrijving', '2026-10-02', 'overschrijving', NULL),
  (112, 1, 2, NULL, NULL, 'Spaarbijdrage: Nieuwe laptop', 50.00, 'overschrijving', '2026-10-02', 'overschrijving', NULL),
  (113, 1, 3, NULL, NULL, 'Geld afhalen', 60.00, 'overschrijving', '2026-10-08', 'cash', NULL),
  (114, 1, NULL, 1, NULL, 'Loon', 1890.00, 'inkomen', '2026-11-01', 'overschrijving', NULL),
  (115, 1, NULL, 2, NULL, 'Freelance webdesign', 292.36, 'inkomen', '2026-11-18', 'overschrijving', NULL),
  (116, 1, NULL, 4, 1, 'Huur studio', 690.00, 'uitgave', '2026-11-01', 'domiciliëring', NULL),
  (117, 1, NULL, 4, 2, 'Internet & tv', 49.50, 'uitgave', '2026-11-05', 'domiciliëring', NULL),
  (118, 1, NULL, 9, 3, 'Streamingdienst', 13.99, 'uitgave', '2026-11-12', 'domiciliëring', NULL),
  (119, 1, NULL, 9, 4, 'Gsm-abonnement', 20.00, 'uitgave', '2026-11-20', 'domiciliëring', NULL),
  (120, 1, NULL, 10, 5, 'Fitness', 29.99, 'uitgave', '2026-11-08', 'domiciliëring', NULL),
  (121, 1, NULL, 4, 6, 'Familiale verzekering', 96.00, 'uitgave', '2026-11-15', 'domiciliëring', NULL),
  (122, 1, NULL, 5, NULL, 'Supermarkt', 71.25, 'uitgave', '2026-11-03', 'bankkaart', NULL),
  (123, 1, NULL, 5, NULL, 'Buurtwinkel', 39.10, 'uitgave', '2026-11-07', 'bankkaart', NULL),
  (124, 1, NULL, 5, NULL, 'Bakker', 30.68, 'uitgave', '2026-11-11', 'bankkaart', NULL),
  (125, 1, NULL, 5, NULL, 'Markt', 38.72, 'uitgave', '2026-11-16', 'bankkaart', NULL),
  (126, 1, NULL, 5, NULL, 'Biowinkel', 64.97, 'uitgave', '2026-11-21', 'bankkaart', NULL),
  (127, 1, NULL, 5, NULL, 'Supermarkt', 40.62, 'uitgave', '2026-11-26', 'bankkaart', NULL),
  (128, 1, NULL, 6, NULL, 'Treinabonnement', 39.50, 'uitgave', '2026-11-02', 'bankkaart', NULL),
  (129, 1, NULL, 6, NULL, 'Fietsonderhoud', 40.25, 'uitgave', '2026-11-19', 'bankkaart', NULL),
  (130, 3, NULL, 7, NULL, 'Cinema', 25.46, 'uitgave', '2026-11-09', 'cash', NULL),
  (131, 1, NULL, 7, NULL, 'Etentje met vrienden', 25.75, 'uitgave', '2026-11-23', 'bankkaart', NULL),
  (132, 1, NULL, 8, NULL, 'Boekhandel', 78.86, 'uitgave', '2026-11-14', 'bankkaart', NULL),
  (133, 1, NULL, 9, NULL, 'Muziekdienst', 10.99, 'uitgave', '2026-11-04', 'bankkaart', NULL),
  (134, 1, 2, NULL, NULL, 'Spaarbijdrage: Noodfonds', 150.00, 'overschrijving', '2026-11-02', 'overschrijving', NULL),
  (135, 1, 2, NULL, NULL, 'Spaarbijdrage: Citytrip Lissabon', 75.00, 'overschrijving', '2026-11-02', 'overschrijving', NULL),
  (136, 1, 2, NULL, NULL, 'Spaarbijdrage: Nieuwe laptop', 50.00, 'overschrijving', '2026-11-02', 'overschrijving', NULL),
  (137, 1, 3, NULL, NULL, 'Geld afhalen', 60.00, 'overschrijving', '2026-11-08', 'cash', NULL);

-- Budgetten
INSERT INTO budgets (budget_id, user_id, category_id, budget_month, budget_year, limit_amount) VALUES
  (1, 1, 5, 10, 2026, 320.00),
  (2, 1, 6, 10, 2026, 90.00),
  (3, 1, 7, 10, 2026, 80.00),
  (4, 1, 8, 10, 2026, 120.00),
  (5, 1, 9, 10, 2026, 50.00),
  (6, 1, 5, 11, 2026, 320.00),
  (7, 1, 6, 11, 2026, 90.00),
  (8, 1, 7, 11, 2026, 80.00),
  (9, 1, 8, 11, 2026, 120.00),
  (10, 1, 9, 11, 2026, 50.00);

-- Spaardoelen
INSERT INTO savings_goals (goal_id, user_id, goal_name, target_amount, monthly_plan, target_date, description) VALUES
  (1, 1, 'Noodfonds', 3000.00, 150.00, '2028-01-30', 'Drie maanden vaste kosten als buffer.'),
  (2, 1, 'Citytrip Lissabon', 900.00, 75.00, '2027-06-30', 'Vlucht en verblijf voor vier nachten.'),
  (3, 1, 'Nieuwe laptop', 1200.00, 50.00, '2027-09-30', 'Voor school en freelance werk.');

-- Spaarbijdragen (koppeling overschrijving <-> spaardoel)
INSERT INTO savings_contributions (goal_id, transaction_id) VALUES
  (1, 19),
  (2, 20),
  (3, 21),
  (1, 42),
  (2, 43),
  (3, 44),
  (1, 65),
  (2, 66),
  (3, 67),
  (1, 88),
  (2, 89),
  (3, 90),
  (1, 110),
  (2, 111),
  (3, 112),
  (1, 134),
  (2, 135),
  (3, 136);

-- Identity-tellers gelijkzetten met de ingevoegde id's
SELECT setval(pg_get_serial_sequence('users', 'user_id'), (SELECT MAX(user_id) FROM users));
SELECT setval(pg_get_serial_sequence('accounts', 'account_id'), (SELECT MAX(account_id) FROM accounts));
SELECT setval(pg_get_serial_sequence('categories', 'category_id'), (SELECT MAX(category_id) FROM categories));
SELECT setval(pg_get_serial_sequence('recurring_payments', 'payment_id'), (SELECT MAX(payment_id) FROM recurring_payments));
SELECT setval(pg_get_serial_sequence('transactions', 'transaction_id'), (SELECT MAX(transaction_id) FROM transactions));
SELECT setval(pg_get_serial_sequence('budgets', 'budget_id'), (SELECT MAX(budget_id) FROM budgets));
SELECT setval(pg_get_serial_sequence('savings_goals', 'goal_id'), (SELECT MAX(goal_id) FROM savings_goals));

COMMIT;
