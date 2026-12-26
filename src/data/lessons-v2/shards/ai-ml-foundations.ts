import type { LessonV2 } from '@/domain/lesson-v2-schema';

export const AI_ML_FOUNDATIONS_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-126',
    domainId: 'DOM-21',
    courseId: 'CRS-34',
    moduleId: 'MOD-34-01',
    lessonType: 'conceptual',
    difficulty: 'Beginner',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-023'],
    relatedLessonIds: ['LES-127'],
    prevLessonId: 'LES-125',
    nextLessonId: 'LES-127',
    tags: ['machine-learning', 'supervised', 'unsupervised', 'overfitting', 'precision', 'recall', 'data-leakage'],
    title: 'Supervised/Unsupervised ML, Training, Evaluation and Overfitting',
    summary: 'Learn how models fit patterns by minimizing loss via gradient descent, separate train/validation/test splits without leakage, diagnose bias-variance overfitting, and pick precision, recall, or F1 over misleading accuracy.',
    outcomePreview: 'You will compute precision, recall, and F1 from a confusion matrix and catch subtle train/test data leakage.',
    whyItMatters: 'A fraud detector predicting "not fraud" for every transaction scores 99.9 percent accuracy while catching zero fraud. Proper splits and metrics prevent shipping broken models.',
    learningObjectives: [
      'Explain loss minimization, gradient descent intuition, bias-variance trade-offs, and data leakage.',
      'Select precision, recall, or F1 appropriately across imbalanced tasks like fraud, spam, and medical alerts.',
    ],
    prerequisiteReview: [
      { concept: 'Probability & Bayes Rule', recap: 'Base rates govern false-positive rates on rare events.', lessonId: 'LES-023' },
    ],
    coreExplanation: {
      intuition: 'Training a model is like practicing flashcards: memorizing exact wording gets 100 percent on practice cards (overfitting) yet fails on unseen exam questions. Good generalization learns underlying patterns.',
      definition: 'Supervised learning maps labeled inputs `(X, y)` to predictions minimizing a loss function; unsupervised learning discovers clusters or structure inside unlabeled data `X`.',
      keyTerms: [
        { term: 'Overfitting', meaning: 'Low training loss paired with high validation loss because the model memorized noise.' },
        { term: 'Precision', meaning: 'Fraction of positive predictions that were genuinely positive (`TP / (TP + FP)`).' },
        { term: 'Recall', meaning: 'Fraction of real positives successfully caught (`TP / (TP + FN)`).' },
        { term: 'Data Leakage', meaning: 'Unintended inclusion of future or test-set statistics during training or preprocessing.' },
      ],
      mechanics: [
        'Fit scalers, encoders, and imputers strictly on training folds, then apply (`transform`) those saved statistics to validation and test folds.',
        'Use stratified splits for imbalanced classes and chronological splits for time-series forecasting to prevent peeking into the future.',
      ],
      internalSteps: [
        'Split data into train, validation, and held-out test sets.',
        'Fit preprocessing + model parameters minimizing training loss.',
        'Tune thresholds and hyperparameters on validation set.',
        'Report final unbiased metrics once on the untouched test set.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les126-fit',
        kind: 'comparison',
        title: 'Underfit vs Balanced vs Overfit Decision Curves',
        caption: 'Compare training error, validation error, and model complexity.',
        explanation: 'Optimal complexity balances bias (underfitting) against variance (overfitting).',
        table: {
          headers: ['Regime', 'Train Loss', 'Validation Loss', 'Remediation'],
          rows: [
            ['Underfit (High Bias)', 'High', 'High', 'Richer features or higher capacity'],
            ['Balanced', 'Low', 'Low', 'Keep & monitor drift'],
            ['Overfit (High Variance)', 'Very Low', 'High', 'More data, regularization, early stopping'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Catching subtle preprocessing leakage',
        scenario: 'An engineer standardizes column `income` using the mean/std of the entire dataset before splitting train/test.',
        steps: [
          'Test-set distribution leaked into the training mean and standard deviation.',
          'Fix: split first, call `fit_transform` on train only, and `transform` on val/test.',
        ],
        conclusion: 'Encapsulate preprocessing inside a pipeline object so leakage becomes structurally impossible.',
      },
    ],
    codeExamples: [
      {
        title: 'Confusion matrix -> precision, recall, and F1 calculation',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const tp = 80; const fp = 20; const fn = 10; const tn = 890;
const accuracy = (tp + tn) / (tp + tn + fp + fn);
const precision = tp / (tp + fp);
const recall = tp / (tp + fn);
const f1 = (2 * precision * recall) / (precision + recall);
console.log(JSON.stringify({
  accuracy: Number(accuracy.toFixed(4)),
  precision: Number(precision.toFixed(4)),
  recall: Number(recall.toFixed(4)),
  f1: Number(f1.toFixed(4)),
}));`,
        explanation: [
          'Computes standard binary classification metrics showing how precision and recall expose trade-offs invisible in overall accuracy.',
        ],
        expectedOutput: `{"accuracy":0.97,"precision":0.8,"recall":0.8889,"f1":0.8421}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Drives churn modeling, fraud scoring, medical triage, spam filters, and offline ML quality gates.',
      realSystems: [
        { system: 'scikit-learn 1.10.0', howUsed: 'Canonical classical ML pipelines (`Pipeline`, `ColumnTransformer`, stratified CV) eliminating leakage.' },
        { system: 'MLflow 3.19.0', howUsed: 'Tracks experiment metrics, confusion matrices, data versions, and staged model promotion.' },
      ],
    },
    tradeoffs: {
      benefits: ['Simple metrics and clean splits expose real generalization before launch.'],
      costsAndLimits: ['Static test sets degrade once real user behavior drifts (data/concept drift).'],
      whenToUse: ['Every supervised classification, ranking, or regression task.'],
      whenNotToUse: ['Never optimize only accuracy on skewed rare-event datasets.'],
      alternatives: [
        { option: 'PR-AUC (Precision-Recall Area)', strengths: 'Threshold-free imbalanced quality', weaknesses: 'Less intuitive for stakeholders', bestFor: 'Fraud & anomaly ranking' },
      ],
    },
    commonMistakes: [
      { mistake: 'Shuffling time-series data randomly before splitting train and test.', whyItHappens: 'Default library call.', howToAvoid: 'Always split chronologically (`train < val < test`).' },
      { mistake: 'Repeatedly tuning hyperparameters directly against the final test set.', whyItHappens: 'Skipping validation fold.', howToAvoid: 'Reserve test set strictly for one final unbiased check.' },
    ],
    quiz: [
      { id: 'q1', question: 'Which metric matters most when missing a genuine fraud case is far worse than a manual review?', options: ['Accuracy', 'Recall', 'Training loss', 'Feature count'], correctIndex: 1, explanation: 'Recall measures how many true fraud cases the model catches. When a miss is costlier than a review, high recall matters more than raw accuracy on an imbalanced set.' },
      { id: 'q2', question: 'Why must feature scaling fit exclusively on the training split?', options: ['Scaling is only defined for image pixels', 'Prevents test-set distribution statistics from leaking into training', 'Gradient descent cannot use unscaled features', 'The test split must stay unsorted'], correctIndex: 1, explanation: 'Mean, variance, or other scaling statistics computed on the full dataset leak test distribution into training and inflate evaluation scores.' },
    ],
    exercises: [
      { id: 'ex-les126-1', title: 'Select metrics for 4 tasks', prompt: 'Pick precision vs recall priority for: (a) spam filter, (b) cancer screening, (c) fraud alert, (d) top-5 search results.', requirements: ['Justify error asymmetry.'], hints: ['Compare false positive vs false negative cost.'], evaluationCriteria: ['Sound cost reasoning'], solution: '(a) Precision (avoid hiding real email), (b) Recall (never miss disease), (c) High recall + calibrated precision (catch fraud without blocking everyone), (d) Precision@5 / NDCG.' },
    ],
    interviewConnection: {
      summary: 'Foundational ML interview screen across Google, Meta, Amazon, and Stripe.',
      qbankSubjects: ['ai-ml-systems'],
      commonPrompts: ['Explain precision vs recall with real examples.', 'List 3 ways data leakage happens silently.'],
      followUps: ['When does ROC-AUC look overly optimistic?', 'How do you detect production model drift?'],
    },
    furtherLearning: [{ title: 'Neural Networks, Transformers, Tokenization, Attention and Context Windows', reason: 'Move from classical ML into modern transformer foundations.', lessonId: 'LES-127' }],
    references: [
      { title: 'scikit-learn User Guide', url: 'https://scikit-learn.org/stable/user_guide.html', kind: 'doc', note: 'Pipelines, leakage prevention, and model evaluation.' },
      { title: 'Google Machine Learning Crash Course', url: 'https://developers.google.com/machine-learning/crash-course', kind: 'guide', note: 'Visual intuition for loss, overfitting, and metrics.' },
    ],
  },
  {
    id: 'LES-127',
    domainId: 'DOM-21',
    courseId: 'CRS-34',
    moduleId: 'MOD-34-01',
    lessonType: 'conceptual',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-012', 'LES-126'],
    relatedLessonIds: ['LES-126', 'LES-128'],
    prevLessonId: 'LES-126',
    nextLessonId: 'LES-128',
    tags: ['transformers', 'attention', 'tokenization', 'bpe', 'embeddings', 'llm', 'context-window'],
    title: 'Neural Networks, Transformers, Tokenization, Attention and Context Windows',
    summary: 'Trace how text becomes subword BPE token IDs, vector embeddings, and contextualized self-attention representations enabling autoregressive next-token prediction across bounded context windows.',
    outcomePreview: 'You will explain why LLMs struggle counting letters inside words, why full self-attention scales quadratically with sequence length, and compute cosine similarity between embeddings.',
    whyItMatters: 'Tokenization and quadratic attention directly govern LLM API billing, context truncation bugs, and latency blowups on long prompts.',
    learningObjectives: [
      'Trace BPE subword tokenization and explain why models miscount characters or struggle with odd formatting.',
      'Explain scaled dot-product self-attention `(Q, K, V)` intuition and why context length grows compute and memory.',
    ],
    prerequisiteReview: [
      { concept: 'GPUs & SIMD Matrix Math', recap: 'GPUs accelerate batched matrix multiplications powering transformer layers.', lessonId: 'LES-012' },
      { concept: 'Loss & Overfitting', recap: 'Transformers minimize next-token cross-entropy loss.', lessonId: 'LES-126' },
    ],
    coreExplanation: {
      intuition: 'Instead of reading letters strictly left-to-right with a fading memory like older RNNs, self-attention lets every token look directly at every prior token simultaneously and weight the most relevant context.',
      definition: 'A decoder-only transformer maps token IDs through embedding layers, stacks masked multi-head self-attention and feed-forward blocks with residual links, and outputs a probability distribution over the next token.',
      keyTerms: [
        { term: 'Tokenization', meaning: 'Splitting text into subword chunks (BPE/WordPiece/Unigram) mapped to integer IDs.' },
        { term: 'Transformer', meaning: 'Parallel sequence architecture built from self-attention, layer norm, residuals, and feed-forward blocks.' },
        { term: 'Self-Attention', meaning: 'Mechanism computing compatibility weights (`softmax(QK^T / sqrt(d_k))V`) between token pairs.' },
        { term: 'Embedding', meaning: 'Dense numeric vector encoding semantic/contextual meaning of a token or passage.' },
      ],
      mechanics: [
        'Byte Pair Encoding (BPE) merges frequent character/byte pairs; common words become 1 token while rare words or code split into multiple pieces.',
        'Standard self-attention scores every pair `(i, j)` in a prompt of length `N`, requiring `O(N^2)` attention matrix compute during prefill.',
        'Autoregressive generation emits one token per step, feeding each predicted token back as input until hitting a stop sequence or max token cap.',
      ],
      internalSteps: [
        'Tokenize raw prompt string into integer IDs.',
        'Look up token embeddings and inject positional info (for example RoPE).',
        'Run stacked causal self-attention + MLP blocks.',
        'Apply softmax over vocabulary logits and sample the next token.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les127-tx',
        kind: 'flowchart',
        title: 'Prompt -> Tokens -> Embeddings -> Attention -> Next Token',
        caption: 'End-to-end forward step inside a decoder-only language model.',
        explanation: 'Causal masking ensures token `i` attends only to tokens `<= i` during training and generation.',
        items: [
          { label: 'Raw Prompt' },
          { label: 'BPE Tokens', tone: 'accent' },
          { label: 'Embeddings + RoPE' },
          { label: 'Causal Self-Attention', tone: 'warn' },
          { label: 'Next Token Logits', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Why scaling by `sqrt(d_k)` matters',
        scenario: 'Dot products between high-dimensional Q and K grow large in variance.',
        steps: [
          'Large unscaled logits push softmax into flat saturation zones with near-zero gradients.',
          'Dividing by `sqrt(d_k)` keeps variance near 1 so learning stays stable.',
        ],
        conclusion: 'Simple scaling stabilizes gradient flow across deep transformer stacks.',
      },
    ],
    codeExamples: [
      {
        title: 'Cosine similarity comparing 3 normalized text embeddings',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function cosine(a, b) {
  const dot = a.reduce((s, v, i) => s + v * b[i], 0);
  const na = Math.sqrt(a.reduce((s, v) => s + v * v, 0));
  const nb = Math.sqrt(b.reduce((s, v) => s + v * v, 0));
  return Number((dot / (na * nb)).toFixed(4));
}
const db = [0.9, 0.4, 0.1];
const sql = [0.85, 0.5, 0.08];
const pizza = [0.05, 0.1, 0.99];
console.log(JSON.stringify({ db_sql: cosine(db, sql), db_pizza: cosine(db, pizza) }));`,
        explanation: [
          'Demonstrates how geometrically closer semantic embeddings score near 1.0 while unrelated concepts score near 0.',
        ],
        expectedOutput: `{"db_sql":0.9934,"db_pizza":0.1866}`,
        executionVerified: true,
        complexity: { time: 'O(d)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Foundation behind coding assistants, search rerankers, summarization, and multimodal models.',
      realSystems: [
        { system: 'PyTorch 2.16.0', howUsed: 'Primary framework powering transformer training, FlashAttention kernels, and autograd.' },
        { system: 'Hugging Face Tokenizers', howUsed: 'Fast Rust-backed BPE, WordPiece, and SentencePiece tokenization pipelines.' },
      ],
    },
    tradeoffs: {
      benefits: ['Parallel training across GPUs and strong long-range context capture.'],
      costsAndLimits: ['Quadratic prefill attention and linear KV-cache growth make very long prompts expensive.'],
      whenToUse: ['Language understanding, code generation, structured extraction, and semantic representations.'],
      whenNotToUse: ['Deterministic arithmetic, exact SQL filtering, or simple tabular regression better served by GBDTs.'],
      alternatives: [
        { option: 'XGBoost / LightGBM', strengths: 'Faster, cheaper, sharper on tabular rows', weaknesses: 'Not designed for free-form text', bestFor: 'Fraud & churn scoring' },
      ],
    },
    commonMistakes: [
      { mistake: 'Assuming 1 token equals 1 word when budgeting context windows.', whyItHappens: 'Approximation error.', howToAvoid: 'English averages ~0.75 words per token; code and non-Latin text often split into far more tokens.' },
      { mistake: 'Expecting LLMs to count letters inside unseen tokens accurately.', whyItHappens: 'Models see token IDs, not characters.', howToAvoid: 'Run deterministic code tools for counting or arithmetic.' },
    ],
    quiz: [
      { id: 'q1', question: 'Why do LLMs sometimes miscount characters like the letters in "strawberry"?', options: ['The model has no access to a GPU', 'BPE tokenizers feed subword integer IDs instead of individual characters', 'Softmax cannot represent letters', 'The prompt is shorter than the context window'], correctIndex: 1, explanation: 'Byte-pair encoding groups characters into subword tokens. The model sees token IDs, not a guaranteed character-by-character view, so letter counts can be wrong.' },
      { id: 'q2', question: 'What is the purpose of dividing `QK^T` by `sqrt(d_k)`?', options: ['Shrink vocabulary', 'Keep dot-product variance near 1 to prevent softmax gradient saturation', 'Skip decoding', 'Encrypt weights'], correctIndex: 1, explanation: 'Prevents vanishing gradients through flat softmax tails.' },
    ],
    exercises: [
      { id: 'ex-les127-1', title: 'Estimate prompt token cost', prompt: 'Compare rough token counts for 300 words, 3,000 words, and 30,000 words using ~1.33 tokens/word.', requirements: ['Show rough token sums.'], hints: ['Multiply word count by 4/3.'], evaluationCriteria: ['Accurate order of magnitude'], solution: '300 words ~ 400 tokens; 3,000 words ~ 4,000 tokens; 30,000 words ~ 40,000 tokens (verify exactly with model tokenizer).' },
    ],
    interviewConnection: {
      summary: 'High-frequency AI engineering screen testing transformer intuition.',
      qbankSubjects: ['ai-ml-systems'],
      commonPrompts: ['Why do LLMs slow down on very long contexts?', 'Walk through scaled dot-product self-attention.'],
      followUps: ['How does FlashAttention cut HBM traffic?', 'What does RoPE solve?'],
    },
    furtherLearning: [{ title: 'GPU Serving, KV Cache, Continuous Batching, Quantization and Routing', reason: 'Learn production LLM memory and latency engineering.', lessonId: 'LES-128' }],
    references: [
      { title: 'Attention Is All You Need (Vaswani et al.)', url: 'https://arxiv.org/abs/1706.03762', kind: 'paper', note: 'Original Transformer architecture paper.' },
      { title: 'PyTorch 2.16 Documentation', url: 'https://pytorch.org/docs/stable/index.html', kind: 'doc', note: 'Tensors, autograd, and transformer modules.' },
    ],
  },
];
