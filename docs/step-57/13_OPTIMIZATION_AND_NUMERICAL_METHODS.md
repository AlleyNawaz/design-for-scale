# Step 57 Optimization and Numerical Methods

## Optimization

Module 19 teaches optimization problems, objective functions, constraints, feasible regions, linear programming, graphical optimization, simplex concepts, duality, integer programming, combinatorial optimization, convex optimization fundamentals, gradient descent, local and global optima, and constrained optimization.

Engineering connections include scheduling, resource allocation, capacity planning, and machine learning.

The linear-programming laboratory evaluates one fixed 2D program: maximize `3x + 4y` subject to `x + y <= 5`, `x <= 4`, `y <= 4`, `x >= 0`, `y >= 0`. The feasible vertices include `(1,4)` with value 19. The laboratory reports `max 3x+4y = 19 at (1,4)`.

The gradient-descent laboratory descends `f(x) = x^2`. From start `4` with rate `0.1` and 1 step, the next value is `3.200000`. That laboratory is one-dimensional. It is not a general optimizer.

## Numerical methods

Module 20 teaches floating-point representation, precision, rounding errors, numerical stability, floating-point comparison, error propagation, numerical integration, root finding, bisection, Newton's method, interpolation, approximation, iterative methods, numerical linear algebra, and computational limits.

Mathematically equivalent expressions can behave differently in a program because binary floating point rounds many decimal values.

Verified examples:

- In JavaScript, `0.1 + 0.2` equals `0.30000000000000004`.
- That result is labeled approximate.
- Division by zero is rejected.

Money totals should use integer minor units or a decimal type. The laboratory shows the language result. It does not process real money.
