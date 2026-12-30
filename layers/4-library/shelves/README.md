# The shelves

One JSON file per shelf stands in this folder, written by Bridge's server
(`node server.js`) from the panel: the shelf's title, its note, and the
documents on it. The owner may read them, and erase a shelf or a document
from the panel.

A document may hold its text (`text`), or be a link (`link`) naming a path
inside `layers/4-library/` — a skill folder's `SKILL.md`, for one. Library
Mode reads a link through; nothing is copied into the shelf. See
[../README.md](../README.md).

Nothing here is loaded from the network, and Library Mode needs no key.
