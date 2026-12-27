# B+ Tree Index Lab

The Index section operates a deterministic order-4 B+ tree.

Learners can:

- Insert an integer key
- Search and see the node path
- Delete a key
- Read height and leaf order
- Reset to keys 10, 20, and 30

Splits happen when a node exceeds three keys. Engine tests check sorted leaves, height growth, and invariants after deletes.

The visualization is textual: height, leaf keys, and search path. It is not a graphical node canvas.
