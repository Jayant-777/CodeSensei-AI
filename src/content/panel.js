(function () {
  const tabs = ["Summary", "Hints", "Edge Cases", "Analyze Code", "Solution"];
  let state = {
    activeTab: "Summary",
    problem: null,
    code: null,
    summary: null,
    hints: [],
    edgeCases: [],
    analysis: null,
    solutionNotes: [],
    settings: { mode: "interview", darkMode: true, explanationLevel: "beginner" },
    loading: false,
    error: ""
  };

  const escapeHtml = (value) =>
    String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  async function loadSettings() {
    const { codesenseiSettings } = await chrome.storage.local.get(["codesenseiSettings"]);
    state.settings = { ...state.settings, ...(codesenseiSettings || {}) };
  }

  async function initialize() {
    await loadSettings();
    state.problem = window.CodeSenseiScrapers.scrapeProblem();
    state.code = window.CodeSenseiEditorReaders.readEditorCode();
    await refreshLocalInsights();
    render();
  }

  async function refreshLocalInsights() {
    const engine = window.CodeSenseiAnalysis;
    state.summary = engine.summarize(state.problem);
    state.hints = engine.hints(state.problem, state.settings.mode);
    state.edgeCases = engine.edgeCases(state.problem);
    state.analysis = engine.analyzeCode(state.code.code, state.code.language, state.problem);
    state.solutionNotes = engine.explanation(state.problem, state.code.code, state.settings.explanationLevel);
  }

  async function runBackend(action) {
    state.loading = true;
    state.error = "";
    render();
    try {
      const result = await window.CodeSenseiAnalysis.maybeAskBackend({
        action,
        mode: state.settings.mode,
        explanationLevel: state.settings.explanationLevel,
        problem: state.problem,
        code: state.code
      });
      if (result) {
        state.summary = result.summary || state.summary;
        state.hints = result.hints || state.hints;
        state.edgeCases = result.edgeCases || state.edgeCases;
        state.analysis = result.analysis || state.analysis;
        state.solutionNotes = result.solutionNotes || state.solutionNotes;
      }
    } catch (error) {
      state.error = error.message || "AI backend failed.";
    } finally {
      state.loading = false;
      render();
    }
  }

  function ensureRoot() {
    let root = document.getElementById("codesensei-root");
    if (root) return root;
    root = document.createElement("div");
    root.id = "codesensei-root";
    document.documentElement.appendChild(root);
    return root;
  }

  function renderSummary() {
    const s = state.summary;
    return `
      <section class="cs-section"><h3>Problem Goal</h3><p>${escapeHtml(s.goal)}</p></section>
      <section class="cs-section"><h3>Input / Output</h3><p>${escapeHtml(s.inputOutput)}</p></section>
      <section class="cs-section"><h3>Constraints</h3><p>${escapeHtml(s.constraints)}</p></section>
      <section class="cs-section"><h3>Key Idea</h3><p>${escapeHtml(s.keyIdea)}</p></section>
      <section class="cs-section"><h3>Detected</h3><div class="cs-chip-row">
        <span class="cs-chip">${escapeHtml(state.problem.platform)}</span>
        <span class="cs-chip">${escapeHtml(state.problem.scraper)}</span>
        ${(state.problem.tags || []).slice(0, 6).map((tag) => `<span class="cs-chip">${escapeHtml(tag)}</span>`).join("")}
      </div></section>
    `;
  }

  function renderHints() {
    return `
      <section class="cs-section">
        <h3>${state.settings.mode === "interview" ? "Interview Mode Hints" : "Learning Mode Hints"}</h3>
        <ol>${state.hints.map((hint) => `<li>${escapeHtml(hint)}</li>`).join("")}</ol>
      </section>
    `;
  }

  function renderEdgeCases() {
    return `
      <section class="cs-section">
        <h3>Tricky Scenarios</h3>
        <ul>${state.edgeCases.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      </section>
    `;
  }

  function renderAnalysis() {
    const a = state.analysis;
    return `
      <section class="cs-section">
        <h3>Detected Code</h3>
        <div class="cs-chip-row"><span class="cs-chip">${escapeHtml(a.language)}</span><span class="cs-chip">${escapeHtml(state.code.source)}</span><span class="cs-chip">${escapeHtml(a.pattern)}</span></div>
        <pre class="cs-code">${escapeHtml(state.code.code || "No code detected yet.")}</pre>
      </section>
      <section class="cs-section"><h3>Issues</h3><ul>${a.issues.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></section>
      <section class="cs-section"><h3>Complexity Estimate</h3><p>${escapeHtml(a.complexity)}</p></section>
      <section class="cs-section"><h3>Improvements</h3><ul>${a.suggestions.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></section>
    `;
  }

  function renderSolution() {
    const locked = state.settings.mode === "interview";
    return `
      <section class="cs-section">
        <h3>${locked ? "Solution Locked" : "Explanation"}</h3>
        <p>${locked ? "Interview Mode avoids full answers. Switch to Learning Mode in the popup/options for direct solution help." : "Learning Mode can show deeper explanation and optimized alternatives."}</p>
      </section>
      <section class="cs-section">
        <h3>Explanation Engine</h3>
        <ul>${state.solutionNotes.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      </section>
    `;
  }

  function bodyForTab() {
    if (!state.problem) return `<p class="cs-empty">Click refresh to read this page.</p>`;
    if (state.activeTab === "Summary") return renderSummary();
    if (state.activeTab === "Hints") return renderHints();
    if (state.activeTab === "Edge Cases") return renderEdgeCases();
    if (state.activeTab === "Analyze Code") return renderAnalysis();
    return renderSolution();
  }

  function render() {
    const root = ensureRoot();
    root.className = state.settings.darkMode ? "" : "cs-light";
    root.innerHTML = `
      <div class="cs-panel" role="dialog" aria-label="CodeSensei panel">
        <header class="cs-header">
          <div class="cs-brand">
            <div class="cs-title">CodeSensei</div>
            <div class="cs-subtitle">${escapeHtml(state.problem?.title || "Ready to analyze this page")}</div>
          </div>
          <div class="cs-actions">
            <button class="cs-icon-btn" data-action="refresh" title="Refresh analysis" aria-label="Refresh analysis">R</button>
            <button class="cs-icon-btn" data-action="close" title="Close" aria-label="Close">X</button>
          </div>
        </header>
        <nav class="cs-tabs" aria-label="CodeSensei tabs">
          ${tabs.map((tab) => `<button class="cs-tab" data-tab="${tab}" aria-selected="${state.activeTab === tab}">${tab}</button>`).join("")}
        </nav>
        <main class="cs-body">
          ${state.loading ? `<p class="cs-empty">Asking AI backend...</p>` : ""}
          ${state.error ? `<p class="cs-empty">${escapeHtml(state.error)}</p>` : ""}
          ${bodyForTab()}
        </main>
        <footer class="cs-footer">
          <button class="cs-secondary" data-action="save">Save Notes</button>
          <button class="cs-primary" data-action="ai">Use AI Backend</button>
        </footer>
      </div>
    `;
    bindEvents(root);
    makeDraggable(root);
  }

  function bindEvents(root) {
    root.querySelectorAll("[data-tab]").forEach((button) => {
      button.addEventListener("click", () => {
        state.activeTab = button.dataset.tab;
        render();
      });
    });

    root.querySelector("[data-action='close']")?.addEventListener("click", () => root.remove());
    root.querySelector("[data-action='refresh']")?.addEventListener("click", initialize);
    root.querySelector("[data-action='ai']")?.addEventListener("click", () => runBackend(state.activeTab));
    root.querySelector("[data-action='save']")?.addEventListener("click", async () => {
      await chrome.runtime.sendMessage({
        type: "CODESENSEI_SAVE_PROBLEM",
        payload: {
          title: state.problem?.title,
          platform: state.problem?.platform,
          url: state.problem?.url,
          notes: JSON.stringify({ summary: state.summary, hints: state.hints, edgeCases: state.edgeCases })
        }
      });
      state.error = "Saved locally.";
      render();
    });
  }

  function makeDraggable(root) {
    const header = root.querySelector(".cs-header");
    if (!header || header.dataset.dragBound) return;
    header.dataset.dragBound = "true";
    let start = null;
    header.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button")) return;
      start = {
        x: event.clientX,
        y: event.clientY,
        left: root.offsetLeft,
        top: root.offsetTop
      };
      header.setPointerCapture(event.pointerId);
    });
    header.addEventListener("pointermove", (event) => {
      if (!start) return;
      root.style.left = `${Math.max(8, start.left + event.clientX - start.x)}px`;
      root.style.top = `${Math.max(8, start.top + event.clientY - start.y)}px`;
      root.style.right = "auto";
    });
    header.addEventListener("pointerup", () => {
      start = null;
    });
  }

  window.CodeSenseiPanel = { open: initialize, render };
})();
