# Randomized Algorithms

`LES-023` covers probability. `LES-034` covers randomized structures.

## Engines

- Mulberry32 seed generator
- Randomized quicksort with a documented seed
- Reservoir sampling with a documented seed
- Seeded array generation for the sorting laboratory

The same seed repeats the same pivot sequence or sample. Randomized quicksort still returns a sorted array.

## Laboratory behavior

Lab G lets a learner change the seed, inspect the sorted output, pivot sequence, and reservoir sample, and reset to seed 7.

## Course notes

The module separates Las Vegas algorithms, which are always correct and vary in runtime, from Monte Carlo algorithms, which can be wrong with a stated probability. Expected runtime averages over the random choices. A published teaching seed is not a secret.

## Limits

The simulator uses a documented educational generator. It is not a cryptographic random source.
