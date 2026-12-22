-- ============================================================
-- MIGRATION 001: Pivot Inventaris -> Bengkel Laptop (MVP)
-- Aman dijalankan berulang untuk bagian CREATE TABLE IF NOT EXISTS.
-- Untuk ALTER TABLE pada DB existing, jalankan manual jika kolom belum ada.
-- ============================================================

-- ------------------------------------------------------------
-- 1. EXTEND ITEMS (suku cadang) (MySQL 8+)
-- Catatan: MySQL 8 TIDAK mendukung "ADD COLUMN IF NOT EXISTS"
-- (sintaks MariaDB), jadi kita pakai helper berbasis information_schema.
-- ------------------------------------------------------------
DROP PROCEDURE IF EXISTS mig_add_column;
DELIMITER $$
CREATE PROCEDURE mig_add_column(IN p_table VARCHAR(64), IN p_column VARCHAR(64), IN p_def TEXT)
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = p_table
      AND COLUMN_NAME = p_column
  ) THEN
    SET @ddl = CONCAT('ALTER TABLE `', p_table, '` ADD COLUMN `', p_column, '` ', p_def);
    PREPARE s FROM @ddl; EXECUTE s; DEALLOCATE PREPARE s;
  END IF;
END$$
DELIMITER ;

CALL mig_add_column('items', 'partNumber', 'VARCHAR(100) NULL');
CALL mig_add_column('items', 'brand', 'VARCHAR(100) NULL');
CALL mig_add_column('items', 'compatibility', 'TEXT NULL');
CALL mig_add_column('items', 'costPrice', 'DECIMAL(12,2) NULL');
CALL mig_add_column('items', 'sellPrice', 'DECIMAL(12,2) NULL');
CALL mig_add_column('items', 'location', 'VARCHAR(100) NULL');
CALL mig_add_column('items', 'isActive', 'BOOLEAN NOT NULL DEFAULT TRUE');
DROP PROCEDURE mig_add_column;

-- ------------------------------------------------------------
-- 2. CUSTOMERS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(150) NOT NULL,
  phone     VARCHAR(30) NULL,
  email     VARCHAR(150) NULL,
  address   TEXT NULL,
  notes     TEXT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_customers_phone (phone),
  INDEX idx_customers_name (name)
);

-- ------------------------------------------------------------
-- 3. TICKETS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tickets (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  ticketNo         VARCHAR(40) NOT NULL UNIQUE,
  customerId       INT NOT NULL,
  deviceBrand      VARCHAR(100) NULL,
  deviceModel      VARCHAR(150) NULL,
  serialNumber     VARCHAR(150) NULL,
  deviceAccessories TEXT NULL,
  deviceCondition  TEXT NULL,
  complaint        TEXT NOT NULL,
  diagnosisSummary TEXT NULL,
  status           ENUM('received','diagnosing','repairing','ready','completed','cancelled') NOT NULL DEFAULT 'received',
  priority         ENUM('low','normal','high') NOT NULL DEFAULT 'normal',
  estimatedCost    DECIMAL(12,2) NULL,
  finalCost        DECIMAL(12,2) NULL,
  promisedAt       DATE NULL,
  publicToken      VARCHAR(64) NOT NULL UNIQUE,
  createdBy        INT NULL,
  completedAt      DATETIME NULL,
  createdAt        DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customerId) REFERENCES customers(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_tickets_status (status),
  INDEX idx_tickets_customer (customerId),
  INDEX idx_tickets_created (createdAt)
);

-- ------------------------------------------------------------
-- 4. TICKET STATUS LOGS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ticket_status_logs (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  ticketId   INT NOT NULL,
  fromStatus VARCHAR(30) NULL,
  toStatus   VARCHAR(30) NOT NULL,
  note       TEXT NULL,
  changedBy  INT NULL,
  createdAt  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (ticketId) REFERENCES tickets(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (changedBy) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_ticket_status_logs_ticket (ticketId)
);

-- ------------------------------------------------------------
-- 5. TICKET PARTS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ticket_parts (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  ticketId     INT NOT NULL,
  itemId       INT NOT NULL,
  quantity     INT NOT NULL DEFAULT 1,
  unitPrice    DECIMAL(12,2) NULL,
  status       ENUM('suggested','verified','installed','cancelled') NOT NULL DEFAULT 'suggested',
  source       ENUM('rule','manual') NOT NULL DEFAULT 'manual',
  reason       TEXT NULL,
  confidence   DECIMAL(5,2) NULL,
  suggestedBy  INT NULL,
  verifiedBy   INT NULL,
  verifiedAt   DATETIME NULL,
  installedAt  DATETIME NULL,
  cancelledAt  DATETIME NULL,
  cancelReason TEXT NULL,
  createdAt    DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (ticketId) REFERENCES tickets(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (itemId) REFERENCES items(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (suggestedBy) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (verifiedBy) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_ticket_parts_ticket (ticketId),
  INDEX idx_ticket_parts_status (status)
);

-- ------------------------------------------------------------
-- 6. STOCK MOVEMENTS (append-only)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stock_movements (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  itemId    INT NOT NULL,
  type      ENUM('in','out','adjust') NOT NULL,
  quantity  INT NOT NULL,
  refType   VARCHAR(50) NULL,
  refId     INT NULL,
  userId    INT NULL,
  note      TEXT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (itemId) REFERENCES items(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_stock_movements_item (itemId),
  INDEX idx_stock_movements_ref (refType, refId)
);

-- ------------------------------------------------------------
-- 7. SYMPTOM RULES
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS symptom_rules (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  keyword    VARCHAR(150) NOT NULL,
  synonyms   TEXT NULL,
  component  VARCHAR(100) NULL,
  itemId     INT NULL,
  categoryId INT NULL,
  confidence DECIMAL(5,2) NOT NULL DEFAULT 0.70,
  instruction TEXT NULL,
  isActive   BOOLEAN NOT NULL DEFAULT TRUE,
  createdAt  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (itemId) REFERENCES items(id) ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_symptom_rules_active (isActive),
  INDEX idx_symptom_rules_keyword (keyword)
);

-- ------------------------------------------------------------
-- 8. DIAGNOSIS LOGS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS diagnosis_logs (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  ticketId         INT NOT NULL,
  inputText        TEXT NOT NULL,
  inputSource      ENUM('text','voice') NOT NULL DEFAULT 'text',
  matchedRules     JSON NULL,
  suggestedItemIds JSON NULL,
  createdBy        INT NULL,
  createdAt        DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (ticketId) REFERENCES tickets(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_diagnosis_logs_ticket (ticketId)
);

-- ------------------------------------------------------------
-- 9. TICKET ATTACHMENTS (opsional MVP)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ticket_attachments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  ticketId   INT NOT NULL,
  type       ENUM('intake','damage','completion','other') NOT NULL DEFAULT 'other',
  path       VARCHAR(255) NOT NULL,
  uploadedBy INT NULL,
  createdAt  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (ticketId) REFERENCES tickets(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (uploadedBy) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
);

-- ------------------------------------------------------------
-- 10. STORED PROCEDURES (stok atomik)
-- ------------------------------------------------------------
DELIMITER $$

DROP PROCEDURE IF EXISTS sp_verify_ticket_part$$
CREATE PROCEDURE sp_verify_ticket_part(
  IN p_partId INT,
  IN p_userId INT
)
BEGIN
  DECLARE v_itemId INT;
  DECLARE v_qty INT;
  DECLARE v_status VARCHAR(20);
  DECLARE v_stock INT;
  DECLARE v_partExists INT DEFAULT 0;
  DECLARE v_msg TEXT;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT COUNT(*), MAX(itemId), MAX(quantity), MAX(status)
  INTO v_partExists, v_itemId, v_qty, v_status
  FROM ticket_parts
  WHERE id = p_partId
  FOR UPDATE;

  IF v_partExists = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Ticket part not found';
  END IF;

  IF v_status <> 'suggested' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid state: only suggested part can be verified';
  END IF;

  IF v_qty <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Quantity must be greater than 0';
  END IF;

  SELECT stock INTO v_stock FROM items WHERE id = v_itemId FOR UPDATE;

  IF v_stock < v_qty THEN
    SET v_msg = CONCAT('Insufficient stock. Available: ', v_stock);
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg;
  END IF;

  UPDATE ticket_parts
  SET status = 'verified', verifiedBy = p_userId, verifiedAt = NOW(), cancelReason = NULL, cancelledAt = NULL
  WHERE id = p_partId;

  UPDATE items SET stock = stock - v_qty WHERE id = v_itemId;

  INSERT INTO stock_movements (itemId, type, quantity, refType, refId, userId, note)
  VALUES (v_itemId, 'out', v_qty, 'ticket_part', p_partId, p_userId, 'Part verified for ticket service');

  COMMIT;
END$$

DROP PROCEDURE IF EXISTS sp_cancel_ticket_part$$
CREATE PROCEDURE sp_cancel_ticket_part(
  IN p_partId INT,
  IN p_userId INT,
  IN p_reason TEXT
)
BEGIN
  DECLARE v_itemId INT;
  DECLARE v_qty INT;
  DECLARE v_status VARCHAR(20);
  DECLARE v_partExists INT DEFAULT 0;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT COUNT(*), MAX(itemId), MAX(quantity), MAX(status)
  INTO v_partExists, v_itemId, v_qty, v_status
  FROM ticket_parts
  WHERE id = p_partId
  FOR UPDATE;

  IF v_partExists = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Ticket part not found';
  END IF;

  IF v_status = 'cancelled' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Ticket part already cancelled';
  END IF;

  IF v_status = 'installed' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid state: installed part cannot be cancelled';
  END IF;

  IF v_status = 'verified' THEN
    UPDATE items SET stock = stock + v_qty WHERE id = v_itemId;
    INSERT INTO stock_movements (itemId, type, quantity, refType, refId, userId, note)
    VALUES (v_itemId, 'in', v_qty, 'ticket_part_cancel', p_partId, p_userId, COALESCE(p_reason, 'Verified part cancelled'));
  END IF;

  UPDATE ticket_parts
  SET status = 'cancelled', cancelledAt = NOW(), cancelReason = p_reason
  WHERE id = p_partId;

  COMMIT;
END$$

DROP PROCEDURE IF EXISTS sp_install_ticket_part$$
CREATE PROCEDURE sp_install_ticket_part(
  IN p_partId INT,
  IN p_userId INT
)
BEGIN
  DECLARE v_status VARCHAR(20);
  DECLARE v_partExists INT DEFAULT 0;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT COUNT(*), MAX(status) INTO v_partExists, v_status
  FROM ticket_parts WHERE id = p_partId FOR UPDATE;

  IF v_partExists = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Ticket part not found';
  END IF;

  IF v_status <> 'verified' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid state: only verified part can be installed';
  END IF;

  UPDATE ticket_parts SET status = 'installed', installedAt = NOW() WHERE id = p_partId;

  COMMIT;
END$$

DROP PROCEDURE IF EXISTS sp_adjust_stock$$
CREATE PROCEDURE sp_adjust_stock(
  IN p_itemId INT,
  IN p_qty INT,
  IN p_type VARCHAR(10),
  IN p_note TEXT,
  IN p_userId INT
)
BEGIN
  DECLARE v_stock INT;
  DECLARE v_itemExists INT DEFAULT 0;
  DECLARE v_msg TEXT;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT COUNT(*), MAX(stock) INTO v_itemExists, v_stock FROM items WHERE id = p_itemId FOR UPDATE;

  IF v_itemExists = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Item not found';
  END IF;

  IF p_qty <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Quantity must be greater than 0';
  END IF;

  IF p_type = 'in' THEN
    UPDATE items SET stock = stock + p_qty WHERE id = p_itemId;
  ELSEIF p_type = 'adjust' THEN
    IF v_stock < p_qty THEN
      SET v_msg = CONCAT('Insufficient stock for adjustment. Available: ', v_stock);
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg;
    END IF;
    UPDATE items SET stock = stock - p_qty WHERE id = p_itemId;
  ELSE
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid stock movement type';
  END IF;

  INSERT INTO stock_movements (itemId, type, quantity, refType, refId, userId, note)
  VALUES (p_itemId, p_type, p_qty, 'manual_adjustment', NULL, p_userId, p_note);

  COMMIT;
END$$

DELIMITER ;
