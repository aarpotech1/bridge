// BRIDGE — the server on the owner's machine.
// Serves the panel and its papers. On its first run it seals the birth
// record: SHA-256 of the frozen core, written in as the fingerprints.

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const library = require("./layers/4-library/store");
const reasonerReview = require("./layers/5-reasoner/review");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8080;
const HOST = "0.0.0.0";

const CORE_FILES = [
  "layers/1-core/layer.json",
  "layers/1-core/doctrine.md",
  "layers/1-core/seed.md"
];

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8"
};

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

// The birth papers are drawn with the seal pending; the first run fills it in
// and the core is frozen from then on.
function sealBirthRecord() {
  const recordPath = path.join(ROOT, "BIRTH-RECORD.txt");
  let record;
  try {
    record = fs.readFileSync(recordPath, "utf8");
  } catch (err) {
    return;
  }
  if (!record.includes("__SEAL_PENDING__")) return;

  const hashes = {};
  for (const rel of CORE_FILES) {
    const full = path.join(ROOT, rel);
    if (fs.existsSync(full)) hashes[rel] = sha256(full);
  }

  const lines = record.split("\n").map((line) => {
    if (!line.includes("__SEAL_PENDING__")) return line;
    for (const rel of Object.keys(hashes)) {
      if (line.includes(rel)) {
        return line.replace("__SEAL_PENDING__", hashes[rel]);
      }
    }
    if (line.includes("sealed at")) {
      return line.replace("__SEAL_PENDING__", new Date().toISOString());
    }
    return line;
  });

  fs.writeFileSync(recordPath, lines.join("\n"), "utf8");
  console.log("Birth record sealed: the core is frozen.");
}

function send(res, status, type, body) {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(body);
}

const BODY_LIMIT = 2 * 1024 * 1024;

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > BODY_LIMIT) {
        reject(new Error("That document is too big (2 MB is the limit)."));
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function readJson(req) {
  const raw = await readBody(req);
  if (!raw.trim()) return {};
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error("The request body was not JSON.");
  }
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data));
}

// Revision 2: the core is only frozen if something checks it. The birth
// record holds the SHA-256 of every core file; every start verifies them.
function readSeal(record) {
  const seal = {};
  record.split("\n").forEach((line) => {
    const match = line.match(/^\s*(layers\/1-core\/[^\s]+)\s+\.*\s*([a-f0-9]{64})\s*$/);
    if (match) seal[match[1]] = match[2];
  });
  return seal;
}

function checkIntegrity() {
  let record;
  try {
    record = fs.readFileSync(path.join(ROOT, "BIRTH-RECORD.txt"), "utf8");
  } catch (err) {
    return { verdict: "no-record", sealed: false, core: [] };
  }

  if (record.includes("__SEAL_PENDING__")) {
    return { verdict: "unsealed", sealed: false, core: [] };
  }

  const seal = readSeal(record);
  const core = CORE_FILES.map((rel) => {
    const expected = seal[rel] || null;
    let actual = null;
    try {
      actual = sha256(path.join(ROOT, rel));
    } catch (err) {
      actual = null;
    }
    let verdict;
    if (!expected) verdict = "unsealed";
    else if (!actual) verdict = "missing";
    else if (actual === expected) verdict = "intact";
    else verdict = "altered";
    return { path: rel, expected: expected, actual: actual, verdict: verdict };
  });

  return {
    verdict: core.every((entry) => entry.verdict === "intact") ? "intact" : "altered",
    sealed: true,
    checkedAt: new Date().toISOString(),
    core: core
  };
}

// A shelf document that is a link points inside the Library folder. The
// route reads it for Library Mode; nothing outside layers/4-library/ is
// reachable through a link, and no text is copied into the shelf.
const LIBRARY_DIR = path.join(ROOT, "layers", "4-library");

function linkFilePath(link) {
  const clean = String(link || "").trim();
  if (!clean || clean.startsWith("/") || clean.includes("\\")) return null;
  const full = path.normalize(path.join(LIBRARY_DIR, clean));
  if (full !== LIBRARY_DIR && !full.startsWith(LIBRARY_DIR + path.sep)) return null;
  return full;
}

// The Library's shelf routes: /api/library and under /api/library/shelves.
async function handleLibrary(req, res, pathname, url) {
  const parts = pathname.split("/").filter(Boolean);
  // parts: ["api", "library", ...]

  if (parts.length === 2 && req.method === "GET") {
    return sendJson(res, 200, { shelves: library.listShelves() });
  }

  if (parts[2] === "shelves" && parts.length === 3 && req.method === "POST") {
    return sendJson(res, 200, { shelves: library.createShelf(await readJson(req)) });
  }

  if (parts[2] === "enroll" && parts.length === 3 && req.method === "POST") {
    return sendJson(res, 200, { shelves: library.createShelf(await readJson(req)) });
  }

  if (parts[2] === "shelves" && parts.length === 4 && req.method === "DELETE") {
    try {
      return sendJson(res, 200, { shelves: library.removeShelf(parts[3]) });
    } catch (err) {
      return sendJson(res, 404, { error: err.message });
    }
  }

  if (parts[2] === "shelves" && parts[4] === "documents" && parts.length === 5 && req.method === "POST") {
    return sendJson(res, 200, { shelves: library.addDocument(parts[3], await readJson(req)) });
  }

  if (parts[2] === "shelves" && parts[4] === "documents" && parts.length === 6 && req.method === "DELETE") {
    return sendJson(res, 200, { shelves: library.removeDocument(parts[3], parts[5]) });
  }

  if (parts[2] === "read" && parts.length === 3 && req.method === "GET") {
    const link = url.searchParams.get("link");
    const full = linkFilePath(link);
    if (!full) return sendJson(res, 400, { error: "That is not a link inside the Library." });
    try {
      const text = fs.readFileSync(full, "utf8");
      return sendJson(res, 200, { link: link, text: text });
    } catch (err) {
      return sendJson(res, 404, { error: "The link leads nowhere: " + link });
    }
  }

  return sendJson(res, 404, { error: "No such shelf route." });
}

const server = http.createServer(async (req, res) => {
  let pathname;
  let url;
  try {
    url = new URL(req.url, "http://localhost");
    pathname = decodeURIComponent(url.pathname);
  } catch (err) {
    return send(res, 400, "text/plain; charset=utf-8", "Bad request\n");
  }

  if (pathname.startsWith("/api/")) {
    if (pathname === "/api/integrity" && req.method === "GET") {
      return sendJson(res, 200, checkIntegrity());
    }
    if (pathname === "/api/reasoner/review" && req.method === "GET") {
      const shelfId = url.searchParams.get("shelf") || "gold-1-boot-switch";
      try {
        return sendJson(res, 200, reasonerReview.review(shelfId));
      } catch (err) {
        return sendJson(res, 404, { error: err.message });
      }
    }
    try {
      return await handleLibrary(req, res, pathname, url);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === "/") pathname = "/index.html";

  const full = path.join(ROOT, path.normalize(pathname));
  if (full !== ROOT && !full.startsWith(ROOT + path.sep)) {
    return send(res, 403, "text/plain; charset=utf-8", "Forbidden\n");
  }

  fs.readFile(full, (err, data) => {
    if (err) {
      return send(res, 404, "text/plain; charset=utf-8", "Not found\n");
    }
    const type = TYPES[path.extname(full).toLowerCase()] || "application/octet-stream";
    send(res, 200, type, data);
  });
});

sealBirthRecord();
server.listen(PORT, HOST, () => {
  const integrity = checkIntegrity();
  console.log("BRIDGE stands at http://localhost:" + PORT);
  console.log("Core integrity: " + integrity.verdict + " (revision 2, checked at boot)");
});
