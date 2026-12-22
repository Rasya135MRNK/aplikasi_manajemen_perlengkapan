-- Seed minimal MVP bengkel (jalankan setelah migration 001)

INSERT INTO categories (name, description) VALUES
('Suku Cadang Laptop', 'Komponen utama laptop'),
('Aksesoris & Power', 'Charger/adaptor dan aksesoris')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- Contoh suku cadang (gunakan INSERT IGNORE agar aman jika sudah ada)
INSERT INTO items (name, categoryId, description, stock, minStock, unit, partNumber, brand, compatibility, costPrice, sellPrice, location, isActive)
SELECT 'Adaptor Laptop 65W', c.id, 'Adaptor universal 65W', 10, 2, 'pcs', 'ADP-65W', 'Universal', 'Umum laptop 19V', 150000, 250000, 'Rak A1', TRUE
FROM categories c WHERE c.name='Aksesoris & Power' LIMIT 1;

INSERT INTO items (name, categoryId, description, stock, minStock, unit, partNumber, brand, compatibility, costPrice, sellPrice, location, isActive)
SELECT 'Baterai Laptop Generic', c.id, 'Baterai laptop generic', 5, 2, 'pcs', 'BAT-GEN', 'Generic', 'Model tertentu', 350000, 550000, 'Rak A2', TRUE
FROM categories c WHERE c.name='Suku Cadang Laptop' LIMIT 1;

INSERT INTO items (name, categoryId, description, stock, minStock, unit, partNumber, brand, compatibility, costPrice, sellPrice, location, isActive)
SELECT 'SSD NVMe 256GB', c.id, 'SSD NVMe 256GB', 6, 2, 'pcs', 'SSD-256', 'Generic', 'Laptop NVMe', 300000, 500000, 'Rak B1', TRUE
FROM categories c WHERE c.name='Suku Cadang Laptop' LIMIT 1;

INSERT INTO items (name, categoryId, description, stock, minStock, unit, partNumber, brand, compatibility, costPrice, sellPrice, location, isActive)
SELECT 'RAM DDR4 8GB', c.id, 'RAM DDR4 8GB', 8, 2, 'pcs', 'RAM-8G', 'Generic', 'Laptop DDR4', 250000, 400000, 'Rak B2', TRUE
FROM categories c WHERE c.name='Suku Cadang Laptop' LIMIT 1;

INSERT INTO items (name, categoryId, description, stock, minStock, unit, partNumber, brand, compatibility, costPrice, sellPrice, location, isActive)
SELECT 'Fan / Kipas Laptop', c.id, 'Kipas pendingin laptop', 4, 1, 'pcs', 'FAN-01', 'Generic', 'Model tertentu', 120000, 250000, 'Rak C1', TRUE
FROM categories c WHERE c.name='Suku Cadang Laptop' LIMIT 1;

INSERT INTO items (name, categoryId, description, stock, minStock, unit, partNumber, brand, compatibility, costPrice, sellPrice, location, isActive)
SELECT 'Keyboard Laptop', c.id, 'Keyboard internal laptop', 3, 1, 'pcs', 'KB-01', 'Generic', 'Model tertentu', 150000, 300000, 'Rak C2', TRUE
FROM categories c WHERE c.name='Suku Cadang Laptop' LIMIT 1;

-- Symptom rules (rule-based diagnosis, tidak ubah stok)
INSERT INTO symptom_rules (keyword, synonyms, component, itemId, confidence, instruction, isActive)
SELECT 'mati total', 'tidak nyala,tidak hidup,no power', 'Power/Adaptor', i.id, 0.85, 'Cek adaptor, jalur power, baterai', TRUE
FROM items i WHERE i.name='Adaptor Laptop 65W' LIMIT 1;

INSERT INTO symptom_rules (keyword, synonyms, component, itemId, confidence, instruction, isActive)
SELECT 'baterai cepat habis', 'bocor,drop,tidak charging', 'Baterai', i.id, 0.80, 'Cek health baterai dan charging', TRUE
FROM items i WHERE i.name='Baterai Laptop Generic' LIMIT 1;

INSERT INTO symptom_rules (keyword, synonyms, component, itemId, confidence, instruction, isActive)
SELECT 'lemot', 'lambat,loading lama', 'Storage', i.id, 0.75, 'Cek kesehatan storage, pertimbangkan upgrade SSD', TRUE
FROM items i WHERE i.name='SSD NVMe 256GB' LIMIT 1;

INSERT INTO symptom_rules (keyword, synonyms, component, itemId, confidence, instruction, isActive)
SELECT 'sering hang', 'freze,not responding,blue screen', 'RAM', i.id, 0.70, 'Cek RAM dengan diagnostic', TRUE
FROM items i WHERE i.name='RAM DDR4 8GB' LIMIT 1;

INSERT INTO symptom_rules (keyword, synonyms, component, itemId, confidence, instruction, isActive)
SELECT 'overheat', 'panas,cepat panas,kipas bunyi', 'Pendingin', i.id, 0.78, 'Cek kipas, thermal paste, saluran udara', TRUE
FROM items i WHERE i.name='Fan / Kipas Laptop' LIMIT 1;

INSERT INTO symptom_rules (keyword, synonyms, component, itemId, confidence, instruction, isActive)
SELECT 'keyboard tidak berfungsi', 'tombol tidak jalan,ketik tidak muncul', 'Keyboard', i.id, 0.82, 'Cek konektor keyboard dan test key', TRUE
FROM items i WHERE i.name='Keyboard Laptop' LIMIT 1;
