-- RECREATED (not your original script) - step 2: index master_full, then build the 1%, 10% and 50% tiers (id MOD 100 / 10 / 2).
-- Because the tiers are created with LIKE after the indexes exist, every tier gets the same four indexes.
USE acris;

ALTER TABLE master_full
  ADD INDEX idx_docid   (document_id),
  ADD INDEX idx_doctype (doc_type),
  ADD INDEX idx_borough (recorded_borough),
  ADD INDEX idx_rdate   (recorded_date);

DROP TABLE IF EXISTS master_1pct, master_10pct, master_50pct;
CREATE TABLE master_1pct  LIKE master_full;
CREATE TABLE master_10pct LIKE master_full;
CREATE TABLE master_50pct LIKE master_full;

INSERT INTO master_1pct  SELECT * FROM master_full WHERE MOD(id, 100) = 0;
INSERT INTO master_10pct SELECT * FROM master_full WHERE MOD(id, 10)  = 0;
INSERT INTO master_50pct SELECT * FROM master_full WHERE MOD(id, 2)   = 0;

SELECT 'master_1pct'  AS tier, COUNT(*) AS n FROM master_1pct   -- expect 10,415
UNION ALL SELECT 'master_10pct', COUNT(*) FROM master_10pct     -- expect 104,159
UNION ALL SELECT 'master_50pct', COUNT(*) FROM master_50pct     -- expect 520,798
UNION ALL SELECT 'master_full',  COUNT(*) FROM master_full;     -- expect 1,041,596
