-- =========================================================
-- Moniva — demonstratiequery's (PostgreSQL)
-- Uitvoeren:  psql -U postgres -d moniva -f database/queries.sql
-- Of in pgAdmin: één query selecteren en uitvoeren (F5).
-- De voorbeelden gaan over november 2026.
-- =========================================================

-- 1. Alle transacties, met de naam van de categorie en de rekening (JOIN)
SELECT t.transactienr, t.datum, t.omschrijving, c.naam AS categorie, c.soort, r.naam AS rekening, t.bedrag
FROM transactie t
JOIN categorie c ON c.categorienr = t.categorienr
JOIN rekening r ON r.rekeningnr = t.rekeningnr
ORDER BY t.datum DESC, t.transactienr DESC;

-- 2. Totaal inkomsten en uitgaven in november 2026 (GROUP BY op de soort van de categorie)
SELECT c.soort, SUM(t.bedrag) AS totaal
FROM transactie t
JOIN categorie c ON c.categorienr = t.categorienr
WHERE t.datum BETWEEN '2026-11-01' AND '2026-11-30'
GROUP BY c.soort;

-- 3. Uitgaven per categorie in november 2026, de grootste eerst
SELECT c.naam AS categorie, COUNT(*) AS aantal, SUM(t.bedrag) AS uitgegeven
FROM transactie t
JOIN categorie c ON c.categorienr = t.categorienr
WHERE c.soort = 'uitgave'
  AND t.datum BETWEEN '2026-11-01' AND '2026-11-30'
GROUP BY c.naam
ORDER BY uitgegeven DESC;

-- 4. Businessregel 1: budget tegenover de uitgaven in november 2026
--    (een budget zonder uitgaven toont 0 dankzij LEFT JOIN en COALESCE)
SELECT c.naam AS categorie,
       b.limiet,
       COALESCE(SUM(t.bedrag), 0) AS uitgegeven,
       b.limiet - COALESCE(SUM(t.bedrag), 0) AS rest,
       ROUND(COALESCE(SUM(t.bedrag), 0) / b.limiet * 100) AS procent
FROM budget b
JOIN categorie c ON c.categorienr = b.categorienr
LEFT JOIN transactie t ON t.categorienr = b.categorienr
                      AND t.datum BETWEEN '2026-11-01' AND '2026-11-30'
WHERE b.maand = '2026-11'
GROUP BY c.naam, b.limiet
ORDER BY procent DESC;

-- 5. Budgetten die aandacht vragen (80% of meer gebruikt) met HAVING
SELECT c.naam AS categorie, b.limiet, SUM(t.bedrag) AS uitgegeven
FROM budget b
JOIN categorie c ON c.categorienr = b.categorienr
JOIN transactie t ON t.categorienr = b.categorienr
                 AND t.datum BETWEEN '2026-11-01' AND '2026-11-30'
WHERE b.maand = '2026-11'
GROUP BY c.naam, b.limiet
HAVING SUM(t.bedrag) >= b.limiet * 0.8;

-- 6. Vaste lasten die in november 2026 nog NIET betaald zijn
--    (er bestaat geen transactie met die vastelastnr in november)
SELECT v.dag, v.naam, v.bedrag
FROM vaste_last v
WHERE v.actief = TRUE
  AND v.vastelastnr NOT IN (
      SELECT t.vastelastnr
      FROM transactie t
      WHERE t.vastelastnr IS NOT NULL
        AND t.datum BETWEEN '2026-11-01' AND '2026-11-30'
  )
ORDER BY v.dag;

-- 7. Voortgang van de spaardoelen
--    (een spaardoel zonder bijdragen toont 0 dankzij LEFT JOIN en COALESCE)
SELECT s.naam, s.doelbedrag, COALESCE(SUM(b.bedrag), 0) AS gespaard,
       ROUND(COALESCE(SUM(b.bedrag), 0) / s.doelbedrag * 100) AS procent
FROM spaardoel s
LEFT JOIN spaarbijdrage b ON b.spaardoelnr = s.spaardoelnr
GROUP BY s.naam, s.doelbedrag
ORDER BY procent DESC;

-- 8. Saldo per rekening = beginsaldo + inkomsten - uitgaven - spaarbijdragen
SELECT r.naam,
       r.beginsaldo
       + COALESCE((SELECT SUM(t.bedrag) FROM transactie t JOIN categorie c ON c.categorienr = t.categorienr
                   WHERE t.rekeningnr = r.rekeningnr AND c.soort = 'inkomen'), 0)
       - COALESCE((SELECT SUM(t.bedrag) FROM transactie t JOIN categorie c ON c.categorienr = t.categorienr
                   WHERE t.rekeningnr = r.rekeningnr AND c.soort = 'uitgave'), 0)
       - COALESCE((SELECT SUM(b.bedrag) FROM spaarbijdrage b
                   WHERE b.rekeningnr = r.rekeningnr), 0) AS saldo
FROM rekening r
ORDER BY r.rekeningnr;

-- 9. De vijf grootste uitgaven
SELECT t.datum, t.omschrijving, c.naam AS categorie, t.bedrag
FROM transactie t
JOIN categorie c ON c.categorienr = t.categorienr
WHERE c.soort = 'uitgave'
ORDER BY t.bedrag DESC
LIMIT 5;

-- 10. Zoeken op omschrijving (zoals het zoekveld in de app)
SELECT datum, omschrijving, bedrag
FROM transactie
WHERE LOWER(omschrijving) LIKE '%supermarkt%'
ORDER BY datum;

-- =========================================================
-- Toevoegen, wijzigen en verwijderen (CRUD)
-- =========================================================

-- Toevoegen: een nieuwe uitgave
INSERT INTO transactie (transactienr, datum, omschrijving, bedrag, categorienr, rekeningnr, vastelastnr)
VALUES (100, '2026-11-30', 'Demo: weekboodschappen', 20.00, 4, 1, NULL);

-- Wijzigen: het bedrag aanpassen
UPDATE transactie SET bedrag = 25.00 WHERE transactienr = 100;

-- Bekijken
SELECT * FROM transactie WHERE transactienr = 100;

-- Verwijderen
DELETE FROM transactie WHERE transactienr = 100;

-- Een schakelaar omzetten: een vaste last op inactief zetten en weer actief maken
-- (in de app: de schakelaar "Actief" op de pagina Vaste lasten). NOT keert TRUE en FALSE om.
UPDATE vaste_last SET actief = NOT actief WHERE vastelastnr = 3;
SELECT vastelastnr, naam, actief FROM vaste_last ORDER BY vastelastnr;
UPDATE vaste_last SET actief = NOT actief WHERE vastelastnr = 3;

-- =========================================================
-- Integriteit: elk van deze statements MOET een fout geven.
-- Haal de -- weg en voer ze één voor één uit.
-- =========================================================
-- Negatief bedrag (CHECK):
-- INSERT INTO transactie VALUES (101, '2026-11-30', 'Fout', -10, 4, 1, NULL);
-- Onbestaande categorie (FOREIGN KEY):
-- INSERT INTO transactie VALUES (102, '2026-11-30', 'Fout', 10, 99, 1, NULL);
-- Tweede budget voor dezelfde categorie en maand (UNIQUE categorienr + maand):
-- INSERT INTO budget VALUES (9, '2026-11', 100, 4);
-- Een categorie verwijderen die nog gebruikt wordt (FOREIGN KEY):
-- DELETE FROM categorie WHERE categorienr = 4;
-- Een dag 31 voor een vaste last (CHECK):
-- INSERT INTO vaste_last VALUES (9, 'Fout', 10, 31, TRUE, 3, 1);
-- Een maand die niet de vorm '2026-11' heeft (CHECK):
-- INSERT INTO budget VALUES (9, 'banaan!', 100, 5);
-- Een kleur die niet de vorm '#285b42' heeft (CHECK):
-- INSERT INTO categorie VALUES (20, 'Fout', 'uitgave', 'rood');
