/* Review tab: flashcards with progress tracking and starring. */
(function () {
  "use strict";
  const { Store, icons, esc, shuffle, SECTIONS, sectionLabel, pills } = App;
  const plainAnswer = (q) => Grader.parse(q).plain;

  const state = {
    section: Store.pref("review", "section", "all"),
    show: Store.pref("review", "show", "all"),
    shuffle: Store.pref("review", "shuffle", false),
    deck: [],
    i: 0,
    flipped: false,
    finished: false,
  };

  const $ = (id) => document.getElementById(id);
  const stage = $("stage"), progress = $("progress"), termsBlock = $("termsBlock");

  /* ---------- deck ---------- */
  function buildDeck(keepIds) {
    let list = QUESTIONS.filter((q) => state.section === "all" || q.section === state.section);
    if (state.show === "starred") list = list.filter((q) => Store.isStarred(q.id));
    else if (state.show === "learning") list = list.filter((q) => Store.statusOf(q.id) === "learning");
    else if (state.show === "unmarked") list = list.filter((q) => !Store.statusOf(q.id));
    else if (state.show === "known") list = list.filter((q) => Store.statusOf(q.id) === "known");
    if (state.shuffle) list = shuffle(list);
    state.deck = list;
    state.i = 0; state.flipped = false; state.finished = false;
    render();
  }

  /* ---------- filters ---------- */
  function drawFilters() {
    pills($("fSection"),
      [{ value: "all", label: "All (70)" }].concat(
        SECTIONS.map((s) => ({ value: s, label: `${sectionLabel(s)} (${QUESTIONS.filter((q) => q.section === s).length})` }))),
      state.section, (v) => { state.section = v; Store.setPref("review", "section", v); buildDeck(); });

    pills($("fShow"), [
      { value: "all", label: "All cards" },
      { value: "starred", label: `★ Starred (${Store.starCount()})` },
      { value: "learning", label: "Still learning" },
      { value: "unmarked", label: "Not yet reviewed" },
      { value: "known", label: "Know" },
    ], state.show, (v) => { state.show = v; Store.setPref("review", "show", v); buildDeck(); });

    const sb = $("shuffleBtn");
    sb.classList.toggle("on", state.shuffle);
    sb.innerHTML = `${icons.shuffle} Shuffle`;
    sb.onclick = () => { state.shuffle = !state.shuffle; Store.setPref("review", "shuffle", state.shuffle); drawFilters(); buildDeck(); };

    const rb = $("resetBtn");
    rb.innerHTML = `${icons.restart} Reset progress`;
    rb.onclick = () => {
      if (confirm("Reset your Know / Still learning progress? Your starred cards are kept.")) { Store.resetProgress(); drawFilters(); buildDeck(); }
    };
  }

  /* ---------- progress ---------- */
  function drawProgress() {
    const n = state.deck.length;
    const known = state.deck.filter((q) => Store.statusOf(q.id) === "known").length;
    const learning = state.deck.filter((q) => Store.statusOf(q.id) === "learning").length;
    const pct = (x) => (n ? (x / n) * 100 : 0);
    progress.innerHTML = `
      <div class="bar" role="img" aria-label="${known} known, ${learning} still learning, out of ${n}">
        <i class="k" style="width:${pct(known)}%"></i><i class="l" style="width:${pct(learning)}%"></i>
      </div>
      <div class="counts">
        <span class="count-chip l">Still learning: ${learning}</span>
        <span class="count-chip n">${n - known - learning} not yet reviewed</span>
        <span class="count-chip k">Know: ${known}</span>
      </div>`;
  }

  /* ---------- main stage ---------- */
  function render() {
    drawProgress();
    drawTerms();
    if (!state.deck.length) {
      const msg = {
        starred: ["No starred cards here yet", "Tap the ★ on a card to flag it for extra review."],
        learning: ["Nothing marked “Still learning”", "Cards you mark with the ✗ button will show up here."],
        known: ["Nothing marked “Know” yet", "Cards you mark with the ✓ button will show up here."],
        unmarked: ["You've marked every card in this set", "Nice work — switch the filter to review them again."],
      }[state.show] || ["No cards match these filters", "Try a different section."];
      stage.innerHTML = `<div class="panel empty"><h2>${msg[0]}</h2><p>${msg[1]}</p></div>`;
      return;
    }
    if (state.finished) return renderDone();

    const q = state.deck[state.i];
    const starred = Store.isStarred(q.id);
    const st = Store.statusOf(q.id);
    stage.innerHTML = `
      <div class="scene">
        <button type="button" class="card-star${starred ? " on" : ""}" id="starBtn" aria-pressed="${starred}" title="Star this card (S)" aria-label="Star this card">${icons.star(starred)}</button>
        <div class="card${state.flipped ? " flipped" : ""}" id="card" role="button" tabindex="0" aria-label="Flashcard. Press space to flip.">
          <div class="face front"><span class="tag">Question ${q.id} · ${esc(sectionLabel(q.section))}</span><div class="txt">${esc(q.q)}</div><span class="hint">Click the card to see the answer</span></div>
          <div class="face back"><span class="tag">Answer</span><div class="txt">${esc(plainAnswer(q))}</div></div>
        </div>
      </div>
      <div class="status-note ${st === "known" ? "k" : st === "learning" ? "l" : ""}" id="statusNote">${st === "known" ? "✓ Marked as Know" : st === "learning" ? "✗ Marked as Still learning" : ""}</div>
      <div class="controls">
        <button type="button" class="mark-btn learn" id="learnBtn" title="Still learning (1)" aria-label="Still learning">${icons.cross}</button>
        <div class="step">
          <button type="button" class="icon-btn" id="prevBtn" aria-label="Previous card" ${state.i === 0 ? "disabled" : ""}>${icons.left}</button>
          <span>${state.i + 1} / ${state.deck.length}</span>
          <button type="button" class="icon-btn" id="nextBtn" aria-label="Next card">${icons.right}</button>
        </div>
        <button type="button" class="mark-btn know" id="knowBtn" title="I know this (2)" aria-label="I know this">${icons.check}</button>
      </div>
      <p class="keys"><kbd>Space</kbd> flip · <kbd>←</kbd> <kbd>→</kbd> move · <kbd>1</kbd> still learning · <kbd>2</kbd> know · <kbd>S</kbd> star</p>`;

    $("card").addEventListener("click", flip);
    $("card").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); flip(); } });
    $("starBtn").addEventListener("click", toggleStar);
    $("learnBtn").addEventListener("click", () => mark("learning"));
    $("knowBtn").addEventListener("click", () => mark("known"));
    $("prevBtn").addEventListener("click", () => go(-1));
    $("nextBtn").addEventListener("click", () => go(1));
  }

  function renderDone() {
    const known = state.deck.filter((q) => Store.statusOf(q.id) === "known").length;
    const learning = state.deck.filter((q) => Store.statusOf(q.id) === "learning").length;
    stage.innerHTML = `
      <div class="panel done">
        <h2>${learning === 0 && known === state.deck.length ? "You know every card in this set! 🎉" : "You reached the end of this set"}</h2>
        <p class="tiny-note">Your progress is saved in this browser.</p>
        <div class="stats">
          <div class="stat l"><b>${learning}</b>Still learning</div>
          <div class="stat k"><b>${known}</b>Know</div>
        </div>
        <div class="actions">
          ${learning ? `<button class="btn" id="againLearning">Review the ${learning} still learning</button>` : ""}
          <button class="btn secondary" id="restartBtn">Start over</button>
        </div>
      </div>`;
    const a = $("againLearning");
    if (a) a.onclick = () => { state.show = "learning"; Store.setPref("review", "show", "learning"); drawFilters(); buildDeck(); };
    $("restartBtn").onclick = () => buildDeck();
  }

  /* ---------- actions ---------- */
  function flip() { state.flipped = !state.flipped; const c = $("card"); if (c) c.classList.toggle("flipped", state.flipped); }
  function go(d) {
    const next = state.i + d;
    if (next < 0) return;
    if (next >= state.deck.length) { state.finished = true; render(); return; }
    state.i = next; state.flipped = false; render();
  }
  function toggleStar() {
    const q = state.deck[state.i]; if (!q) return;
    Store.toggleStar(q.id);
    // keep the current card in the deck even if viewing "Starred" and it was just unstarred
    drawFilters();
    const on = Store.isStarred(q.id), b = $("starBtn");
    if (b) { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.innerHTML = icons.star(on); }
    drawTerms();
  }
  function mark(status) {
    const q = state.deck[state.i]; if (!q) return;
    Store.setStatus(q.id, status);
    drawProgress(); drawTerms();
    go(1);
  }

  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!state.deck.length || state.finished) return;
    if (e.key === " " ) { e.preventDefault(); flip(); }
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); flip(); }
    else if (e.key === "1") mark("learning");
    else if (e.key === "2") mark("known");
    else if (e.key.toLowerCase() === "s") toggleStar();
  });

  /* ---------- term list ---------- */
  function drawTerms() {
    if (!state.deck.length) { termsBlock.innerHTML = ""; return; }
    termsBlock.innerHTML = `<h2 class="terms-title">Terms in this set (${state.deck.length})</h2>` + state.deck.map((q, idx) => {
      const st = Store.statusOf(q.id), on = Store.isStarred(q.id);
      return `<div class="term ${st === "known" ? "k" : st === "learning" ? "l" : ""}" data-i="${idx}" data-id="${q.id}">
        <span class="n">${q.id}</span>
        <div class="q">${esc(q.q)}</div>
        <div class="def">${esc(plainAnswer(q))}</div>
        <button type="button" class="icon-btn star-row${on ? " on" : ""}" data-id="${q.id}" aria-label="Star question ${q.id}" aria-pressed="${on}">${icons.star(on)}</button>
      </div>`;
    }).join("");
    termsBlock.querySelectorAll(".term").forEach((row) =>
      row.addEventListener("click", (e) => {
        const sb = e.target.closest(".star-row");
        if (sb) {
          e.stopPropagation();
          Store.toggleStar(+sb.dataset.id);
          drawFilters(); drawTerms();
          const cur = state.deck[state.i];
          const b = $("starBtn");
          if (cur && b) { const on = Store.isStarred(cur.id); b.classList.toggle("on", on); b.innerHTML = icons.star(on); }
          return;
        }
        state.i = +row.dataset.i; state.flipped = false; state.finished = false;
        render(); window.scrollTo({ top: 0, behavior: "smooth" });
      }));
  }

  drawFilters();
  buildDeck();
})();
