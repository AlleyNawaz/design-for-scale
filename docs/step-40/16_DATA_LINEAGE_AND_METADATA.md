# 16 Data Lineage and Metadata

Date: 2026-12-27

## Graph

The Lineage section uses a selectable node list rather than a second canvas:

Orders database -> CDC change stream -> Raw events -> Clean orders -> fact_orders -> Revenue dashboard

Selecting a dataset shows kind, owner, schema, sources, transformations, dependencies, and consumers.

## Teaching

The lab covers source-to-target lineage and impact analysis. Column rename risk is covered in Question Bank item `de-0028`. The graph is educational metadata, not a live catalog.
