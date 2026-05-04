const defaults = {
  mode: "interview",
  darkMode: true,
  explanationLevel: "beginner",
  backendUrl: "",
  activateOnClickOnly: true
};

const $ = (id) => document.getElementById(id);

async function load() {
  const { codesenseiSettings, codesenseiSolved } = await chrome.storage.local.get(["codesenseiSettings", "codesenseiSolved"]);
  const settings = { ...defaults, ...(codesenseiSettings || {}) };
  $("backendUrl").value = settings.backendUrl || "";
  $("mode").value = settings.mode;
  $("explanationLevel").value = settings.explanationLevel;
  $("darkMode").checked = Boolean(settings.darkMode);
  renderSaved(codesenseiSolved || []);
}

function renderSaved(items) {
  $("savedList").innerHTML = items.length
    ? items.map((item) => `
      <article class="saved-item">
        <a href="${escapeAttr(item.url)}" target="_blank" rel="noreferrer">${escapeHtml(item.title)}</a>
        <span>${escapeHtml(item.platform)} - ${new Date(item.savedAt).toLocaleString()}</span>
      </article>
    `).join("")
    : "<p>No saved problems yet.</p>";
}

async function save() {
  await chrome.storage.local.set({
    codesenseiSettings: {
      ...defaults,
      backendUrl: $("backendUrl").value.trim(),
      mode: $("mode").value,
      explanationLevel: $("explanationLevel").value,
      darkMode: $("darkMode").checked
    }
  });
  $("status").textContent = "Saved.";
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[char]));
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/javascript:/gi, "");
}

$("save").addEventListener("click", save);
$("clearSaved").addEventListener("click", async () => {
  await chrome.storage.local.set({ codesenseiSolved: [] });
  renderSaved([]);
});
load();
