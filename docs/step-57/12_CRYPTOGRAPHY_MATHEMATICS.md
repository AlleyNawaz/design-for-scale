# Step 57 Cryptography Mathematics

## Teaching scope

Module 18 builds on LES-114 and existing cybersecurity content. It teaches mathematical security assumptions, modular arithmetic, prime properties, finite groups, finite fields, discrete logarithms, RSA mathematics, Diffie-Hellman key exchange, elliptic curve fundamentals, hash functions, collision resistance, digital signatures, randomness, entropy, attack probability, and computational security.

The route teaches the mathematics. It does not present a production cryptographic library.

## Teaching RSA

Public teaching values: `p = 61`, `q = 53`, `n = 3233`, `phi = 3120`, `e = 17`, `d = 2753`.

Verified example: message `65` encrypts to `2790` and decrypts to `65`.

These primes are public and tiny. Textbook RSA with these keys is not secure and is not a protocol.

## Teaching Diffie-Hellman

Public teaching values: `p = 23`, `g = 5`, private exponents `6` and `15`.

Verified example: `A = 8`, `B = 19`, shared secret `2`.

Unauthenticated Diffie-Hellman is vulnerable to a person-in-the-middle. Production key exchange needs reviewed groups and authentication.

## Other connections

A 64-bit digest does not give 64 bits of collision resistance. The birthday bound puts ideal collision cost near `2^(n/2)`.

Secret entropy depends on the generation process. Length alone is not entropy.

LES-114 remains the applied cryptography lesson.
