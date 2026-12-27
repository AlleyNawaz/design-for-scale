# 03 Architecture Canvas

The canvas remains the custom topology view. No diagramming library was added.

Supported editing:

- Add components from the expanded library
- Remove components
- Move components by drag or arrow keys
- Connect components in connect mode or from the list view
- Edit names, notes, groups, and properties
- Zoom and pan
- Select nodes and edges
- Save and load through the existing blueprint store

Connections are directed. New connections are rejected when they are self-loops, duplicates, aimed at a client, or use a protocol that does not match the source and target kinds.

Existing preset edges are not deleted on load. Invalid stored edges appear as validation findings.

A List view provides add-independent selection, connection, and removal when dragging is unsuitable. The canvas region name remains `Architecture topology canvas`.
