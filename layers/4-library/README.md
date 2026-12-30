# THE LIBRARY — the owner's shelves

- `shelves/` — the shelves themselves: one JSON file per shelf, written by the server. `catalog.json` (the College Curriculum and Terry's math curriculum) is loadable into it.
- `skills/` — the adopted NVIDIA agent skills catalog: one folder per skill, each with `SKILL.md` as the link in.

## The links are the shelf

The `nvidia-agent-skills` shelf in `shelves/` holds no text of its own. Its documents are links to the skills that stand here:

- every document with a `link` is a skill folder under `skills/`, relative to this folder;
- `SKILL.md` inside that folder is the one file Library Mode reads;
- `buildIndex(shelves, loader)` follows the links and reads the text from there, so a change in the skill's file is seen with no hard copy to update.

Nothing is copied into the shelf. A link whose folder is gone is counted in `missing`, not hidden.
