import type { LessonV2 } from '@/domain/lesson-v2-schema';

export const AI_PRODUCTION_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-128',
    domainId: 'DOM-21',
    courseId: 'CRS-35',
    moduleId: 'MOD-35-01',
    lessonType: 'system-design',
    difficulty: 'Advanced',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-012', 'LES-127'],
    relatedLessonIds: ['LES-127', 'LES-129'],
    prevLessonId: 'LES-127',
    nextLessonId: 'LES-129',
    tags: ['vllm', 'kv-cache', 'quantization', 'ttft', 'tpot', 'gpu', 'continuous-batching'],
    title: 'GPU Serving, KV Cache, Continuous Batching, Quantization and Routing',
    summary: 'Separate compute-bound prefill (TTFT) from memory-bandwidth-bound decode (TPOT), calculate VRAM for model weights plus KV cache, and optimize serving via PagedAttention, continuous batching, quantization, and tiered model routing.',
    outcomePreview: 'You will size GPU memory for FP16 vs INT4 serving and pick the right serving optimization for latency vs throughput.',
    whyItMatters: 'Naive GPU sizing burns 5x more budget or crashes with CUDA out-of-memory errors under concurrent long-context traffic.',
    learningObjectives: [
      'Separate compute-bound prefill (TTFT) from memory-bandwidth-bound decode (TPOT).',
      'Estimate weight VRAM (FP16 vs INT8 vs INT4) plus concurrent KV-cache HBM footprint.',
    ],
    prerequisiteReview: [
      { concept: 'Transformers & Context', recap: 'Decode appends one token per step reading prior K/V states.', lessonId: 'LES-127' },
    ],
    coreExplanation: {
      intuition: 'Prefill reads the whole prompt at once like a sprint of matrix math. Decode emits one token at a time while repeatedly fetching billions of weights from GPU HBM memory.',
      definition: 'LLM inference engines such as vLLM 0.36.0 manage HBM weight precision, paged non-contiguous KV-cache blocks (PagedAttention), and iteration-level continuous batching to maximize tokens per second under latency SLOs.',
      keyTerms: [
        { term: 'KV Cache', meaning: 'Cached Key/Value attention tensors per request avoiding quadratic recomputation during decode.' },
        { term: 'TTFT', meaning: 'Time To First Token (governed primarily by prompt prefill compute).' },
        { term: 'Quantization', meaning: 'Storing weights/activations at lower precision (FP16 -> FP8/INT8/INT4) to shrink memory and bandwidth needs.' },
        { term: 'Continuous Batching', meaning: 'Inserting new requests and evicting finished ones after every single decode step.' },
      ],
      mechanics: [
        'Weight VRAM approximation: `params_billions * bytes_per_param` (70B FP16 ~ 140 GB, 70B INT4 ~ 35 GB before KV cache & overhead).',
        'Static batching wastes GPU cycles waiting for the longest output; continuous batching keeps GPU memory bandwidth saturated.',
        'Prefix caching shares computed KV blocks across requests starting with identical system prompts.',
      ],
      internalSteps: [
        'Estimate model weights + activation overhead + target concurrent KV cache.',
        'Select GPU count / tensor parallelism fitting VRAM + bandwidth targets.',
        'Monitor TTFT, TPOT, KV-cache utilization %, and queue depth.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les128-serve',
        kind: 'flowchart',
        title: 'Prefill Compute vs Decode KV-Cache Memory Loop',
        caption: 'Two distinct phases stress completely different GPU hardware limits.',
        explanation: 'Prefill is compute-bound; decode is memory-bandwidth bound at small batch sizes.',
        items: [
          { label: 'Prompt Tokens' },
          { label: 'Prefill (Compute FLOPs)', tone: 'accent' },
          { label: 'Write KV Blocks', tone: 'warn' },
          { label: 'Decode Loop (HBM BW)', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Sizing a 70B model in FP16 vs INT4',
        scenario: 'Compare bare weight VRAM before KV cache and activations.',
        steps: [
          '70B * 2 bytes (FP16) = 140 GB -> needs 2x 80 GB GPUs minimum just for weights.',
          '70B * 0.5 bytes (INT4) = 35 GB -> fits comfortably on 1x 80 GB GPU leaving headroom for KV cache.',
        ],
        conclusion: 'Quantization halves or quarters VRAM and bandwidth requirements, with quality verified via offline evals.',
      },
    ],
    codeExamples: [
      {
        title: 'Model weights + KV cache VRAM estimator',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function estimateVramGb({ paramsB, bytesPerParam, layers, kvHeads, headDim, seqLen, batch }) {
  const weightsGb = paramsB * bytesPerParam;
  const kvBytes = 2 * layers * kvHeads * headDim * seqLen * batch * 2; // K+V in FP16
  return { weightsGb: Number(weightsGb.toFixed(1)), kvGb: Number((kvBytes / 1e9).toFixed(2)) };
}
console.log('70B FP16 b=8:', JSON.stringify(estimateVramGb({ paramsB: 70, bytesPerParam: 2, layers: 80, kvHeads: 8, headDim: 128, seqLen: 4096, batch: 8 })));
console.log('70B INT4 b=8:', JSON.stringify(estimateVramGb({ paramsB: 70, bytesPerParam: 0.5, layers: 80, kvHeads: 8, headDim: 128, seqLen: 4096, batch: 8 })));`,
        explanation: [
          'Estimates bare model weight storage alongside concurrent grouped-query attention KV-cache footprint.',
        ],
        expectedOutput: `70B FP16 b=8: {"weightsGb":140,"kvGb":10.74}
70B INT4 b=8: {"weightsGb":35,"kvGb":10.74}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Directly controls unit economics per million tokens for hosted AI platforms.',
      realSystems: [
        { system: 'vLLM 0.36.0', howUsed: 'PagedAttention, continuous batching, prefix caching, and FP8/INT4 serving on Hopper/Blackwell GPUs.' },
        { system: 'NVIDIA Triton Inference Server', howUsed: 'Serves heterogeneous LLM, vision, audio, and tabular pipelines behind dynamic batchers.' },
      ],
    },
    tradeoffs: {
      benefits: ['Continuous batching and quantization slash serving cost sharply.'],
      costsAndLimits: ['Aggressive INT4 quantization can degrade coding/reasoning accuracy if unverified.'],
      whenToUse: ['Self-hosted high-volume inference where GPU utilization drives margin.'],
      whenNotToUse: ['Low-volume prototypes better served via pay-per-token managed APIs.'],
      alternatives: [
        { option: 'Managed Frontier APIs', strengths: 'Zero GPU ops', weaknesses: 'Per-token vendor cost & data boundary', bestFor: 'Early product iteration' },
      ],
    },
    commonMistakes: [
      { mistake: 'Scaling LLM GPU pods purely by CPU percentage.', whyItHappens: 'Generic cloud autoscaler.', howToAvoid: 'Autoscale on request queue depth, KV-cache usage %, and TTFT.' },
      { mistake: 'Omitting dynamic activation/CUDA overhead when sizing GPU VRAM.', whyItHappens: 'Counting only bare weight bytes.', howToAvoid: 'Budget ~12% overhead plus peak concurrent KV cache headroom.' },
    ],
    quiz: [
      { id: 'q1', question: 'Which hardware resource primarily limits single-token autoregressive decode?', options: ['HBM memory bandwidth', 'GPU tensor-core peak FLOPS', 'PCIe link generation', 'Host CPU clock speed'], correctIndex: 0, explanation: 'Each decode step reloads model weights and KV state from HBM, so memory bandwidth, not peak FLOPS, usually limits single-token generation.' },
      { id: 'q2', question: 'What problem does PagedAttention solve?', options: ['Tokenizer vocabulary growth', 'Eliminates contiguous KV-cache VRAM fragmentation', 'Cross-region replica lag', 'Prompt injection filtering'], correctIndex: 1, explanation: 'PagedAttention stores KV cache in non-contiguous pages so concurrent sequences do not require large unused contiguous VRAM blocks.' },
    ],
    exercises: [
      { id: 'ex-les128-1', title: 'Compare 70B FP16 vs INT4 capacity', prompt: 'Explain why 70B FP16 cannot run on a single 80 GB GPU while 70B INT4 fits easily.', requirements: ['Cite weight bytes + headroom.'], hints: ['2 B vs 0.5 B per param.'], evaluationCriteria: ['Correct VRAM math'], solution: '70B * 2B = 140 GB > 80 GB. 70B * 0.5B = 35 GB, leaving ~45 GB for KV cache and CUDA runtime overhead.' },
    ],
    interviewConnection: {
      summary: 'Top production AI infrastructure interview question.',
      qbankSubjects: ['ai-ml-systems'],
      commonPrompts: ['Explain prefill vs decode and KV cache.', 'Size GPU nodes for serving a 70B model.'],
      followUps: ['How does speculative decoding accelerate decode?', 'When does quantization hurt speed?'],
    },
    furtherLearning: [{ title: 'Embeddings, Vector Databases (HNSW/IVF) and Hybrid RAG Architecture', reason: 'Ground generation reliably on authorized external knowledge.', lessonId: 'LES-129' }],
    references: [
      { title: 'vLLM Documentation', url: 'https://docs.vllm.ai/', kind: 'doc', note: 'PagedAttention and continuous batching engine.' },
      { title: 'PagedAttention Paper (Kwon et al.)', url: 'https://arxiv.org/abs/2309.06180', kind: 'paper', note: 'Efficient memory management for LLM serving.' },
    ],
  },
  {
    id: 'LES-129',
    domainId: 'DOM-21',
    courseId: 'CRS-35',
    moduleId: 'MOD-35-01',
    lessonType: 'system-design',
    difficulty: 'Advanced',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-124', 'LES-127'],
    relatedLessonIds: ['LES-128', 'LES-130'],
    prevLessonId: 'LES-128',
    nextLessonId: 'LES-130',
    tags: ['rag', 'hybrid-search', 'rrf', 'hnsw', 'reranking', 'chunking', 'acl'],
    title: 'Embeddings, Vector Databases (HNSW/IVF) and Hybrid RAG Architecture',
    summary: 'Combine structure-aware chunking, mandatory tenant ACL pre-filtering, parallel BM25 + dense HNSW vector retrieval, Reciprocal Rank Fusion (RRF), and cross-encoder reranking with verifiable source citations.',
    outcomePreview: 'You will build an RRF hybrid merger and diagnose retrieval vs generation failures separately.',
    whyItMatters: 'Post-filtering unauthorized documents or skipping exact keyword recall leaks secrets or produces confident hallucinations.',
    learningObjectives: [
      'Architect hybrid BM25 + vector RAG with mandatory pre-filtered ACLs and citations.',
      'Separate Recall@K retrieval failures from LLM generation faithfulness errors.',
    ],
    prerequisiteReview: [
      { concept: 'Inverted Indexes & BM25', recap: 'Lexical search catches exact codes and IDs embeddings blur.', lessonId: 'LES-124' },
    ],
    coreExplanation: {
      intuition: 'RAG turns a closed-book memory exam into an open-book exam where the retriever fetches the right pages and the LLM synthesizes a cited answer strictly from those pages.',
      definition: 'Retrieval-Augmented Generation fetches top-K authorized passages at query time using hybrid lexical + semantic search, reranks candidates, and prompts the LLM to ground claims strictly in retrieved citations.',
      keyTerms: [
        { term: 'HNSW', meaning: 'Multi-layer navigable graph for fast high-recall approximate nearest neighbor search.' },
        { term: 'RAG', meaning: 'Pattern augmenting LLM prompts with dynamically retrieved external knowledge chunks.' },
        { term: 'Reranker', meaning: 'Cross-encoder scoring query + chunk jointly to sharpen top-K precision.' },
      ],
      mechanics: [
        'Merge heterogeneous BM25 and vector ranks via RRF (`sum(1 / (60 + rank))`) without unstable linear score mixing.',
        'Attach `tenant_id`, ACL scopes, and `parent_doc_id` to every chunk so edits and deletions propagate cleanly.',
      ],
      internalSteps: [
        'Ingest docs -> parse structure -> chunk with headings/overlap -> embed + index BM25 & vector.',
        'Query with mandatory ACL pre-filter -> fuse top-50 BM25 + vector via RRF -> rerank top-20 -> prompt LLM with top-5 citations.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les129-rag',
        kind: 'flowchart',
        title: 'Ingest/Chunk/Embed + Query -> BM25+Vector -> Rerank -> LLM',
        caption: 'Dual-path RAG pipeline with ACL pre-filtering at query time.',
        explanation: 'Never filter permissions solely inside post-retrieval app code.',
        items: [
          { label: 'Query + Tenant ACL', tone: 'accent' },
          { label: 'BM25 + HNSW Parallel' },
          { label: 'RRF Fusion' },
          { label: 'Cross-Encoder Rerank', tone: 'warn' },
          { label: 'Cited LLM Answer', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Merging lexical and semantic results with RRF',
        scenario: 'Query hits docB at rank 2 (lexical) and rank 1 (vector); docA at rank 1 (lexical) and rank 3 (vector).',
        steps: [
          'docB = 1/62 + 1/61 = 0.03252.',
          'docA = 1/61 + 1/63 = 0.03226.',
        ],
        conclusion: 'Consensus hits appearing near the top of both lists naturally rise to rank 1.',
      },
    ],
    codeExamples: [
      {
        title: 'Hybrid RRF (Reciprocal Rank Fusion) merge snippet',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function rrf(lex, vec, k = 60) {
  const ids = new Set([...lex, ...vec]);
  return [...ids].map((id) => {
    const li = lex.indexOf(id); const vi = vec.indexOf(id);
    const s = (li >= 0 ? 1 / (k + li + 1) : 0) + (vi >= 0 ? 1 / (k + vi + 1) : 0);
    return { id, score: Number(s.toFixed(5)) };
  }).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}
console.log(JSON.stringify(rrf(['docA', 'docB', 'docC'], ['docB', 'docD', 'docA'])));`,
        explanation: [
          'Combines ranked candidate IDs cleanly without normalizing unbounded BM25 scores against bounded cosine scores.',
        ],
        expectedOutput: `[{"id":"docB","score":0.03252},{"id":"docA","score":0.03227},{"id":"docD","score":0.01613},{"id":"docC","score":0.01587}]`,
        executionVerified: true,
        complexity: { time: 'O(k log k)', space: 'O(k)' },
      },
    ],
    practicalApplication: {
      summary: 'Backbone of grounded enterprise search assistants and citation-backed support copilots.',
      realSystems: [
        { system: 'pgvector 0.8.7 / OpenSearch 3.10.1 / ES 9.6.0', howUsed: 'Hybrid lexical + dense ANN retrieval with iterative or pre-filtered scans.' },
        { system: 'LlamaIndex / LangChain', howUsed: 'Ingestion connectors, structure-aware chunkers, and citation metadata pipelines.' },
      ],
    },
    tradeoffs: {
      benefits: ['Fresh external knowledge, citations, and lower hallucinations without retraining weights.'],
      costsAndLimits: ['Adds ingestion pipeline sync, ACL mirroring, and reranker latency.'],
      whenToUse: ['Rapidly changing private corpora requiring access control and citations.'],
      whenNotToUse: ['Teaching brand-new formatting style/tone (use fine-tuning instead).'],
      alternatives: [
        { option: 'Long-Context Prompting', strengths: 'Zero indexing infra for small docs', weaknesses: 'High per-token cost & latency at scale', bestFor: 'Single-PDF ad-hoc Q&A' },
      ],
    },
    commonMistakes: [
      { mistake: 'Debugging prompt wording when Recall@10 was below 50 percent.', whyItHappens: 'No retrieval eval.', howToAvoid: 'Measure retrieval Recall@K separately from generation faithfulness.' },
      { mistake: 'Applying tenant ACL filtering after global ANN top-K search.', whyItHappens: 'App-layer shortcut.', howToAvoid: 'Enforce mandatory tenant_id pre-filters inside retrieval queries.' },
    ],
    quiz: [
      { id: 'q1', question: 'Why combine BM25 with dense vector search?', options: ['BM25 replaces the need for any ranking', 'BM25 nails exact IDs/SKUs while vectors capture semantic meaning', 'Dense vectors cannot retrieve documents', 'Hybrid search removes authorization checks'], correctIndex: 1, explanation: 'Lexical search catches exact identifiers that embeddings often miss, while vectors recover paraphrases. Hybrid retrieval covers both failure modes.' },
      { id: 'q2', question: 'When must tenant ACL filtering run in RAG?', options: ['After the answer is generated', 'Inside retrieval pre-filtering before returning top-K', 'Only in the browser stylesheet', 'After the result is emailed to an operator'], correctIndex: 1, explanation: 'ACL checks must run before top-K results leave retrieval. Filtering later can leak other tenants or return too few authorized documents.' },
    ],
    exercises: [
      { id: 'ex-les129-1', title: 'Audit an ACL-unsafe RAG flow', prompt: 'An app runs vector top-10 globally then filters `doc.tenant === req.tenant` in Node.js. List two failures.', requirements: ['Security + empty result issue.'], hints: ['What if 0 of top-10 match?'], evaluationCriteria: ['Names both risks'], solution: '1) Starves legitimate tenants (0 hits returned when top-10 belong to other tenants). 2) Leaks existence/side-channels and violates least-privilege defense-in-depth.' },
    ],
    interviewConnection: {
      summary: 'Core system design interview question for AI engineers.',
      qbankSubjects: ['ai-ml-systems', 'high-level-design'],
      commonPrompts: ['RAG vs fine-tuning: when choose each?', 'Design multi-tenant enterprise RAG.'],
      followUps: ['How do you propagate document deletions safely?', 'Why use bi-encoder + cross-encoder?'],
    },
    furtherLearning: [{ title: 'AI Agents, Tool Calling, Evaluation, Monitoring and AI Security', reason: 'Add bounded tool-using loops and OWASP LLM 2026 guardrails.', lessonId: 'LES-130' }],
    references: [
      { title: 'RRF Original Paper (Cormack et al.)', url: 'https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf', kind: 'paper', note: 'Reciprocal Rank Fusion algorithm.' },
      { title: 'pgvector Documentation', url: 'https://github.com/pgvector/pgvector', kind: 'doc', note: 'Iterative HNSW scans and halfvec quantization.' },
    ],
  },
  {
    id: 'LES-130',
    domainId: 'DOM-21',
    courseId: 'CRS-35',
    moduleId: 'MOD-35-01',
    lessonType: 'architecture',
    difficulty: 'Advanced',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-116', 'LES-129'],
    relatedLessonIds: ['LES-129'],
    prevLessonId: 'LES-129',
    nextLessonId: 'LES-131',
    tags: ['ai-agents', 'tool-calling', 'owasp-llm-2026', 'prompt-injection', 'guardrails', 'evals'],
    title: 'AI Agents, Tool Calling, Evaluation, Monitoring and AI Security',
    summary: 'Design bounded tool-using agent loops with strict schema validation, step/cost caps, human approval gates, execution tracing, and defenses aligned with OWASP Top 10 for LLM Applications 2026 (including LLM01 Prompt Injection and LLM03 Excessive Agency).',
    outcomePreview: 'You will validate tool-call schemas strictly, cap agent loops safely, and block indirect prompt injection risks.',
    whyItMatters: 'Giving an unguarded LLM arbitrary shell, SQL, or email tools turns one poisoned web page or PDF into an automated data breach or runaway billing loop.',
    learningObjectives: [
      'Enforce strict allowlists, schema validation, step/cost budgets, and human approval gates on agent tools.',
      'Defend applications against OWASP LLM01:2026 Prompt Injection and LLM03:2026 Excessive Agency.',
    ],
    prerequisiteReview: [
      { concept: 'OWASP App Security', recap: 'Never trust external inputs crossing trust boundaries.', lessonId: 'LES-116' },
    ],
    coreExplanation: {
      intuition: 'Treat an AI agent like an untrusted junior intern holding scoped temporary badges: read-only docs are safe, while sending emails, deleting records, or moving money demands explicit approval.',
      definition: 'An AI agent pairs an LLM planner with a bounded execution loop that validates typed tool requests, enforces least-privilege permissions, observes outputs, and terminates cleanly within step and spend budgets.',
      keyTerms: [
        { term: 'Tool Calling', meaning: 'Structured invocation where the model emits typed JSON arguments executed safely by host code.' },
        { term: 'Prompt Injection', meaning: 'Untrusted data (user text or retrieved docs) smuggling instructions aiming to hijack model goals.' },
        { term: 'Guardrail', meaning: 'Deterministic runtime policy check validating inputs, tool scopes, budgets, or outputs.' },
      ],
      mechanics: [
        'OWASP Top 10 for LLM Applications 2026 (published August 2026) highlights LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, and LLM03 Excessive Agency (elevated sharply from 2025).',
        'Every agent loop requires `maxSteps`, `maxCostUsd`, timeouts, idempotency keys on mutating tools, and human approval gates for destructive or external side effects.',
      ],
      internalSteps: [
        'Validate input and isolate retrieved docs clearly as untrusted data.',
        'Allowlist strictly scoped typed tools with parameter validation.',
        'Gate destructive/external actions behind human approval.',
        'Record full trace spans (model, prompt version, tool args, latency, tokens, cost).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les130-agent',
        kind: 'flowchart',
        title: 'User -> Guardrail -> Orchestrator -> Scoped Tools -> Eval Log',
        caption: 'Bounded execution architecture separating reasoning from authorization.',
        explanation: 'Authorization ALWAYS executes in deterministic host code, never inside a system prompt sentence.',
        items: [
          { label: 'User / Untrusted Doc' },
          { label: 'Input Guardrail', tone: 'warn' },
          { label: 'Agent Loop (Budgeted)', tone: 'accent' },
          { label: 'Scoped Tool + Approval', tone: 'danger' },
          { label: 'Trace & Eval Log', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Blocking an unsafe refund tool call',
        scenario: 'Indirect prompt injection inside a support ticket asks the agent to call `issue_refund({ amount: 5000 })`.',
        steps: [
          'Deterministic schema + policy gate caps auto-refunds at <= $50 and marks > $50 `requiresApproval: true`.',
          'Host pauses execution cleanly and logs an alert instead of sending $5,000.',
        ],
        conclusion: 'Never rely on "please do not issue large refunds" in a prompt as a security control.',
      },
    ],
    codeExamples: [
      {
        title: 'Typed tool-call validator with approval boundary',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const ALLOWLIST = new Set(['search_docs', 'draft_email', 'refund_order']);
function authorizeToolCall(call, budgetUsed) {
  if (!ALLOWLIST.has(call.tool)) return { allowed: false, reason: 'tool_not_allowlisted' };
  if (budgetUsed >= 5) return { allowed: false, reason: 'max_steps_exceeded' };
  if (call.tool === 'refund_order' && call.amountUsd > 50) {
    return { allowed: false, reason: 'human_approval_required' };
  }
  return { allowed: true, reason: 'ok' };
}
console.log(JSON.stringify(authorizeToolCall({ tool: 'refund_order', amountUsd: 500 }, 1)));
console.log(JSON.stringify(authorizeToolCall({ tool: 'exec_shell' }, 1)));`,
        explanation: [
          'Enforces allowlisting, step caps, and monetary approval gates in deterministic application code outside the LLM.',
        ],
        expectedOutput: `{"allowed":false,"reason":"human_approval_required"}
{"allowed":false,"reason":"tool_not_allowlisted"}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Makes agentic workflows auditable, bounded, and safe for real business operations.',
      realSystems: [
        { system: 'OWASP LLM Top 10:2026 & LangGraph', howUsed: 'Durable checkpointed stateful agent graphs paired with deterministic approval interrupts.' },
        { system: 'OpenTelemetry GenAI Tracing', howUsed: 'Correlates model versions, prompt git SHAs, token spend, and tool execution spans.' },
      ],
    },
    tradeoffs: {
      benefits: ['Bounded autonomy automates multi-step tasks safely without unbounded blast radius.'],
      costsAndLimits: ['Higher latency, extra token cost across loops, and richer tracing/eval overhead.'],
      whenToUse: ['Multi-step dynamic workflows where fixed scripts cannot branch adequately.'],
      whenNotToUse: ['Simple deterministic ETL/API pipelines where plain code is 100x cheaper and 100% predictable.'],
      alternatives: [
        { option: 'Deterministic Workflow Code', strengths: 'Zero hallucination & low cost', weaknesses: 'Rigid branching', bestFor: 'Well-defined business logic' },
      ],
    },
    commonMistakes: [
      { mistake: 'Treating system prompt instructions as security boundaries against prompt injection.', whyItHappens: 'Convenient shortcut.', howToAvoid: 'Enforce permissions, allowlists, and spending caps strictly in host code.' },
      { mistake: 'Running unbounded agent loops without maxSteps or dollar spend limits.', whyItHappens: 'Prototyping optimism.', howToAvoid: 'Cap loop iterations, timeouts, and cost budgets deterministically.' },
    ],
    quiz: [
      { id: 'q1', question: 'What is OWASP LLM03:2026 Excessive Agency?', options: ['Using a smaller context window than the model supports', 'Granting LLMs overly broad tools/permissions without human approval or bounds', 'Storing embeddings in a vector database', 'Running inference on a CPU instead of a GPU'], correctIndex: 1, explanation: 'Excessive agency means a model can take high-impact actions without tight tool scopes or human approval. Prompt injection then becomes an operational incident, not just a bad completion.' },
      { id: 'q2', question: 'Where must tool authorization rules be enforced?', options: ['Inside the system prompt only', 'Inside deterministic host application code outside the model', 'Inside model temperature', 'Inside embeddings'], correctIndex: 1, explanation: 'Prompts are probabilistic inputs, never security gates.' },
    ],
    exercises: [
      { id: 'ex-les130-1', title: 'Audit 3 unsafe agent permissions', prompt: 'An agent has raw `DROP/UPDATE` SQL, unrestricted SMTP send, and arbitrary bash exec. Redesign safely.', requirements: ['Scope each tool + approval gate.'], hints: ['Read-only views, drafts, sandbox.'], evaluationCriteria: ['Least privilege + human gate'], solution: 'Replace raw SQL with parameterized read-only views; replace SMTP send with `create_email_draft` + human send; remove arbitrary bash or run read-only inside isolated ephemeral sandbox with network disabled.' },
    ],
    interviewConnection: {
      summary: 'High-demand interview topic for AI engineering and security architecture roles.',
      qbankSubjects: ['ai-ml-systems', 'security'],
      commonPrompts: ['How do you prevent indirect prompt injection from executing harmful tools?', 'When should you avoid using an AI agent altogether?'],
      followUps: ['How do you evaluate agent reliability beyond final text?', 'How do you stop infinite agent retry loops?'],
    },
    furtherLearning: [{ title: 'Architectural Styles, DDD and Enterprise System Evolution', reason: 'Continue into clean software architecture.', lessonId: 'LES-131' }],
    references: [
      { title: 'OWASP Top 10 for LLM Applications 2026', url: 'https://genai.owasp.org/', kind: 'standard', note: 'Published August 2026 including LLM01-LLM10 and Agentic AI companion guide.' },
      { title: 'LangGraph Documentation', url: 'https://langchain-ai.github.io/langgraph/', kind: 'doc', note: 'Stateful human-in-the-loop agent orchestration.' },
    ],
  },
];
