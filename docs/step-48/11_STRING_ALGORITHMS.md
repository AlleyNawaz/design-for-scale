# String Algorithms

`LES-034` already introduces string matching and randomized structures.

## Engines

- Naive pattern matching, including overlapping matches
- KMP prefix function
- KMP search with fallback steps

Strings are limited to 48 characters. The documented example prefix function of `ababaca` is `0,0,1,2,3,0,1`. KMP on `ABABCABAB` and `ABAB` reports indexes `0` and `5`.

## Laboratory behavior

Lab F lets a learner edit text and pattern, inspect the prefix function, step the KMP trace, and compare KMP comparison counts with naive matching.

## Course coverage beyond the explorer

Rabin-Karp, Boyer-Moore, the Z algorithm, suffix arrays, suffix trees, longest common prefix, and string compression are explained in the module. Edit distance is available in the DP laboratory. Those extra matchers are not separate steppers.

## Limits

A rolling hash is described as collision-prone. The laboratory does not treat a hash match as confirmed without character checks, because Rabin-Karp is not implemented here.
