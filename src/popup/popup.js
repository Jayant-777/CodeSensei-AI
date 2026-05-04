const defaults = {
  mode: "interview",
  darkMode: true,
  explanationLevel: "beginner",
  backendUrl: "",
  activateOnClickOnly: true
};

const $ = (id) => document.getElementById(id);

async function getSettings() {
  const { codesenseiSettings } = await chrome.storage.local.get(["codesenseiSettings"]);
  return { ...defaults, ...(codesenseiSettings || {}) };
}

async function saveSettings() {
  const settings = {
    ...(await getSettings()),
    mode: $("mode").value,
    explanationLevel: $("explanationLevel").value,
    darkMode: $("darkMode").checked
  };
  await chrome.storage.local.set({ codesenseiSettings: settings });
}

async function init() {
  const settings = await getSettings();
  $("mode").value = settings.mode;
  $("explanationLevel").value = settings.explanationLevel;
  $("darkMode").checked = Boolean(settings.darkMode);
}

async function openPanel() {
  await saveSettings();
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  try {
    const response = await chrome.tabs.sendMessage(tab.id, { type: "CODESENSEI_OPEN_PANEL" });
    $("status").textContent = response?.ok ? "Panel opened on this page." : response?.error || "Could not open panel.";
  } catch (error) {
    $("status").textContent = "This page is not supported or needs a refresh after installing.";
  }
}

$("openPanel").addEventListener("click", openPanel);
$("options").addEventListener("click", () => chrome.runtime.openOptionsPage());
["mode", "explanationLevel", "darkMode"].forEach((id) => $(id).addEventListener("change", saveSettings));
init();
