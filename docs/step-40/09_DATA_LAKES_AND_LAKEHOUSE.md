# 09 Data Lakes and Lakehouse

Date: 2026-12-27

## Lab

The Lakehouse section moves a synthetic dataset through raw, cleaned, and analytical layers. Raw keeps landed rows. Cleaned drops invalid rows. Analytical publishes the cleaned set.

## Teaching

The lab states that Iceberg, Delta Lake, and Hudi all add table metadata to lake files and are not feature-identical. It reuses the Step 16 Parquet format helper. Small files, snapshots, compaction, schema evolution, and time travel are explained in the lab text and in Question Bank item `de-0027`.

The lab does not run an object store or a real table format.
