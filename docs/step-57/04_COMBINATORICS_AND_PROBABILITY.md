# Step 57 Combinatorics and Probability

## Combinatorics

Module 5 teaches the addition and multiplication principles, factorials, permutations, combinations, repetition, arrangements, binomial coefficients, Pascal's triangle, the binomial theorem, inclusion-exclusion, the pigeonhole principle, counting sequences, counting paths, counting subsets, and combinatorial identities.

Engineering connections include password search spaces, algorithm analysis, hash collisions, scheduling, query combinations, graph problems, and test-case generation.

Verified examples:

- `C(10,3) = 120`.
- `P(10,3) = 720`.
- A 4-digit PIN with repetition has `10000` possibilities.
- A length-6 password over a 26-letter alphabet with repetition has `26^6 = 308915776` possibilities.

The combinatorics laboratory bounds `n` at 20 for combinations and permutations, and bounds alphabet size and length for password spaces.

## Discrete probability

Module 6 teaches sample spaces, events, conditional probability, independent events, Bayes' theorem, random variables, discrete distributions, expected value, variance, standard deviation, Bernoulli, binomial, geometric, and Poisson distributions, collision probability, the birthday paradox, and randomized algorithms.

A probability is a model result. A sample frequency can approach that result. The sample is not the probability.

Verified examples:

- One favorable outcome out of 6 equally likely outcomes is `0.166667` when printed to 6 decimals.
- For 23 people and 365 days, the independent uniform birthday model gives about `0.507297`.
- If the prior is `0.01`, the likelihood is `0.99`, and the false-positive rate is `0.05`, the posterior is about `0.166667`.
- Bayes with evidence probability 0 is rejected.

Independent recalculation in this step matched those values.

LES-021 and LES-023 remain the published counting and probability lessons.
