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
    objectives: [`Explain ${title} clearly with examples.`, 'Identify key failure modes and engineering trade-offs.'],
    explanation,
    formula,
    misconception,
    tradeoff,
    exercise: { prompt: exPrompt, solution: exSol },
    quiz: {
      question: `What is the central principle of ${title}?`,
      options: [explanation[0], 'Skip validation sets entirely', 'Ignore latency and cost budgets', 'Disable logging'],
      correctIndex: 0,
      explanation: explanation[0],
    },
    interviewPrompt: `Explain ${title}, when to use it, and its main failure mode.`,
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

export const AI_COURSES_PART1: AiCourse[] = [
  mkCourse(1, 'Level 1: Foundations', 'Artificial Intelligence Foundations', 'Beginner', 4, 'Symbolic AI, rule systems, search, planning, ML, deep learning, generative AI, narrow vs general intelligence, risks, and responsible development.', ['CRS-01'], ['LES-126'], ['NIST AI RMF'], 'Separates AI terminology cleanly from hype.', [
    makeLesson('ai-01-01', 'AI, ML, Deep Learning and Generative AI', 35, 'Distinguish symbolic rules and planning from statistical learning, deep neural networks, and generative models.', 'Misnaming rule engines as ML wastes engineering effort.', ['AI encompasses symbolic rules, graph search, planning, and statistical learning.', 'ML learns parameters from data; deep learning stacks neural layers; generative AI samples new content distributions.'], undefined, 'Assuming every AI system requires neural networks.', 'Rules offer exact auditability; ML adapts to messy perceptual inputs.', 'Name one AI system that does not use ML.', 'A* route pathfinding or deterministic tax rule engines.', 'NIST AI RMF', 'https://www.nist.gov/itl/ai-risk-management-framework'),
  ]),
  mkCourse(2, 'Level 1: Foundations', 'Mathematics for Machine Learning', 'Intermediate', 8, 'Applied linear algebra (vectors, matrices, eigenvalues, SVD, PCA), calculus (partial derivatives, chain rule, Jacobians, Hessians), probability (Bayes, MLE), statistics, and optimization.', ['CRS-04', 'CRS-05'], ['LES-023', 'LES-126'], ['Applied Linear Algebra & Calculus'], 'Teaches math explicitly inside ML workflows rather than duplicating discrete math.', [
    makeLesson('ai-02-01', 'Vectors, Matrices, Eigenvalues, SVD and PCA', 45, 'Matrix multiplication, dot products, norms, projections, and dimensionality reduction.', 'Embeddings, attention, and PCA rely directly on linear algebra.', ['Dot product measures directional alignment; matrix multiplication transforms feature batches in parallel.', 'SVD factorizes any matrix `A = U Sigma V^T` revealing principal variance axes for PCA.'], 'a . b = sum(a_i * b_i);  A = U * Sigma * V^T', 'Confusing element-wise Hadamard multiply with matrix multiplication.', 'PCA shrinks dimensions cleanly while discarding low-variance directions.', 'Compute dot([1,2,3],[4,5,6]).', '4 + 10 + 18 = 32.', 'NumPy Linear Algebra', 'https://numpy.org/doc/stable/reference/routines.linalg.html'),
    makeLesson('ai-02-02', 'Gradients, Bayes Theorem, MLE and Optimization', 45, 'Partial derivatives, chain rule, Bayes posterior updates, confidence intervals, and SGD/Adam.', 'Every neural network updates weights using chain-rule gradients.', ['Gradient points steepest uphill; subtracting `lr * grad` steps downhill toward lower loss.', 'Bayes updates prior belief with likelihood: ignore low base rates and false positives overwhelm alerts.'], 'w_new = w - lr * dL/dw;  P(A|B) = P(B|A)P(A)/P(B)', 'Choosing learning rate 10x too large causes oscillating/diverging loss.', 'Adam converges rapidly with extra per-parameter momentum/variance memory.', 'Compute posterior when prior=1%, sens=99%, FPR=5%.', '(0.01*0.99)/(0.01*0.99+0.99*0.05) = 16.67%.', 'SciPy Optimize', 'https://docs.scipy.org/doc/scipy/reference/optimize.html'),
  ]),
  mkCourse(3, 'Level 1: Foundations', 'Python for AI and Machine Learning', 'Beginner', 6, 'Python functions, typing, testing, virtualenvs, NumPy vectorization, pandas, Matplotlib, SciPy, scikit-learn 1.10.0, profiling, and async basics.', ['CRS-03'], ['LES-126'], ['Python', 'NumPy', 'scikit-learn 1.10.0'], 'Focuses on vectorized numerical AI idioms rather than general intro syntax.', [
    makeLesson('ai-03-01', 'Vectorization with NumPy and Reproducible Projects', 40, 'Replace slow Python loops with contiguous C/BLAS array operations and pinned environments.', 'Pure Python loops run 50x-100x slower on tensor math than NumPy broadcasting.', ['Vectorized NumPy delegates tight loops to SIMD/BLAS native routines over contiguous typed memory.', 'Pin dependencies and seed RNGs (`np.random.default_rng(42)`) for reproducible experiments.'], undefined, 'Iterating row-by-row with pandas `iterrows()` on millions of records.', 'Vectorization multiplies speed while demanding larger temporary array RAM.', 'Why prefer `np.dot(a, b)` over a Python `for` loop?', 'Avoids per-element interpreter boxing overhead and uses SIMD instructions.', 'NumPy User Guide', 'https://numpy.org/doc/stable/user/index.html'),
  ]),
  mkCourse(4, 'Level 1: Foundations', 'Data Preparation and Feature Engineering for ML', 'Intermediate', 5, 'Cleaning, missing values, outliers, encoding, scaling, datetime/text features, dimensionality reduction, train/test splitting, pipelines, and leakage prevention.', ['AI-03'], ['LES-126'], ['scikit-learn 1.10.0'], 'Focuses strictly on ML features rather than ETL warehousing (Step 16).', [
    makeLesson('ai-04-01', 'Scaling, Encoding and Eliminating Data Leakage', 40, 'Fit preprocessing strictly on training splits using ColumnTransformer pipelines.', 'Data leakage inflates offline metrics while collapsing live production accuracy.', ['Standardization `(x - mean) / std` helps linear/SVM/neural models; tree models are mostly monotonic-scale invariant.', 'Target leakage occurs when training features encode future outcomes unavailable at inference time.'], 'z = (x - mu_train) / sigma_train', 'Calling `scaler.fit_transform(X_all)` before `train_test_split`.', 'One-hot encoding prevents fake ordinal rankings at higher column dimensionality.', 'Fix preprocessing leakage in cross-validation.', 'Place imputer/scaler inside `sklearn.pipeline.Pipeline` so each fold fits only its own train slice.', 'scikit-learn Pipelines', 'https://scikit-learn.org/stable/modules/compose.html'),
  ]),
  mkCourse(5, 'Level 2: Classical ML', 'Supervised Machine Learning', 'Intermediate', 7, 'Linear/polynomial/logistic regression, kNN, decision trees, random forests, gradient boosting (XGBoost, LightGBM, CatBoost), SVMs, Naive Bayes, and bias-variance.', ['AI-02', 'AI-04'], ['LES-126'], ['scikit-learn 1.10.0'], 'Covers full intuition, math, strengths, and failure modes across classical algorithms.', [
    makeLesson('ai-05-01', 'Linear, Logistic Regression, Trees and Gradient Boosting', 45, 'Compare parametric linear boundaries against axis-aligned tree ensembles and SVMs.', 'GBDTs routinely outperform deep neural nets on structured tabular business data.', ['Logistic regression maps linear logits through sigmoid into calibrated binary probabilities.', 'Gradient boosting builds trees sequentially, each fitting residual errors of the prior ensemble.'], 'p = 1 / (1 + exp(-(w.x + b)))', 'Reaching for LLMs on clean 20-column numeric tabular CSVs.', 'Linear models interpret easily; boosted trees capture rich nonlinear interactions with stronger tuning needs.', 'When prefer Logistic Regression over XGBoost?', 'When small sample size, strict linear auditability, or ultra-low-latency scoring dominates.', 'scikit-learn Supervised', 'https://scikit-learn.org/stable/supervised_learning.html'),
  ]),
  mkCourse(6, 'Level 2: Classical ML', 'Unsupervised and Semi-Supervised Learning', 'Intermediate', 5, 'K-means, hierarchical clustering, DBSCAN, GMMs, PCA, t-SNE, UMAP, Isolation Forest, One-Class SVM, silhouette scoring, and anomaly detection.', ['AI-02', 'AI-04'], ['LES-126'], ['scikit-learn 1.10.0'], 'Focuses on unlabeled discovery and visualization trade-offs.', [
    makeLesson('ai-06-01', 'Clustering, Dimensionality Reduction and Anomaly Detection', 40, 'Select between centroid K-means, density DBSCAN, and PCA vs UMAP/t-SNE.', 't-SNE/UMAP global distances mislead if treated like linear PCA projections.', ['K-means assumes spherical equal-size clusters; DBSCAN discovers arbitrary shapes and labels noise outliers.', 'Isolation Forest isolates anomalies in fewer random tree splits than dense normal samples.'], undefined, 'Using t-SNE coordinates directly as production linear features.', 'DBSCAN handles noise without guessing k, yet struggles with varying cluster densities.', 'How do you choose k for K-means?', 'Inspect elbow inertia plus silhouette score combined with business segment interpretability.', 'scikit-learn Clustering', 'https://scikit-learn.org/stable/modules/clustering.html'),
  ]),
  mkCourse(7, 'Level 2: Classical ML', 'Model Training, Evaluation and Selection', 'Intermediate', 6, 'Train/val/test, stratified & time-series CV, grid/random/Bayesian tuning, confusion matrix, precision/recall/F1, ROC/PR-AUC, MAE/MSE/RMSE/R^2, calibration, and error analysis.', ['AI-05'], ['LES-126'], ['scikit-learn 1.10.0'], 'Deep evaluation suite expanding LES-126 intro.', [
    makeLesson('ai-07-01', 'Cross-Validation, Thresholds, ROC vs PR-AUC and Calibration', 40, 'Choose error metrics matching true business cost asymmetries and imbalanced classes.', 'Default threshold 0.5 is almost never optimal for rare fraud or churn.', ['PR-AUC exposes minority-class precision drops masked by massive true negatives in ROC curves.', 'Use probability calibration (Platt/isotonic) when downstream expected-value math multiplies `p * dollar_cost`.'], 'F1 = 2 * (P * R) / (P + R)', 'Comparing models purely by accuracy on a 99/1 imbalanced dataset.', 'Raising threshold lifts precision while cutting recall.', 'Why use time-series CV for forecasting?', 'Prevents future rows from leaking into training folds.', 'scikit-learn Metrics', 'https://scikit-learn.org/stable/modules/model_evaluation.html'),
  ]),
  mkCourse(8, 'Level 2: Classical ML', 'Ensemble Learning and Advanced Classical ML', 'Advanced', 5, 'Bagging, boosting, stacking, voting, XGBoost/LightGBM/CatBoost, permutation importance, partial dependence, SHAP explainability, cost-sensitive learning.', ['AI-05', 'AI-07'], ['LES-126'], ['SHAP', 'XGBoost', 'LightGBM'], 'Focuses on variance vs bias reduction and explainable feature attribution.', [
    makeLesson('ai-08-01', 'Bagging vs Boosting and SHAP Explainability', 40, 'Contrast parallel variance-reducing Random Forests against sequential bias-reducing GBDTs.', 'Regulated finance and healthcare require explainable individual predictions.', ['Bagging trains independent deep trees on bootstrapped subsets and averages away variance.', 'Boosting adds shallow weak trees sequentially to correct prior residual errors; SHAP decomposes predictions additively.'], undefined, 'Treating correlated tree split-count importance as causal truth.', 'Boosting hits stronger accuracy yet overfits noisy labels more readily than bagging.', 'Explain bagging vs boosting in one sentence.', 'Bagging averages independent trees in parallel to cut variance; boosting trains sequential trees on prior errors to cut bias.', 'SHAP Documentation', 'https://shap.readthedocs.io/'),
  ]),
  mkCourse(9, 'Level 3: Deep Learning', 'Deep Learning Fundamentals', 'Intermediate', 7, 'Artificial neurons, forward pass, activations (Sigmoid/Tanh/ReLU/Leaky/GELU/Softmax), backpropagation, autograd, vanishing/exploding gradients, dropout, BatchNorm/LayerNorm, early stopping.', ['AI-02', 'AI-05'], ['LES-127'], ['Backpropagation'], 'Builds neural nets from scratch before frameworks.', [
    makeLesson('ai-09-01', 'Forward Pass, Activations and Backpropagation Math', 45, 'Trace chain-rule gradient flow through computational graphs and fix unstable gradients.', 'Understanding backprop prevents blind debugging of NaN losses.', ['Nonlinear activations prevent deep stacks collapsing into a single linear matrix.', 'LayerNorm stabilizes transformers independently of batch size; clipping curbs exploding gradients.'], 'dL/dw_1 = (dL/dy) * (dy/dh) * (dh/dw_1)', 'Using sigmoid in deep hidden layers where saturated tails crush gradients to zero.', 'ReLU is fast and sparse; GELU offers smoother derivatives favored in modern LLMs.', 'Why add residual skip connections?', 'Creates direct identity gradient highways enabling very deep networks to train cleanly.', 'CS231n Backprop Notes', 'https://cs231n.github.io/optimization-2/'),
  ]),
  mkCourse(10, 'Level 3: Deep Learning', 'PyTorch and Deep Learning Engineering', 'Intermediate', 7, 'PyTorch 2.16.0 tensors, broadcasting, CPU/GPU placement, autograd, `nn.Module`, `DataLoader`, training/eval loops, checkpoints, AMP mixed precision, profiling.', ['AI-09'], ['LES-127'], ['PyTorch 2.16.0'], 'Uses verified late-2026 PyTorch 2.16.0 release conventions.', [
    makeLesson('ai-10-01', 'PyTorch 2.16 Tensors, Autograd and Training Loops', 45, 'Write leak-free training/validation loops with `torch.no_grad()`, `zero_grad()`, checkpoints, and BF16 AMP.', 'Forgetting `optimizer.zero_grad()` silently accumulates gradients across batches.', ['Always call `model.train()` for training and `model.eval()` + `torch.inference_mode()` during evaluation.', 'Automatic mixed precision (BF16/FP16) accelerates tensor cores while cutting activation memory sharply.'], undefined, 'Forgetting `model.eval()` leaves dropout active during inference.', 'Eager mode simplifies debugging; `torch.compile` fuses kernels for faster steady-state throughput.', 'Why prefer BF16 over FP16 on modern GPUs?', 'BF16 preserves FP32 exponent dynamic range, drastically reducing overflow/GradScaler instability.', 'PyTorch 2.16 Docs', 'https://pytorch.org/docs/stable/index.html'),
  ]),
  mkCourse(11, 'Level 4: Specialized AI', 'Convolutional Neural Networks and Computer Vision', 'Advanced', 6, 'Pixels/channels, convolution kernels, stride/padding/pooling, receptive fields, LeNet/AlexNet/VGG/ResNet/EfficientNet/YOLO/ViT, transfer learning, detection, segmentation.', ['AI-10'], ['LES-127'], ['ResNet', 'ViT', 'YOLO'], 'Compares vision architectures meaningfully rather than listing acronyms.', [
    makeLesson('ai-11-01', 'Convolutions, ResNets, Detection and Vision Transformers', 40, 'Understand translation-equivariant CNN filters vs global patch-based ViT attention.', 'Transfer learning from pretrained backbones cuts required labeled images 100x.', ['ResNet residual skips unlock deep feature hierarchies without degradation.', 'ViT splits images into fixed patches projected as token embeddings processed by transformer self-attention.'], undefined, 'Training a giant vision model from scratch on 500 labeled photos.', 'CNNs offer strong small-data inductive bias; ViTs excel at massive pretraining scale.', 'Compare semantic vs instance segmentation.', 'Semantic labels each pixel by class; instance also separates distinct objects of the same class.', 'PyTorch Vision Docs', 'https://pytorch.org/vision/stable/index.html'),
  ]),
  mkCourse(12, 'Level 4: Specialized AI', 'Natural Language Processing', 'Intermediate', 5, 'Bag of Words, TF-IDF, Word2Vec/GloVe/FastText, RNN/LSTM/GRU, text classification, NER, sentiment, summarization, translation, and NLP evaluation.', ['AI-09', 'SIR-02'], ['LES-124', 'LES-127'], ['Word2Vec', 'FastText'], 'Connects cleanly to Step 17 search without duplicating BM25.', [
    makeLesson('ai-12-01', 'Classical NLP to Dense Word Embeddings', 35, 'Trace sparse bag-of-words vectors through Word2Vec and subword FastText embeddings.', 'Static embeddings lack context ("bank" of river vs money).', ['TF-IDF counts sparse tokens; Word2Vec maps words appearing in similar contexts to nearby dense vectors.', 'FastText handles out-of-vocabulary typos using character n-gram sums.'], undefined, 'Assuming one static word vector resolves polysemy.', 'Classical linear TF-IDF baselines run 100x cheaper than LLMs for simple classification.', 'Why did contextual transformers replace static Word2Vec?', 'Dynamic self-attention generates context-specific representations per sentence occurrence.', 'Hugging Face NLP Course', 'https://huggingface.co/learn/nlp-course/'),
  ]),
  mkCourse(13, 'Level 4: Specialized AI', 'Sequence Models and Attention', 'Advanced', 5, 'RNN hidden states, BPTT vanishing gradients, LSTM/GRU gating, encoder-decoder seq2seq, additive/multiplicative attention, self/cross-attention, transition to transformers.', ['AI-10', 'AI-12'], ['LES-127'], ['Seq2Seq', 'Attention'], 'Bridges sequential recurrence smoothly to parallel transformers.', [
    makeLesson('ai-13-01', 'RNNs, LSTMs, Bottlenecks and Birth of Attention', 40, 'Why fixed-size seq2seq context vectors broke on long paragraphs and how attention solved it.', 'Shows mathematically why attention unlocks long-range parallel training.', ['LSTM gates (forget, input, output) preserve additive cell-state memory across steps.', 'Attention removes the single-vector encoder bottleneck by dynamically scoring every encoder position.'], undefined, 'Thinking LSTMs process tokens in parallel like transformers.', 'RNNs use O(1) inference state memory; transformers parallelize training far better.', 'Why did transformers beat RNNs for billion-token pretraining?', 'Self-attention removes sequential step-by-step recurrence dependencies during training.', 'Bahdanau Attention Paper', 'https://arxiv.org/abs/1409.0473'),
  ]),
  mkCourse(14, 'Level 4: Specialized AI', 'Recommendation Systems', 'Advanced', 5, 'Explicit/implicit feedback, content vs collaborative filtering, SVD/ALS matrix factorization, two-tower candidate generation, ranking, cold-start, popularity bias, feedback loops.', ['AI-02', 'AI-07'], ['LES-126'], ['Two-Tower Retrieval'], 'Practical multi-stage retrieval + ranking architecture.', [
    makeLesson('ai-14-01', 'Candidate Generation, Matrix Factorization and Cold-Start', 40, 'Combine fast item/two-tower retrieval with rich feature ranking and diversity controls.', 'Naive popularity models starve new creators and cause filter bubbles.', ['Two-tower networks embed users and items into a shared space queried via ANN vector search.', 'Handle cold-start items using content metadata embeddings, exploration bandits, or trending regional cohorts.'], undefined, 'Evaluating recommendations solely on offline RMSE without online diversity/retention checks.', 'Implicit clicks scale vastly further than explicit star ratings yet include noisy negative bias.', 'How do you fix cold-start for brand-new users?', 'Blend onboarding topic picks with popularity-normalized regional baselines until interaction history forms.', 'Google RecSys Course', 'https://developers.google.com/machine-learning/recommendation'),
  ]),
  mkCourse(15, 'Level 4: Specialized AI', 'Reinforcement Learning', 'Advanced', 5, 'MDPs, states/actions/rewards, Bellman equations, exploration vs exploitation, TD, Q-learning, SARSA, DQN, policy gradients, Actor-Critic, PPO, reward hacking.', ['AI-02', 'AI-09'], ['LES-126'], ['MDPs', 'PPO'], 'Clearly states RL is NOT required for standard tool-calling LLM agents.', [
    makeLesson('ai-15-01', 'MDPs, Q-Learning, PPO and Reward Hacking', 40, 'Understand delayed credit assignment, value iteration, and proxy-reward gaming.', 'Reward hacking explains both RL failures and RLHF sycophancy.', ['Discount factor gamma balances immediate rewards against future cumulative returns.', 'PPO clips policy-ratio updates to stop destructive collapse during training.'], 'Q(s,a) <- Q(s,a) + alpha * (r + gamma * max_a Q(s\',a\') - Q(s,a))', 'Assuming every workflow AI agent needs RL training.', 'RL solves sequential control problems with verifiable simulators yet is sample-inefficient and brittle.', 'What is reward hacking?', 'Optimizing an imperfect proxy metric literally while failing the human designer intent.', 'OpenAI Spinning Up RL', 'https://spinningup.openai.com/'),
  ]),
  mkCourse(16, 'Level 5: LLMs & GenAI', 'Generative AI Fundamentals', 'Intermediate', 5, 'Discriminative vs generative models, latent spaces, autoregressive models, VAEs, GANs, diffusion models, foundation models, hallucinations, and evaluation limits.', ['AI-09', 'AI-11'], ['LES-127'], ['Diffusion', 'VAE', 'GAN'], 'Contrasts all major generative model families honestly.', [
    makeLesson('ai-16-01', 'Autoregressive, VAE, GAN and Diffusion Models', 40, 'Compare likelihood-based token prediction, adversarial games, and iterative denoising.', 'Each generative family trades sample quality, diversity, and inference speed differently.', ['VAEs optimize smooth latent spaces; GANs sharpen samples at instability/mode-collapse cost.', 'Diffusion learns to reverse progressive Gaussian noise across denoising steps for crisp images/video.'], undefined, 'Assuming fluent generated text equals factually verified truth.', 'Iterative diffusion yields rich fidelity at higher sampling latency than single-pass generators.', 'Compare discriminative P(y|x) vs generative P(x).', 'Discriminative draws decision boundaries; generative models the underlying data distribution to sample new examples.', 'DDPM Diffusion Paper', 'https://arxiv.org/abs/2006.11239'),
  ]),
  mkCourse(17, 'Level 5: LLMs & GenAI', 'Transformers and Modern Language Model Architecture', 'Expert', 8, 'Q/K/V projections, scaled dot-product multi-head attention, causal masks, RoPE, MoE, MQA/GQA, KV cache, sliding-window attention, and BERT/GPT/T5 families.', ['AI-13', 'AI-16'], ['LES-127', 'LES-128'], ['Attention', 'RoPE', 'GQA', 'MoE'], 'Flagship mathematical and architectural deep dive.', [
    makeLesson('ai-17-01', 'Scaled Dot-Product, Multi-Head Attention and RoPE', 50, 'Derive Q/K/V matrices, scaling by sqrt(d_k), causal masks, and rotary positional embeddings.', 'Explains exact matrix shapes and why RoPE generalizes relative positions.', ['Multiple heads attend jointly to syntax, coreference, and facts in parallel subspaces.', 'Causal triangular masks fill future scores with `-inf` prior to softmax during autoregressive training.'], 'Attn(Q,K,V) = softmax((Q K^T) / sqrt(d_k) + M) * V', 'Omitting the `sqrt(d_k)` divisor pushes softmax into flat zero-gradient tails.', 'Full attention scales O(N^2); sliding-window or FlashAttention slashes memory traffic.', 'Why do modern LLMs prefer GQA over classic MHA?', 'Sharing K/V heads across grouped query heads slashes KV-cache VRAM drastically with minimal quality loss.', 'Attention Is All You Need', 'https://arxiv.org/abs/1706.03762'),
    makeLesson('ai-17-02', 'Mixture of Experts (MoE) and Long-Context Scaling', 45, 'Sparse expert routing activates a fraction of total params per token.', 'Separates total stored VRAM footprint from per-token FLOP compute.', ['A lightweight router sends each token to top-k specialized FFN experts.', 'Total weights still reside in VRAM while active compute drops steeply.'], undefined, 'Assuming a 8x7B MoE model uses only 7B VRAM.', 'MoE lifts capacity and tokens/sec at the cost of load-balancing complexity and all-to-all GPU communication.', 'Why does MoE still require huge VRAM?', 'All experts must remain loaded in memory to route arbitrary tokens without disk swaps.', 'Switch Transformers Paper', 'https://arxiv.org/abs/2101.03961'),
  ]),
  mkCourse(18, 'Level 5: LLMs & GenAI', 'Tokenization and Language Model Data Engineering', 'Intermediate', 5, 'BPE, WordPiece, Unigram, SentencePiece, byte-level tokens, special tokens, multilingual token tax, deduplication, contamination checks, and dataset versioning.', ['AI-17'], ['LES-127'], ['BPE', 'SentencePiece'], 'Builds tokenizer intuition directly linked to billing and quality.', [
    makeLesson('ai-18-01', 'BPE, Contamination and Training Corpus Quality', 40, 'Inspect how subword merges affect code, numbers, and multilingual token efficiency.', 'Non-Latin languages often consume 2x-4x more tokens per sentence than English.', ['BPE iteratively merges the most frequent adjacent byte/char pairs until hitting target vocab size.', 'Exact and fuzzy MinHash deduplication prevents models from memorizing repeated boilerplate.'], undefined, 'Benchmarking a model without checking train/eval data contamination.', 'Larger vocab shrinks sequence lengths while enlarging embedding/output projection matrices.', 'Why do LLMs split rare words or typos weirdly?', 'Unseen strings fall back to shorter subwords or raw UTF-8 byte tokens.', 'Hugging Face Tokenizers', 'https://huggingface.co/docs/tokenizers/'),
  ]),
];
