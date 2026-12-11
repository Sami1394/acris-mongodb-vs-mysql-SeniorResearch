-- Benchmark: runs Q1-Q3 five times on each of the four tiers and stores time, rows read, and rows returned.
-- Run 1 of each query/tier is treated as a cold run and excluded in the summary at the bottom.
USE acris;

DROP TABLE IF EXISTS bench_results;
CREATE TABLE bench_results (
  tier VARCHAR(12), query_label CHAR(2), run_no INT,
  ms DECIMAL(10,3), rows_read BIGINT, returned BIGINT
);

DROP PROCEDURE IF EXISTS run_bench;
DELIMITER $$
CREATE PROCEDURE run_bench()
BEGIN
  DECLARE t INT DEFAULT 1;
  DECLARE q INT;
  DECLARE r INT;
  DECLARE tn VARCHAR(12);
  DECLARE q1 TEXT;
  DECLARE q2 TEXT;
  DECLARE q3 TEXT;

  SET q1 = "SELECT document_id, document_amount, recorded_date FROM #T WHERE doc_type='DEED' AND recorded_borough=1 AND recorded_date BETWEEN '2026-01-01' AND '2026-06-30'";
  SET q2 = "SELECT recorded_borough, YEAR(recorded_date) AS yr, COUNT(*) AS num_docs, AVG(document_amount) AS avg_amount FROM #T WHERE doc_type='DEED' AND document_amount>0 GROUP BY recorded_borough, YEAR(recorded_date)";
  SET q3 = "WITH borough_year AS (SELECT recorded_borough, YEAR(recorded_date) AS yr, AVG(document_amount) AS avg_amt FROM #T WHERE doc_type='DEED' AND document_amount>0 GROUP BY recorded_borough, YEAR(recorded_date)) SELECT m.recorded_borough, YEAR(m.recorded_date) AS yr, COUNT(*) AS deeds_above_avg FROM #T m JOIN borough_year b ON m.recorded_borough=b.recorded_borough AND YEAR(m.recorded_date)=b.yr WHERE m.doc_type='DEED' AND m.document_amount>b.avg_amt GROUP BY m.recorded_borough, YEAR(m.recorded_date)";

  WHILE t <= 4 DO
    SET tn = ELT(t, 'master_1pct', 'master_10pct', 'master_50pct', 'master_full');
    SET q = 1;
    WHILE q <= 3 DO
      SET @sql = CONCAT('SELECT COUNT(*) INTO @n FROM (',
                        REPLACE(ELT(q, q1, q2, q3), '#T', tn), ') x');
      PREPARE stmt FROM @sql;
      SET r = 1;
      WHILE r <= 5 DO
        SELECT VARIABLE_VALUE + 0 INTO @r0 FROM performance_schema.session_status
          WHERE VARIABLE_NAME = 'Innodb_rows_read';
        SET @t0 = NOW(6);
        EXECUTE stmt;
        SET @t1 = NOW(6);
        SELECT VARIABLE_VALUE + 0 INTO @r1 FROM performance_schema.session_status
          WHERE VARIABLE_NAME = 'Innodb_rows_read';
        INSERT INTO bench_results
          VALUES (tn, CONCAT('Q', q), r,
                  TIMESTAMPDIFF(MICROSECOND, @t0, @t1) / 1000, @r1 - @r0, @n);
        SET r = r + 1;
      END WHILE;
      DEALLOCATE PREPARE stmt;
      SET q = q + 1;
    END WHILE;
    SET t = t + 1;
  END WHILE;
END$$
DELIMITER ;

CALL run_bench();

-- Summary used in the paper: mean and sample SD of runs 2-5
SELECT query_label, tier,
       ROUND(AVG(ms), 1)          AS avg_ms,
       ROUND(STDDEV_SAMP(ms), 1)  AS sd_ms,
       ROUND(AVG(rows_read))      AS rows_read,
       MAX(returned)              AS returned
FROM bench_results
WHERE run_no > 1
GROUP BY query_label, tier
ORDER BY query_label, FIELD(tier, 'master_1pct', 'master_10pct', 'master_50pct', 'master_full');
