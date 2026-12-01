/*
 * Open-response grader.
 *
 * Each model answer in data.js marks its "key points" with [[shown text::synonym::synonym]].
 * A key point is covered when the student's answer contains every word of at least one synonym.
 * Word endings (-s, -ed, -ing ...) are ignored and one-letter typos are forgiven.
 * The answer is marked correct when enough key points are covered (see questionNeed).
 */
(function (root) {
  "use strict";

  const STOP = new Set(
    ("a an the of to is are it in on that this for with as by be at so then than its from was were " +
      "can will does do did has have had would should could may might also just very into about " +
      "there their they them these those which each i you we our your my me").split(" ")
  );

  function stem(w) {
    if (/^\d+$/.test(w) || w.length <= 3) return w;
    w = w.replace(/ies$/, "y").replace(/s$/, "");
    w = w.replace(/(ing|ed|ly|al|ion)$/, "");
    w = w.replace(/e$/, "");
    return w;
  }

  function normalizeText(s) {
    return String(s)
      .toLowerCase()
      .replace(/<>|!=/g, " notequal ")
      .replace(/[$’']/g, "")
      .replace(/(\d),(?=\d{3}\b)/g, "$1");
  }

  /** Content-word stems of a piece of text. */
  function stems(s) {
    const out = [];
    for (const t of normalizeText(s).match(/[a-z0-9]+/g) || []) {
      if (STOP.has(t)) continue;
      out.push(stem(t));
    }
    return out;
  }

  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (Math.abs(m - n) > 2) return 3;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }

  function tokenMatch(a, b) {
    if (a === b) return true;
    if (/^\d+$/.test(a) || /^\d+$/.test(b)) return false;
    const len = Math.max(a.length, b.length);
    if (len >= 9) return lev(a, b) <= 2;
    if (len >= 6) return lev(a, b) <= 1;
    return false;
  }

  /** Split a model answer into text pieces and key points. Cached on the question object. */
  function parse(q) {
    if (q._parsed) return q._parsed;
    const parts = [];
    const concepts = [];
    const re = /\[\[(.+?)\]\]/g;
    let last = 0, m;
    while ((m = re.exec(q.a))) {
      if (m.index > last) parts.push({ text: q.a.slice(last, m.index) });
      const bits = m[1].split("::").map((s) => s.trim()).filter(Boolean);
      const concept = { text: bits[0], syns: bits.slice(1).map(compileSyn).filter(Boolean) };
      concepts.push(concept);
      parts.push({ text: concept.text, concept: concepts.length - 1 });
      last = m.index + m[0].length;
    }
    if (last < q.a.length) parts.push({ text: q.a.slice(last) });
    const plain = parts.map((p) => p.text).join("");
    q._parsed = { parts, concepts, plain };
    return q._parsed;
  }

  function compileSyn(s) {
    if (s[0] === "~") return { re: new RegExp(s.slice(1)) };
    const toks = Array.from(new Set(stems(s)));
    return toks.length ? { toks } : null;
  }

  function questionNeed(q) {
    const total = parse(q).concepts.length;
    if (q.need) return Math.min(q.need, total);
    return Math.max(1, Math.ceil(total * 0.6));
  }

  /** Grade the student's text against a question. */
  function grade(q, userText) {
    const { concepts } = parse(q);
    const text = String(userText || "");
    const userStems = stems(text);
    const lower = text.toLowerCase();
    const used = new Set(); // user stems that earned credit (for highlighting)

    const results = concepts.map((c) => {
      for (const syn of c.syns) {
        if (syn.re) {
          if (syn.re.test(lower)) return { text: c.text, hit: true };
          continue;
        }
        const matched = [];
        let ok = true;
        for (const t of syn.toks) {
          const u = userStems.find((x) => tokenMatch(t, x));
          if (u === undefined) { ok = false; break; }
          matched.push(u);
        }
        if (ok) {
          matched.forEach((u) => used.add(u));
          return { text: c.text, hit: true };
        }
      }
      return { text: c.text, hit: false };
    });

    const hits = results.filter((r) => r.hit).length;
    const need = questionNeed(q);
    const blank = userStems.length === 0;
    return {
      concepts: results,
      hits,
      total: results.length,
      need,
      correct: !blank && hits >= need,
      partial: !blank && hits > 0 && hits < need,
      blank,
      used,
    };
  }

  /** Split the student's text into words/other so the UI can highlight the words that earned credit. */
  function userSegments(text, used) {
    const segs = [];
    const re = /([A-Za-z0-9]+)|([^A-Za-z0-9]+)/g;
    let m;
    while ((m = re.exec(text))) {
      if (m[1]) {
        const t = normalizeText(m[1]).match(/[a-z0-9]+/);
        const st = t && !STOP.has(t[0]) ? stem(t[0]) : null;
        segs.push({ text: m[1], hit: st !== null && used.has(st) });
      } else segs.push({ text: m[2], hit: false });
    }
    return segs;
  }

  const api = { parse, grade, userSegments, questionNeed, stems };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.Grader = api;
})(typeof window !== "undefined" ? window : globalThis);
