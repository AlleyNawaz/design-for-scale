# 08 Data Warehousing

Date: 2026-12-27

## Explorer

The Warehouse section is an educational e-commerce star schema. Learners can inspect:

- `dim_customer`
- `dim_product`
- `dim_date`
- `fact_orders`
- `payments`
- `transactions`

Fact grain is one order line. The explorer shows paid revenue by month from the star fixture: January 96 and February 3. That fixture is smaller than the SQL lab fixture, so the monthly totals are not the same as the SQL revenue lab.

## Modeling

The lab reuses the Step 16 SCD Type 2 helper and explains star versus snowflake, surrogate keys, and grain. Question Bank item `de-0026` covers fan-out after mixing fact grains.
