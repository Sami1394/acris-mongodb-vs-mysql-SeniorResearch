-- Storage and resource metrics: table size, index size, bytes per row, and buffer pool size per tier.
ANALYZE TABLE acris.master_1pct, acris.master_10pct, acris.master_50pct, acris.master_full;

SELECT table_name,
       table_rows AS approx_rows,
       ROUND(data_length/1024/1024, 1)  AS data_mb,
       ROUND(index_length/1024/1024, 1) AS index_mb,
       ROUND((data_length+index_length)/1024/1024, 1) AS total_mb,
       ROUND((data_length+index_length)/NULLIF(table_rows,0)) AS bytes_per_row,
       ROUND(@@innodb_buffer_pool_size/1024/1024) AS buffer_pool_mb
FROM information_schema.tables
WHERE table_schema = 'acris' AND table_name LIKE 'master_%'
ORDER BY total_mb;
