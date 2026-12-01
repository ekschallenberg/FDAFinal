/* Quiz tab: open-response questions, auto-graded with highlighted differences and manual override. */
(function () {
  "use strict";
  const { Store, icons, esc, shuffle, SECTIONS, sectionLabel, pills } = App;
  const app = document.getElementById("app");
  const $ = (id) => document.getElementById(id);

  const setup = {
    count: Store.pref("quiz", "count", 10), // number | "all"
    pool: Store.pref("quiz", "pool", "all"), // "all" | "starred"
    section: Store.pref("quiz", "section", "all"),
  };
  let session = null; // { items:[{q, answer, res, override}], i, phase: "ask" | "feedback" }

  const outcome = (it) => (it.override !== null ? it.override : it.res.correct);
  const poolList = () =>
    QUESTIONS.filter((q) => (setup.section === "all" || q.section === setup.section) && (setup.pool === "all" || Store.isStarred(q.id)));

  /* ============ SETUP ============ */
  function renderSetup() {
    session = null;
    const starTotal = Store.starCount();
    app.innerHTML = `
      <h1 class="page-title">Quiz</h1>
      <p class="page-sub">Open-response practice. Type your answer in your own words — it's checked against the key points of the model answer.</p>
      <div class="panel">
        <div class="field">
          <h3>Which questions?</h3>
          <p>Use every question, or only the ones you starred on the Review tab.</p>
          <div class="pills" id="qPool"></div>
          ${starTotal === 0 ? `<p class="tiny-note" style="margin-top:8px">You haven't starred anything yet — star cards on the <a href="index.html">Review</a> tab to use this filter.</p>` : ""}
        </div>
        <div class="field">
          <h3>Section</h3>
          <div class="pills" id="qSection"></div>
        </div>
        <div class="field">
          <h3>How many questions?</h3>
          <div class="count-row"><div class="pills" id="qCount"></div>
            <label class="tiny-note">or custom <input class="num-input" id="qCustom" type="number" min="1" inputmode="numeric" placeholder="#"></label></div>
        </div>
        <div class="avail" id="avail"></div>
        <button class="btn big" id="startBtn">Start quiz</button>
        <p class="tiny-note" style="margin-top:14px">Questions are shuffled each time. You can override any grade, during the quiz or on the results page.</p>
      </div>`;

    pills($("qPool"), [
      { value: "all", label: "All questions" },
      { value: "starred", label: `★ Starred only (${starTotal})`, disabled: starTotal === 0 },
    ], setup.pool, (v) => { setup.pool = v; persist(); refresh(); });
    pills($("qSection"),
      [{ value: "all", label: "All sections" }].concat(SECTIONS.map((s) => ({ value: s, label: sectionLabel(s) }))),
      setup.section, (v) => { setup.section = v; persist(); refresh(); });
    drawCountPills();
    $("qCustom").addEventListener("input", (e) => {
      const n = parseInt(e.target.value, 10);
      if (n > 0) { setup.count = n; persist(); document.querySelectorAll("#qCount .pill").forEach((p) => p.classList.remove("on")); refresh(); }
    });
    $("startBtn").addEventListener("click", () => start(shuffle(poolList()).slice(0, wanted())));
    refresh();
  }

  function drawCountPills() {
    const preset = [5, 10, 20, 30].map((n) => ({ value: String(n), label: String(n) })).concat([{ value: "all", label: "All" }]);
    const cur = setup.count === "all" ? "all" : String(setup.count);
    pills($("qCount"), preset, cur, (v) => { setup.count = v === "all" ? "all" : +v; $("qCustom").value = ""; persist(); refresh(); });
  }

  const wanted = () => (setup.count === "all" ? poolList().length : Math.min(setup.count, poolList().length));
  const persist = () => { Store.setPref("quiz", "count", setup.count); Store.setPref("quiz", "pool", setup.pool); Store.setPref("quiz", "section", setup.section); };

  function refresh() {
    const avail = poolList().length, n = wanted();
    const box = $("avail"), btn = $("startBtn");
    if (!box) return;
    box.classList.toggle("bad", avail === 0);
    box.textContent = avail === 0
      ? "No questions match these filters. Star some cards on the Review tab, or change the filters."
      : `${avail} question${avail === 1 ? "" : "s"} available · this quiz will have ${n}${typeof setup.count === "number" && setup.count > avail ? ` (you asked for ${setup.count})` : ""}`;
    btn.disabled = avail === 0;
  }

  /* ============ SESSION ============ */
  function start(questions) {
    if (!questions.length) return;
    session = { items: questions.map((q) => ({ q, answer: "", res: null, override: null })), i: 0, phase: "ask" };
    renderQuestion();
  }

  function head() {
    const n = session.items.length, done = session.i + (session.phase === "feedback" ? 1 : 0);
    return `<div class="q-head">
      <button class="icon-btn" id="quitBtn" title="Quit quiz" aria-label="Quit quiz">${icons.cross}</button>
      <div class="bar"><i class="k" style="width:${(done / n) * 100}%"></i></div>
      <span class="small-count">${session.i + 1} of ${n}</span></div>`;
  }

  function starButton(q) {
    const on = Store.isStarred(q.id);
    return `<button type="button" class="card-star${on ? " on" : ""}" id="starBtn" aria-pressed="${on}" title="Star this question" aria-label="Star this question">${icons.star(on)}</button>`;
  }
  function wireCommon() {
    $("quitBtn").addEventListener("click", () => { if (confirm("Quit this quiz? Your answers so far will be lost.")) renderSetup(); });
    const sb = $("starBtn");
    if (sb) sb.addEventListener("click", () => {
      const q = session.items[session.i].q, on = Store.toggleStar(q.id);
      sb.classList.toggle("on", on); sb.setAttribute("aria-pressed", on); sb.innerHTML = icons.star(on);
    });
  }

  /* ---------- asking ---------- */
  function renderQuestion() {
    const it = session.items[session.i];
    session.phase = "ask";
    app.innerHTML = `${head()}
      <div class="qcard">
        ${starButton(it.q)}
        <div class="tag">Question ${it.q.id} · ${esc(sectionLabel(it.q.section))}</div>
        <p class="qtext">${esc(it.q.q)}</p>
        <textarea class="answer" id="ans" placeholder="Type your answer…" aria-label="Your answer" autofocus></textarea>
        <div class="q-actions">
          <button type="button" class="linkish" id="skipBtn">Don't know</button>
          <span class="hint-text"><kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd> to check</span>
          <button type="button" class="btn" id="checkBtn">Check answer</button>
        </div>
      </div>`;
    wireCommon();
    const ta = $("ans");
    ta.focus();
    const submit = () => submitAnswer(ta.value);
    $("checkBtn").addEventListener("click", submit);
    $("skipBtn").addEventListener("click", () => submitAnswer(""));
    ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); } });
  }

  function submitAnswer(text) {
    const it = session.items[session.i];
    it.answer = text.trim();
    it.res = Grader.grade(it.q, it.answer);
    it.override = null;
    session.phase = "feedback";
    renderFeedback();
  }

  /* ---------- feedback pieces ---------- */
  function userHtml(it) {
    if (!it.answer) return `<em class="tiny-note">(no answer)</em>`;
    return Grader.userSegments(it.answer, it.res.used).map((s) => (s.hit ? `<mark class="hit">${esc(s.text)}</mark>` : esc(s.text))).join("");
  }
  function modelHtml(it) {
    return Grader.parse(it.q).parts
      .map((p) => (p.concept === undefined ? esc(p.text) : `<mark class="${it.res.concepts[p.concept].hit ? "ok" : "miss"}">${esc(p.text)}</mark>`))
      .join("");
  }
  function verdictHtml(it) {
    const r = it.res, miss = r.total - r.hits;
    let cls, title, sub;
    if (r.blank) { cls = "bad"; title = "No answer"; sub = "Read the answer below, then try again next time."; }
    else if (r.correct && miss === 0) { cls = "good"; title = "Correct!"; sub = "Your answer covers every key point."; }
    else if (r.correct) { cls = "good"; title = "Marked correct — with differences"; sub = `Close enough, but ${miss} key point${miss > 1 ? "s" : ""} differ (highlighted in yellow). Override below if you disagree.`; }
    else if (r.partial) { cls = "bad"; title = "Partly there"; sub = `You covered ${r.hits} of ${r.total} key points; ${r.need} were needed. If it was close enough, override below.`; }
    else { cls = "bad"; title = "Not quite"; sub = "None of the key points were matched — compare with the answer below. Wrong grade? Override it."; }
    return `<div class="verdict ${cls}">${cls === "good" ? icons.check : icons.cross}<div>${title}<small>${sub}</small></div></div>`;
  }
  function compareHtml(it) {
    const missing = it.res.concepts.filter((c) => !c.hit);
    return `<div class="compare">
        <div class="box"><h4>Your answer</h4><div class="body">${userHtml(it)}</div></div>
        <div class="box"><h4>Model answer</h4><div class="body">${modelHtml(it)}</div></div>
      </div>
      <div class="legend"><span><mark class="ok">green</mark> key point you covered</span><span><mark class="miss">yellow</mark> key point missing or different</span></div>
      ${missing.length && !it.res.blank ? `<div class="missed"><b>Differences to check:</b><ul>${missing.map((c) => `<li>${esc(c.text)}</li>`).join("")}</ul></div>` : ""}`;
  }
  function overrideHtml(it, idx) {
    const right = outcome(it);
    return `<div class="override">
        <span class="lbl">Your call:</span>
        <span class="seg" role="group" aria-label="Mark this answer">
          <button type="button" class="yes${right ? " on" : ""}" data-set="1" data-idx="${idx}" aria-pressed="${right}">${icons.check.replace(/22/g, "16")} Correct</button>
          <button type="button" class="no${!right ? " on" : ""}" data-set="0" data-idx="${idx}" aria-pressed="${!right}">${icons.cross.replace(/22/g, "16")} Incorrect</button>
        </span>
        ${it.override !== null ? `<span class="edited">you overrode the grade</span>` : `<span class="tiny-note">auto-graded — change it if you were closer (or further) than the checker thinks</span>`}
      </div>`;
  }
  function wireOverride(root, onChange) {
    root.querySelectorAll(".override [data-set]").forEach((b) =>
      b.addEventListener("click", () => {
        const it = session.items[+b.dataset.idx], val = b.dataset.set === "1";
        it.override = val === it.res.correct ? null : val;
        onChange(it);
      }));
  }

  /* ---------- feedback ---------- */
  function renderFeedback() {
    const it = session.items[session.i], last = session.i === session.items.length - 1;
    app.innerHTML = `${head()}
      <div class="qcard">
        ${starButton(it.q)}
        <div class="tag">Question ${it.q.id} · ${esc(sectionLabel(it.q.section))}</div>
        <p class="qtext">${esc(it.q.q)}</p>
        ${verdictHtml(it)}
        ${compareHtml(it)}
        <div id="ovBox">${overrideHtml(it, session.i)}</div>
        <div class="next-row"><button class="btn" id="nextBtn">${last ? "See results" : "Next question"} ${icons.right}</button></div>
      </div>`;
    wireCommon();
    const redraw = () => { $("ovBox").innerHTML = overrideHtml(it, session.i); wireOverride($("ovBox"), redraw); };
    wireOverride($("ovBox"), redraw);
    $("nextBtn").addEventListener("click", next);
    $("nextBtn").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function next() {
    if (session.i < session.items.length - 1) { session.i++; renderQuestion(); } else renderResults();
  }
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; // ignore the Ctrl/Cmd+Enter that just submitted the answer
    if (session && session.phase === "feedback" && e.key === "Enter" && !e.target.closest("button, a, textarea, input")) { e.preventDefault(); next(); }
  });

  /* ============ RESULTS ============ */
  function renderResults() {
    session.phase = "results";
    const total = session.items.length;
    const right = session.items.filter(outcome).length;
    const pct = Math.round((right / total) * 100);
    const missed = session.items.filter((it) => !outcome(it));
    app.innerHTML = `
      <div class="panel score-card">
        <div class="ring" style="--p:${pct}"><span id="pct">${pct}%</span></div>
        <h2 id="scoreLine">${right} of ${total} correct</h2>
        <p id="scoreMsg">${pct === 100 ? "Perfect score! 🎉" : pct >= 80 ? "Great work — nearly there." : pct >= 50 ? "Solid start. Star the tough ones and keep reviewing." : "Keep at it — try the flashcards, then retake the quiz."}</p>
        <div class="actions">
          <button class="btn" id="retryBtn" ${missed.length ? "" : "disabled"}>Retry ${missed.length} missed</button>
          <button class="btn secondary" id="starMissBtn" ${missed.length ? "" : "disabled"}>★ Star the ${missed.length} missed</button>
          <button class="btn secondary" id="newBtn">New quiz</button>
        </div>
        <p class="tiny-note" id="starMsg" style="margin-top:12px"></p>
      </div>
      <div class="review-list" id="list"></div>`;
    drawList();
    $("newBtn").addEventListener("click", renderSetup);
    $("retryBtn").addEventListener("click", () => start(shuffle(session.items.filter((it) => !outcome(it)).map((it) => it.q))));
    $("starMissBtn").addEventListener("click", () => {
      const ids = session.items.filter((it) => !outcome(it)).map((it) => it.q.id);
      Store.setStarred(ids);
      $("starMsg").innerHTML = `Starred ${ids.length} question${ids.length === 1 ? "" : "s"}. Use <b>Starred only</b> in a new quiz, or review them on the <a href="index.html">Review</a> tab.`;
    });
  }

  function drawList() {
    const list = $("list");
    const openIds = new Set(Array.from(list.querySelectorAll("details[open]")).map((d) => d.dataset.idx));
    list.innerHTML = session.items.map((it, idx) => {
      const ok = outcome(it);
      return `<details class="item ${ok ? "ok" : "no"}" data-idx="${idx}"${openIds.has(String(idx)) ? " open" : ""}>
        <summary><span class="mark">${ok ? icons.check : icons.cross}</span>
          <span>${idx + 1}. ${esc(it.q.q.length > 130 ? it.q.q.slice(0, 127) + "…" : it.q.q)}</span>
          <span>${it.override !== null ? `<span class="edited">overridden</span>` : ""}</span></summary>
        <div class="inner"><p style="margin:6px 0 12px"><b>${esc(it.q.q)}</b></p>${compareHtml(it)}${overrideHtml(it, idx)}</div>
      </details>`;
    }).join("");
    wireOverride(list, () => { updateScore(); drawList(); });
  }
  function updateScore() {
    const total = session.items.length, right = session.items.filter(outcome).length, pct = Math.round((right / total) * 100);
    const missed = total - right;
    document.querySelector(".ring").style.setProperty("--p", pct);
    $("pct").textContent = pct + "%";
    $("scoreLine").textContent = `${right} of ${total} correct`;
    $("retryBtn").disabled = !missed; $("retryBtn").textContent = `Retry ${missed} missed`;
    $("starMissBtn").disabled = !missed; $("starMissBtn").textContent = `★ Star the ${missed} missed`;
  }

  renderSetup();
})();
