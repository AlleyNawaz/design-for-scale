# 12. AI and Machine Learning Infrastructure Syllabus

Project: Design for Scale
Phase: Step 03 (Complete University-Level Curriculum Architecture)
Canonical Source: `docs/curriculum/curriculum-data.json`

Covers ML/LLM foundations, transformers, tokenization, GPU VRAM sizing, KV cache, continuous batching, quantization, HNSW vector search, hybrid RAG, AI agents, tool-calling guardrails, evals, and AI security.

**Scope:** DOM-21 | **Courses:** 2 | **Lessons:** 5 | **Estimated Time:** 32 hours

---
## CRS-34: AI, Machine Learning and LLM Foundations for Engineers

- **Domain:** DOM-21 (AI and Machine Learning Infrastructure)
- **Difficulty:** Intermediate
- **Estimated Time:** 14 hours
- **Target Audience:** Software and backend engineers entering AI engineering without an ML PhD.
- **Prerequisites:** CRS-03, CRS-05
- **Expected Prior Knowledge:** Python/JS fluency, probability, and basic vector/dot-product math.
- **Skills Gained:** ML intuition, LLM mechanics, Eval literacy
- **Related Courses:** CRS-35
- **Next Recommended Course:** CRS-35

Introduce supervised/unsupervised learning, neural networks, evaluation metrics, tokenization, transformers, attention, context windows, and embeddings accurately.

### Measurable Learning Outcomes

1. Distinguish classification, regression, clustering, overfitting, and train/val/test leakage.
2. Explain tokenization, transformer self-attention intuition, context windows, and embedding similarity.
3. Choose precision, recall, F1, latency, and grounding checks instead of accuracy alone.

**Final Project / Capstone:** Design an evaluation dataset and baseline metrics matrix comparing keyword search vs semantic embeddings.

### MOD-34-01: ML and Transformer Concepts

#### LES-126: Supervised/Unsupervised ML, Training, Evaluation and Overfitting

- **Type:** `conceptual` | **Difficulty:** Beginner | **Est. Time:** 55 min | **Prereqs:** LES-023
- **Learning Objectives:** Explain loss minimization, gradient descent intuition, bias-variance, and data leakage. Pick precision vs recall for fraud detection, medical alerts, and spam filters.
- **Concepts Covered:** Features/labels, Overfitting, Train/val/test split, Precision/recall/F1, Model drift
- **Practical Relevance:** Prevents shipping models with impressive training scores that fail in production.
- **Code / Demo:** Confusion matrix -> precision/recall/F1 calculation
- **Diagram:** Inline SVG: Underfit vs balanced vs overfit decision curves
- **Lab / Activity:** Select evaluation metric for 4 imbalanced real tasks
- **Knowledge Check & Assessment:** 3 data leakage identifications
- **Interview Mapping:** ai-ml-systems: precision vs recall; overfitting fixes
- **Glossary Terms:** Overfitting, Precision, Recall, Data Leakage
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-127: Neural Networks, Transformers, Tokenization, Attention and Context Windows

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-012, LES-126
- **Learning Objectives:** Explain BPE tokenization (why LLMs miscount letters) and quadratic attention cost. Understand autoregressive token-by-token generation and why context limits impact latency/cost.
- **Concepts Covered:** Neural layers, Embeddings, BPE tokens, Self-attention intuition, Autoregressive decode
- **Practical Relevance:** Prerequisite for understanding KV cache memory, token pricing, and RAG chunking.
- **Code / Demo:** Cosine similarity snippet comparing 3 text embeddings
- **Diagram:** Inline SVG: Prompt -> Tokens -> Embeddings -> Attention -> Next Token
- **Lab / Activity:** Estimate prompt token cost across 3 document sizes
- **Knowledge Check & Assessment:** 3 attention/context-window questions
- **Interview Mapping:** ai-ml-systems: why LLMs slow down at long context
- **Glossary Terms:** Tokenization, Transformer, Self-Attention, Embedding
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-35: GPU Infrastructure, Inference Serving, RAG, Agents and AI Security

- **Domain:** DOM-21 (AI and Machine Learning Infrastructure)
- **Difficulty:** Advanced
- **Estimated Time:** 18 hours
- **Target Audience:** Backend, platform, and AI infrastructure engineers building production LLM systems.
- **Prerequisites:** CRS-02, CRS-21, CRS-33, CRS-34
- **Expected Prior Knowledge:** GPU memory bandwidth, HBM, streaming SSE, inverted indexes, and OWASP.
- **Skills Gained:** Inference sizing, Vector/RAG architecture, Agent guardrails, AI evals
- **Related Courses:** CRS-38
- **Next Recommended Course:** CRS-36

Teach distributed training vs serving, GPU VRAM math, KV cache, continuous batching, quantization, HNSW vector search, hybrid RAG, AI agents/tool calling, and prompt-injection security.

### Measurable Learning Outcomes

1. Estimate GPU VRAM needs for weights + KV cache and compare prefill vs decode bottlenecks.
2. Architect hybrid BM25 + vector RAG with chunking, reranking, citations, and eval harnesses.
3. Defend LLM apps and tool-calling agents against prompt injection, data leaks, and runaway loops.

**Final Project / Capstone:** Architect a multi-tenant RAG & streaming assistant with token budgets, hybrid search, guardrails, and observability.

### MOD-35-01: Training and Inference at Scale

#### LES-128: GPU Serving, KV Cache, Continuous Batching, Quantization and Routing

- **Type:** `system-design` | **Difficulty:** Advanced | **Est. Time:** 65 min | **Prereqs:** LES-012, LES-127
- **Learning Objectives:** Separate compute-bound prefill (TTFT) from memory-bandwidth-bound decode (TPOT). Calculate FP16/INT8/INT4 model weight memory and explain KV cache paging (PagedAttention) and batching.
- **Concepts Covered:** VRAM sizing, TTFT vs TPOT, KV cache, Continuous batching, Quantization, Speculative decoding
- **Practical Relevance:** Directly determines whether an AI product costs $0.001 or $0.10 per user query.
- **Code / Demo:** Model weights + KV cache VRAM estimator script
- **Diagram:** Inline SVG: Prefill compute vs Decode KV-cache memory loop
- **Lab / Activity:** Size GPU nodes for 70B FP16 vs INT4 serving target
- **Knowledge Check & Assessment:** 4 inference bottleneck checks
- **Interview Mapping:** ai-ml-systems: KV cache & TTFT; quantization trade-offs
- **Glossary Terms:** KV Cache, TTFT, Quantization, Continuous Batching
- **Existing Repo Asset:** Level 4 lesson `serving-llms-kv-cache`

#### LES-129: Embeddings, Vector Databases (HNSW/IVF) and Hybrid RAG Architecture

- **Type:** `system-design` | **Difficulty:** Advanced | **Est. Time:** 65 min | **Prereqs:** LES-124, LES-127
- **Learning Objectives:** Explain approximate nearest neighbor recall vs latency trade-offs in HNSW and IVF. Combine chunking, metadata filtering, BM25 + dense retrieval, and reranking to reduce hallucinations.
- **Concepts Covered:** Vector ANN, HNSW, Chunk overlap, Hybrid search, Reranking, ACL pre-filtering
- **Practical Relevance:** Prevents private tenant docs leaking into another user RAG context.
- **Code / Demo:** Hybrid RRF (Reciprocal Rank Fusion) merge snippet
- **Diagram:** Inline SVG: Ingest/chunk/embed + Query -> BM25+Vector -> Rerank -> LLM
- **Lab / Activity:** Design ACL-safe RAG pipeline for enterprise wikis
- **Knowledge Check & Assessment:** 3 RAG failure diagnoses
- **Interview Mapping:** ai-ml-systems: RAG vs fine-tuning; HNSW recall
- **Glossary Terms:** HNSW, RAG, Reranker
- **Existing Repo Asset:** Deep case `deep-ai-rag`

#### LES-130: AI Agents, Tool Calling, Evaluation, Monitoring and AI Security

- **Type:** `architecture` | **Difficulty:** Advanced | **Est. Time:** 60 min | **Prereqs:** LES-116, LES-129
- **Learning Objectives:** Bound tool-calling agent loops with step caps, schema validation, and human approval gates. Defend against indirect prompt injection, PII exfiltration, and silent quality regressions.
- **Concepts Covered:** Tool calling, Max-step/cost budgets, Prompt injection, Output evals, Model routing
- **Practical Relevance:** Turns brittle LLM demos into reliable, auditable production features.
- **Code / Demo:** Zod-validated tool schema with approval boundary
- **Diagram:** Inline SVG: User -> Guardrail -> Orchestrator -> Scoped Tools -> Eval log
- **Lab / Activity:** Audit 3 unsafe agent tool permissions (write/SQL/email)
- **Knowledge Check & Assessment:** 3 prompt-injection scenarios
- **Interview Mapping:** ai-ml-systems: agent safety & evals
- **Glossary Terms:** Tool Calling, Prompt Injection, Guardrail
- **Existing Repo Asset:** Planned (syllabus blueprint ready)
