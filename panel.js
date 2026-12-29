// ROGER — the panel.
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
    " layer cards found. The core is sealed at birth; the rest stand waiting their turn in the build order.";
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
