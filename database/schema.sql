-- =========================================================
-- Moniva — databaseschema (PostgreSQL)
-- De tabellen komen uit de normalisatie tot 3NV:
-- zie database/Moniva_normalisatie.xlsx (tabbladen 0NV tot ERD).
--
-- Uitvoeren:  psql -U postgres -d moniva -f database/schema.sql
-- Het script verwijdert eerst de tabellen, zodat je het opnieuw kan uitvoeren.
-- Elke naam en omschrijving: CHECK (TRIM(...) <> '') weigert een lege tekst of alleen spaties,
-- net zoals de app (die .trim() gebruikt).
-- =========================================================

DROP TABLE IF EXISTS spaarbijdrage;
DROP TABLE IF EXISTS spaardoel;
DROP TABLE IF EXISTS transactie;
DROP TABLE IF EXISTS budget;
DROP TABLE IF EXISTS vaste_last;
DROP TABLE IF EXISTS categorie;
DROP TABLE IF EXISTS rekening;

-- REKENING (Rekeningnr, Naam, Type, Beginsaldo)
CREATE TABLE rekening (
    rekeningnr  INTEGER       PRIMARY KEY,
    naam        VARCHAR(30)   NOT NULL UNIQUE CHECK (TRIM(naam) <> ''),
    type        VARCHAR(20)   NOT NULL CHECK (type IN ('betaalrekening', 'cash')),
    beginsaldo  NUMERIC(10,2) NOT NULL CHECK (beginsaldo >= 0)
);

-- CATEGORIE (Categorienr, Naam, Soort, Kleur)
CREATE TABLE categorie (
    categorienr INTEGER     PRIMARY KEY,
    naam        VARCHAR(30) NOT NULL UNIQUE CHECK (TRIM(naam) <> ''),
    soort       VARCHAR(10) NOT NULL CHECK (soort IN ('inkomen', 'uitgave')),
    -- De operator ~ vergelijkt met een patroon: een # gevolgd door precies 6 hexadecimale tekens
    kleur       CHAR(7)     NOT NULL CHECK (kleur ~ '^#[0-9a-fA-F]{6}$')   -- bv. '#285b42'
);

-- VASTE_LAST (Vastelastnr, Naam, Bedrag, Dag, Actief, Categorienr, Rekeningnr)
CREATE TABLE vaste_last (
    vastelastnr INTEGER       PRIMARY KEY,
    naam        VARCHAR(40)   NOT NULL CHECK (TRIM(naam) <> ''),
    bedrag      NUMERIC(10,2) NOT NULL CHECK (bedrag > 0),
    dag         INTEGER       NOT NULL CHECK (dag BETWEEN 1 AND 28),
    actief      BOOLEAN       NOT NULL DEFAULT TRUE,
    categorienr INTEGER       NOT NULL REFERENCES categorie (categorienr),
    rekeningnr  INTEGER       NOT NULL REFERENCES rekening (rekeningnr)
);

-- BUDGET (Budgetnr, Maand, Limiet, Categorienr)
-- Een eigen nummer als sleutel, zoals elke andere tabel.
-- De regel "één budget per categorie per maand" bewaakt UNIQUE (categorienr, maand).
CREATE TABLE budget (
    budgetnr    INTEGER       PRIMARY KEY,
    -- Patroon: 4 cijfers, een streepje, en een maand van 01 tot 12
    maand       CHAR(7)       NOT NULL CHECK (maand ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),   -- bv. '2026-11'
    limiet      NUMERIC(10,2) NOT NULL CHECK (limiet > 0),
    categorienr INTEGER       NOT NULL REFERENCES categorie (categorienr),
    UNIQUE (categorienr, maand)
);

-- TRANSACTIE (Transactienr, Datum, Omschrijving, Bedrag, Categorienr, Rekeningnr, Vastelastnr)
-- Of een transactie een inkomen of een uitgave is, staat NIET hier:
-- dat volgt uit de categorie (anders hing het via een omweg af van Categorienr → 3NV).
CREATE TABLE transactie (
    transactienr INTEGER       PRIMARY KEY,
    datum        DATE          NOT NULL,
    omschrijving VARCHAR(60)   NOT NULL CHECK (TRIM(omschrijving) <> ''),
    bedrag       NUMERIC(10,2) NOT NULL CHECK (bedrag > 0),
    categorienr  INTEGER       NOT NULL REFERENCES categorie (categorienr),
    rekeningnr   INTEGER       NOT NULL REFERENCES rekening (rekeningnr),
    -- leeg als het geen vaste last is; wordt de vaste last verwijderd, dan blijft de betaling
    -- bewaard en wordt dit veld leeg (ON DELETE SET NULL), net zoals in de app
    vastelastnr  INTEGER       REFERENCES vaste_last (vastelastnr) ON DELETE SET NULL
);

-- SPAARDOEL (Spaardoelnr, Naam, Doelbedrag, Per maand, Streefdatum)
CREATE TABLE spaardoel (
    spaardoelnr INTEGER       PRIMARY KEY,
    naam        VARCHAR(40)   NOT NULL UNIQUE CHECK (TRIM(naam) <> ''),
    doelbedrag  NUMERIC(10,2) NOT NULL CHECK (doelbedrag > 0),
    per_maand   NUMERIC(10,2) NOT NULL CHECK (per_maand >= 0),
    streefdatum DATE          NOT NULL,
    -- per maand sparen kan niet meer zijn dan het hele doel (zoals in de app)
    CHECK (per_maand <= doelbedrag)
);

-- SPAARBIJDRAGE (Bijdragenr, Datum, Bedrag, Spaardoelnr, Rekeningnr)
CREATE TABLE spaarbijdrage (
    bijdragenr  INTEGER       PRIMARY KEY,
    datum       DATE          NOT NULL,
    bedrag      NUMERIC(10,2) NOT NULL CHECK (bedrag > 0),
    -- wordt het spaardoel verwijderd, dan verdwijnen ook de bijdragen (ON DELETE CASCADE),
    -- net zoals in de app: het geld komt zo terug op de rekening
    spaardoelnr INTEGER       NOT NULL REFERENCES spaardoel (spaardoelnr) ON DELETE CASCADE,
    rekeningnr  INTEGER       NOT NULL REFERENCES rekening (rekeningnr)
);
