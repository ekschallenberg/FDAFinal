// Run with Node:   node tests/grader.test.js
// Or with macOS's built-in JavaScript engine (no install needed):
//   /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc js/data.js js/grader.js tests/grader.test.js
const isNode = typeof require !== "undefined" && typeof module !== "undefined";
const Q = isNode ? require("../js/data.js") : QUESTIONS;
const G = isNode ? require("../js/grader.js") : Grader;
const log = typeof print === "function" ? print : console.log;

let failures = 0;
const fail = (msg) => { failures++; log("FAIL  " + msg); };

// 1. Data sanity
if (Q.length !== 70) fail(`expected 70 questions, found ${Q.length}`);
Q.forEach((q, i) => {
  if (q.id !== i + 1) fail(`Q${i + 1} has id ${q.id}`);
  const p = G.parse(q);
  if (!p.concepts.length) fail(`Q${q.id} has no key points`);
  p.concepts.forEach((c) => { if (!c.syns.length) fail(`Q${q.id} key point "${c.text}" has no usable synonyms`); });
});

// 2. The model answer itself must be graded fully correct, and a nonsense answer must not.
Q.forEach((q) => {
  const p = G.parse(q);
  const r = G.grade(q, p.plain);
  if (r.hits !== r.total) {
    fail(`Q${q.id}: model answer covers only ${r.hits}/${r.total} key points -> missing: ` +
      r.concepts.filter((c) => !c.hit).map((c) => `"${c.text}"`).join(", "));
  }
  const junk = G.grade(q, "I really have no idea about this one, sorry");
  if (junk.correct) fail(`Q${q.id}: junk answer was marked correct`);
  if (G.grade(q, "").correct) fail(`Q${q.id}: blank answer was marked correct`);
});

// 3. A few realistic paraphrases (expected verdicts)
const byId = (id) => Q.find((q) => q.id === id);
const cases = [
  [1, "Excel treated it as a number so the leading zero got dropped. Import it as text.", true],
  [1, "Excel messed up the formatting", false],
  [5, "It reads B7. Use $B$6 absolute reference", true],
  [5, "It reads C6", false],
  [18, "The mean is higher than the median since the big values drag the mean up.", true],
  [18, "The mean is lower than the median", false],
  [26, "Column total is all loans in 2022; row total is all home purchase loans across the years.", true],
  [39, "No, SELECT only reads the data, it doesn't modify it.", true],
  [39, "Yes it changes the data", false],
  [46, "Yes, because AND is evaluated before OR. Add parentheses.", true],
  [50, "NULL is unknown so a comparison is never true. Use IS NULL", true],
  [55, "COUNT(*) is 100 and COUNT(phone) is 80", true],
  [55, "COUNT(*) is 100 and COUNT(phone) is 20", false],
  [59, "WHERE, then GROUP BY, then ORDER BY, then LIMIT", true],
  [59, "ORDER BY, WHERE, LIMIT, GROUP BY", false],
  [66, "It gives 1500 because the total is repeated on all three rows", true],
  [68, "XLOOKUP returns one (first match) and the join gives three rows", true],
];
cases.forEach(([id, ans, want]) => {
  const r = G.grade(byId(id), ans);
  if (r.correct !== want) fail(`Q${id}: "${ans}" expected ${want ? "correct" : "incorrect"} but got ${r.correct} (${r.hits}/${r.total}, need ${r.need})`);
});

log(failures ? `\n${failures} failure(s)` : `All checks passed (${Q.length} questions).`);
if (typeof process !== "undefined") process.exit(failures ? 1 : 0);
