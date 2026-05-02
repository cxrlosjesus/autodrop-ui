-- AutoPulse: Schema setup + seed data
-- Run: psql $DATABASE_URL -f setup_db.sql

CREATE SCHEMA IF NOT EXISTS silver;
CREATE SCHEMA IF NOT EXISTS gold;

CREATE TABLE IF NOT EXISTS silver.silver_listings (
    listing_id      TEXT PRIMARY KEY,
    title           TEXT,
    brand           TEXT,
    model           TEXT,
    year            INT,
    price_usd       NUMERIC(12,2),
    mileage_km      INT,
    condition       TEXT,
    transmission    TEXT,
    fuel_type       TEXT,
    body_type       TEXT,
    color           TEXT,
    location_city   TEXT,
    source_site     TEXT,
    source_url      TEXT,
    days_on_market  INT,
    is_active       BOOLEAN DEFAULT TRUE,
    first_seen_at   TIMESTAMPTZ DEFAULT NOW(),
    last_seen_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gold.gold_market_summary (
    brand           TEXT,
    model           TEXT,
    year            INT,
    avg_price       NUMERIC(12,2),
    median_price    NUMERIC(12,2),
    min_price       NUMERIC(12,2),
    max_price       NUMERIC(12,2),
    total_listings  INT,
    PRIMARY KEY (brand, model, year)
);

-- Seed data
INSERT INTO silver.silver_listings VALUES
('lst-001','Toyota Corolla 2020 Usado','Toyota','Corolla',2020,14500,45000,'Usado','Automático','Gasolina','Sedán','Blanco','Ciudad de Panamá','autopulse.pa','https://example.com/1',15,TRUE,NOW(),NOW()),
('lst-002','Toyota Corolla 2020 Usado','Toyota','Corolla',2020,13800,62000,'Usado','Automático','Gasolina','Sedán','Negro','San Miguelito','autopulse.pa','https://example.com/2',22,TRUE,NOW(),NOW()),
('lst-003','Toyota Corolla 2021 Nuevo','Toyota','Corolla',2021,19200,5000,'Nuevo','Automático','Gasolina','Sedán','Plata','Ciudad de Panamá','autopulse.pa','https://example.com/3',3,TRUE,NOW(),NOW()),
('lst-004','Kia Sportage 2019 Usado','Kia','Sportage',2019,18000,75000,'Usado','Automático','Gasolina','SUV','Gris','La Chorrera','autopulse.pa','https://example.com/4',30,TRUE,NOW(),NOW()),
('lst-005','Kia Sportage 2019 Usado','Kia','Sportage',2019,17200,88000,'Usado','Automático','Gasolina','SUV','Azul','Colón','autopulse.pa','https://example.com/5',45,TRUE,NOW(),NOW()),
('lst-006','Kia Sportage 2020 Usado','Kia','Sportage',2020,21000,40000,'Usado','Automático','Gasolina','SUV','Blanco','Ciudad de Panamá','autopulse.pa','https://example.com/6',8,TRUE,NOW(),NOW()),
('lst-007','Chevrolet Aveo 2018 Usado','Chevrolet','Aveo',2018,8500,110000,'Usado','Manual','Gasolina','Sedán','Rojo','David','autopulse.pa','https://example.com/7',60,TRUE,NOW(),NOW()),
('lst-008','Chevrolet Aveo 2018 Usado','Chevrolet','Aveo',2018,9200,95000,'Usado','Manual','Gasolina','Sedán','Blanco','Ciudad de Panamá','autopulse.pa','https://example.com/8',20,TRUE,NOW(),NOW()),
('lst-009','Ford Escape 2020 Usado','Ford','Escape',2020,22000,35000,'Usado','Automático','Gasolina','SUV','Negro','Arraiján','autopulse.pa','https://example.com/9',12,TRUE,NOW(),NOW()),
('lst-010','Ford Escape 2020 Usado','Ford','Escape',2020,20500,50000,'Usado','Automático','Gasolina','SUV','Plata','Ciudad de Panamá','autopulse.pa','https://example.com/10',25,TRUE,NOW(),NOW())
ON CONFLICT (listing_id) DO NOTHING;

INSERT INTO gold.gold_market_summary VALUES
('Toyota','Corolla',2020,14150,14150,13800,14500,2),
('Toyota','Corolla',2021,19200,19200,19200,19200,1),
('Kia','Sportage',2019,17600,17600,17200,18000,2),
('Kia','Sportage',2020,21000,21000,21000,21000,1),
('Chevrolet','Aveo',2018,8850,8850,8500,9200,2),
('Ford','Escape',2020,21250,21250,20500,22000,2)
ON CONFLICT (brand, model, year) DO NOTHING;
