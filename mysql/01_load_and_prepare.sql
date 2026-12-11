-- RECREATED (not your original script) - step 1: load the ACRIS CSV and build the typed table master_full.
-- Start the client with local loading enabled:   mysql --local-infile=1 -u root -p
-- The raw column list below is a best guess for the ACRIS Real Property Master file; edit it to match your CSV header.
CREATE DATABASE IF NOT EXISTS acris;
USE acris;

DROP TABLE IF EXISTS master_raw;
CREATE TABLE master_raw (
  document_id VARCHAR(32), record_type VARCHAR(8), crfn VARCHAR(32), recorded_borough VARCHAR(4),
  doc_type VARCHAR(16), document_date VARCHAR(40), document_amt VARCHAR(40), recorded_datetime VARCHAR(40),
  modified_date VARCHAR(40), reel_yr VARCHAR(8), reel_nbr VARCHAR(16), reel_pg VARCHAR(16),
  percent_trans VARCHAR(16), good_through_date VARCHAR(40)
);

LOAD DATA LOCAL INFILE 'C:/Users/samil/OneDrive/Documents/Senior Research/ACRIS_-_Real_Property_Master_20261121.csv'
INTO TABLE master_raw
FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 LINES;

SELECT COUNT(*) AS raw_rows FROM master_raw;

-- Typed table with the 7 fields used in the study
DROP TABLE IF EXISTS master_full;
CREATE TABLE master_full (
  id INT AUTO_INCREMENT PRIMARY KEY,
  document_id VARCHAR(32),
  recorded_borough TINYINT,
  doc_type VARCHAR(16),
  document_date DATE,
  document_amount DECIMAL(18,2),
  recorded_date DATE
);

INSERT INTO master_full (document_id, recorded_borough, doc_type, document_date, document_amount, recorded_date)
SELECT document_id,
       CAST(NULLIF(recorded_borough,'') AS UNSIGNED),
       doc_type,
       STR_TO_DATE(SUBSTRING_INDEX(document_date,' ',1), '%m/%d/%Y'),
       CAST(NULLIF(document_amt,'') AS DECIMAL(18,2)),
       STR_TO_DATE(SUBSTRING_INDEX(recorded_datetime,' ',1), '%m/%d/%Y')
FROM master_raw;

SELECT COUNT(*) AS master_full_rows FROM master_full;   -- expect 1,041,596
