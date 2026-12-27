# Step 57 Set Theory and Logic

## Set theory and relations

Module 2 teaches sets, subsets, proper subsets, the declared universe, the empty set, union, intersection, difference, complement, Cartesian products, power sets, and set identities.

It also teaches relations, equivalence relations, partial orders, functions, injective maps, surjective maps, bijective maps, inverse functions, and composition.

Engineering connections include SQL filters and joins, permission checks, graph models, type systems, and software collections. A list with duplicates is a multiset unless the engineer states that duplicates were removed.

The set laboratory computes union, intersection, difference, complement, Cartesian product, and a bounded power set. Empty input is treated as the empty set. A set larger than 12 distinct items is rejected. A power set larger than 6 items is rejected.

Verified examples:

- Union of `{a, b, c}` and `{c, d}` is `{a, b, c, d}`.
- Intersection of those sets is `{c}`.
- Difference is `{a, b}`.
- Venn counts for those sets are only A 2, both 1, only B 1.
- Union of the empty set and `{a}` is `{a}`.

## Logic and Boolean algebra

Module 3 teaches propositions, truth values, AND, OR, NOT, implication, the biconditional, truth tables, logical equivalence, tautologies, contradictions, predicates, universal and existential quantifiers, nested quantifiers, De Morgan laws, Boolean expressions, Boolean simplification, and predicate logic.

Engineering connections include conditionals, database filters, access-control policies, digital circuits, and formal specifications. SQL `NULL` uses three-valued logic, which is outside classical Boolean logic.

The truth-table laboratory accepts formulas in `!`, `&`, `|`, and parentheses over variables A through D. Implication syntax is outside that subset. The Boolean simplifier covers De Morgan, identity, null, idempotent, and double-negation forms only.

Verified examples:

- `A&B` produces 4 rows, and the last row is true.
- `!(A&B)` simplifies to `!A|!B`.
- The predicate `forall-even` is true on `{2, 4, 6}` and false on `{2, 3}`.
- An empty predicate domain is rejected.

LES-019 remains the published logic lesson. This route adds predicates and the engineering reading of nested quantifiers.
