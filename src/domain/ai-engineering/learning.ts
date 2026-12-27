export const AI_JOURNEY = [
  'Product request',
  'Token and context budget',
  'Retrieval or tools',
  'Model inference',
  'Validation and guardrails',
  'Evaluation',
  'Observability and cost',
] as const;

export const AI_FUNDAMENTALS = [
  {
    title: 'What AI engineering is',
    body: 'AI engineering builds complete systems around models: data, retrieval, prompts, serving, evaluation, security, and operations. Training a model is only one part of that work.',
  },
  {
    title: 'AI, machine learning, and generative models',
    body: 'Artificial intelligence includes rules and search as well as learned models. Machine learning fits parameters from data. Deep learning uses neural networks. Generative models sample new text, images, or other outputs.',
  },
  {
    title: 'Training versus inference',
    body: 'Pretraining learns general patterns from large corpora. Fine-tuning and instruction tuning adapt a model to a task. Alignment tries to make outputs follow intended behavior. Inference is the production path that serves requests.',
  },
  {
    title: 'Roles around production AI',
    body: 'Software engineering owns product behavior. Machine learning engineering owns model quality. AI engineering joins those with retrieval, tools, and serving. MLOps and LLMOps operate training and inference systems. Research engineering explores new methods.',
  },
  {
    title: 'Why prompts are not enough',
    body: 'A prompt can improve an answer. It cannot fix missing retrieval, unsafe tools, unbounded cost, or a serving path that times out. Reliable systems need contracts, evaluation, and operations.',
  },
];

export const AI_PATHS = [
  { level: 'Beginner', items: ['Fundamentals', 'LLM concepts', 'Tokenization', 'Embeddings', 'Prompt engineering'] },
  { level: 'Intermediate', items: ['Vector databases', 'RAG', 'Retrieval evaluation', 'Tool calling', 'Model serving'] },
  { level: 'Advanced', items: ['Agents', 'Inference optimization', 'GPU estimates', 'Evaluation', 'Observability', 'Security'] },
  { level: 'Expert', items: ['Multi-tenant platforms', 'Distributed inference', 'Advanced RAG', 'Agent orchestration', 'System design'] },
];

export const RELATED_LINKS = {
  lessons: ['LES-126', 'LES-127', 'LES-128', 'LES-129', 'LES-130', 'LES-124', 'LES-125'],
  labs: ['ai-lab-24', 'ai-lab-26', 'ai-lab-37', 'ai-lab-42', 'ai-lab-51'],
  cases: ['ecs-enterprise-rag', 'ecs-support-assistant', 'ecs-multitenant-inference', 'ecs-ai-document-search', 'ecs-research-agent'],
};

export const MODULE_NOTES = [
  {
    id: 'transformers',
    title: 'How a transformer block is assembled',
    body: 'A token becomes an embedding vector. Positional information tells the model where the token sits. Self-attention lets each token read other tokens through Query, Key, and Value projections. A feed-forward network, residual connections, and layer normalization complete the block. Decoder models generate one token at a time from logits, softmax, and a sampling rule.',
  },
  {
    id: 'tokens',
    title: 'Tokens are not words',
    body: 'Byte Pair Encoding and SentencePiece split rare words into subword pieces. A context window is a token budget. System instructions, conversation history, retrieved passages, and reserved output all compete for that budget. Approximate educational counts must never be treated as the exact count from a specific model tokenizer.',
  },
  {
    id: 'embeddings',
    title: 'Similarity is not factual correctness',
    body: 'Embeddings place related text near each other in vector space. Cosine similarity, dot product, and Euclidean distance are different scoring rules. A nearest neighbor can still be the wrong fact if the corpus is stale, incomplete, or mixed across tenants.',
  },
  {
    id: 'vectors',
    title: 'Exact search versus approximate indexes',
    body: 'Exact search scores every candidate. Approximate methods such as HNSW, IVF, and product quantization trade recall for latency and memory. Filtering, metadata, sharding, and deletion change both correctness and index maintenance. Named products such as pgvector, Qdrant, Milvus, Weaviate, and Pinecone share ideas, not identical feature sets.',
  },
  {
    id: 'rag',
    title: 'RAG is a pipeline, not a prompt trick',
    body: 'Documents are parsed, chunked, embedded, indexed, retrieved, reranked, assembled, and then used for grounded generation. Chunk size, overlap, thresholds, citations, and missing evidence all change the answer. Naive RAG, advanced RAG, hybrid RAG, agentic RAG, and graph retrieval solve different query shapes.',
  },
  {
    id: 'advanced-rag',
    title: 'Choose a retrieval strategy from the query',
    body: 'Query rewriting, multi-query retrieval, HyDE, parent-child chunks, contextual retrieval, hybrid lexical search, cross-encoder rerank, multi-hop retrieval, and graph RAG each add cost. Latency-sensitive FAQ lookup does not need the same path as a multi-hop policy question.',
  },
  {
    id: 'eval',
    title: 'Retrieval quality and generation quality differ',
    body: 'Precision, recall, MRR, and nDCG judge retrieved documents. Faithfulness, groundedness, citation correctness, and completeness judge the answer. An automated score is not perfect factual correctness.',
  },
  {
    id: 'prompts',
    title: 'Prompt engineering has a reliability ceiling',
    body: 'Clear roles, few-shot examples, delimiters, structured output, and prompt versioning help. They cannot repair missing retrieval, unsafe tools, or a serving path that times out. Simulated comparison outputs in this area are not live model replies.',
  },
  {
    id: 'agents',
    title: 'Agents loop over tools with stop conditions',
    body: 'A chatbot answers. A workflow follows a fixed graph. A tool-using agent selects a schema, executes, observes, and decides again. Autonomy without allowlists, max steps, retries, and human approval becomes an unbounded loop.',
  },
  {
    id: 'agent-security',
    title: 'Treat retrieved text as untrusted data',
    body: 'Direct injection tries to override system rules. Indirect injection hides instructions in documents, memory, or tool results. Least privilege, tool allowlists, input and output validation, secret isolation, sandboxing, and audit logs limit damage. One system prompt is not a security boundary.',
  },
  {
    id: 'serving',
    title: 'Inference is a capacity problem',
    body: 'Online serving has queues, batching, cold starts, streaming, concurrency, and backpressure. Continuous batching inserts new requests as others finish. Autoscaling on CPU alone misses queue depth and KV-cache pressure.',
  },
  {
    id: 'gpu',
    title: 'Memory and bandwidth dominate many inference jobs',
    body: 'Parameter count times bytes per weight estimates storage. KV cache grows with layers, heads, dimension, sequence length, and batch. Quantization, FlashAttention-style kernels, speculative decoding, and tensor or pipeline parallelism change the bottleneck. Model size alone does not determine latency.',
  },
  {
    id: 'quantization',
    title: 'Lower precision is a trade-off',
    body: 'FP32, FP16, BF16, INT8, and INT4 change memory and can change accuracy. Post-training quantization, calibration, weight-only quantization, and quantization-aware training are different methods. Mathematical estimates are not measured hardware benchmarks.',
  },
  {
    id: 'cost',
    title: 'Route, cache, and budget before you scale the largest model',
    body: 'Small models, task routing, fallbacks, exact cache, semantic cache, batch jobs, rate limits, and budget caps control spend. Prices in the calculator are the values you enter. They are not live provider quotes.',
  },
  {
    id: 'caching',
    title: 'A semantic cache hit can still be the wrong answer',
    body: 'Exact response cache, prompt cache, embedding cache, and retrieval cache have different keys. TTL, tenant, prompt version, and freshness matter. A low similarity threshold can reuse an answer for a different question.',
  },
  {
    id: 'evaluation',
    title: 'Evaluate with golden sets and failure examples',
    body: 'Offline eval, online eval, pairwise comparison, rubrics, model grading, robustness, refusal, latency, cost, and reliability all belong in a release check. Sample outputs in this lab are fixtures. No model was executed.',
  },
  {
    id: 'observability',
    title: 'AI telemetry is more than request latency',
    body: 'Trace prompt version, model version, token usage, retrieval success, tool steps, agent paths, errors, and estimated cost. Do not store raw private prompts by default. Synthetic dashboards here omit user content.',
  },
  {
    id: 'safety',
    title: 'Guardrails are layered and incomplete',
    body: 'Input checks, output checks, grounding, PII redaction, refusal, rate limits, human review, and audit logs reduce risk. One keyword filter cannot guarantee safety.',
  },
  {
    id: 'adaptation',
    title: 'Fine-tune for stable behavior, retrieve for fresh facts',
    body: 'Supervised fine-tuning, LoRA, and QLoRA adapt weights. RAG updates knowledge without retraining. Overfitting and catastrophic forgetting are real risks. This product does not train models.',
  },
] as const;

export const PYTHON_EXAMPLES = {
  cosine: `def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = sum(x * x for x in a) ** 0.5
    nb = sum(y * y for y in b) ** 0.5
    return 0.0 if na == 0 or nb == 0 else dot / (na * nb)`,
  tokens: `# Educational approximation only. Not a model tokenizer.
import re
pieces = re.findall(r"[A-Za-z0-9_]+|[^\\sA-Za-z0-9_]", text)`,
  attention: `import math
def softmax(xs):
    m = max(xs)
    exps = [math.exp(x - m) for x in xs]
    total = sum(exps)
    return [v / total for v in exps]`,
};
