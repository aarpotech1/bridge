// BRIDGE — Library Mode: passages and search over the owner's shelves.
// No key, no network, no model: everything here runs on what stands on
// the shelves, and says so plainly when they hold nothing.

(function (global) {
  "use strict";

  var STOP = {};
  (
    "the a an and or but if then than that this these those there here of in on at to " +
    "for from by with without about into over under is are was were be been being am " +
    "do does did done has have had having will would shall should can could may might " +
    "i me my we our us you your he she it its they them their who whom whose which what " +
    "when where why how not no yes so as all any some each every more most very just " +
    "please tell says say said explain describe give show about"
  )
    .split(" ")
    .forEach(function (word) {
      STOP[word] = true;
    });

  var MAX_PASSAGE = 700;

  // A skill's SKILL.md opens with YAML front matter and headings; neither
  // is the prose an answer should rest on.
  function stripMarkup(text) {
    return String(text || "")
      .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "")
      .replace(/^#{1,6}\s+/gm, "");
  }

  function tokenize(text) {
    var words = String(text || "").toLowerCase().match(/[a-z0-9]+/g) || [];
    var out = [];
    for (var i = 0; i < words.length; i++) {
      var word = words[i];
      if (word.length > 2 && !STOP[word]) out.push(word);
    }
    return out;
  }

  function unique(words) {
    var seen = {};
    var out = [];
    words.forEach(function (word) {
      if (!seen[word]) {
        seen[word] = true;
        out.push(word);
      }
    });
    return out;
  }

  function chunkBySentence(block) {
    var bits = block.match(/[^.!?]+[.!?]*\s*/g) || [block];
    var chunks = [];
    var current = "";
    bits.forEach(function (bit) {
      if (current && (current + bit).length > MAX_PASSAGE) {
        chunks.push(current);
        current = bit;
      } else {
        current += bit;
      }
    });
    if (current.trim()) chunks.push(current);
    return chunks;
  }

  // A passage is a paragraph, or a long paragraph cut at sentences.
  function passages(text) {
    var out = [];
    stripMarkup(text)
      .split(/\n\s*\n/)
      .forEach(function (block) {
        var clean = block.replace(/\s+/g, " ").trim();
        if (!clean) return;
        if (clean.length <= MAX_PASSAGE) {
          out.push(clean);
        } else {
          chunkBySentence(clean).forEach(function (chunk) {
            var tidy = chunk.trim();
            if (tidy) out.push(tidy);
          });
        }
      });
    return out;
  }

  function countTokens(text) {
    var counts = {};
    tokenize(text).forEach(function (token) {
      counts[token] = (counts[token] || 0) + 1;
    });
    return counts;
  }

  // A shelf's documents are either text or links to text that stands
  // somewhere else — a skill folder's SKILL.md, for one. The link is
  // followed by `loader`, and the index holds what was read through it:
  // no text is copied into the shelf.
  function buildIndex(shelves, loader) {
    var items = [];
    var missing = [];
    var linked = 0;

    (shelves || []).forEach(function (shelf) {
      (shelf.documents || []).forEach(function (doc) {
        if (doc.link) {
          linked++;
          var text = null;
          if (typeof loader === "function") {
            try {
              text = loader(doc.link);
            } catch (err) {
              text = null;
            }
          }
          if (!text) {
            missing.push({
              shelfId: shelf.id,
              shelfTitle: shelf.title,
              docId: doc.id,
              docTitle: doc.title,
              link: doc.link
            });
            return;
          }
          passages(text).forEach(function (chunk, i) {
            var tokens = tokenize(chunk);
            items.push({
              shelfId: shelf.id,
              shelfTitle: shelf.title,
              docId: doc.id,
              docTitle: doc.title,
              link: doc.link,
              number: i + 1,
              text: chunk,
              counts: countTokens(chunk),
              length: tokens.length
            });
          });
          return;
        }

        passages(doc.text).forEach(function (chunk, i) {
          var tokens = tokenize(chunk);
          items.push({
            shelfId: shelf.id,
            shelfTitle: shelf.title,
            docId: doc.id,
            docTitle: doc.title,
            number: i + 1,
            text: chunk,
            counts: countTokens(chunk),
            length: tokens.length
          });
        });
      });
    });
    return { passages: items, missing: missing, linked: linked };
  }

  // Words of the question that weigh; a passage answers only when it holds
  // enough of them to be an answer, and not a coincidence.
  function search(index, question, limit) {
    var terms = unique(tokenize(question));
    var items = (index && index.passages) || [];
    var result = { terms: terms, passagesChecked: items.length, hits: [] };
    if (!terms.length || !items.length) return result;

    var needed = terms.length <= 2 ? 1 : Math.max(2, Math.ceil(terms.length * 0.4));

    var df = {};
    terms.forEach(function (term) {
      df[term] = 0;
    });
    items.forEach(function (passage) {
      terms.forEach(function (term) {
        if (passage.counts[term]) df[term]++;
      });
    });

    var scored = [];
    items.forEach(function (passage) {
      var matched = 0;
      var score = 0;
      terms.forEach(function (term) {
        var tf = passage.counts[term] || 0;
        if (!tf) return;
        matched++;
        var idf = Math.log(1 + items.length / (1 + df[term]));
        score += (1 + Math.log(1 + tf)) * idf;
      });
      if (matched < needed) return;
      if (matched / terms.length < 0.4) return;
      scored.push({
        passage: passage,
        score: score / Math.sqrt(Math.max(4, passage.length)),
        matched: matched,
        coverage: matched / terms.length
      });
    });

    scored.sort(function (a, b) {
      return b.score - a.score || b.coverage - a.coverage;
    });
    result.hits = scored.slice(0, limit || 3);
    return result;
  }

  global.BridgeLibrary = {
    tokenize: tokenize,
    passages: passages,
    buildIndex: buildIndex,
    search: search
  };
})(typeof window !== "undefined" ? window : this);
