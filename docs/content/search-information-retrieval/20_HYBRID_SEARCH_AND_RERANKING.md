# Semantic Search, Hybrid Retrieval and Reranking

Last updated: 2026-12-26

Bi-encoder candidate retrieval + BM25 lexical matching fused cleanly via Reciprocal Rank Fusion (sum(1 / (k + rank)), default k=60) and cross-encoder top-20 reranking.
