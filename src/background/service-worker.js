const DEFAULT_SETTINGS = {
  mode: "interview",
  darkMode: true,
  explanationLevel: "beginner",
  backendUrl: "",
  activateOnClickOnly: true
};

chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get(["codesenseiSettings", "codesenseiSolved"]);
  if (!existing.codesenseiSettings) {
    await chrome.storage.local.set({ codesenseiSettings: DEFAULT_SETTINGS });
  }
  if (!existing.codesenseiSolved) {
    await chrome.storage.local.set({ codesenseiSolved: [] });
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== "CODESENSEI_SAVE_PROBLEM") {
    return false;
  }

  chrome.storage.local.get(["codesenseiSolved"], async (result) => {
    const solved = Array.isArray(result.codesenseiSolved) ? result.codesenseiSolved : [];
    const item = {
      id: crypto.randomUUID(),
      title: message.payload.title || "Untitled Problem",
      platform: message.payload.platform || "Unknown",
      url: message.payload.url || sender.tab?.url || "",
      notes: message.payload.notes || "",
      savedAt: new Date().toISOString()
    };
    await chrome.storage.local.set({ codesenseiSolved: [item, ...solved].slice(0, 500) });
    sendResponse({ ok: true, item });
  });

  return true;
});
