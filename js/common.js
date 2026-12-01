/* Shared helpers: saved progress (localStorage), theme, icons, small utilities. */
(function () {
  "use strict";

  const KEY = "fdafinal.study.v1";
  const defaults = () => ({ starred: {}, status: {}, theme: "light", review: {}, quiz: {} });

  let data;
  try { data = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || "{}")); }
  catch (e) { data = defaults(); }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private mode: progress just won't persist */ }
  }

  const Store = {
    get data() { return data; },
    isStarred: (id) => !!data.starred[id],
    toggleStar(id) {
      if (data.starred[id]) delete data.starred[id]; else data.starred[id] = true;
      save();
      return !!data.starred[id];
    },
    starCount: () => Object.keys(data.starred).length,
    setStarred(ids) { ids.forEach((id) => (data.starred[id] = true)); save(); },
    statusOf: (id) => data.status[id] || null, // "known" | "learning" | null
    setStatus(id, s) { if (s) data.status[id] = s; else delete data.status[id]; save(); },
    resetProgress() { data.status = {}; save(); },
    pref(group, key, fallback) { const g = data[group] || {}; return key in g ? g[key] : fallback; },
    setPref(group, key, value) { data[group] = data[group] || {}; data[group][key] = value; save(); },
  };

  /* ---------- theme ---------- */
  function applyTheme() { document.documentElement.setAttribute("data-theme", data.theme === "dark" ? "dark" : "light"); }
  applyTheme();

  /* ---------- icons ---------- */
  const icons = {
    star: (on) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2.8l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.6 6.2 20.7l1.1-6.5L2.6 9.6l6.5-.9z" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    check: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    cross: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    left: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    right: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    shuffle: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    restart: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 12a8 8 0 108-8H8M8 4L5 7l3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };

  /* ---------- utilities ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const SECTIONS = ["Excel", "SQL", "Excel and SQL"];
  const sectionLabel = (s) => (s === "Excel and SQL" ? "Excel & SQL" : s);

  function themeButton() {
    const btn = document.getElementById("themeBtn");
    if (!btn) return;
    const paint = () => {
      btn.innerHTML = data.theme === "dark" ? icons.sun : icons.moon;
      btn.title = data.theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      btn.setAttribute("aria-label", btn.title);
    };
    btn.addEventListener("click", () => {
      data.theme = data.theme === "dark" ? "light" : "dark";
      save(); applyTheme(); paint();
    });
    paint();
  }

  /** Build a Quizlet-style pill group. options: [{value,label}] ; onChange(value) */
  function pills(container, options, current, onChange) {
    container.innerHTML = options
      .map((o) => `<button type="button" class="pill${o.value === current ? " on" : ""}" data-v="${esc(o.value)}"${o.disabled ? " disabled" : ""}>${o.label}</button>`)
      .join("");
    container.querySelectorAll(".pill").forEach((b) =>
      b.addEventListener("click", () => {
        container.querySelectorAll(".pill").forEach((x) => x.classList.toggle("on", x === b));
        onChange(b.dataset.v);
      })
    );
  }

  document.addEventListener("DOMContentLoaded", themeButton);
  window.App = { Store, icons, esc, shuffle, SECTIONS, sectionLabel, pills };
})();
