import type { AiCourse, AiLesson } from './types';

function makeLesson(
  id: string,
  title: string,
  minutes: number,
  summary: string,
  whyItMatters: string,
  explanation: string[],
  formula: string | undefined,
  misconception: string,
  tradeoff: string,
  exPrompt: string,
  exSol: string,
  refTitle: string,
  refUrl: string,
): AiLesson {
  return {
    id,
    title,
    minutes,
    summary,
    whyItMatters,
    objectives: [`Explain ${title} rigorously.`, 'Apply engineering judgment and safety boundaries.'],
    explanation,
    formula,
    misconception,
    tradeoff,
    exercise: { prompt: exPrompt, solution: exSol },
    quiz: {
      question: `What matters most in ${title}?`,
      options: [explanation[0], 'Skip evaluation', 'Disable caps', 'Ignore latency'],
      correctIndex: 0,
      explanation: explanation[0],
    },
    interviewPrompt: `Walk through ${title} and its production trade-offs.`,
    references: [{ title: refTitle, url: refUrl }],
  };
}

function mkCourse(
  num: number,
  levelGroup: string,
  title: string,
  level: AiCourse['level'],
  hours: number,
  summary: string,
  prereqs: string[],
  core: string[],
  standards: string[],
  dedup: string,
  lessons: AiLesson[],
  architectures?: AiCourse['architectures'],
): AiCourse {
  return {
    id: `AI-${String(num).padStart(2, '0')}`,
    number: num,
    levelGroup,
    title,
    level,
    estimatedHours: hours,
    summary,
    prerequisites: prereqs,
    pairedCoreLessons: core,
    standardsReferenced: standards,
    dedupNote: dedup,
    architectures,
    lessons,
  };
}

export const AI_COURSES_PART2: AiCourse[] = [
  mkCourse(19, 'Level 5: LLMs & GenAI', 'Large Language Model Pretraining', 'Expert', 6, 'Next-token cross-entropy, perplexity, sequence packing, warmup, gradient clipping, weight decay, mixed precision, DP/TP/PP parallelism, scaling laws, and training costs.', ['AI-17', 'AI-18'], ['LES-127'], ['Chinchilla Scaling Laws'], 'Clearly separates frontier pretraining from affordable educational experiments.', [
    makeLesson('ai-19-01', 'Cross-Entropy, Perplexity and Scaling Laws', 45, 'Optimize next-token prediction with warmup, clipping, and compute-optimal token budgets.', 'Divergent loss spikes waste tens of thousands of GPU hours if unmonitored.', ['Perplexity `exp(cross_entropy)` measures average branching factor over predicted next tokens.', 'Chinchilla-style scaling balances model parameters against training tokens for fixed FLOP budgets.'], 'PPL = exp( -1/T * sum log P(x_t | x_<t) )', 'Thinking a laptop script reproduces frontier-scale pretraining.', 'Sequence packing avoids padding waste at the cost of cross-document attention masking care.', 'Separate pretraining from SFT and inference.', 'Pretraining teaches broad language/world knowledge; SFT aligns format/tasks; inference runs frozen weights.', 'Chinchilla Paper', 'https://arxiv.org/abs/2203.15556'),
  ]),
  mkCourse(20, 'Level 5: LLMs & GenAI', 'LLM Fine-Tuning and Model Adaptation', 'Advanced', 6, 'Full fine-tuning vs SFT, instruction tuning, domain adaptation, catastrophic forgetting, LoRA, QLoRA, adapters, prefix/prompt tuning, and affordable open-model labs.', ['AI-19'], ['LES-127'], ['LoRA', 'QLoRA'], 'Teaches exact low-rank math and when NOT to fine-tune.', [
    makeLesson('ai-20-01', 'LoRA and QLoRA Parameter-Efficient Adaptation', 45, 'Freeze base weights and learn compact low-rank update matrices `B * A`.', 'LoRA slashes trainable optimizer VRAM dramatically while matching strong task quality.', ['Weight update `dW = B * A` where `B` is `d x r`, `A` is `r x k`, and rank `r << min(d,k)`.', 'QLoRA stores frozen base weights in 4-bit NF4 while backpropagating adapters in BF16.'], 'W_eff = W_0 + (alpha / r) * B A', 'Fine-tuning purely to memorize rapidly changing daily company facts (use RAG instead).', 'Higher LoRA rank `r` expands capacity alongside optimizer memory and overfit risk.', 'Compute trainable params for 4096x4096 with LoRA rank 16.', '16 * (4096 + 4096) = 131,072 params vs 16.78M full (128x smaller).', 'LoRA Paper', 'https://arxiv.org/abs/2106.09685'),
  ]),
  mkCourse(21, 'Level 5: LLMs & GenAI', 'Post-Training, Preference Optimization and Alignment', 'Expert', 5, 'Preference datasets, reward models, RLHF + PPO, Direct Preference Optimization (DPO), constitutional approaches, safety tuning, reward hacking, and honest alignment limits.', ['AI-20'], ['LES-130'], ['RLHF', 'DPO'], 'Explicitly notes alignment remains an open engineering challenge.', [
    makeLesson('ai-21-01', 'RLHF vs DPO and Alignment Limitations', 40, 'Compare two-stage reward-model PPO against direct offline preference optimization.', 'Sycophancy and reward hacking persist even after aggressive alignment tuning.', ['RLHF trains a reward model on human pairs then updates the policy with KL-constrained PPO.', 'DPO optimizes chosen vs rejected probabilities directly without instantiating a separate reward model.'], undefined, 'Assuming alignment guarantees 100% refusal of adversarial attacks.', 'RLHF explores online samples flexibly; DPO simplifies training stability dramatically.', 'Why include a KL-divergence penalty in RLHF?', 'Prevents the model drifting too far from fluent reference language while gaming reward scores.', 'DPO Paper', 'https://arxiv.org/abs/2305.18290'),
  ]),
  mkCourse(22, 'Level 5: LLMs & GenAI', 'LLM Inference and Serving', 'Advanced', 6, 'Prefill vs decode, greedy/temperature/top-k/top-p sampling, stop sequences, KV cache, TTFT, TPOT, continuous batching, speculative decoding, prefix caching, and streaming SSE.', ['AI-17'], ['LES-128'], ['vLLM 0.36.0'], 'Extends LES-128 with practical sampling and streaming API engineering.', [
    makeLesson('ai-22-01', 'Decoding Strategies, KV Cache and Streaming APIs', 40, 'Tune temperature, top-p, stop tokens, prefix caching, and SSE streaming latency.', 'Output token length usually dominates total user wait time and bill.', ['Lower temperature sharpens high-probability tokens for deterministic JSON/code; higher boosts variety.', 'Always place identical system instructions FIRST so prefix caching reuses computed KV blocks.'], undefined, 'Inserting dynamic request IDs at position 0 destroys prefix-cache hits.', 'Speculative decoding boosts speed 1.5x-3x when draft token acceptance stays high.', 'Why separate TTFT from TPOT in SLA dashboards?', 'TTFT governs perceived responsiveness; TPOT governs comfortable live reading speed.', 'vLLM Documentation', 'https://docs.vllm.ai/'),
  ]),
  mkCourse(23, 'Level 5: LLMs & GenAI', 'Model Quantization and Optimization', 'Advanced', 5, 'FP32/FP16/BF16/INT8/INT4, PTQ vs QAT, weight-only vs activation quantization, calibration, pruning, knowledge distillation, bandwidth vs compute bottlenecks.', ['AI-22'], ['LES-128'], ['AWQ', 'FP8'], 'Explicitly cautions quantization does not always speed up small compute-bound runs.', [
    makeLesson('ai-23-01', 'Quantization, Pruning and Knowledge Distillation', 40, 'Trade minor numerical error for sharp HBM memory and bandwidth reductions.', 'Enables 70B inference on a single GPU or 8B models locally.', ['Weight-only INT4 halves/quarters memory-bound decode fetches; activation quantization unlocks native INT8/FP8 tensor cores.', 'Distillation transfers soft probability knowledge from a large teacher model to a tiny fast student.'], undefined, 'Assuming INT4 dequantization is automatically faster at huge batch sizes.', 'Aggressive quantization shrinks VRAM yet risks subtle accuracy drops on coding/math benchmarks.', 'When does quantization hurt throughput?', 'When extra dequantization math bottlenecks compute-bound large-batch kernels.', 'PyTorch Quantization', 'https://pytorch.org/docs/stable/quantization.html'),
  ]),
  mkCourse(24, 'Level 6: RAG & Agents', 'RAG Engineering and Knowledge Retrieval', 'Advanced', 7, 'Ingest/parse/dedup, structure-aware chunking, overlap, parent-child retrieval, hybrid BM25 + vector, query rewriting, reranking, citations, refusal, incremental deletes, multi-tenant ACLs.', ['AI-22', 'SIR-16'], ['LES-129'], ['Hybrid RRF', 'Recall@K'], 'Focuses on application architecture without repeating Step 17 vector DB internals.', [
    makeLesson('ai-24-01', 'End-to-End Production RAG Architecture', 45, 'Structure chunks, enforce tenant ACL pre-filters, merge via RRF, cite sources, and refuse unknowns.', 'Unverified RAG pipelines invent polished wrong answers citing unrelated paragraphs.', ['Separate parametric weights (skills/style) from external retrieved context (fresh facts/ACLs).', 'Propagate source deletes/ACL changes to child chunks using `parent_doc_id` and revision hashes.'], 'RRF(d) = sum(1 / (60 + rank_i(d)))', 'Debugging prompt wording when retriever Recall@10 fails to surface the source.', 'Rerankers improve top-5 precision noticeably at ~20-80 ms added latency.', 'Compare RAG vs fine-tuning.', 'RAG suits volatile private facts needing citations/ACLs; fine-tuning suits output style/format or specialized vocab.', 'LlamaIndex Docs', 'https://docs.llamaindex.ai/'),
  ]),
  mkCourse(25, 'Level 6: RAG & Agents', 'Prompt Engineering and LLM Application Development', 'Intermediate', 5, 'System/user/context hierarchy, few-shot, structured JSON schemas, prompt templates & versioning, automated prompt tests, token budgets, model routing, retries, streaming, tool calling.', ['AI-22'], ['LES-130'], ['Structured Outputs'], 'Frames prompting strictly as engineering discipline, not a replacement for code.', [
    makeLesson('ai-25-01', 'Structured Outputs, Routing and Prompt Versioning', 35, 'Constrain model outputs via JSON schemas, version prompts in Git, and route easy tasks to small models.', 'Unvalidated free-text LLM outputs break downstream JSON parsers silently.', ['Tiered routing sends simple classification/extraction to cheap small models and escalates complex tasks.', 'Version prompts alongside automated golden eval suites so edits never introduce silent regressions.'], undefined, 'Treating prompt strings like ad-hoc magic prose without tests.', 'Strict schema decoding guarantees syntax, not factual correctness.', 'Why wrap LLM calls with strict timeouts and bounded retries?', 'Retries on overloaded rate-limited APIs worsen latency and spend unless jittered and capped.', 'OpenAI/Anthropic/HF Docs', 'https://huggingface.co/docs/'),
  ]),
  mkCourse(26, 'Level 6: RAG & Agents', 'AI Agents and Tool-Using Systems', 'Advanced', 7, 'Agent loops, tool schemas, validation, sandboxing, short/long-term memory, planning/replanning, reflection, checkpoints, human approvals, LangGraph/LangChain/LlamaIndex/Semantic Kernel/AutoGen.', ['AI-25'], ['LES-130'], ['LangGraph', 'OWASP LLM 2026'], 'Explains underlying architecture first so framework choice stays grounded.', [
    makeLesson('ai-26-01', 'Bounded Agent Loops, Tool Schemas and LangGraph', 45, 'Implement deterministic tool allowlists, state checkpoints, budgets, and human-in-the-loop interrupts.', 'Unbounded autonomous loops drain API budgets and amplify prompt-injection blast radius.', ['Start with deterministic workflows; reach for dynamic tool loops only when branching cannot be scripted cleanly.', 'Stateful graph orchestrators (like LangGraph) persist checkpoints enabling safe pause/resume for human approvals.'], undefined, 'Using heavy multi-framework agent abstractions for a simple 2-step API chain.', 'Autonomy handles fuzzy tasks at steep latency, debuggability, and token-cost variance.', 'List 4 non-negotiable guardrails for production agents.', 'Tool allowlist, schema validation, maxSteps/maxCost budget, and human approval for mutating side effects.', 'LangGraph Docs', 'https://langchain-ai.github.io/langgraph/'),
  ]),
  mkCourse(27, 'Level 6: RAG & Agents', 'Multi-Agent Systems and Coordination', 'Advanced', 5, 'Specialized roles, supervisor vs peer coordination, handoffs, shared state, isolation, conflict resolution, deadlocks/loops, coordination overhead, and multi-agent evals.', ['AI-26'], ['LES-130'], ['Supervisor Pattern'], 'Critically compares single-agent vs multi-agent rather than encouraging sprawl.', [
    makeLesson('ai-27-01', 'When Single-Agent Beats Multi-Agent', 35, 'Weigh specialization clarity against compounded latency, token cost, and error propagation.', 'Every handoff risks losing context nuance and multiplying total token spend.', ['Multi-agent pays off when tools/context genuinely separate cleanly (e.g., isolated read-only researcher vs scoped coder).', 'Add explicit loop detection, handoff caps, and typed intermediate contracts between agents.'], undefined, 'Assuming 5 agents automatically think 5x smarter than 1 well-prompted agent.', 'Specialization isolates permissions/context at higher latency and orchestration failure modes.', 'Why enforce shared typed state contracts between agents?', 'Free-form prose handoffs drop structured IDs and compound hallucinations across hops.', 'AutoGen Docs', 'https://microsoft.github.io/autogen/'),
  ]),
  mkCourse(28, 'Level 6: RAG & Agents', 'Multimodal AI Engineering', 'Advanced', 5, 'Text+image embeddings (CLIP-style), speech recognition/synthesis, video frame sampling, temporal alignment, multimodal transformers, cross-modal retrieval, and evals.', ['AI-11', 'AI-17'], ['LES-127'], ['Cross-Modal Embeddings'], 'Practical architecture for images, audio, and video pipelines.', [
    makeLesson('ai-28-01', 'Cross-Modal Alignment, Audio and Video Pipelines', 40, 'Map images, speech, and video keyframes into aligned latent spaces cleanly.', 'Sending raw full-FPS video frames explodes vision token costs instantaneously.', ['Sample keyframes via scene-change detection + audio transcripts instead of encoding every video frame.', 'Aligned image-text encoders unlock natural-language search over unlabelled photo catalogs.'], undefined, 'Ignoring transcription timestamps when grounding video Q&A.', 'Denser frame sampling captures fast motion at steep GPU/API cost.', 'How do you cut cost when indexing 1-hour videos?', 'Run ASR transcript + scene-change keyframes rather than 30 FPS raw image tokens.', 'Hugging Face Multimodal', 'https://huggingface.co/docs/transformers/'),
  ]),
  mkCourse(29, 'Level 7: Production AI', 'Machine Learning Systems and MLOps', 'Advanced', 6, 'ML lifecycle, experiment tracking, dataset/model versioning, MLflow 3.x, Kubeflow, Metaflow, W&B, registries, drift, shadow/canary/champion-challenger rollouts, feature stores.', ['AI-07', 'CRS-27'], ['LES-126', 'LES-109'], ['MLflow 3.19.0'], 'Connects Step 13 CI/CD to data- and model-dependent ML pipelines.', [
    makeLesson('ai-29-01', 'Reproducible Pipelines, Registries and Drift Detection', 40, 'Version code + data + params + weights together and roll out safely via shadow/canary traffic.', 'ML fails silently via data/concept drift without raising HTTP 500 errors.', ['MLflow 3.x tracks runs, artifacts, evaluation traces, and staged model versions consistently.', 'PSI (`sum((a-e)*ln(a/e))`) flags feature drift (>=0.1 warning, >=0.25 significant drift).'], 'PSI = sum( (actual_i - expected_i) * ln(actual_i / expected_i) )', 'Deploying pickled model weights manually from a developer laptop.', 'Shadow deployment validates real inputs safely with zero user impact at double compute cost.', 'Distinguish data drift vs concept drift.', 'Data drift shifts input X distribution; concept drift shifts the true relationship P(y|X).', 'MLflow Docs', 'https://mlflow.org/docs/latest/index.html'),
  ]),
  mkCourse(30, 'Level 7: Production AI', 'Production AI Infrastructure and GPU Systems', 'Expert', 6, 'CPU vs GPU, HBM bandwidth, CUDA, tensor cores, multi-GPU/multi-node DP/TP/PP sharding, NCCL all-reduce, scheduling, GPU utilization, capacity planning.', ['AI-22', 'CRS-02'], ['LES-012', 'LES-128'], ['CUDA 13.2', 'NCCL', 'PyTorch Distributed'], 'Explains GPU physics honestly without assuming students own clusters.', [
    makeLesson('ai-30-01', 'GPU Memory, Parallelism Strategies and All-Reduce', 45, 'Match DP, TP, and PP parallelism against interconnect bandwidth (NVLink vs InfiniBand/Ethernet).', 'Poor sharding stalls expensive GPUs waiting idle on network all-reduce barriers.', ['Data parallelism replicates weights and syncs gradients; tensor parallelism splits matrices inside a layer over fast NVLink.', 'Pipeline parallelism assigns layer groups across nodes to fit gigantic models with bubble overhead.'], undefined, 'Spreading tensor-parallel layers across slow cross-rack TCP links.', 'TP slashes per-GPU VRAM while generating heavy per-layer communication overhead.', 'When use tensor parallelism vs data parallelism?', 'Use DP when the model fits on 1 GPU; add TP inside an NVLink node when weights exceed 1 GPU VRAM.', 'PyTorch Distributed', 'https://pytorch.org/docs/stable/distributed.html'),
  ]),
  mkCourse(31, 'Level 7: Production AI', 'LLM Serving Frameworks and High-Performance Inference', 'Expert', 6, 'vLLM 0.36.0, Hugging Face TGI, NVIDIA Triton, prefill/decode disaggregation, paged KV cache, continuous batching, autoscaling, backpressure, cost per token.', ['AI-22', 'AI-30'], ['LES-128'], ['vLLM 0.36.0', 'TGI', 'Triton'], 'Compares actual serving frameworks clearly without conflating features.', [
    makeLesson('ai-31-01', 'Comparing vLLM 0.36, TGI and Triton Inference Server', 45, 'Choose engines for LLM token streams vs heterogeneous multi-framework vision/audio/tabular fleets.', 'Wrong autoscaling triggers cause massive cold-start timeouts during bursts.', ['vLLM 0.36.0 leads LLM-specific throughput with PagedAttention, prefix caching, and Hopper/Blackwell kernels.', 'Triton Inference Server shines when serving mixed ONNX, TensorRT, PyTorch CV, and classical models together.'], undefined, 'Assuming 100% GPU utilization means fast p95 latency.', 'Higher batching boosts tokens/sec while nudging TTFT and TPOT upward.', 'How does disaggregated prefill/decode protect chat latency?', 'Runs long prompt prefills on dedicated workers so interactive decode streams never hitch.', 'vLLM Release Docs', 'https://docs.vllm.ai/'),
  ]),
  mkCourse(32, 'Level 8: Architecture', 'AI Security, Safety and Responsible AI', 'Advanced', 6, 'OWASP LLM Top 10:2026 (LLM01 Prompt Injection, LLM02 Sensitive Info, LLM03 Excessive Agency, LLM04 Supply Chain, LLM05 Poisoning), Agentic AI Top 10 2026, RAG ACLs, governance.', ['AI-24', 'AI-26', 'CRS-29'], ['LES-116', 'LES-130'], ['OWASP LLM Top 10:2026', 'OWASP Agentic 2026', 'NIST AI RMF'], 'Uses verified August 2026 OWASP LLM edition + Agentic companion.', [
    makeLesson('ai-32-01', 'OWASP LLM Top 10:2026 and Agentic Defense', 45, 'Protect apps, RAG indices, and autonomous tools against injection, poisoning, and excessive agency.', 'LLM03 Excessive Agency climbed sharply in OWASP 2026 as tool-calling adoption surged.', ['Treat every retrieved chunk, email, and web snippet as untrusted data outside system instruction privilege.', 'Load model weights strictly via `safetensors` (avoid arbitrary `pickle` deserialization RCE).'], undefined, 'Loading untrusted `.pt`/`.pkl` checkpoints directly on production hosts.', 'Strict sandboxing + approval gates add mild UX friction while blocking catastrophic breaches.', 'Why is `safetensors` safer than Python `pickle` for model weights?', 'Pickle executes arbitrary Python bytecode upon load; safetensors stores pure typed tensor arrays.', 'OWASP GenAI Project 2026', 'https://genai.owasp.org/'),
  ]),
  mkCourse(33, 'Level 8: Architecture', 'AI Evaluation and Quality Engineering', 'Advanced', 6, 'Golden datasets, contamination checks, BLEU/ROUGE/perplexity, LLM-as-judge caveats, rubric evals, RAG recall/faithfulness, agent task completion/cost/safety regression pipelines.', ['AI-24', 'AI-26'], ['LES-126', 'LES-130'], ['Golden Evals'], 'Replaces vibes-based prompt tweaking with automated CI regression gates.', [
    makeLesson('ai-33-01', 'Building CI Evaluation Pipelines for LLMs, RAG and Agents', 45, 'Score retrieval, groundedness, tool correctness, latency, and cost on golden datasets.', 'LLM-as-judge models exhibit verbosity, self-preference, and position bias.', ['Combine deterministic unit assertions (schema/JSON/tool args), calibrated rubric judges, and sampled human audits.', 'Swap judge A/B option order during pairwise evaluations to cancel position bias.'], undefined, 'Deploying prompt or model upgrades purely after testing 3 manual chat turns.', 'Larger golden sets catch rare regressions cleanly while slowing CI and raising eval API cost.', 'How do you mitigate LLM-as-judge position bias?', 'Evaluate both `(A, B)` and `(B, A)` orders and require consistent winners or calibrate against human labels.', 'Eval Engineering Guide', 'https://hamel.dev/'),
  ]),
  mkCourse(34, 'Level 8: Architecture', 'AI Observability, Reliability and Cost Engineering', 'Advanced', 5, 'TTFT/TPOT, token usage, GPU VRAM/queue depth, prompt/model version spans, tool traces, cost per successful task, caching, fallbacks, circuit breakers, AI incident response.', ['AI-31', 'CRS-28'], ['LES-110', 'LES-128'], ['OpenTelemetry GenAI'], 'Extends Step 15 SRE explicitly to non-deterministic AI workloads.', [
    makeLesson('ai-34-01', 'GenAI Telemetry, Fallbacks and Outage Prevention', 40, 'Track cost per successful task, degrade smoothly across provider outages, and curb retry storms.', 'Blindly retrying timed-out LLM calls multiplies token bills and worsens provider outages.', ['Attach model version, prompt git SHA, token counts, RAG doc IDs, and tool latency to every trace span.', 'Use strict timeouts, token-bucket caps, circuit breakers, and fallback smaller/secondary providers.'], undefined, 'Alerting only on HTTP 500s while hallucination rates double quietly.', 'Semantic response caches slash spend yet risk leaking private cross-tenant answers if unkeyed by ACL.', 'Why measure cost per successful task instead of cost per token?', 'A cheaper looping model emitting 5x tokens or failing twice often costs more overall.', 'OpenTelemetry Docs', 'https://opentelemetry.io/docs/'),
  ]),
  mkCourse(35, 'Level 8: Architecture', 'Enterprise AI Architecture and System Design', 'Expert', 8, '20 end-to-end educational system design blueprints covering enterprise assistants, support, doc intelligence, RAG, coding, recs, fraud, CV, speech, multimodal, agents, serving, training, global API, cost-efficient platforms.', ['AI-24', 'AI-27', 'AI-31', 'AI-32', 'AI-33', 'AI-34'], ['LES-126', 'LES-127', 'LES-128', 'LES-129', 'LES-130'], ['OWASP LLM 2026', 'vLLM 0.36.0', 'MLflow 3.x'], 'Synthesizes the full Step 18 programme. Hypothetical blueprints labeled educational simulations.', [
    makeLesson('ai-35-01', 'Synthesis: Designing 20 Production AI Systems', 55, 'Map requirements, data flows, model selection, storage, API, security, reliability, scaling, and cost across 20 blueprints.', 'Real systems blend deterministic software, classical ML, RAG, and bounded LLMs cleanly.', ['Always start with simplest viable baseline (rules -> classical ML -> hosted API -> RAG -> fine-tune -> self-hosted GPU).', 'Isolate provider/model drift behind an internal AI gateway handling auth, quotas, routing, caching, tracing, and fallbacks.'], undefined, 'Defaulting to a frontier LLM or multi-agent cluster when deterministic SQL or XGBoost wins.', 'Self-hosting saves unit cost at high steady volume while demanding GPU SRE expertise.', 'Design a multi-tenant enterprise AI coding & knowledge assistant.', 'AI gateway -> tenant ACL pre-filter -> hybrid BM25+vector RAG -> RRF + rerank -> tiered model routing -> sandboxed tool runner -> OTel trace + golden eval gate.', 'NIST AI RMF', 'https://www.nist.gov/itl/ai-risk-management-framework'),
  ], [
    { title: '1. Enterprise AI Assistant', summary: 'Multi-tenant SSO + AI gateway + hybrid RAG + model routing.', keyControls: ['ACL pre-filter', 'Audit logs', 'Fallback LLM'] },
    { title: '2. Customer Support AI System', summary: 'FAQ deflection + cited RAG + human escalation + refund cap.', keyControls: ['Human gate', 'Golden evals', 'CSAT loop'] },
    { title: '3. Document Intelligence Platform', summary: 'OCR/layout parse + structured JSON extraction + validation.', keyControls: ['Schema check', 'Confidence score', 'Human review'] },
    { title: '4. RAG Knowledge Platform', summary: 'CDC sync + structure chunking + RRF + cross-encoder.', keyControls: ['Delete sync', 'Citations', 'Recall@10 CI'] },
    { title: '5. AI Coding Assistant', summary: 'Repo trigram/AST context + speculative edits + sandboxed tests.', keyControls: ['Sandbox exec', 'Secret scrub', 'Prefix cache'] },
    { title: '6. Recommendation Platform', summary: 'Two-tower ANN candidate gen + GBDT ranking + diversity.', keyControls: ['Cold-start', 'A/B tests', 'Bias monitor'] },
    { title: '7. Fraud Detection System', summary: 'Real-time feature store + XGBoost/LightGBM + calibrated rules.', keyControls: ['<20ms p99', 'PR-AUC', 'PSI drift'] },
    { title: '8. Image Classification Service', summary: 'Transfer-learned ViT/ResNet + Triton ONNX batch serving.', keyControls: ['AMP INT8', 'Drift check', 'Canary rollout'] },
    { title: '9. Real-Time Computer Vision Platform', summary: 'Edge YOLO inference + scene sampling + central telemetry.', keyControls: ['Edge budget', 'Privacy blur', 'FPS SLA'] },
    { title: '10. Speech Recognition Platform', summary: 'Streaming VAD + Whisper-style ASR + timestamp index.', keyControls: ['WER eval', 'Chunk audio', 'PII scrub'] },
    { title: '11. Multimodal AI Assistant', summary: 'Keyframe + transcript + text embeddings + unified router.', keyControls: ['Token caps', 'Citation link', 'Safety filter'] },
    { title: '12. Workflow Automation Agent', summary: 'Checkpointed LangGraph loop + allowlisted typed tools.', keyControls: ['maxSteps', 'Approval gate', 'Idempotency'] },
    { title: '13. Multi-Agent Research System', summary: 'Supervisor + scoped parallel reader agents + synthesis.', keyControls: ['Loop guard', 'Cost cap', 'Source verify'] },
    { title: '14. High-Throughput LLM Inference', summary: 'vLLM 0.36.0 + PagedAttention + prefix cache + disagg.', keyControls: ['Queue autoscale', 'FP8', 'TTFT SLO'] },
    { title: '15. Multi-Tenant Model Serving', summary: 'Per-tenant token buckets + fair scheduling + LoRA adapters.', keyControls: ['Noisy-neighbor cap', 'TLS', 'Usage metering'] },
    { title: '16. Enterprise Training Platform', summary: 'Ray/PyTorch distributed + shared checkpoint store + MLflow.', keyControls: ['Auto-resume', 'Spot guard', 'Seed log'] },
    { title: '17. Global AI API Platform', summary: 'Geo-routed gateway + residency isolation + active-active.', keyControls: ['EU/US pin', 'Circuit breaker', 'Zero-log opt'] },
    { title: '18. Cost-Efficient Inference Stack', summary: 'Small/large model router + response/prefix cache + INT4.', keyControls: ['$/task KPI', 'Quant eval', 'Batch tier'] },
    { title: '19. Production RecSys Engine', summary: 'Kafka clicks -> streaming features -> online ranker.', keyControls: ['Skew check', 'Shadow test', 'Rollback'] },
    { title: '20. AI Search & Retrieval Platform', summary: 'BM25 + dense HNSW + geo filters + semantic rerank.', keyControls: ['Alias swap', 'ACL pre-filter', 'NDCG gate'] },
  ]),
];
