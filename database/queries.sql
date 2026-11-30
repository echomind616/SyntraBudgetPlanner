-- =========================================================
-- Moniva — demonstratiequery's (PostgreSQL)
-- Uitvoeren:  psql -U postgres -d moniva -f database/queries.sql
-- Referentiemaand in de voorbeelden: november 2026
-- =========================================================

-- 1. Alle transacties (nieuwste eerst) met categorie en rekening
SELECT t.transaction_id,
       t.transaction_date,
       t.transaction_type,
       t.description,
       COALESCE(c.category_name, '(overschrijving)') AS categorie,
       a.account_name                                AS rekening,
       t.amount
FROM transactions t
JOIN accounts a        ON a.account_id = t.account_id
LEFT JOIN categories c ON c.category_id = t.category_id
ORDER BY t.transaction_date DESC, t.transaction_id DESC
LIMIT 20;

-- 2. Uitgaven per categorie in november 2026
SELECT c.category_name,
       COUNT(*)      AS aantal,
       SUM(t.amount) AS totaal
FROM transactions t
JOIN categories c ON c.category_id = t.category_id
WHERE t.transaction_type = 'uitgave'
  AND t.transaction_date BETWEEN DATE '2026-11-01' AND DATE '2026-11-30'
GROUP BY c.category_name
ORDER BY totaal DESC;

-- 3. Maandelijkse inkomsten
SELECT TO_CHAR(transaction_date, 'YYYY-MM') AS maand,
       SUM(amount)                           AS inkomsten
FROM transactions
WHERE transaction_type = 'inkomen'
GROUP BY maand
ORDER BY maand;

-- 4. Maandelijkse uitgaven, netto en spaarquote (overschrijvingen tellen niet mee)
SELECT TO_CHAR(transaction_date, 'YYYY-MM')                                           AS maand,
       SUM(amount) FILTER (WHERE transaction_type = 'inkomen')                        AS inkomsten,
       SUM(amount) FILTER (WHERE transaction_type = 'uitgave')                        AS uitgaven,
       SUM(CASE transaction_type WHEN 'inkomen' THEN amount WHEN 'uitgave' THEN -amount ELSE 0 END) AS netto,
       ROUND(SUM(CASE transaction_type WHEN 'inkomen' THEN amount WHEN 'uitgave' THEN -amount ELSE 0 END)
             / NULLIF(SUM(amount) FILTER (WHERE transaction_type = 'inkomen'), 0) * 100, 1) AS spaarquote_pct
FROM transactions
GROUP BY maand
ORDER BY maand;

-- 5. Budget versus uitgaven (businessregel 1) — via de view
SELECT budget_year, budget_month, category_name, limit_amount, spent, remaining, percent_used, status
FROM v_budget_status
ORDER BY budget_year DESC, budget_month DESC, percent_used DESC;

-- 5b. Enkel budgetten die aandacht vragen (>= 80%)
SELECT category_name, limit_amount, spent, percent_used, status
FROM v_budget_status
WHERE budget_year = 2026 AND budget_month = 11 AND status <> 'ok';

-- 6. Komende vaste lasten (komende 30 dagen vanaf 30/11/2026)
SELECT r.payment_name,
       r.amount,
       r.frequency,
       r.next_due_date,
       c.category_name,
       a.account_name
FROM recurring_payments r
JOIN categories c ON c.category_id = r.category_id
JOIN accounts a   ON a.account_id = r.account_id
WHERE r.is_active
  AND r.next_due_date BETWEEN DATE '2026-11-30' AND DATE '2026-11-30' + 30
ORDER BY r.next_due_date;

-- 7. Voortgang van spaardoelen
SELECT goal_name, target_amount, saved, remaining, percent, target_date
FROM v_goal_progress
ORDER BY percent DESC;

-- 8. JOIN rekeningen en transacties: saldo per rekening + aantal bewegingen
SELECT b.account_name,
       b.account_type,
       b.initial_balance,
       b.current_balance,
       (SELECT COUNT(*) FROM transactions t
        WHERE t.account_id = b.account_id OR t.to_account_id = b.account_id) AS aantal_transacties
FROM v_account_balances b
ORDER BY b.current_balance DESC;

-- 9. De vijf grootste uitgaven
SELECT t.transaction_date, t.description, c.category_name, t.amount
FROM transactions t
JOIN categories c ON c.category_id = t.category_id
WHERE t.transaction_type = 'uitgave'
ORDER BY t.amount DESC
LIMIT 5;

-- 10. Businessregel 2: veilig te besteden op 30/11/2026
--     = beschikbaar saldo (betaalrekening + cash)
--       - openstaande vaste lasten (30 dagen)
--       - nog te sparen deze maand
--       - resterende budgetreserveringen (min. 0, zonder vaste lasten die al meegeteld zijn)
--     Vereenvoudiging: wekelijkse lasten worden hier één keer geteld (de demo heeft er geen).
WITH params AS (
    SELECT DATE '2026-11-30' AS ref, DATE '2026-11-30' + 30 AS horizon
),
available AS (
    SELECT SUM(current_balance) AS amount
    FROM v_account_balances b JOIN accounts a USING (account_id)
    WHERE a.is_active AND a.account_type <> 'spaarrekening'
),
bills AS (
    SELECT r.category_id, r.amount, r.next_due_date
    FROM recurring_payments r, params p
    WHERE r.is_active AND r.next_due_date <= p.horizon
),
savings AS (
    SELECT COALESCE(SUM(GREATEST(LEAST(g.monthly_plan, gp.remaining) - COALESCE(m.this_month, 0), 0)), 0) AS amount
    FROM savings_goals g
    JOIN v_goal_progress gp ON gp.goal_id = g.goal_id
    LEFT JOIN (
        SELECT sc.goal_id, SUM(t.amount) AS this_month
        FROM savings_contributions sc
        JOIN transactions t ON t.transaction_id = sc.transaction_id, params p
        WHERE DATE_TRUNC('month', t.transaction_date) = DATE_TRUNC('month', p.ref)
        GROUP BY sc.goal_id
    ) m ON m.goal_id = g.goal_id
),
reservations AS (
    SELECT COALESCE(SUM(GREATEST(bs.remaining - COALESCE(
               (SELECT SUM(bl.amount) FROM bills bl, params p
                WHERE bl.category_id = b.category_id
                  AND DATE_TRUNC('month', bl.next_due_date) = DATE_TRUNC('month', p.ref)), 0), 0)), 0) AS amount
    FROM budgets b
    JOIN v_budget_status bs ON bs.budget_id = b.budget_id, params p
    WHERE b.budget_year = EXTRACT(YEAR FROM p.ref) AND b.budget_month = EXTRACT(MONTH FROM p.ref)
)
SELECT a.amount                                                        AS beschikbaar_saldo,
       (SELECT COALESCE(SUM(amount), 0) FROM bills)                    AS openstaande_vaste_lasten,
       s.amount                                                        AS nog_te_sparen,
       r.amount                                                        AS budgetreserveringen,
       a.amount - (SELECT COALESCE(SUM(amount), 0) FROM bills) - s.amount - r.amount AS veilig_te_besteden
FROM available a, savings s, reservations r;

-- =========================================================
-- CRUD-demonstratie (wordt teruggedraaid met ROLLBACK)
-- =========================================================
BEGIN;

-- INSERT: nieuwe uitgave
INSERT INTO transactions (account_id, category_id, description, amount, transaction_type, transaction_date, payment_method)
VALUES (1, 5, 'Demo: weekboodschappen', 60.00, 'uitgave', DATE '2026-11-30', 'bankkaart')
RETURNING transaction_id, description, amount;

-- UPDATE: bedrag aanpassen
UPDATE transactions SET amount = 75.00 WHERE description = 'Demo: weekboodschappen'
RETURNING transaction_id, amount;

-- Effect op het budget (businessregel 1)
SELECT category_name, limit_amount, spent, status FROM v_budget_status
WHERE category_name = 'Boodschappen' AND budget_year = 2026 AND budget_month = 11;

-- DELETE
DELETE FROM transactions WHERE description = 'Demo: weekboodschappen' RETURNING transaction_id;

ROLLBACK;

-- =========================================================
-- Integriteitstests: elk van deze statements MOET falen.
-- Voer ze één voor één uit om de foutmelding te zien.
-- =========================================================
-- Negatief bedrag (CHECK chk_tx_amount):
--   INSERT INTO transactions (account_id, category_id, description, amount, transaction_type, transaction_date) VALUES (1, 5, 'Fout', -10, 'uitgave', CURRENT_DATE);
-- Onbestaande rekening (FOREIGN KEY):
--   INSERT INTO transactions (account_id, category_id, description, amount, transaction_type, transaction_date) VALUES (999, 5, 'Fout', 10, 'uitgave', CURRENT_DATE);
-- Inkomstencategorie bij een uitgave (TRIGGER):
--   INSERT INTO transactions (account_id, category_id, description, amount, transaction_type, transaction_date) VALUES (1, 1, 'Fout', 10, 'uitgave', CURRENT_DATE);
-- Dubbel budget voor dezelfde categorie en maand (UNIQUE):
--   INSERT INTO budgets (user_id, category_id, budget_month, budget_year, limit_amount) VALUES (1, 5, 11, 2026, 100);
-- Categorie verwijderen die nog gebruikt wordt (ON DELETE RESTRICT):
--   DELETE FROM categories WHERE category_id = 5;
-- Dubbel e-mailadres (UNIQUE):
--   INSERT INTO users (name, email) VALUES ('Kopie', 'lotte.vermeulen@voorbeeld.be');
