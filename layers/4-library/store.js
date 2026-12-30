// BRIDGE — the Library's shelves, kept in the project's own folder.
// One JSON file per shelf under layers/4-library/shelves/, readable by
// the owner, with the documents that stand on it.

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const SHELVES_DIR = path.join(__dirname, "shelves");
const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

function ensureDir() {
  fs.mkdirSync(SHELVES_DIR, { recursive: true });
}

function newId(prefix) {
  return prefix + "-" + crypto.randomBytes(3).toString("hex");
}

function slugify(title) {
  const slug = String(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return slug || "shelf";
}

function shelfFile(id) {
  if (!ID_PATTERN.test(String(id))) throw new Error("That is not a shelf id of ours.");
  return path.join(SHELVES_DIR, id + ".json");
}

function tidy(value) {
  return String(value == null ? "" : value).replace(/\r\n/g, "\n").trim();
}

function readShelfFile(id) {
  let shelf;
  try {
    shelf = JSON.parse(fs.readFileSync(shelfFile(id), "utf8"));
  } catch (err) {
    return null;
  }
  if (!shelf || !ID_PATTERN.test(String(shelf.id || ""))) return null;
  shelf.documents = Array.isArray(shelf.documents) ? shelf.documents : [];
  return shelf;
}

function writeShelf(shelf) {
  ensureDir();
  fs.writeFileSync(shelfFile(shelf.id), JSON.stringify(shelf, null, 2) + "\n", "utf8");
}

function makeDocument(title, text) {
  return {
    id: newId("doc"),
    title: tidy(title) || "Untitled document",
    added: new Date().toISOString(),
    text: text
  };
}

function listShelves() {
  ensureDir();
  return fs
    .readdirSync(SHELVES_DIR)
    .filter((name) => name.endsWith(".json"))
    .map((name) => readShelfFile(name.slice(0, -5)))
    .filter(Boolean)
    .sort((a, b) =>
      String(a.added).localeCompare(String(b.added)) || a.title.localeCompare(b.title)
    );
}

function createShelf(spec) {
  const title = tidy(spec && spec.title);
  if (!title) throw new Error("A shelf needs a title.");

  let id = slugify(title);
  if (fs.existsSync(shelfFile(id))) id = newId(slugify(title));

  const shelf = {
    id: id,
    title: title,
    note: tidy(spec && spec.note),
    added: new Date().toISOString(),
    documents: []
  };

  const docs = spec && Array.isArray(spec.documents) ? spec.documents : [];
  for (const doc of docs) {
    const text = tidy(doc && doc.text);
    if (!text) continue;
    shelf.documents.push(makeDocument(doc && doc.title, text));
  }

  writeShelf(shelf);
  return listShelves();
}

function requireShelf(id) {
  const shelf = readShelfFile(id);
  if (!shelf) throw new Error("That shelf does not stand here.");
  return shelf;
}

function addDocument(shelfId, spec) {
  const shelf = requireShelf(shelfId);
  const text = tidy(spec && spec.text);
  if (!text) throw new Error("A document needs text to stand on the shelf.");
  shelf.documents.push(makeDocument(spec && spec.title, text));
  writeShelf(shelf);
  return listShelves();
}

function removeDocument(shelfId, docId) {
  const shelf = requireShelf(shelfId);
  const before = shelf.documents.length;
  shelf.documents = shelf.documents.filter((doc) => doc.id !== docId);
  if (shelf.documents.length === before) throw new Error("That document is not on this shelf.");
  writeShelf(shelf);
  return listShelves();
}

function removeShelf(shelfId) {
  const shelf = requireShelf(shelfId);
  fs.unlinkSync(shelfFile(shelf.id));
  return listShelves();
}

module.exports = { listShelves, createShelf, addDocument, removeDocument, removeShelf };
