-- Queries 1-3: EXPLAIN ANALYZE on the full tier (acris.master_full).
-- Run the same text against acris.master_1pct, master_10pct and master_50pct for the other tiers.

-- Query 1: selective filtered projection
EXPLAIN ANALYZE
SELECT document_id, document_amount, recorded_date
FROM acris.master_full
WHERE doc_type = 'DEED'
  AND recorded_borough = 1
  AND recorded_date BETWEEN '2015-01-01' AND '2019-12-31';

-- Query 2: grouped aggregation
EXPLAIN ANALYZE
SELECT recorded_borough,
       YEAR(recorded_date) AS yr,
       COUNT(*) AS num_docs,
       AVG(document_amount) AS avg_amount
FROM acris.master_full
WHERE doc_type = 'DEED' AND document_amount > 0
GROUP BY recorded_borough, YEAR(recorded_date);

-- Query 3: deeds above their borough-year average
EXPLAIN ANALYZE
WITH borough_year AS (
  SELECT recorded_borough, YEAR(recorded_date) AS yr, AVG(document_amount) AS avg_amt
  FROM acris.master_full
  WHERE doc_type = 'DEED' AND document_amount > 0
  GROUP BY recorded_borough, YEAR(recorded_date)
)
SELECT m.recorded_borough, YEAR(m.recorded_date) AS yr, COUNT(*) AS deeds_above_avg
FROM acris.master_full m
JOIN borough_year b
  ON m.recorded_borough = b.recorded_borough
 AND YEAR(m.recorded_date) = b.yr
WHERE m.doc_type = 'DEED' AND m.document_amount > b.avg_amt
GROUP BY m.recorded_borough, YEAR(m.recorded_date);
