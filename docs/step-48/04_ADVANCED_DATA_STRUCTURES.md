# Advanced Data Structures

Published lessons already cover dynamic arrays, linked lists, stacks, queues, deques, hash tables, BSTs, AVL and red-black trees, heaps, tries, and union-find. Step 46 already teaches an order-4 B+ tree.

## Engines on this route

- Teaching hash table with separate chaining or linear probing. Resize starts at load factor 0.75. Capacity is capped at 16.
- BST insert, search, delete, and inorder traversal.
- AVL insert with rotations. The teaching sequence 30, 20, 10 rotates to root 20.
- Red-black insert. The laboratory checks inorder order. `rbValid` is tested.
- Min-heap push, pop, peek, and heap invariant.
- Trie insert, search, prefix test, and autocomplete.
- Segment tree range sum and point update.
- Union-find with path compression and union by rank.
- Order-3 B-tree insert, search, and key listing.

## Laboratory behavior

Lab C lets a learner insert and search hash keys, switch chaining and linear probing, search and delete BST keys, inspect AVL and red-black inorder order, push and pop a heap, insert trie words, update a segment tree, union items, and search a small B-tree.

## Explained without a separate canvas

Bloom filters, count-min sketches, HyperLogLog, skip lists, persistent and succinct structures, ropes, and spatial trees are explained in the course notes and connected to production cases. They are not each given a dedicated canvas.

## Limits

The teaching hash is deterministic and is not a production hash. AVL delete and red-black delete are not implemented. The B-tree is an order-3 teaching model, not PostgreSQL.
