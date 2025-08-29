-- PostgreSQL Material table
CREATE TABLE material (
    id SERIAL PRIMARY KEY,
    name VARCHAR(191) NOT NULL,
    quantity INT DEFAULT 0,
    zone_id INT NOT NULL
);

-- 인덱스
CREATE INDEX material_zone_id_idx ON material(zone_id);
CREATE INDEX material_name_idx ON material(name);


-- PostgreSQL Zone table
CREATE TABLE zone (
    id SERIAL PRIMARY KEY,
    name VARCHAR(191) NOT NULL UNIQUE,
    memo VARCHAR(191)
);

-- 인덱스
CREATE INDEX zone_name_idx ON zone(name);


