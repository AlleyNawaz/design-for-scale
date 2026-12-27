# Security and Privacy Review

## Controls

- Browser SQL uses the labeled educational evaluator over synthetic fixtures
- The evaluator rejects writes and DDL
- Examples use synthetic identifiers
- Studio starters say they do not connect a production database
- No credentials were added
- Anonymous learners can open the database route
- Progress stays in localStorage

## Residual risk

The educational evaluator is not a security sandbox for arbitrary production SQL because it never connects to a database. Learners should still treat concatenated SQL as unsafe in real applications. The parameterized-query lesson and Question Bank item cover that defense.
