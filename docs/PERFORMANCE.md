# Performance experiment (not yet executed)
Use disposable DB and identical dataset for baseline and optimized runs. Seed synthetic test villages explicitly labeled Test; do not represent them as facts. Run k6 read and authenticated write separately. Set TOKEN and GOVERNORATE_ID from login and governorates. 
```
k6 run --summary-export=read-before.json performance/read.js
k6 run -e TOKEN=YOUR_TOKEN -e GOVERNORATE_ID=YOUR_ID --summary-export=write-before.json performance/write.js
```
Use EXPLAIN (ANALYZE, BUFFERS) on the observed slow SQL query. If substring search is the bottleneck, investigate pg_trgm GIN indexes on Village.nameAr/nameEn and Entry.title. Apply only if evidence supports it. Restore equivalent dataset and rerun with identical VUs, duration, configuration. Report avg, p95, http_reqs rate, http_req_failed rate, bottleneck, root cause and before/after comparison. No measurements have been obtained yet. Do not submit placeholders as results.
