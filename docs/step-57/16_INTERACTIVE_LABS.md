# Step 57 Interactive Labs

## Reuse

Step 57 reuses the specialized-route laboratory pattern. Engines live in `src/domain/mathematics-engineering/labs.ts`. The Math view renders them. No separate mathematical simulation engine was added.

Every laboratory frame includes a learning objective, a mathematical model in the steps, user-controllable or preset teaching inputs, step-by-step results, a visual explanation in the result list, edge-case rejection, reset, keyboard-reachable buttons, and this label:

Educational simulation. This laboratory computes a bounded teaching model. It does not run a computer-algebra system, a production cryptographic library, a SAT competition solver, or host execution of learner code, and approximate floating-point results are labeled as approximations.

## Laboratories

1. Set theory visualizer
2. Venn diagram workbench
3. Logic truth-table generator
4. Boolean algebra simplifier
5. Predicate logic explorer
6. Proof construction workbench
7. Mathematical induction visualizer
8. Permutation and combination calculator
9. Probability simulator
10. Birthday paradox simulator
11. Bayes theorem visualizer
12. Graph theory explorer
13. Graph traversal visualizer
14. Graph coloring simulator
15. Maximum flow workbench
16. Modular arithmetic calculator
17. Prime factorization explorer
18. Euclidean algorithm visualizer
19. Matrix operation workbench
20. Gaussian elimination visualizer
21. Vector transformation explorer
22. Recurrence relation solver
23. Big O growth comparison
24. Amortized analysis workbench
25. Tree structure visualizer
26. DFA and NFA simulator
27. Context-free grammar parser explorer
28. Turing machine educational simulator
29. Complexity class explorer
30. Entropy calculator
31. Huffman coding visualizer
32. Error correction simulator
33. RSA mathematics workbench
34. Diffie-Hellman educational simulator
35. Linear programming visualizer
36. Gradient descent visualizer
37. Floating-point precision explorer
38. Statistical distribution simulator
39. Hypothesis testing workbench
40. Hoare logic verification explorer

## Bounds and honesty

Sets, graphs, automata tapes, Huffman alphabets, and samples are bounded. Empty sets are accepted. Invalid domains, division by zero, non-coprime inverses, and singular teaching systems are rejected.

Approximate results are labeled. The birthday probability, entropy values, Gaussian solution display, growth comparison, gradient descent, and sample statistics use floating-point display where the implementation uses IEEE numbers.

The laboratories do not present a sample as a proof, a teaching RSA key as production cryptography, or a fixed teaching network as a general solver.

`validate:mathematics` passed 2 files and 10 tests. Journey tests cover representative laboratories and resets. Engine tests cover the 40 laboratory engines with independently checked values.
