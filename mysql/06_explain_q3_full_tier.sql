-- Query 3 execution plan on the full tier (run after USE acris;)
EXPLAIN ANALYZE
WITH borough_year AS (
  SELECT recorded_borough, YEAR(recorded_date) AS yr, AVG(document_amount) AS avg_amt
  FROM master_full
  WHERE doc_type = 'DEED' AND document_amount > 0
  GROUP BY recorded_borough, YEAR(recorded_date)
)
SELECT m.recorded_borough, YEAR(m.recorded_date) AS yr, COUNT(*) AS deeds_above_avg
FROM master_full m
JOIN borough_year b
  ON m.recorded_borough = b.recorded_borough
 AND YEAR(m.recorded_date) = b.yr
WHERE m.doc_type = 'DEED' AND m.document_amount > b.avg_amt
GROUP BY m.recorded_borough, YEAR(m.recorded_date);
