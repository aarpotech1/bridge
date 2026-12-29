// ROGER — the server on the owner's machine.
// Serves the panel and its papers. On its first run it seals the birth
// record: SHA-256 of the frozen core, written in as the fingerprints.

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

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

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch (err) {
    return send(res, 400, "text/plain; charset=utf-8", "Bad request\n");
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
  console.log("ROGER stands at http://localhost:" + PORT);
});
