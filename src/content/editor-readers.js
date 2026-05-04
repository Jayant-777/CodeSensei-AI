(function () {
  const clean = (value) => String(value || "").replace(/\u00a0/g, " ").trim();

  const readMonaco = () => {
    if (!window.monaco?.editor?.getModels) return "";
    const models = window.monaco.editor.getModels();
    const values = models.map((model) => model.getValue()).filter(Boolean);
    return values.sort((a, b) => b.length - a.length)[0] || "";
  };

  const readMonacoDom = () => {
    const lines = [...document.querySelectorAll(".monaco-editor .view-line")]
      .map((line) => ({
        value: line.innerText || line.textContent || "",
        top: Number.parseFloat(line.style.top || "0")
      }))
      .filter((line) => line.value.trim())
      .sort((a, b) => a.top - b.top)
      .map((line) => line.value)
      .join("\n");
    return clean(lines);
  };

  const readCodeMirror = () => {
    const cm = document.querySelector(".CodeMirror");
    if (cm?.CodeMirror?.getValue) return cm.CodeMirror.getValue();
    const lines = [...document.querySelectorAll(".CodeMirror-line")]
      .map((line) => line.innerText)
      .join("\n");
    return clean(lines);
  };

  const readAce = () => {
    const aceNode = document.querySelector(".ace_editor");
    if (!aceNode || !window.ace?.edit) return "";
    try {
      return window.ace.edit(aceNode).getValue();
    } catch (_) {
      return "";
    }
  };

  const readTextarea = () => {
    const nodes = [...document.querySelectorAll("textarea, pre, code, [contenteditable='true']")];
    const values = nodes.map((node) => node.value || node.innerText || node.textContent || "").filter((value) => value.length > 20);
    return values.sort((a, b) => b.length - a.length)[0] || "";
  };

  function detectLanguage(code) {
    const source = code || "";
    if (/\bpublic\s+class\b|\bSystem\.out\.println\b/.test(source)) return "Java";
    if (/#include\s*<|std::|using\s+namespace\s+std/.test(source)) return "C++";
    if (/\bdef\s+\w+\(|print\(|from\s+\w+\s+import/.test(source)) return "Python";
    if (/\bfunction\b|const\s+\w+\s*=|=>/.test(source)) return "JavaScript";
    if (/\bfunc\s+\w+\(|fmt\.Print/.test(source)) return "Go";
    return "Unknown";
  }

  function readEditorCode() {
    const readers = [readMonaco, readMonacoDom, readCodeMirror, readAce, readTextarea];
    for (const reader of readers) {
      const code = clean(reader());
      if (code) {
        return { code, language: detectLanguage(code), source: reader.name.replace(/^read/, "") };
      }
    }
    return { code: "", language: "Unknown", source: "None" };
  }

  window.CodeSenseiEditorReaders = { readEditorCode, detectLanguage };
})();
