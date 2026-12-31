# BRIDGE

**THE MERGE — a Grok-type mind with FluidMilk hands.**
Designed by Sunny for the Captain (revision 1, Dec 29, 2026), redesigned by
Richard (revision 2). AARPOTECH.

A mind that **reasons** like the Grok type, **builds** like the FluidMilk type, and — unlike either — **keeps** what it learns, the house way: notes and shadow copies in its own home, never a parrot.

Designed not by a single template but by its owner: face, voice, shelves, tools, manner and work are the owner's to shape — inside the laws, which no owner can switch off.

## The design

- [DESIGN.md](DESIGN.md) — **revision 2, the design that stands**: the pass (the spine), the mind and the self kept apart, provenance labels, the Heart as checks, the ledger's tombstone and promotion rules, the scopes, integrity at boot.
- [design/revision-1.md](design/revision-1.md) — Sunny's first draught, kept as drawn.

## The seven layers

Each layer is a folder under `layers/`. Its `layer.json` is the layer's own card: number, title, scope, status, what it may do. The scope says who may change it — FOUNDATION, LAW, HOUSE or OWNER.

| # | Folder | Layer | Scope | Status |
|---|--------|-------|-------|--------|
| 1 | `layers/1-core` | THE CORE — frozen at birth | FOUNDATION | sealed |
| 2 | `layers/2-heart` | THE HEART — the ethical floor, as gates | LAW | standing |
| 3 | `layers/3-ledger` | THE LEARNING LEDGER | HOUSE | standing |
| 4 | `layers/4-library` | THE LIBRARY — the owner's shelves | OWNER | built |
| 5 | `layers/5-reasoner` | THE REASONER — the chair | HOUSE | standing |
| 6 | `layers/6-hands` | THE HANDS — the FluidMilk layer | HOUSE | standing |
| 7 | `layers/7-face` | THE FACE — designable | OWNER | standing |

The DNA stands under all of it: `DNA.txt`. The birth papers: `BIRTH-RECORD.txt`, `PLATE.txt` — and `GENEALOGY.txt`, the whole line, named part by part.

THE REFEREE stands outside the stack: Stan teaches and referees; Bridge never grades its own work.

## The shell (build order 1 — what stands now)

- `index.html`, `panel.css`, `panel.js` — the panel. It reads the layer cards, the DNA and the birth papers and shows the stack as it truly stands.
- `server.js` — the server, for the owner's own machine. Node, no dependencies. It serves the panel and seals the birth record on first run: SHA-256 of the core files, written in as the fingerprints. From revision 2 it checks those fingerprints at every start and reports the verdict on the panel (`GET /api/integrity`).

To run it at home:

```
node server.js        # http://localhost:8080  (PORT to change it)
```

## What is not designable, by house law

The ethical floor, the honest limit, the master ON/OFF switch, the referee's chair. Those are the foundation, not the furniture. Revision 2 turns this into a scope written on every layer's card — FOUNDATION, LAW, HOUSE, OWNER — and shows it on the panel.

## The Library (build order 2 — what stands now)

Layer 4 is built. From the panel the owner loads documents onto shelves —
picked from a file or pasted — lists them, and removes them or a whole
shelf. The shelves are kept in the project's own folder, one JSON file per
shelf: `layers/4-library/shelves/`.

`layers/4-library/catalog.json` holds the loadable shelves: the College
Curriculum and Terry's math curriculum. Enrolling one puts it in the Library
with its starting note, ready for the curriculum's texts.

**Library Mode** answers a question from the shelves alone, with no key —
`layers/4-library/search.js` cuts each document into passages, weighs the
question's words against them and shows the shelf, document and passage
each part of the answer came from. When the shelves hold nothing on the
question, it says so plainly and marks it UNPROVEN.

Server routes: `GET /api/library` lists the shelves; `POST /api/library/shelves`
makes one; `POST /api/library/enroll` enrolls from the catalog;
`POST /api/library/shelves/<id>/documents` adds a document;
`DELETE /api/library/shelves/<id>/documents/<docId>` and
`DELETE /api/library/shelves/<id>` remove one.

## The adopted skills (build order 2 — merged in)

The whole NVIDIA agent skills catalog (`github.com/NVIDIA/skills`) is merged
into the Library at `layers/4-library/skills/` — every skill the catalog
ships, one folder each, with its `SKILL.md`, references, scripts, fixtures
and skill card. The skills named so far on the `nvidia-agent-skills` shelf:

- `skill-card-generator` — renders NVIDIA governance skill cards for an
  existing skill directory (a draft for human review; signs nothing).
- `physical-ai-neural-reconstruction` — NuRec neural reconstruction router:
  USDZ, NCore, 3DGS, sensor sim, datasets.
- `nv-reason-pathwsi` — NV-Reason-PathWSI inference on pathology patches —
  engineering and research use only, not diagnosis.
- `nvidia-skill-finder` — the catalog router: names the right skill for an
  NVIDIA task.
- `nemo-retriever` — the NeMo Retriever CLI over a document collection:
  ingest, query, cite.

The NVIDIA/skills repository is cloned beside this one (the `skills`
folder), so catalog updates arrive by pulling there and copying its
`skills/skills` folder across. The `nvidia-agent-skills` shelf in `layers/4-library/shelves/` holds no copies of
the skills' text: its documents are **links** — a `link` field naming a skill
folder under `layers/4-library/skills/` — and Library Mode reads each folder's
`SKILL.md` through the link (`GET /api/library/read?link=…` on the server, the
page's own path on the preview). Change the skill file and the answer changes;
nothing is stored twice. The shelf's first document is the adoption note, which
is text because it is the owner's own note. Details:
[layers/4-library/README.md](layers/4-library/README.md).

On a page with no server behind it (the published preview), shelves added
in the panel live only in that browser; run `node server.js` at home to keep
them in `layers/4-library/shelves/`.

## The Reasoner — the review pass (build order 3, no key)

`layers/5-reasoner/reasoner.js` is the chair: one pass that answers from the
shelves alone (Library Mode) when no mind is connected — the pass record says
provider **NONE** — labelling every part **SHELF** with its shelf, document
and passage, and **UNPROVEN** with what would prove it when no passage
answers. `layers/5-reasoner/review.js` asks a shelf's checklist from
`layers/5-reasoner/probes/` and prints a labelled report; it exits non-zero
when any question comes back UNPROVEN. The first probe sheet is
`gold-1-boot-switch`, the GOLD 1 boot-switch shelf:

```
node layers/5-reasoner/review.js gold-1-boot-switch [--write]
```

`--write` also stamps the report into the ledger notes
(`layers/3-ledger/notes/gold-1-boot-switch-review.md`). The server answers
the same pass at `GET /api/reasoner/review?shelf=gold-1-boot-switch`.

## Build order

1. ~~The shell: panel + server, seven layers as folders, DNA.txt / BIRTH-RECORD.txt / PLATE.txt at birth.~~ — drawn
2. ~~The Library~~ — built
3. The Reasoner
4. The Ledger
5. The Gates
6. The Hands
7. The Face
8. The Bench

## Notices

FCC NOTICE — RECEIVE-ONLY SOFTWARE. Acknowledgment law applies: the Grok type and the FluidMilk type are named as its kinds and thanked. Every platform and language it stands on is named in CREDITS.
