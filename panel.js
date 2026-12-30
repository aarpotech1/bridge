// BRIDGE (born Roger) — the panel.
// Reads the layer cards and the birth papers and shows the stack as it
// truly stands. No layer here claims to be more than it is.

const LAYER_FOLDERS = [
  "7-face",
  "6-hands",
  "5-reasoner",
  "4-library",
  "3-ledger",
  "2-heart",
  "1-core"
];

const PAPERS = [
  { id: "dna", label: "DNA.txt", path: "DNA.txt" },
  { id: "birth", label: "Birth Record", path: "BIRTH-RECORD.txt" },
  { id: "plate", label: "Plate", path: "PLATE.txt" },
  { id: "genealogy", label: "Genealogy", path: "GENEALOGY.txt" },
  { id: "credits", label: "Credits", path: "CREDITS.txt" }
];

const stackEl = document.getElementById("stack");
const tabsEl = document.getElementById("tabs");
const paperEl = document.getElementById("paper");
const ledeEl = document.getElementById("stack-lede");

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function loadText(path) {
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) throw new Error("no " + path + " (" + res.status + ")");
  return res.text();
}

function renderLayer(layer) {
  const li = el("li", "layer" + (layer.frozen ? " sealed" : ""));
  li.appendChild(el("div", "num", String(layer.number)));

  const body = el("div", "body");
  const title = el("h3", "title", layer.title);
  if (layer.scope) title.appendChild(el("span", "scope scope-" + String(layer.scope).toLowerCase(), layer.scope));
  const pill = el("span", "pill", layer.status || "standing");
  title.appendChild(pill);
  body.appendChild(title);
  body.appendChild(el("p", "subtitle-line", layer.subtitle || ""));
  body.appendChild(el("p", "note", layer.note || ""));
  li.appendChild(body);
  return li;
}

async function loadStack() {
  let drawn = 0;

  for (const folder of LAYER_FOLDERS) {
    let layer;
    try {
      layer = JSON.parse(await loadText("layers/" + folder + "/layer.json"));
    } catch (err) {
      layer = {
        number: Number(folder.split("-")[0]),
        title: folder.split("-").slice(1).join(" ").toUpperCase(),
        subtitle: "",
        status: "missing",
        note: "No layer card found: " + err.message
      };
    }
    if (layer.status !== "missing") drawn++;
    stackEl.appendChild(renderLayer(layer));
  }

  ledeEl.textContent =
    drawn + " of " + LAYER_FOLDERS.length +
    " layers drawn. The core is sealed at birth; the Library stands built; the rest come in the build order.";
}

async function showPaper(paper, button) {
  for (const b of tabsEl.querySelectorAll(".tab")) {
    b.setAttribute("aria-selected", b === button ? "true" : "false");
  }
  try {
    const text = await loadText(paper.path);
    paperEl.classList.remove("error");
    paperEl.textContent = text.replace(/\s+$/, "");
  } catch (err) {
    paperEl.classList.add("error");
    paperEl.textContent = "This paper could not be read: " + err.message;
  }
}

function buildTabs() {
  PAPERS.forEach((paper, index) => {
    const button = el("button", "tab", paper.label);
    button.type = "button";
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", index === 0 ? "true" : "false");
    button.addEventListener("click", () => showPaper(paper, button));
    tabsEl.appendChild(button);
    if (index === 0) showPaper(paper, button);
  });
}

loadStack();
buildTabs();

// ------------------------------------------------------------ the Library
// Layer 4: the owner's shelves, kept in Bridge's own home (layers/4-library/
// shelves, written by the server). Where no server stands behind the page,
// the shelves kept here live only in this browser, and the panel says so.

const LIB_KEY = "bridge.library.v1";
const CATALOG_PATH = "layers/4-library/catalog.json";

const shelvesEl = document.getElementById("shelves");
const libraryLedeEl = document.getElementById("library-lede");
const catalogEl = document.getElementById("catalog");
const shelfForm = document.getElementById("shelf-form");
const docForm = document.getElementById("doc-form");
const docShelfSelect = document.getElementById("doc-shelf");
const docFileInput = document.getElementById("doc-file");
const askForm = document.getElementById("ask-form");
const answerEl = document.getElementById("library-answer");

let shelves = [];
let catalog = [];
let store = null;

function localList() {
  try {
    const raw = JSON.parse(localStorage.getItem(LIB_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch (err) {
    return [];
  }
}

function localSave(list) {
  try {
    localStorage.setItem(LIB_KEY, JSON.stringify(list));
  } catch (err) {
    // Nothing to do: this sitting keeps the shelves in memory only.
  }
  return list;
}

function newId(prefix) {
  return prefix + "-" + Math.random().toString(16).slice(2, 8);
}

function makeDocument(title, text) {
  return {
    id: newId("doc"),
    title: String(title || "").trim() || "Untitled document",
    added: new Date().toISOString(),
    text: text
  };
}

function makeShelf(spec) {
  const documents = (spec.documents || [])
    .filter((doc) => doc && String(doc.text || "").trim())
    .map((doc) => makeDocument(doc.title, doc.text));
  return {
    id: newId("shelf"),
    title: String(spec.title || "").trim(),
    note: String(spec.note || "").trim(),
    added: new Date().toISOString(),
    documents: documents
  };
}

async function api(path, options) {
  const res = await fetch(
    path,
    Object.assign(
      { cache: "no-store", headers: { "Content-Type": "application/json" } },
      options
    )
  );
  const type = res.headers.get("content-type") || "";
  if (!type.includes("application/json")) throw new Error("no-api");
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "The request did not go through.");
  return data;
}

const stores = {
  home: {
    list: async () => (await api("/api/library")).shelves,
    createShelf: async (spec) =>
      (await api("/api/library/shelves", { method: "POST", body: JSON.stringify(spec) })).shelves,
    enroll: async (spec) =>
      (await api("/api/library/enroll", { method: "POST", body: JSON.stringify(spec) })).shelves,
    addDocument: async (shelfId, doc) =>
      (
        await api("/api/library/shelves/" + shelfId + "/documents", {
          method: "POST",
          body: JSON.stringify(doc)
        })
      ).shelves,
    removeDocument: async (shelfId, docId) =>
      (await api("/api/library/shelves/" + shelfId + "/documents/" + docId, { method: "DELETE" }))
        .shelves,
    removeShelf: async (shelfId) =>
      (await api("/api/library/shelves/" + shelfId, { method: "DELETE" })).shelves
  },
  local: {
    list: async () => localList(),
    createShelf: async (spec) => {
      const list = localList();
      list.push(makeShelf(spec));
      return localSave(list);
    },
    enroll: async (spec) => stores.local.createShelf(spec),
    addDocument: async (shelfId, doc) => {
      const list = localList();
      const shelf = list.find((s) => s.id === shelfId);
      if (!shelf) throw new Error("That shelf does not stand here.");
      shelf.documents = shelf.documents || [];
      shelf.documents.push(makeDocument(doc.title, doc.text));
      return localSave(list);
    },
    removeDocument: async (shelfId, docId) => {
      const list = localList();
      const shelf = list.find((s) => s.id === shelfId);
      if (shelf) shelf.documents = (shelf.documents || []).filter((d) => d.id !== docId);
      return localSave(list);
    },
    removeShelf: async (shelfId) => localSave(localList().filter((s) => s.id !== shelfId))
  }
};

function renderShelfSelect() {
  docShelfSelect.textContent = "";
  if (!shelves.length) {
    const option = el("option", null, "No shelf stands yet");
    option.value = "";
    docShelfSelect.appendChild(option);
    docShelfSelect.disabled = true;
    return;
  }
  docShelfSelect.disabled = false;
  for (const shelf of shelves) {
    const option = el("option", null, shelf.title);
    option.value = shelf.id;
    docShelfSelect.appendChild(option);
  }
}

function renderLibrary() {
  shelvesEl.textContent = "";

  if (!shelves.length) {
    shelvesEl.appendChild(el("p", "empty", "The shelves are bare. Add a shelf below, or enroll one from the catalog."));
  }

  for (const shelf of shelves) {
    const card = el("article", "shelf");

    const head = el("div", "shelf-head");
    head.appendChild(el("h3", "shelf-title", shelf.title));
    const count = (shelf.documents || []).length;
    head.appendChild(el("span", "shelf-count", count + (count === 1 ? " document" : " documents")));
    card.appendChild(head);

    if (shelf.note) card.appendChild(el("p", "shelf-note", shelf.note));

    const docs = el("ul", "doc-list");
    for (const doc of shelf.documents || []) {
      const li = el("li", "doc");
      li.appendChild(el("span", "doc-title", doc.title));
      if (doc.link) {
        li.appendChild(el("span", "doc-meta", "link → " + doc.link));
      } else {
        const chars = (doc.text || "").length;
        li.appendChild(el("span", "doc-meta", chars.toLocaleString() + " chars"));
      }

      const remove = el("button", "doc-remove", "Remove");
      remove.type = "button";
      remove.addEventListener("click", () => act(() => store.removeDocument(shelf.id, doc.id)));
      li.appendChild(remove);
      docs.appendChild(li);
    }
    if (!count) docs.appendChild(el("li", "doc-empty", "no documents yet"));
    card.appendChild(docs);

    const removeShelf = el("button", "doc-remove shelf-remove", "Remove shelf");
    removeShelf.type = "button";
    removeShelf.addEventListener("click", () => {
      if (confirm("Remove the shelf “" + shelf.title + "” and every document on it?")) {
        act(() => store.removeShelf(shelf.id));
      }
    });
    card.appendChild(removeShelf);

    shelvesEl.appendChild(card);
  }

  renderShelfSelect();
  renderCatalog();
}

function renderCatalog() {
  catalogEl.textContent = "";

  if (!catalog.length) {
    catalogEl.appendChild(el("p", "empty", "The catalog is empty."));
    return;
  }

  for (const entry of catalog) {
    const row = el("article", "shelf");
    row.appendChild(el("h3", "shelf-title", entry.title));
    if (entry.note) row.appendChild(el("p", "shelf-note", entry.note));

    const enrolled = shelves.some((shelf) => shelf.title === entry.title);
    const button = el("button", "btn", enrolled ? "Enrolled" : "Enroll");
    button.type = "button";
    button.disabled = enrolled;
    button.addEventListener("click", () =>
      act(() =>
        store.enroll({ title: entry.title, note: entry.note || "", documents: entry.documents || [] })
      )
    );
    row.appendChild(button);
    catalogEl.appendChild(row);
  }
}

async function act(work) {
  try {
    const next = await work();
    if (Array.isArray(next)) shelves = next;
    libraryLedeEl.classList.remove("error-text");
    renderLibrary();
  } catch (err) {
    if (err.message === "no-api") {
      libraryLedeEl.textContent =
        "The home server is not answering, so shelves added here live only in this browser. Run node server.js at home to keep them in layers/4-library/shelves.";
      store = stores.local;
      return;
    }
    libraryLedeEl.classList.add("error-text");
    libraryLedeEl.textContent = err.message;
  }
}

// Library Mode: answers from the shelves alone, with the shelf and passage
// each answer came from — or says plainly that the shelves hold nothing.
// A document that is a link is read through: by the server when it stands
// behind the page, else by the page's own path from the Library folder.
const LIBRARY_BASE = "layers/4-library/";

const linkCache = {};

async function readLink(link) {
  if (Object.prototype.hasOwnProperty.call(linkCache, link)) return linkCache[link];

  let text = null;
  try {
    const data = await api("/api/library/read?link=" + encodeURIComponent(link));
    text = typeof data.text === "string" ? data.text : null;
  } catch (err) {
    if (err.message === "no-api") {
      try {
        text = await loadText(LIBRARY_BASE + link);
      } catch (err2) {
        text = null;
      }
    } else {
      text = null;
    }
  }

  linkCache[link] = text;
  return text;
}

async function askShelves(question) {
  answerEl.textContent = "";

  const texts = {};
  for (const shelf of shelves) {
    for (const doc of shelf.documents || []) {
      if (doc.link) texts[doc.link] = await readLink(doc.link);
    }
  }

  const index = BridgeLibrary.buildIndex(shelves, (link) => texts[link] || null);
  const result = BridgeLibrary.search(index, question, 3);
  const checked =
    result.passagesChecked +
    (result.passagesChecked === 1 ? " passage" : " passages") +
    " on " +
    shelves.length +
    (shelves.length === 1 ? " shelf" : " shelves");
  const linkedNote = index.linked
    ? index.linked +
      (index.linked === 1 ? " link read" : " links read") +
      (index.missing && index.missing.length
        ? ", " + index.missing.length + " " + (index.missing.length === 1 ? "link" : "links") + " did not resolve"
        : "")
    : "";

  answerEl.appendChild(el("p", "answer-head", "Library Mode — from the shelves alone, no key"));

  if (!result.passagesChecked) {
    answerEl.appendChild(
      el("p", "answer-empty", "The shelves hold nothing on this: nothing stands on them yet. UNPROVEN.")
    );
    return;
  }

  if (!result.hits.length) {
    answerEl.appendChild(
      el(
        "p",
        "answer-empty",
        "The shelves hold nothing on “" + question.trim() + "”. Looked through " + checked + ". UNPROVEN."
      )
    );
    return;
  }

  for (const hit of result.hits) {
    const p = hit.passage;
    const block = el("blockquote", "answer-hit");
    const cite = "Shelf “" + p.shelfTitle + "” · “" + p.docTitle + "” · passage " + p.number;
    block.appendChild(el("p", "answer-cite", p.link ? cite + " · " + p.link : cite));
    block.appendChild(el("p", "answer-passage", p.text));
    answerEl.appendChild(block);
  }

  if (index.missing && index.missing.length) {
    const list = el("ul", "doc-list");
    for (const entry of index.missing) {
      const li = el("li", "doc");
      li.appendChild(el("span", "doc-title", entry.docTitle));
      li.appendChild(el("span", "doc-meta", "did not resolve: " + entry.link));
      list.appendChild(li);
    }
    answerEl.appendChild(el("p", "answer-foot", "Links the shelves could not read through:"));
    answerEl.appendChild(list);
  }

  answerEl.appendChild(
    el(
      "p",
      "answer-foot",
      "Answered from " + checked + (linkedNote ? " (" + linkedNote + ")." : ".")
    )
  );
}

function wireLibraryForms() {
  shelfForm.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const title = document.getElementById("shelf-title").value.trim();
    const note = document.getElementById("shelf-note").value.trim();
    if (!title) return;
    await act(() => store.createShelf({ title: title, note: note }));
    shelfForm.reset();
  });

  docFileInput.addEventListener("change", async () => {
    const file = docFileInput.files && docFileInput.files[0];
    if (!file) return;
    const text = await file.text();
    document.getElementById("doc-text").value = text;
    const titleInput = document.getElementById("doc-title");
    if (!titleInput.value.trim()) titleInput.value = file.name.replace(/\.[^.]+$/, "");
  });

  docForm.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const shelfId = docShelfSelect.value;
    const text = document.getElementById("doc-text").value;
    const title = document.getElementById("doc-title").value.trim() || "Untitled document";
    if (!shelfId || !text.trim()) return;
    await act(() => store.addDocument(shelfId, { title: title, text: text }));
    docForm.reset();
  });

  askForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    askShelves(document.getElementById("ask-input").value);
  });
}

async function initLibrary() {
  let home = false;
  try {
    const data = await api("/api/library");
    store = stores.home;
    shelves = data.shelves || [];
    home = true;
  } catch (err) {
    store = stores.local;
    shelves = localList();
  }

  try {
    catalog = JSON.parse(await loadText(CATALOG_PATH)).shelves || [];
  } catch (err) {
    catalog = [];
  }

  libraryLedeEl.textContent = home
    ? "Documents stand on shelves in layers/4-library/shelves on the owner's machine. Library Mode answers from the shelves alone, with no key."
    : "This page has no home server behind it, so shelves added here live only in this browser. Run node server.js at home to keep them in layers/4-library/shelves.";

  renderLibrary();
  wireLibraryForms();
}

initLibrary();

// -------------------------------------------------- the foundation (rev 2)
// The core's fingerprints are checked by the server on every start. This
// page shows the verdict as it is; with no server behind it, it says the
// check runs at home.

const integrityEl = document.getElementById("integrity");

const INTEGRITY_WORDS = {
  intact: "The core is intact: the SHA-256 of every core file matches the birth record's seal.",
  altered: "The core has been altered: a core file no longer matches the seal.",
  unsealed: "The birth record is not sealed yet. The seal is written on the server's first start at home.",
  "no-record": "No birth record stands here."
};

async function loadIntegrity() {
  integrityEl.textContent = "";

  let data;
  try {
    data = await api("/api/integrity");
  } catch (err) {
    integrityEl.appendChild(
      el(
        "p",
        "integrity-note",
        "No server stands behind this page: the core's fingerprints are checked when Bridge starts at home."
      )
    );
    return;
  }

  integrityEl.appendChild(
    el(
      "p",
      "integrity-verdict integrity-" + data.verdict,
      INTEGRITY_WORDS[data.verdict] || "Integrity: " + data.verdict
    )
  );

  if (data.sealed && Array.isArray(data.core) && data.core.length) {
    const list = el("ul", "integrity-list");
    for (const entry of data.core) {
      const row = el("li", "integrity-row integrity-" + entry.verdict);
      row.appendChild(el("span", "integrity-path", entry.path));
      row.appendChild(el("span", "integrity-word", entry.verdict));
      if (entry.actual) row.appendChild(el("span", "integrity-hash", entry.actual.slice(0, 16) + "…"));
      list.appendChild(row);
    }
    integrityEl.appendChild(list);
  }

  if (data.checkedAt) {
    integrityEl.appendChild(el("p", "integrity-stamp", "Checked at boot: " + data.checkedAt));
  }
}

loadIntegrity();
