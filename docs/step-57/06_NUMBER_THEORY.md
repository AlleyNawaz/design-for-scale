# Step 57 Number Theory

## Teaching scope

Module 9 teaches integers, divisibility, primes, prime factorization, gcd, lcm, the Euclidean algorithm, modular arithmetic, congruences, modular inverses, Fermat's little theorem, Euler's totient, the Chinese remainder theorem, multiplicative groups, and primitive roots.

Engineering connections include cryptography, hashing, distributed identifiers, checksums, and computational security. Teaching moduli are classroom values.

## Laboratories

- The modular calculator computes modular sums, products, and inverses. An inverse exists only when the gcd is 1. Division by a non-positive modulus is rejected.
- The factorization laboratory uses trial division for integers from 2 to 1000000.
- The Euclidean laboratory prints the remainder steps.

Verified examples:

- `gcd(48, 18) = 6`.
- Euclid on 48 and 18 ends at 6.
- `84 = 2 * 2 * 3 * 7`.
- `(7 * 15) mod 26 = 1`, so the inverse of 7 modulo 26 is 15.
- 6 has no inverse modulo 26 because `gcd(6, 26) = 2`.

Independent recalculation in this step matched the gcd and inverse values.

LES-021 already introduces modular arithmetic. LES-114 remains the applied cryptography lesson.
