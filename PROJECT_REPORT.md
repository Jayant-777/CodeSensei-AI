# CodeSensei Project Report

**Project Name:** CodeSensei  
**Project Type:** Manifest V3 Chrome Extension with Optional AI Backend  
**Prepared On:** May 4, 2026  
**Report Length Target:** 30+ printable pages  

CodeSensei is a browser-based coding assistant designed for competitive programming, interview practice, and learning platforms. The project combines a Chrome extension frontend, in-page content scripts, browser storage, local heuristic analysis, and an optional Node.js backend that can call the OpenAI API for deeper AI-powered explanations.

This report documents the purpose, architecture, implementation, workflows, features, privacy model, risks, testing approach, and future scope of the project.

<div style="page-break-after: always;"></div>

## Page 1: Executive Summary

CodeSensei is a Chrome extension that helps users understand coding problems without leaving the coding platform they are using. It can summarize a problem, generate hints, identify edge cases, analyze visible editor code, estimate complexity, and provide explanation notes. The extension is designed around user control: the panel opens only when the user clicks the extension, and AI requests are sent only when the user has configured a backend URL and clicks the AI backend button.

The project uses Manifest V3, the current Chrome extension architecture. Its frontend consists of a popup, options page, background service worker, content scripts, problem scrapers, editor readers, a local analysis engine, and an injected side panel. The backend is a small Express server that receives problem and code context, sends it to OpenAI, and returns structured JSON.

The main strength of CodeSensei is its practical product direction. It solves a real workflow problem: students and interview candidates often need help understanding a problem, but full solutions can reduce learning value. CodeSensei addresses this by offering Interview Mode and Learning Mode. Interview Mode avoids directly revealing full answers, while Learning Mode can provide deeper guidance.

The project is compact, readable, and logically separated. It is suitable as an academic project, prototype, hackathon submission, or foundation for a more complete developer-learning tool.

<div style="page-break-after: always;"></div>

## Page 2: Project Overview

CodeSensei is built for coding practice websites such as LeetCode, Codeforces, AtCoder, Project Euler, HackerRank, CodeChef, GeeksforGeeks, InterviewBit, Coding Ninjas, TopCoder, SPOJ, HackerEarth, Exercism, Codewars, freeCodeCamp, Codecademy, Replit, GitHub, and GitLab.

When the user opens a supported page and clicks the extension, CodeSensei injects or opens a floating analysis panel. The panel reads the problem statement from the page and attempts to read the user’s code from visible editor components. It then displays useful learning material in separate tabs.

The application has five major user-facing functions:

1. Problem summary
2. Progressive hints
3. Edge case generation
4. Code analysis
5. Solution or explanation guidance

The system can work fully locally using rule-based heuristics. This makes it usable even without an API key. For stronger analysis, the user can run the optional backend and connect it to an OpenAI API key.

This hybrid design is important because it gives the project both privacy-friendly default behavior and expandable AI capability.

<div style="page-break-after: always;"></div>

## Page 3: Problem Statement

Online coding platforms are useful for learning algorithms, but they often create friction for learners. A user may struggle to understand a problem statement, identify the right pattern, think of edge cases, or analyze why their code fails. Searching online can reveal full solutions too early, which weakens the learning process.

The problem CodeSensei addresses is:

**How can a learner receive structured, context-aware help while solving coding problems without immediately exposing the final solution?**

The project attempts to solve this by creating an assistant that stays beside the coding platform and reacts to the current problem. It does not require copying the problem into another website. It also does not force the user into an all-or-nothing AI workflow. Instead, it starts with local summaries and hints, then optionally allows AI-backed responses.

This makes CodeSensei useful for:

- Beginners learning problem-solving
- Students preparing for coding interviews
- Developers practicing algorithms
- Users who want edge cases before submission
- Users who want a code review style analysis

The project’s value is not only in producing answers, but in guiding the user through better reasoning.

<div style="page-break-after: always;"></div>

## Page 4: Objectives

The primary objective of CodeSensei is to provide immediate coding-problem assistance inside a browser without disrupting the user’s normal workflow.

The project objectives include:

- Build a Manifest V3 Chrome extension.
- Support many popular coding platforms.
- Read problem statements from web pages.
- Read user code from common browser-based code editors.
- Provide local heuristic analysis without needing a server.
- Allow optional AI backend integration.
- Store user preferences and saved notes locally.
- Respect user privacy by activating only after a click.
- Avoid giving full solutions in Interview Mode.
- Provide a simple settings page for backend URL and preferences.

The educational objective is equally important. CodeSensei is not only a tool for getting help; it is structured as a tutor. Its tabs separate learning tasks into summary, hints, edge cases, code analysis, and explanation. This separation encourages users to think step by step.

The technical objective is to keep the code modular. The project separates scraping, editor reading, analysis, panel rendering, popup logic, options logic, background storage, and backend AI integration into different files.

<div style="page-break-after: always;"></div>

## Page 5: Technology Stack

CodeSensei uses a lightweight JavaScript-based stack.

The Chrome extension uses:

- HTML for popup and options page structure
- CSS for popup, options page, and floating panel styling
- JavaScript for browser logic
- Chrome Extension APIs for storage, tabs, messaging, service worker behavior, and content scripts
- Manifest V3 for extension configuration

The backend uses:

- Node.js
- Express
- CORS middleware
- dotenv for environment variable loading
- OpenAI JavaScript SDK

The extension does not use a frontend build framework such as React, Vue, or Angular. This keeps the project simple and easy to load as an unpacked extension. The backend also has only one runtime script, which makes it straightforward to install and run.

This technology stack is appropriate for the project because browser extensions can be built effectively with plain HTML, CSS, and JavaScript. The optional backend is intentionally minimal because its main responsibility is to act as a secure bridge between the extension and OpenAI.

<div style="page-break-after: always;"></div>

## Page 6: Folder Structure

The project is organized as follows:

```text
codesensei/
  manifest.json
  README.md
  PROJECT_REPORT.md
  src/
    background/
      service-worker.js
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

The structure is clear and easy to understand. The `src` folder contains the extension code. The `backend` folder contains the optional AI service. The root `manifest.json` controls how Chrome loads the extension.

The content folder is the most important part of the extension because it runs on coding-platform pages. It contains the logic for scraping problems, reading editors, analyzing content, and rendering the floating panel.

<div style="page-break-after: always;"></div>

## Page 7: Manifest Configuration

The `manifest.json` file defines CodeSensei as a Manifest V3 Chrome extension. It declares the extension name, description, version, minimum Chrome version, popup, background service worker, options page, permissions, host permissions, and content scripts.

The extension requests the following permissions:

- `activeTab`
- `scripting`
- `storage`
- `tabs`

These permissions support the core workflow. The extension needs to communicate with the active tab, store settings, and open the panel on supported pages.

The manifest also declares host permissions for many coding platforms and local backend URLs:

- `http://localhost:8787/*`
- `http://127.0.0.1:8787/*`

Content scripts are loaded on the supported coding platforms. The scripts include:

- `scrapers.js`
- `editor-readers.js`
- `analysis-engine.js`
- `panel.js`
- `content.js`

The order matters. Scrapers and editor readers must be available before the panel initializes, and the analysis engine must exist before the panel can generate insights.

<div style="page-break-after: always;"></div>

## Page 8: Extension Workflow

The user workflow begins in the browser toolbar. The user clicks the CodeSensei extension icon, which opens the popup. The popup lets the user choose mode, explanation level, and dark mode. Then the user clicks “Open CodeSensei.”

The popup sends a message to the active tab:

```js
{ type: "CODESENSEI_OPEN_PANEL" }
```

The content script receives this message and calls:

```js
window.CodeSenseiPanel.open()
```

The panel then:

1. Loads settings from `chrome.storage.local`.
2. Scrapes the current problem.
3. Reads visible editor code.
4. Runs local analysis.
5. Renders the floating panel.

The panel has tabs for Summary, Hints, Edge Cases, Analyze Code, and Solution. Users can refresh the analysis, save notes, close the panel, or call the optional AI backend.

This workflow is direct and understandable. It avoids automatic background analysis and gives the user control over when CodeSensei becomes active.

<div style="page-break-after: always;"></div>

## Page 9: Popup Module

The popup module includes:

- `src/popup/popup.html`
- `src/popup/popup.css`
- `src/popup/popup.js`

The popup is the first visible user interface. It presents:

- Project title
- Short description
- Mode selector
- Explanation level selector
- Dark mode checkbox
- Open panel button
- Settings button
- Status message

The JavaScript stores popup selections in `chrome.storage.local` under `codesenseiSettings`. It merges saved settings with defaults so missing values do not break the UI.

When the user clicks the open button, the popup finds the current active tab and sends the panel-open message. If the page does not support content scripts or needs a refresh, the popup shows a helpful status message.

The popup is intentionally small. This is good design for an extension because popup interfaces should be quick to use and should not duplicate the larger settings page.

<div style="page-break-after: always;"></div>

## Page 10: Options Page

The options page includes:

- `src/options/options.html`
- `src/options/options.css`
- `src/options/options.js`

This page provides persistent configuration. It allows users to set:

- Backend URL
- Default mode
- Explanation level
- Dark mode

It also displays saved problems and includes a button to clear saved data.

The options page stores settings in `chrome.storage.local`. Saved problems are also stored locally. Each saved item contains title, platform, URL, notes, and save timestamp.

The options page is important because the backend URL should not be forced into the popup. Backend configuration is less frequent than opening the panel, so placing it in settings is appropriate.

The saved problems list gives the extension a lightweight study-history feature. A learner can save notes for later review, which makes CodeSensei more than a one-time hint generator.

<div style="page-break-after: always;"></div>

## Page 11: Background Service Worker

The background service worker is located at:

```text
src/background/service-worker.js
```

It has two main responsibilities:

1. Initialize default settings when the extension is installed.
2. Save problem notes when the panel sends a save message.

On installation, it checks for existing `codesenseiSettings` and `codesenseiSolved`. If they do not exist, it creates default values.

The default settings are:

```js
{
  mode: "interview",
  darkMode: true,
  explanationLevel: "beginner",
  backendUrl: "",
  activateOnClickOnly: true
}
```

When the panel sends `CODESENSEI_SAVE_PROBLEM`, the service worker stores a new saved item at the beginning of the saved list. It limits the list to 500 items.

This module is small but important. It centralizes installation defaults and saved-problem persistence.

<div style="page-break-after: always;"></div>

## Page 12: Content Script Entry Point

The content script entry point is:

```text
src/content/content.js
```

This file listens for messages from the popup. Its role is intentionally narrow. It checks whether the incoming message exists and whether the type is `CODESENSEI_OPEN_PANEL`. If so, it opens the CodeSensei panel.

The file uses `sendResponse` to report success or failure. It returns `true` from the listener so Chrome knows the response may be asynchronous.

This module is an example of good separation. It does not scrape the problem, analyze code, or render HTML itself. It simply connects the extension message system to the panel module.

Because content scripts run on many websites, keeping this entry point small reduces risk. Most behavior is delegated to specialized files that are loaded before it.

<div style="page-break-after: always;"></div>

## Page 13: Problem Scraper System

The scraper module is:

```text
src/content/scrapers.js
```

It reads problem information from supported coding websites. The scraper system includes platform-specific handlers and a generic fallback.

The platform-specific handlers currently include:

- LeetCode
- Codeforces
- AtCoder
- Project Euler
- GenericCodingPlatform

Each scraper has:

- `name`
- `test`
- `scrape`

The `test` function checks whether the current hostname matches the platform. The `scrape` function extracts title, statement, tags, constraints, input/output, and other fields.

The scraper system also includes utility functions:

- `clean`
- `firstText`
- `largestTextBlock`
- `titleFromPage`
- `platformFromHost`
- `baseResult`
- `extractSections`

This design makes the project extensible. A new platform can be added by inserting a new scraper object with a hostname test and selectors for that site.

<div style="page-break-after: always;"></div>

## Page 14: Generic Scraping Strategy

Not every coding platform has stable HTML. CodeSensei handles this by using a generic fallback scraper. The fallback searches common selectors such as:

- Elements containing `problem`
- Elements containing `challenge`
- Elements containing `statement`
- `article`
- `main`

If these selectors fail, CodeSensei uses the largest visible text block from the page. This fallback is not perfect, but it makes the extension more resilient.

The generic approach is especially useful for sites that frequently change class names or render content dynamically. It also helps support platforms where no custom scraper has been written yet.

The scraper limits the final statement to 30,000 characters. This prevents extremely large page content from overwhelming local analysis or backend requests.

The scraper also attempts to extract constraints and input/output sections using regular expressions. This is helpful because problem statements often follow a predictable format, even across different websites.

Overall, the scraper design balances specificity and flexibility.

<div style="page-break-after: always;"></div>

## Page 15: Editor Readers

The editor reader module is:

```text
src/content/editor-readers.js
```

Its purpose is to read code from browser-based editors. Online coding platforms use different editor technologies, so CodeSensei supports multiple strategies.

The module attempts to read from:

- Monaco editor API
- Monaco DOM lines
- CodeMirror
- Ace editor
- Textareas
- `pre`, `code`, and contenteditable elements

The readers are attempted in sequence. The first reader that returns code is used. The result includes:

- Code text
- Detected language
- Source reader name

Language detection is heuristic. It checks for common patterns:

- Java: `public class`, `System.out.println`
- C++: `#include`, `std::`, `using namespace std`
- Python: `def`, `print`, imports
- JavaScript: `function`, `const`, arrows
- Go: `func`, `fmt.Print`

This module is important because reading editor content is one of the hardest parts of a coding-platform extension. Different sites use different editor libraries, and some hide text in complex DOM structures.

<div style="page-break-after: always;"></div>

## Page 16: Local Analysis Engine

The local analysis engine is:

```text
src/content/analysis-engine.js
```

This file provides useful results without needing an AI backend. It includes functions for:

- Summarizing a problem
- Inferring the likely algorithmic pattern
- Generating hints
- Generating edge cases
- Analyzing code
- Producing explanation notes
- Calling the optional backend

The local engine uses pattern matching and simple static analysis. It looks for keywords related to dynamic programming, graph traversal, sliding window, binary search, greedy algorithms, and backtracking.

The engine is not as powerful as a real AI model, but it is valuable because it gives immediate output and protects privacy by default.

This is one of the most important design choices in the project. The extension does not become useless when the backend is absent. Instead, it provides a baseline experience locally and lets the backend improve quality when configured.

<div style="page-break-after: always;"></div>

## Page 17: Pattern Detection

CodeSensei attempts to identify the likely problem-solving pattern by scanning the problem title, statement, and user code. The supported pattern categories include:

- Dynamic Programming
- Graph Traversal
- Sliding Window
- Binary Search
- Greedy
- Backtracking
- General problem solving

Each category is matched using regular expressions. For example, graph traversal can be detected through terms like DFS, BFS, adjacency, queue, and visited. Dynamic programming can be detected through terms like DP, memo, cache, tabulation, and recurrence.

This approach is simple but practical. Algorithmic problem statements often contain clues that hint at the intended approach. User code can also reveal the strategy through variable names and control structures.

The pattern detection result appears in the summary key idea and in code analysis. It helps users think in terms of algorithm families rather than isolated problems.

The limitation is that regular expressions can miss subtle cases or make incorrect guesses. However, for a local heuristic tool, this is an acceptable tradeoff.

<div style="page-break-after: always;"></div>

## Page 18: Hint Generation

The hint system gives progressive advice instead of immediately revealing the solution. This is especially important in Interview Mode.

The local hint list generally encourages the user to:

- Restate the required output.
- Test the smallest valid input.
- Study the dominant constraint.
- Map the problem to a likely pattern.
- Track useful state.
- Avoid recomputation.
- Prove the idea with examples before implementation.

In Learning Mode, the hint system can suggest asking for a fuller approach after the user has tried the strategy.

This is educationally effective because it encourages active problem-solving. Many learners benefit more from a sequence of hints than from a final answer. The design of CodeSensei supports that learning style.

The backend prompt also reinforces this behavior by instructing the AI not to reveal full code or final solutions in Interview Mode unless the action explicitly asks for a solution and the mode is learning.

<div style="page-break-after: always;"></div>

## Page 19: Edge Case Generation

The edge case generator helps users test their solutions beyond sample input. It creates a general list of tricky scenarios and adds extra cases based on the problem text.

General edge cases include:

- Minimum input size
- Maximum input size
- Repeated values
- Already sorted data
- Reverse sorted data
- Negative, zero, and large positive values
- No valid answer
- One valid answer
- Multiple valid answers
- Ties in ordering

If the problem appears to involve strings, arrays, trees, or graphs, the engine adds domain-specific cases.

This feature is highly useful for competitive programming. Many wrong submissions fail not because the main idea is absent, but because boundary conditions were not handled. By making edge cases visible, CodeSensei supports better testing habits.

The edge case feature is also safe in Interview Mode because it helps thinking without revealing the full solution.

<div style="page-break-after: always;"></div>

## Page 20: Code Analysis

The code analysis feature examines the detected editor code and reports issues, estimated complexity, likely pattern, and suggestions.

The local static analysis checks for:

- Missing code detection
- Java class structure concerns
- Unbalanced braces
- Unbalanced parentheses
- Placeholder code
- Nested loops
- Recursion without obvious memoization or visited guard
- Missing return or output statements

It also estimates complexity using visible loops and recursion:

- Nested loops suggest `O(n^2)` or worse.
- A single loop suggests `O(n)`.
- Recursion depends on the recursion tree.
- Code with no obvious loops may be `O(1)` to `O(n)`.

This analysis is intentionally approximate. It is not a full compiler, parser, or static analyzer. However, it gives learners a helpful checklist before submission.

The feature is especially useful when the platform editor is visible and the code is readable through Monaco, CodeMirror, Ace, or text-based fallbacks.

<div style="page-break-after: always;"></div>

## Page 21: Floating Panel Interface

The floating panel is implemented in:

```text
src/content/panel.js
src/content/panel.css
```

The panel appears on top of the current coding platform page. It is rendered inside a root element with the ID:

```text
codesensei-root
```

The panel includes:

- Header
- Problem title subtitle
- Refresh button
- Close button
- Tabs
- Scrollable body
- Save Notes button
- Use AI Backend button

The five tabs are:

- Summary
- Hints
- Edge Cases
- Analyze Code
- Solution

The panel is draggable by its header. This is helpful because coding platforms have different layouts, and the panel may need to be moved away from the editor or problem statement.

The panel also supports dark and light styling depending on the user’s settings.

<div style="page-break-after: always;"></div>

## Page 22: Panel State Management

The panel uses a local state object inside `panel.js`. The state contains:

- Active tab
- Problem data
- Code data
- Summary
- Hints
- Edge cases
- Analysis
- Solution notes
- Settings
- Loading state
- Error message

The panel lifecycle starts with `initialize`. This function loads settings, scrapes the problem, reads the code, refreshes local insights, and renders the UI.

The render function rebuilds the panel HTML based on current state. It then binds event listeners and enables dragging.

This is a simple state-management approach. It avoids external dependencies and is appropriate for a compact extension panel. The tradeoff is that the entire panel body is re-rendered after updates, but the UI is small enough that this is acceptable.

The code also escapes user and page content before rendering, which reduces the risk of injecting unsafe HTML from scraped problem statements or saved data.

<div style="page-break-after: always;"></div>

## Page 23: Backend Server

The backend server is located at:

```text
backend/server.js
```

It is an Express application that listens on port `8787` by default. The port can be changed using the `PORT` environment variable.

The backend provides two routes:

- `GET /health`
- `POST /analyze`

The health route returns whether the server is running and whether AI is configured.

The analyze route accepts action, mode, explanation level, problem data, and code data. If `OPENAI_API_KEY` is not configured, it returns a 400 error.

When configured, the server sends a chat completion request to OpenAI. The default model is:

```text
gpt-4o-mini
```

This can be changed using `OPENAI_MODEL`.

The backend asks the model to return valid JSON with keys:

- `summary`
- `hints`
- `edgeCases`
- `analysis`
- `solutionNotes`

<div style="page-break-after: always;"></div>

## Page 24: Backend Prompt Design

The backend prompt defines CodeSensei as a coding tutor inside a Chrome extension. It instructs the model to return only valid JSON and to be concise, accurate, and beginner friendly.

The prompt also includes an important safety rule:

In Interview Mode, the assistant should not reveal full code or the final solution unless the action explicitly asks for Solution and the mode is Learning Mode.

This prompt design supports the project’s educational goal. It encourages guidance without making the extension a direct answer machine.

The backend also trims input sizes before sending them to OpenAI:

- Problem statement is limited to 18,000 characters.
- Code source is limited to 12,000 characters.

This helps control request size and reduces the chance of sending unnecessary page content.

The backend uses `response_format: { type: "json_object" }`, which improves the chance of receiving parseable JSON from the model.

Overall, the backend is simple but well aligned with the product.

<div style="page-break-after: always;"></div>

## Page 25: Data Flow

The main data flow is:

1. User clicks extension icon.
2. Popup opens.
3. User chooses mode and clicks Open CodeSensei.
4. Popup saves settings.
5. Popup sends a message to the active tab.
6. Content script opens the panel.
7. Panel loads settings.
8. Panel scrapes problem content.
9. Panel reads editor code.
10. Local analysis engine generates insight.
11. Panel renders results.
12. User optionally clicks Use AI Backend.
13. Extension sends data to configured backend URL.
14. Backend sends structured request to OpenAI.
15. Backend returns JSON.
16. Panel updates results.

Saved-note data flow is:

1. User clicks Save Notes.
2. Panel sends `CODESENSEI_SAVE_PROBLEM`.
3. Background service worker creates a saved item.
4. Saved item is stored in `chrome.storage.local`.
5. Options page can display or clear saved items.

This data flow is easy to follow and avoids unnecessary background processing.

<div style="page-break-after: always;"></div>

## Page 26: Privacy Model

The privacy model is one of the strongest parts of CodeSensei.

The extension follows these principles:

- It opens only when the user clicks it.
- It does not submit code to coding platforms.
- Local heuristic analysis stays in the browser.
- Saved problem notes are stored in `chrome.storage.local`.
- AI requests happen only when the user clicks Use AI Backend and has configured a backend URL.
- The OpenAI API key is stored on the backend, not inside the extension.

This design is better than placing an API key directly inside extension code. Browser extension code can be inspected, so keeping secrets on a local backend is safer.

The project also uses host permissions only for specific supported platforms and local backend URLs. This is better than requesting access to all websites.

The report recommends maintaining this privacy-first direction. If the project grows, new features should continue to ask for user action before sending code or problem statements to external services.

<div style="page-break-after: always;"></div>

## Page 27: Security Considerations

CodeSensei includes several positive security choices:

- Escapes HTML before rendering dynamic content in the panel.
- Escapes saved problem text in the options page.
- Removes `javascript:` from saved URLs before rendering links.
- Stores the OpenAI key only in the backend environment.
- Uses CORS restrictions for Chrome extensions and localhost.
- Limits JSON request size to 1 MB in Express.
- Trims problem and code content before model requests.

Potential areas for improvement include:

- Add backend error handling around the OpenAI call.
- Validate backend request bodies more strictly.
- Restrict CORS more tightly if the extension ID is known.
- Add rate limiting for the backend.
- Consider authentication if the backend is exposed beyond localhost.
- Improve URL sanitization for saved links.

The current security posture is reasonable for a local prototype. For production distribution, security hardening would be necessary.

<div style="page-break-after: always;"></div>

## Page 28: User Experience Review

The user experience is practical and focused. The popup is small and gives only the controls needed before opening the panel. The options page contains less frequent configuration. The panel is organized into tabs that match the user’s problem-solving workflow.

Positive UX points:

- Clear separation between popup and settings page.
- Floating panel avoids leaving the coding platform.
- Draggable panel helps users manage screen space.
- Dark mode is available.
- Tabs make the content scannable.
- Interview Mode supports learning discipline.
- Save Notes creates a study-review path.

Possible UX improvements:

- Replace the `R` and `X` button labels with clearer icons or text.
- Add visual feedback after saving notes that does not appear as an error.
- Add a backend health check in the options page.
- Add per-tab AI actions, such as “Improve Hints” or “Review Code.”
- Improve mobile responsiveness for very narrow screens.

The interface is already usable, but small polish changes would make it feel more complete.

<div style="page-break-after: always;"></div>

## Page 29: Strengths

CodeSensei has several project strengths:

- Clear real-world use case
- Lightweight implementation
- Modular file organization
- Works without backend
- Optional AI integration
- Privacy-conscious activation model
- Broad platform support in the manifest
- Extensible scraper design
- Multiple editor-reading strategies
- Saved problem notes
- Interview and Learning modes
- Simple installation process

The project is especially strong as an educational assistant. It avoids the common problem of immediately giving away full answers. Instead, it encourages problem understanding, edge case thinking, and code review.

The project is also maintainable. Most files have a single responsibility. This makes it easier to modify a scraper, improve editor detection, change panel rendering, or update backend behavior without rewriting the whole system.

For an academic report or demonstration, CodeSensei has enough components to explain a full software system: frontend UI, browser APIs, content extraction, storage, optional server, external API integration, privacy, and security.

<div style="page-break-after: always;"></div>

## Page 30: Limitations

CodeSensei also has limitations.

The scraper system may fail when coding platforms change their page structure. Some modern websites render problem content dynamically, hide content behind shadow DOM, or use obfuscated class names. The generic fallback helps, but it cannot guarantee perfect extraction.

The editor reader may not always detect code. Some editors virtualize lines, isolate content, or prevent direct reading from the page context. Monaco, CodeMirror, Ace, and text-based fallbacks cover many cases, but not all.

The local analysis engine is heuristic. It does not parse code into an abstract syntax tree, execute code, compile code, or run test cases. Complexity estimates and issue detection are approximate.

The backend currently has minimal error handling. If OpenAI fails or returns unexpected output, the server may not provide the best user-facing message.

The project does not include automated tests yet. This means regressions in scraping, editor reading, storage, or backend behavior could be missed during future changes.

These limitations are normal for a prototype and provide clear directions for improvement.

<div style="page-break-after: always;"></div>

## Page 31: Testing Strategy

A complete testing strategy for CodeSensei should include manual and automated tests.

Manual tests should verify:

- Extension loads in Chrome as unpacked.
- Popup opens correctly.
- Settings save and reload.
- Panel opens on supported sites.
- Panel can be closed, refreshed, and dragged.
- Problem summary appears.
- Hints appear.
- Edge cases appear.
- Editor code is detected.
- Notes can be saved and viewed.
- Saved notes can be cleared.
- Backend health endpoint works.
- AI backend updates panel data.

Automated tests could include:

- Unit tests for pattern detection.
- Unit tests for language detection.
- Unit tests for edge case generation.
- Unit tests for HTML escaping.
- Backend route tests for `/health` and `/analyze`.
- Mocked OpenAI tests for JSON response handling.

Browser-extension testing is more complex than ordinary web testing, but targeted tests for pure functions would still provide meaningful confidence.

<div style="page-break-after: always;"></div>

## Page 32: Installation and Execution

To install the extension:

1. Open Chrome.
2. Visit `chrome://extensions`.
3. Enable Developer Mode.
4. Click Load unpacked.
5. Select the `codesensei` folder.
6. Open a supported coding problem page.
7. Click the CodeSensei extension icon.
8. Click Open CodeSensei.

To run the optional backend:

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

The `.env` file should contain:

```text
OPENAI_API_KEY=your_api_key_here
PORT=8787
```

Then the extension settings should use:

```text
http://localhost:8787
```

The backend can be checked using:

```text
http://localhost:8787/health
```

If the health route returns `ok: true`, the backend is running.

<div style="page-break-after: always;"></div>

## Page 33: Future Enhancements

Future improvements could make CodeSensei more powerful and production-ready.

Recommended enhancements include:

- Add platform-specific scrapers for HackerRank, CodeChef, GeeksforGeeks, Codewars, and Exercism.
- Add automated tests for scraper utilities and analysis functions.
- Add backend request validation.
- Add backend rate limiting.
- Add better error handling for OpenAI failures.
- Add a backend status checker in settings.
- Add export for saved notes.
- Add search and filtering for saved problems.
- Add support for user-created study tags.
- Add a “copy edge cases” button.
- Add AST-based static analysis for JavaScript, Python, Java, and C++.
- Add sample test generation.
- Add optional problem difficulty detection.
- Add keyboard shortcuts for opening and closing the panel.
- Improve accessibility labels and focus management.

The most valuable next step would be automated tests for the local analysis engine and editor language detection. These parts are easy to test and central to the user experience.

<div style="page-break-after: always;"></div>

## Page 34: Conclusion

CodeSensei is a well-scoped and useful Chrome extension project. It addresses a real learner need: getting help during coding practice without immediately giving up the solution. Its design respects user control and privacy while still allowing optional AI-powered assistance.

The project demonstrates several important software engineering concepts:

- Browser extension development
- Manifest V3 configuration
- Content scripts
- DOM scraping
- Browser storage
- Modular JavaScript design
- Optional backend integration
- OpenAI API usage
- Privacy-aware product design

The implementation is compact but meaningful. Each module has a clear role, and the overall system can be explained, demonstrated, and extended. With additional testing, stronger backend validation, and more platform-specific scrapers, CodeSensei could grow into a polished learning tool for coding interview preparation and competitive programming practice.

In its current form, CodeSensei is already a strong prototype and a solid academic project because it combines practical functionality with thoughtful learning behavior.

