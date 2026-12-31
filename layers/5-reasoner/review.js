#!/usr/bin/env node
// BRIDGE — a review pass over one shelf, with no key.
//
// The checklist for the shelf stands in layers/5-reasoner/probes/<shelf>.json.
// Each question is asked of the shelf alone (Library Mode); the answer is a
// SHELF part with its shelf, document and passage quoted, or an UNPROVEN part
// that names what would prove it. A question whose probe names a term the
// quote must hold is only answered when the quote holds it.
//
// Usage:
//   node layers/5-reasoner/review.js gold-1-boot-switch          (report to stdout)
//   node layers/5-reasoner/review.js gold-1-boot-switch --write  (also writes the report to the ledger notes)
// Exit 0 only when every question is answered from the shelf.

const fs = require("fs");
const path = require("path");
const reasoner = require("./reasoner");

const PROBES_DIR = path.join(__dirname, "probes");
const NOTES_DIR = path.join(__dirname, "..", "3-ledger", "notes");

function loadProbes(shelfId) {
  const file = path.join(PROBES_DIR, shelfId + ".json");
  const probes = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(probes.questions) || !probes.questions.length) {
    throw new Error("The probe sheet for " + shelfId + " holds no questions.");
  }
  return probes;
}

function quoteBlock(text) {
  return String(text)
    .split("\n")
    .map((line) => "> " + line)
    .join("\n");
}

function review(shelfId) {
  const shelf = reasoner.shelfById(shelfId);
  if (!shelf) throw new Error("That shelf does not stand here: " + shelfId);
  const probes = loadProbes(shelfId);

  const lines = [];
  lines.push("# Roger's review — " + shelf.title);
  lines.push("");
  lines.push("- shelf: `" + shelf.id + "`");
  lines.push("- chair: NONE — the pass with the mind absent (Library Mode), no key");
  lines.push("- shelf documents: " + shelf.documents.length);
  const shelfIndex = reasoner.buildShelfIndex(shelf);
  if (shelfIndex.missing.length) {
    lines.push(
      "- **UNPROVEN links:** " +
        shelfIndex.missing.length +
        " document link(s) on the shelf lead nowhere and were not read"
    );
  }
  lines.push("- questions asked of the shelf: " + probes.questions.length);
  lines.push("");

  let answered = 0;
  const outcomes = [];

  probes.questions.forEach((probe, i) => {
    const pass = reasoner.ask(shelf, probe.question, 5);
    const expected = probe.expect ? String(probe.expect).toLowerCase() : null;
    const proving = pass.parts.find(
      (part) =>
        part.label === "SHELF" &&
        (!expected || String(part.quote).toLowerCase().includes(expected))
    );
    const ok = Boolean(proving);
    if (ok) answered++;
    outcomes.push({ id: probe.id, ok: ok });

    lines.push("## " + (i + 1) + ". " + probe.question);
    lines.push("");
    if (ok) {
      lines.push(
        "**SHELF** — " +
          proving.shelfTitle +
          " / " +
          proving.docTitle +
          " / passage " +
          proving.number
      );
      lines.push("");
      lines.push(quoteBlock(proving.quote));
      if (expected) {
        lines.push("");
        lines.push("_The quote holds the expected term: `" + probe.expect + "`._");
      }
    } else {
      lines.push("**UNPROVEN** — no passage on `" + shelf.id + "` answers this question.");
      if (expected) {
        lines.push("");
        lines.push("_Expected term not found in any answering quote: `" + probe.expect + "`._");
      }
      lines.push("");
      lines.push(
        "What would prove it: a passage on the shelf that states it, a built part, or a measured test."
      );
    }
    lines.push("");
  });

  const questions = probes.questions.length;
  lines.push("---");
  lines.push("");
  lines.push(
    "**Result:** " + answered + " of " + questions + " questions answered from the shelf" +
      (answered === questions ? ", none UNPROVEN." : ", " + (questions - answered) + " UNPROVEN.")
  );
  lines.push("");
  lines.push(
    "This review proves only what the shelf SAYS (SHELF parts, quoted). It proves nothing about a built board, and a question the shelf does not answer stays UNPROVEN."
  );
  lines.push("");
  lines.push("— Roger (BRIDGE), the pass with no mind in the chair. AARPOTECH.");
  lines.push("");

  return {
    shelfId: shelf.id,
    shelfTitle: shelf.title,
    provider: "NONE",
    mode: "Library Mode",
    questions: questions,
    answered: answered,
    unproven: questions - answered,
    passed: answered === questions,
    outcomes: outcomes,
    markdown: lines.join("\n")
  };
}

function main() {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const shelfId = args.find((arg) => !arg.startsWith("--"));
  if (!shelfId) {
    console.error("Usage: node layers/5-reasoner/review.js <shelf-id> [--write]");
    process.exit(2);
  }
  let report;
  try {
    report = review(shelfId);
  } catch (err) {
    console.error("Review failed: " + err.message);
    process.exit(1);
  }
  console.log(report.markdown);
  if (write) {
    fs.mkdirSync(NOTES_DIR, { recursive: true });
    const file = path.join(NOTES_DIR, shelfId + "-review.md");
    fs.writeFileSync(file, report.markdown, "utf8");
    console.log("Written to " + path.relative(path.join(__dirname, "..", ".."), file));
  }
  process.exit(report.passed ? 0 : 1);
}

module.exports = { review };

if (require.main === module) {
  main();
}
