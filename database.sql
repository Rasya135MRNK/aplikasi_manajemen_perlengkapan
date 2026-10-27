-- ============================================================
-- DATABASE: inventory_db
-- Sistem Pendataan Perlengkapan
-- Basis Data 1 — Universitas Darussalam Gontor
-- ============================================================

DROP DATABASE IF EXISTS inventory_db;
CREATE DATABASE inventory_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE inventory_db;

-- ============================================================
-- 1. TABEL USERS
-- ============================================================
CREATE TABLE users (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(100) NOT NULL,
  username  VARCHAR(50)  NOT NULL UNIQUE,
  password  VARCHAR(255) NOT NULL,
  role      VARCHAR(20)  DEFAULT 'admin',
  phone     VARCHAR(20)  NULL,
  isActive  BOOLEAN      DEFAULT TRUE,
  createdAt DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- 2. TABEL CATEGORIES
-- ============================================================
CREATE TABLE categories (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL UNIQUE,
  description TEXT         NULL,
  createdAt   DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updatedAt   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- 3. TABEL ITEMS
-- ============================================================
CREATE TABLE items (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(150) NOT NULL,
  categoryId  INT          NOT NULL,
  description TEXT         NULL,
  stock       INT          DEFAULT 0,
  minStock    INT          DEFAULT 5,
  unit        VARCHAR(20)  DEFAULT 'pcs',
  image       VARCHAR(255) NULL,
  createdAt   DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updatedAt   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (categoryId) REFERENCES categories(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ============================================================
-- 4. TABEL LOANS
-- ============================================================
CREATE TABLE loans (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  itemId        INT          NOT NULL,
  userId        INT          NULL,
  borrowerName  VARCHAR(150) NOT NULL,
  borrowerPhone VARCHAR(20)  NULL,
  quantity      INT          NOT NULL,
  loanDate      DATE         NOT NULL,
  dueDate       DATE         NOT NULL,
  returnDate    DATE         NULL,
  status        ENUM('borrowed','returned','overdue') DEFAULT 'borrowed',
  notes         TEXT         NULL,
  createdAt     DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updatedAt     DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (itemId) REFERENCES items(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

-- ============================================================
-- 5. TABEL TRANSACTIONS
-- ============================================================
CREATE TABLE transactions (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  itemId    INT          NOT NULL,
  type      ENUM('check_in','check_out') NOT NULL,
  quantity  INT          NOT NULL,
  userId    INT          NOT NULL,
  notes     TEXT         NULL,
  createdAt DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (itemId) REFERENCES items(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ============================================================
-- 6. TABEL NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  itemId    INT          NOT NULL,
  userId    INT          NULL,
  type      ENUM('low_stock','overdue_loan') NOT NULL,
  message   TEXT         NOT NULL,
  recipient VARCHAR(20)  NULL,
  sentAt    DATETIME     DEFAULT CURRENT_TIMESTAMP,
  isRead    BOOLEAN      DEFAULT FALSE,
  status    ENUM('sent','failed','pending') DEFAULT 'sent',
  createdAt DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (itemId) REFERENCES items(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

-- ============================================================
-- DATA DUMMY
-- ============================================================

-- ------------------------------------------------------------
-- Users (password: semua 'password123' yang di-hash bcrypt)
-- Hash bcrypt untuk 'password123':
-- $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
-- ------------------------------------------------------------
INSERT INTO users (name, username, password, role, phone, isActive) VALUES
('Admin Utama',    'admin',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin', '081234567890', TRUE),
('Rasya Naufal',   'rasya',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin', '082345678901', TRUE),
('Baso Akbar',     'baso',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin', '083456789012', TRUE);

-- ------------------------------------------------------------
-- Categories
-- ------------------------------------------------------------
INSERT INTO categories (name, description) VALUES
('Alat Servis',  'Peralatan untuk servis elektronik'),
('ATK',          'Alat tulis kantor'),
('Komputer',     'Peralatan komputer dan aksesoris'),
('Jaringan',     'Peralatan jaringan dan konektivitas'),
('Furniture',    'Meja, kursi, dan perlengkapan ruangan');

-- ------------------------------------------------------------
-- Items
-- ------------------------------------------------------------
INSERT INTO items (name, categoryId, description, stock, minStock, unit, image) VALUES
('Multitester Digital',  1, 'Alat ukur multimeter digital untuk servis',     10, 3,  'pcs',   'uploads/items/default.jpg'),
('Solder Station',       1, 'Station solder temperatur adjustable',          5,  2,  'pcs',   'uploads/items/default.jpg'),
('Obeng Set',            1, 'Set obeng lengkap untuk perbaikan',            15, 5,  'set',   'uploads/items/default.jpg'),
('Kertas A4',            2, 'Kertas HVS A4 70g rim',                       50, 10, 'rim',   'uploads/items/default.jpg'),
('Pulpen Pilot',         2, 'Pulpen Pilot hitam 0.5mm',                    30, 10, 'pcs',   'uploads/items/default.jpg'),
('Laptop ASUS',          3, 'Laptop ASUS Intel Core i5',                    8,  3,  'unit',  'uploads/items/default.jpg'),
('Keyboard Logitech',    3, 'Keyboard Logitech wireless',                  12,  5,  'pcs',   'uploads/items/default.jpg'),
('Mouse Wireless',       3, 'Mouse wireless Logitech',                     15,  5,  'pcs',   'uploads/items/default.jpg'),
('Kabel LAN CAT6',       4, 'Kabel UTP LAN CAT6 per meter',               100, 20, 'meter', 'uploads/items/default.jpg'),
('Router TP-Link',       4, 'Router TP-Link Archer C6',                     4,  2,  'unit',  'uploads/items/default.jpg');

-- ------------------------------------------------------------
-- Loans
-- ------------------------------------------------------------
INSERT INTO loans (itemId, userId, borrowerName, borrowerPhone, quantity, loanDate, dueDate, returnDate, status, notes) VALUES
(1,  1, 'Ahmad Fauzi',   '081111111111', 1,  '2025-09-01', '2025-09-15', '2025-09-14', 'returned', 'Untuk servis laptop'),
(2,  1, 'Ahmad Fauzi',   '081111111111', 1,  '2025-09-05', '2025-09-19', '2025-09-18', 'returned', 'Solder board rusak'),
(6,  2, 'Budi Santoso',  '082222222222', 1,  '2025-09-10', '2025-09-24', NULL,         'borrowed', 'Untuk presentasi'),
(7,  2, 'Budi Santoso',  '082222222222', 2,  '2025-09-12', '2025-09-26', '2025-09-25', 'returned', 'Keyboard cadangan'),
(4,  3, 'Siti Aminah',   '083333333333', 5,  '2025-09-15', '2025-09-22', '2025-09-21', 'returned', 'Untuk cetak laporan'),
(10, 1, 'Dewi Lestari',  '084444444444', 1,  '2025-09-18', '2025-10-02', NULL,         'overdue',  'Setup jaringan'),
(8,  2, 'Dewi Lestari',  '084444444444', 2,  '2025-09-20', '2025-10-04', NULL,         'borrowed', 'Mouse cadangan'),
(3,  3, 'Eko Prasetyo',  '085555555555', 1,  '2025-09-22', '2025-10-06', NULL,         'borrowed', 'Untuk bongkar PC'),
(9,  1, 'Eko Prasetyo',  '085555555555', 10, '2025-09-25', '2025-10-09', NULL,         'borrowed', 'Kabel untuk instalasi'),
(5,  2, 'Fajar Nugroho', '086666666666', 3,  '2025-09-28', '2025-10-05', NULL,         'borrowed', 'Pulpen untuk rapat');

-- ------------------------------------------------------------
-- Transactions (otomatis tercipta dari peminjaman/pengembalian)
-- ------------------------------------------------------------
INSERT INTO transactions (itemId, type, quantity, userId, notes) VALUES
(1,  'check_out', 1,  1, 'Peminjaman: Ahmad Fauzi'),
(1,  'check_in',  1,  1, 'Pengembalian: Ahmad Fauzi'),
(2,  'check_out', 1,  1, 'Peminjaman: Ahmad Fauzi'),
(2,  'check_in',  1,  1, 'Pengembalian: Ahmad Fauzi'),
(6,  'check_out', 1,  2, 'Peminjaman: Budi Santoso'),
(7,  'check_out', 2,  2, 'Peminjaman: Budi Santoso'),
(7,  'check_in',  2,  2, 'Pengembalian: Budi Santoso'),
(4,  'check_out', 5,  3, 'Peminjaman: Siti Aminah'),
(4,  'check_in',  5,  3, 'Pengembalian: Siti Aminah'),
(10, 'check_out', 1,  1, 'Peminjaman: Dewi Lestari');

-- ------------------------------------------------------------
-- Notifications (contoh data)
-- ------------------------------------------------------------
INSERT INTO notifications (itemId, userId, type, message, recipient, sentAt, isRead, status) VALUES
(10, 1, 'overdue_loan', 'Peminjaman Router TP-Link oleh Dewi Lestari telah melewati jatuh tempo!', '084444444444', '2025-10-03 08:00:00', FALSE, 'sent'),
(10, 2, 'overdue_loan', 'Peminjaman Router TP-Link oleh Dewi Lestari telah melewati jatuh tempo!', '084444444444', '2025-10-03 08:00:00', FALSE, 'sent'),
(10, 3, 'overdue_loan', 'Peminjaman Router TP-Link oleh Dewi Lestari telah melewati jatuh tempo!', '084444444444', '2025-10-03 08:00:00', TRUE,  'sent');


-- ============================================================
-- STORED PROCEDURES
-- ============================================================

DELIMITER $$

-- ------------------------------------------------------------
-- SP: Membuat peminjaman baru
-- Menangani validasi stok, insert loans, kurangi stok items,
-- dan buat transaksi check_out secara atomik
-- ------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_buat_peminjaman$$
CREATE PROCEDURE sp_buat_peminjaman(
  IN p_itemId INT,
  IN p_userId INT,
  IN p_borrowerName VARCHAR(150),
  IN p_borrowerPhone VARCHAR(20),
  IN p_quantity INT,
  IN p_loanDate DATE,
  IN p_dueDate DATE,
  IN p_notes TEXT
)
BEGIN
  DECLARE v_stock INT DEFAULT 0;
  DECLARE v_itemExists INT DEFAULT 0;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  -- Lock baris item untuk mencegah race condition
  SELECT COUNT(*), stock
  INTO v_itemExists, v_stock
  FROM items
  WHERE id = p_itemId
  FOR UPDATE;

  IF v_itemExists = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Item not found';
  END IF;

  IF p_quantity <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Quantity must be greater than 0';
  END IF;

  IF v_stock < p_quantity THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = CONCAT('Insufficient stock. Available: ', v_stock);
  END IF;

  -- Buat data peminjaman
  INSERT INTO loans (itemId, userId, borrowerName, borrowerPhone, quantity, loanDate, dueDate, notes, status)
  VALUES (p_itemId, p_userId, p_borrowerName, p_borrowerPhone, p_quantity, p_loanDate, p_dueDate, p_notes, 'borrowed');

  -- Kurangi stok barang
  UPDATE items
  SET stock = stock - p_quantity
  WHERE id = p_itemId;

  -- Buat transaksi check_out
  INSERT INTO transactions (itemId, type, quantity, userId, notes)
  VALUES (p_itemId, 'check_out', p_quantity, p_userId, CONCAT('Peminjaman oleh ', p_borrowerName));

  COMMIT;
END$$

-- ------------------------------------------------------------
-- SP: Mengembalikan barang
-- Menangani validasi, update loans, tambah stok items,
-- dan buat transaksi check_in secara atomik
-- ------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_kembalikan_barang$$
CREATE PROCEDURE sp_kembalikan_barang(
  IN p_loanId INT,
  IN p_userId INT
)
BEGIN
  DECLARE v_itemId INT;
  DECLARE v_quantity INT;
  DECLARE v_dueDate DATE;
  DECLARE v_borrowerName VARCHAR(150);
  DECLARE v_returnDate DATE;
  DECLARE v_status ENUM('borrowed','returned','overdue');
  DECLARE v_loanExists INT DEFAULT 0;
  DECLARE v_alreadyReturned DATE DEFAULT NULL;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  -- Ambil data peminjaman dan kunci barisnya
  SELECT COUNT(*), itemId, quantity, dueDate, borrowerName, returnDate
  INTO v_loanExists, v_itemId, v_quantity, v_dueDate, v_borrowerName, v_alreadyReturned
  FROM loans
  WHERE id = p_loanId
  FOR UPDATE;

  IF v_loanExists = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Loan not found';
  END IF;

  IF v_alreadyReturned IS NOT NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Item already returned';
  END IF;

  SET v_returnDate = CURDATE();

  -- Tentukan status berdasarkan jatuh tempo
  IF v_returnDate > v_dueDate THEN
    SET v_status = 'overdue';
  ELSE
    SET v_status = 'returned';
  END IF;

  -- Update data peminjaman
  UPDATE loans
  SET returnDate = v_returnDate,
      status = v_status
  WHERE id = p_loanId;

  -- Tambah stok barang
  UPDATE items
  SET stock = stock + v_quantity
  WHERE id = v_itemId;

  -- Buat transaksi check_in
  INSERT INTO transactions (itemId, type, quantity, userId, notes)
  VALUES (v_itemId, 'check_in', v_quantity, p_userId, CONCAT('Pengembalian oleh ', v_borrowerName));

  COMMIT;
END$$

DELIMITER ;
