<<<<<<< HEAD
# CodeSensei

CodeSensei is a Manifest V3 Chrome Extension for coding platforms. It opens only when the user clicks it, reads the current problem and visible editor code, then provides summaries, progressive hints, edge cases, code analysis, complexity estimates, and explanation notes.

## Folder Structure

```text
codesensei/
  manifest.json
  README.md
  src/
    background/service-worker.js
    content/
      analysis-engine.js
      content.js
      editor-readers.js
      panel.css
      panel.js
      scrapers.js
    popup/
      popup.html
      popup.css
      popup.js
    options/
      options.html
      options.css
      options.js
  backend/
    .env.example
    package.json
    server.js
```

## Supported Platforms

The manifest includes LeetCode, HackerRank, CodeChef, Codeforces, AtCoder, GeeksforGeeks, InterviewBit, Coding Ninjas, TopCoder, SPOJ, HackerEarth, GitHub, GitLab, Replit, Code.org, freeCodeCamp, Codecademy, Project Euler, Exercism, and Codewars.

The scraper system uses platform-specific handlers for LeetCode, Codeforces, AtCoder, and Project Euler, then falls back to a generic coding-page scraper. Add new platform handlers in `src/content/scrapers.js`.

## Install and Test

1. Open Chrome and go to `chrome://extensions`.
2. Enable Developer mode.
3. Click Load unpacked.
4. Select the `codesensei` folder.
5. Open a supported problem page such as LeetCode.
6. Click the CodeSensei extension icon.
7. Click Open CodeSensei.

Chrome may require refreshing already-open coding pages after installation so content scripts can load.

## Optional AI Backend

The extension works without a backend using local heuristic analysis. To enable AI-backed summaries and code review:

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Set `OPENAI_API_KEY` in `.env`, then open CodeSensei settings and set Backend URL to:

```text
http://localhost:8787
```

## Privacy Model

- The panel activates only after the user clicks the extension.
- CodeSensei does not submit code to any coding platform.
- Local heuristic analysis stays in the browser.
- Problem notes are stored in `chrome.storage.local`.
- AI requests are sent only when the user clicks Use AI Backend and a backend URL is configured.

## Extending Scrapers

Add a new scraper object in `src/content/scrapers.js`:

```js
{
  name: "PlatformName",
  test: () => /platform\.com$/.test(location.hostname),
  scrape: () => baseResult({
    platform: "PlatformName",
    title: firstText(["h1", ".title"]),
    statement: firstText([".problem-statement"]) || largestTextBlock()
  })
}
```

Keep handlers small and use the generic fallback for page structures that change frequently.
=======
# CodeSensei-AI
CodeSensei is a Chrome extension that acts as an AI-powered coding mentor, helping users understand problems, generate hints, analyze code, and explore edge cases directly on coding platforms.
>>>>>>> c50c7cfea2b0d0f45111875090f8b6dec6bbf27e
