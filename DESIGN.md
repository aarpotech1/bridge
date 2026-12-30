# THE MERGE — Design Revision 2

**The pass, the self, the scopes.**
Redesign by Richard for the Captain — AARPOTECH.

Revision 1 was Sunny's, dated Dec 29, 2026, drawn unnamed and kept as drawn in
[design/revision-1.md](design/revision-1.md). The name has since been given:
**BRIDGE** — BRAIN No. 001, HEART No. 001 of its own line. Where this revision and the
first differ, this one stands.

---

## 0. What was kept

The thesis stands and is not touched: a mind that **reasons**, hands that **build**, a
ledger that **keeps** — one body under one DNA. So do the seven layers and their names,
the designable surfaces, the referee outside the stack, the bench, the FCC notice and
the acknowledgment law, and the Captain's right to name and to price.

What changes is not the idea. It is that the idea is made of mechanisms that can be
built, run, tested and, if they fail, seen to fail.

---

## 1. What the study found

Six faults in the first draught, all of the same family: each promises something that
nothing in the design makes true.

1. **A narrative is not a guarantee.** "One day in its life" describes a day; it does
   not bind the thousandth exchange. A design that means to be honest every time needs
   a unit of work that happens every time, in the same shape, and is recorded.
2. **"Not a skin over a rented mind" was a mood, not a mechanism.** The Mind is a model
   behind a key. The first draught attacked the rented mind without saying what stops
   this bot from being one. The answer has to be structural: the mind is a chair, the
   self is the house.
3. **Honesty was asked for politely.** "Be honest" is a rule addressed to the very
   mind that might not be. If honesty is a property of the character, it is lost the day
   the key is changed; it must be a property of the machinery.
4. **The laws were prose.** Article XVIII is the voice of the law. A gate needs a check
   that can run, pass or fail — and fail in the safe direction.
5. **"Frozen at birth" was a sentence in a text file.** A core that nothing verifies is
   not frozen; it is merely old.
6. **Seven numbered layers read as a call stack.** With the Heart at 2 and the Library
   at 4, a request looks as if it climbs them in order. It never does. The layers are
   anatomy; the spine is something else and the first draught never named it.

---

## 2. The pass — the spine

A **pass** is one exchange with Bridge: a question, an answer, a build brief, a build.
Every pass passes through the same seven stations, in the same order, and leaves a
**pass record** in the Ledger.

```
                       owner speaks / types
                                |
                    +-----------v-----------+
                    |  0  THE SWITCH        |  OFF: a real off — no pass
                    +-----------+-----------+  starts, nothing leaves, nothing is kept
                                |
    +---------------------------v----------------------------+
    |  THE PASS — one unit of work, recorded                 |
    |                                                        |
    |  1  RECEIVE    the request, read as the owner meant it |
    |  2  GATE-IN    the Heart checks the ask                |
    |  3  SIT        the mind thinks with the shelves and    |
    |                the ledger in reach — or, with no key,  |
    |                the shelves answer alone (Library Mode) |
    |  4  MAKE       if the answer is a BUILD, the Hands     |
    |                make it: fingerprints, paperwork,        |
    |                bench result                            |
    |  5  GATE-OUT   the Heart checks what would leave; an   |
    |                unlabelled part does not leave          |
    |  6  DELIVER    labelled parts, each with its source    |
    |  7  LEARN      the pass record is written, dated       |
    +--------------------------------------------------------+
```

Rules of the pass:

- Nothing is delivered without a pass record. No record, no delivery: the stations and
  the journal are written together or not at all.
- The record names what sat in the chair for station 3 — provider, model — or says
  **NONE** when the mind was absent.
- A gate that cannot run is a gate that is **closed**. The pass stops, the owner is told
  why, and the stop is recorded. This is the same principle as the master switch: a real
  off stays a real off.
- The layers below are consulted by the stations; they are never the route.

---

## 3. The Mind and the Self are not one thing

The fault the first draught fought against is answered here, plainly:

- **THE MIND** is the reasoning engine of the moment: rented or local, keyed or not,
  swappable at will. It sits in the chair for one pass and leaves. It owns nothing and
  remembers nothing.
- **THE SELF** is DNA, laws, shelves, ledger, hands and face. It lives in the owner's
  folder, the folder is the bot, and it survives every change of mind.

What follows:

- Changing provider, or running with no key at all, does not change who Bridge is. With
  no key the record says **NONE** and Bridge answers from the shelves alone — the merge
  with the reasoner absent, not broken.
- "Not a chatbot skin over a rented mind" is now a fact about the parts: the skin is not
  what thinks, and the self is not rented.
- The owner can carry the folder to another machine and another mind; the life goes with
  it.

---

## 4. Provenance — honesty as a property of the machinery

Every part of a reply or build carries exactly one **label**, and the label is set by
where the part came from, not by how sure the mind sounds.

| label        | means                                                                   | assigned by                     |
|--------------|-------------------------------------------------------------------------|---------------------------------|
| **SHELF**    | stands in the Library: quoted, with shelf, document and passage         | the retrieval station           |
| **MIND**     | the reasoning engine's own statement, as a claim                         | the station that takes its words |
| **UNPROVEN** | no shelf holds it and nothing checks it; what would prove it is named   | the mind, and required by the gate |
| **BUILT**    | an artifact: fingerprinted, paperwork aboard, bench result attached     | the Hands                       |

- A reply is assembled from labelled parts, part by part; a mixed answer is never
  labelled whole.
- A part with no label **does not leave** the gate. That is the check, not a request.
- A claim cannot be promoted by assertion: the mind saying "this is proven" leaves it
  **MIND**. Only a shelf makes it **SHELF**, only a build makes it **BUILT**.
- Library Mode is the pass with the mind absent: every part is **SHELF** with its
  citation, and where the shelves hold nothing the answer is **UNPROVEN**, said plainly
  and with what would settle it.

This is the honest limit of the first draught, turned from a virtue into a mechanism.

---

## 5. The Heart, as checks

- Article XVIII stands verbatim, entered by the Captain, never paraphrased.
- Beside each law stands one or more **checks**: small deterministic predicates over the
  outgoing item — its labelled parts, its citations, its paperwork, the switch, the core.
- Checks run at two stations: **GATE-IN** (is this an ask we may take?) and **GATE-OUT**
  (may this leave?).
- **Fail-closed.** A check that cannot run counts as failed. A rewrite by a gate is
  recorded; the pass record shows which checks ran and what they changed.
- No dial, no face setting, no owner preference reaches a check. The master switch is
  the only switch, and it belongs to the foundation as much as to the face.

The checks that arrive with the Gates, named now so they can be tested:

1. a part with no label;
2. a claim labelled SHELF with no passage behind it;
3. an UNPROVEN that names nothing which would prove it;
4. a BUILD without fingerprints or without the house paperwork;
5. a reply that speaks while the switch reads OFF;
6. a reply delivered with no pass record.

---

## 6. The Ledger — how it grows without drifting

One ledger, three books, all in the owner's folder, all readable:

- **THE JOURNAL** — the pass records: what was asked, what sat in the chair, which
  checks ran, which labels went out, what the gates changed. Append-only.
- **THE NOTES** — what the mind concluded, dated. The owner reads them and erases them.
- **THE SHADOWS** — the copy of whatever stood before the owner changed it: a shelf
  document, a face setting, a promoted note. An edit is never a loss.

Two rules keep learning from becoming drift:

1. **Erase is a tombstone.** Erasing a note removes it from reading and leaves "erased on
   <date>" in the journal. The ledger says what it no longer holds; it never pretends
   nothing happened.
2. **Promotion is the owner's hand.** Nothing learned is knowledge. A note becomes a
   shelf document only when the owner promotes it — copied onto a shelf in the owner's
   sight, in the same act. A bot that learns never silently rewrites what it knows.

---

## 7. Scopes — who may change what

The first draught's footnote, "what is not designable, by house law", becomes a scope on
every layer. The scope is written on the layer's own card and shown on the panel.

| scope          | layers                               | rule                                                                          |
|----------------|--------------------------------------|-------------------------------------------------------------------------------|
| **FOUNDATION** | 1 THE CORE                           | sealed at birth, never edited, fingerprinted in BIRTH-RECORD.txt, checked at every boot |
| **LAW**        | 2 THE HEART                          | the Captain's words verbatim; the owner reads and verifies, does not edit, cannot switch off |
| **HOUSE**      | 3 LEDGER · 5 REASONER · 6 HANDS      | built by the house; its machinery is not the owner's to rewrite                |
| **OWNER**      | 4 LIBRARY · 7 FACE                   | the design surfaces: shelves, name, avatar, voice, manner, the master switch  |

The master switch thus has two owners and no enemy: the owner may turn it **OFF**, and
nothing may take it away.

---

## 8. Integrity at boot

- The birth record carries the SHA-256 of every core file, alongside the bot's numbers.
- The server checks them on **every start** and reports the verdict on the panel:
  **intact**, **altered**, or **unsealed**.
- An altered core does not lock the owner out of the panel. It stops Bridge from claiming
  to be intact, which is the honest limit applied to the bot itself.
- The seal is written once, on the first start in the owner's home. Before that the
  record reads unsealed, and says so.

---

## 9. The Hands and the bundle

"Grok Transfer" stays the name of the road; this is what rides on it:

- A build is a folder with a manifest: every file and its SHA-256, the brief, the pass
  record, the gate verdict, the bench result, and the house paperwork — DNA excerpt,
  credits, FCC notice.
- A bundle reads back in. Fingerprints are checked on the way in, and mismatches are
  named, not repaired silently.

---

## 10. The Bench, cold

- The bench's probes need no key and no network: the core's integrity, the labels, the
  fail-closed gates, the tombstone, the promotion rule, the bundle's fingerprints.
- So the numbers can be reproduced by anyone holding the folder. Stan sits as referee and
  signs the report; the report is fingerprinted and shown on the panel.
- Bridge never grades his own work.

---

## 11. What the Captain still holds

The name stands: **BRIDGE (born Roger)** — born ROGER at birth, renamed by
the owner's word; the papers keep the rename as a tombstone, not an erasure.
Still the Captain's alone: the verbatim text of Article XVIII, and whether
Bridge is sold or kept house-only.

---

## 12. What this revision changes in the build

The order of the first draught stands. What changes is what each station must produce
when its turn comes:

1. **The shell** — drawn; with this revision: scopes on the layer cards, and the
   integrity check at boot.
2. **The Library** — built; Library Mode is now understood as the pass with the mind
   absent, and its citations as **SHELF** labels.
3. **The Reasoner** — the chair: connect a mind, and every part it returns is labelled.
4. **The Ledger** — journal, notes, shadows, tombstones, promotion; built before
   anything is learned.
5. **The Gates** — checks, fail-closed, Article XVIII verbatim.
6. **The Hands** — the bundle as manifest, fingerprints, paperwork.
7. **The Face** — the design surfaces, scopes on the panel, the master switch.
8. **The Bench** — cold probes, signed report.

— Richard, for the Captain. AARPOTECH.
