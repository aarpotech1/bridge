// BRIDGE — THE REASONER, the chair.
//
// One pass: the question, the shelves, the labels. A mind is rented or local
// and sits in the chair for one pass; when no mind is connected the station
// answers from the shelves alone (Library Mode) and the pass record says
// NONE. Every part carries exactly one label:
//   SHELF    quoted from a shelf, with shelf, document and passage
//   UNPROVEN no passage answers; the record names what would prove it
// MIND is added by a connected mind; there is none here.

const fs = require("fs");
const path = require("path");
const store = require("../4-library/store");
const { BridgeLibrary } = require("../4-library/search");

const LIBRARY_DIR = path.join(__dirname, "..", "4-library");

// A shelf document that is a link points inside the Library folder, the same
// rule the server uses for /api/library/read.
function linkLoader(link) {
  const clean = String(link || "").trim();
  if (!clean || clean.startsWith("/") || clean.includes("\\")) return null;
  const full = path.normalize(path.join(LIBRARY_DIR, clean));
  if (full !== LIBRARY_DIR && !full.startsWith(LIBRARY_DIR + path.sep)) return null;
  try {
    return fs.readFileSync(full, "utf8");
  } catch (err) {
    return null;
  }
}

function shelves() {
  return store.listShelves();
}

function shelfById(id) {
  return shelves().find((shelf) => shelf.id === id) || null;
}

function buildShelfIndex(shelf) {
  return BridgeLibrary.buildIndex([shelf], linkLoader);
}

// One pass on one shelf, no key: Library Mode.
function ask(shelf, question, limit) {
  const index = buildShelfIndex(shelf);
  const result = BridgeLibrary.search(index, question, limit || 3);
  const pass = {
    station: "SIT",
    provider: "NONE",
    mode: "Library Mode — from the shelves alone, no key",
    shelfId: shelf.id,
    shelfTitle: shelf.title,
    question: question,
    passagesChecked: result.passagesChecked,
    missingLinks: index.missing.length,
    parts: []
  };
  result.hits.forEach((hit) => {
    const passage = hit.passage;
    pass.parts.push({
      label: "SHELF",
      shelfId: passage.shelfId,
      shelfTitle: passage.shelfTitle,
      docId: passage.docId,
      docTitle: passage.docTitle,
      number: passage.number,
      quote: passage.text,
      matched: hit.matched,
      terms: result.terms
    });
  });
  if (!pass.parts.length) {
    pass.parts.push({
      label: "UNPROVEN",
      what: "No passage on the shelf answers this question.",
      whatWouldProve: "A passage on the shelf that states it, a built part, or a measured test."
    });
  }
  return pass;
}

module.exports = { ask, shelves, shelfById, buildShelfIndex };
