# Step 57 Information and Coding Theory

## Information theory

Module 16 teaches information, uncertainty, entropy, Shannon entropy, conditional entropy, joint entropy, mutual information, information gain, redundancy, data compression, prefix codes, Huffman coding, source coding, channel capacity, error detection, error correction, and noisy channels.

Engineering connections include compression, communication protocols, machine learning, storage, and networking.

Verified examples:

- A fair coin has entropy `1.000000` bit.
- Probabilities `0.9` and `0.1` have entropy about `0.468996`.
- Probabilities that do not sum to 1 are rejected.
- Huffman codes for `a:5, b:2, c:1, d:1` are `b=00`, `c=010`, `d=011`, `a=1`.

Entropy from stated probabilities is a property of that distribution. It is not a measured file size unless a corpus was measured.

## Coding theory

Module 17 teaches error detection, error correction, Hamming distance, Hamming weight, parity bits, Hamming codes, linear block codes, generator matrices, parity-check matrices, cyclic redundancy checks, Reed-Solomon concepts, burst errors, code distance, and redundancy trade-offs.

A code with minimum distance `d` detects `d-1` errors and corrects `floor((d-1)/2)` errors. A CRC detects many errors and does not by itself correct them.

The error-correction laboratory encodes Hamming `(7,4)`, optionally flips one bit, and corrects that single-bit error. Two flips can be miscorrected.

Verified example: encoding `1011` and flipping bit 5 recovers the same codeword as the unflipped encoding.
