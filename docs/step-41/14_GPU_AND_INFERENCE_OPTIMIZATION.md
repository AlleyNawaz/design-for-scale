# 14 GPU and Inference Optimization

Date: 2026-12-27

The GPU lab estimates weight memory from parameter count and precision, then estimates KV cache from layers, heads, dimension, sequence length, and batch.

Labels state that results are mathematical estimates, not measured hardware results. Teaching notes cover VRAM, bandwidth, FlashAttention concepts, speculative decoding, and tensor or pipeline parallelism. Model size alone is not treated as a latency predictor.
