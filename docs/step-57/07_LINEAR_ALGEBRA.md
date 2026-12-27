# Step 57 Linear Algebra

## Teaching scope

Module 10 teaches scalars, vectors, matrices, matrix operations, matrix multiplication, transpose, identity matrices, inverse matrices, determinants, linear systems, Gaussian elimination, vector spaces, linear independence, basis and dimension, rank, eigenvalues, eigenvectors, matrix transformations, orthogonality, dot products, norms, and projections.

Engineering connections include computer graphics, search ranking, machine learning, recommendation systems, image processing, data transformation, and neural networks. The route teaches the operations. It does not train a model.

## Laboratories

- The matrix laboratory multiplies matrices up to 3 by 3 after checking inner dimensions.
- The Gaussian laboratory solves a 2 by 3 augmented matrix and labels the result as a floating-point teaching result.
- The vector laboratory applies scale, reflection, 90 degree rotation, or a unit-x dot product.

Verified examples:

- `[[1,2],[3,4]]` times `[[5,6],[7,8]]` equals `[[19,22],[43,50]]`.
- The system `2x + y = 5`, `x + 3y = 8` solves to `x = 1.4`, `y = 2.2`.
- A singular teaching system is rejected.
- A 90 degree rotation sends `(1, 2)` to `(-2, 1)`.

Independent recalculation in this step matched the matrix product and the Gaussian solution.

Mismatched inner dimensions are rejected.
