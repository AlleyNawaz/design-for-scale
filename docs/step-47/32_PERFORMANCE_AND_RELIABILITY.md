# Performance and Reliability

## Build sizes from this run

- `index` 916.21 kB, gzip 259.00 kB
- `language-engineering-view` 101.59 kB, gzip 29.07 kB
- The language view is lazy loaded

## Runtime limits

Interpreter steps, call depth, loop iterations, bytecode steps, source length, token count, and heap object count are capped. These limits keep a teaching run finite.

## Reliability

Engine results are deterministic for the documented samples. Tests check those results. No benchmark of learner programs or production compilers was run.

## Build warnings

The production build repeated existing warnings about mixed static and dynamic imports of real-world project modules, and about chunks larger than 500 kB. The build still completed.
