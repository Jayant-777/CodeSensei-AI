(function () {
  const clean = (value) => window.CodeSenseiScrapers.clean(value);

  const patterns = [
    { name: "Dynamic Programming", regex: /\bdp\b|memo|cache|tabulation|recurrence/i },
    { name: "Graph Traversal", regex: /\bdfs\b|\bbfs\b|adjacency|queue|visited/i },
    { name: "Sliding Window", regex: /window|left\s*=|right\s*=|two pointers|substring/i },
    { name: "Binary Search", regex: /binary search|sorted|mid\s*=|low\s*<|high\s*>/i },
    { name: "Greedy", regex: /greedy|sort.*choose|priority queue|heap/i },
    { name: "Backtracking", regex: /backtrack|recursion|choose|unchoose|permutation|combination/i }
  ];

  function sentence(raw, fallback) {
    const first = clean(raw).split(/(?<=[.!?])\s+/)[0];
    return first && first.length > 20 ? first : fallback;
  }

  function inferPattern(problem, code = "") {
    const source = `${problem.title}\n${problem.statement}\n${code}`;
    return patterns.find((pattern) => pattern.regex.test(source))?.name || "General problem solving";
  }

  function summarize(problem) {
    const constraints = problem.constraints || findSection(problem.statement, "constraints") || "Not clearly stated on the page.";
    const io = problem.inputOutput || findSection(problem.statement, "input") || "Read the page examples and function signature for exact input/output details.";
    const pattern = inferPattern(problem);
    return {
      goal: sentence(problem.statement, `Solve ${problem.title || "the problem"} according to the given requirements.`),
      inputOutput: trimLong(io, 900),
      constraints: trimLong(constraints, 700),
      keyIdea: `Likely pattern: ${pattern}. Identify the state/data structure, handle boundary cases first, then optimize around the stated constraints.`
    };
  }

  function findSection(statement, heading) {
    const match = clean(statement).match(new RegExp(`${heading}[^\\n]*\\n([\\s\\S]{0,900})`, "i"));
    return clean(match?.[1] || "");
  }

  function trimLong(value, limit) {
    const cleanValue = clean(value);
    return cleanValue.length > limit ? `${cleanValue.slice(0, limit)}...` : cleanValue;
  }

  function hints(problem, mode) {
    const pattern = inferPattern(problem);
    const directAnswerLocked = mode === "interview";
    const list = [
      "Start by restating the required output in your own words. Name the smallest valid input and test it manually.",
      `Look for the dominant constraint. If brute force is too slow, map the problem to ${pattern.toLowerCase()} or a supporting data structure.`,
      "Track the information you need at each step. Avoid recomputing values that can be carried forward, cached, or preprocessed.",
      "Prove the approach with one normal example and one boundary example before writing the final version."
    ];
    if (!directAnswerLocked) {
      list.push("For the solution tab, ask for the full approach only after you have tried implementing the hinted strategy.");
    }
    return list;
  }

  function edgeCases(problem) {
    const raw = `${problem.statement}\n${problem.constraints}`.toLowerCase();
    const cases = [
      "Minimum input size.",
      "Maximum input size to expose time complexity issues.",
      "All values identical or repeated.",
      "Already sorted and reverse sorted data.",
      "Negative values, zero, and large positive values if numbers are allowed.",
      "No valid answer, exactly one valid answer, and multiple valid answers.",
      "Ties in ordering or equal priority values."
    ];
    if (/string|substring|character/.test(raw)) {
      cases.push("Empty string if allowed, one-character string, repeated characters, mixed case.");
    }
    if (/tree|graph|node|edge/.test(raw)) {
      cases.push("Disconnected graph, single node, cycle, deep chain, and dense graph.");
    }
    if (/array|list|sequence/.test(raw)) {
      cases.push("Empty array if allowed, one element, two elements, duplicates, strictly increasing/decreasing.");
    }
    return [...new Set(cases)];
  }

  function analyzeCode(code, language, problem) {
    if (!code) {
      return {
        language: "Unknown",
        issues: ["No editor code was detected. Open the platform editor, then run Analyze Code again."],
        complexity: "Unknown",
        pattern: inferPattern(problem),
        suggestions: ["Make sure the code editor is visible before analysis."]
      };
    }

    const issues = [];
    const suggestions = [];
    const loopCount = (code.match(/\b(for|while)\b/g) || []).length;
    const hasNestedLoops = /\b(for|while)\b[\s\S]{0,300}\b(for|while)\b/.test(code);
    const hasRecursion = /(\w+)\s*\([^)]*\)\s*{[\s\S]*\1\s*\(/.test(code) || /\bdef\s+(\w+)\([^)]*\):[\s\S]*\1\s*\(/.test(code);

    if (language === "Java" && /public\s+class\s+\w+/.test(code) && !/static\s+void\s+main|class\s+Solution/.test(code)) {
      issues.push("Java code has a public class but no obvious main method or platform-style Solution class.");
    }
    if ((code.match(/\{/g) || []).length !== (code.match(/\}/g) || []).length) {
      issues.push("Brace count looks unbalanced.");
    }
    if ((code.match(/\(/g) || []).length !== (code.match(/\)/g) || []).length) {
      issues.push("Parenthesis count looks unbalanced.");
    }
    if (/TODO|pass\s*$|throw new NotImplemented/i.test(code)) {
      issues.push("Implementation still contains placeholder code.");
    }
    if (hasNestedLoops) {
      suggestions.push("Nested loops may be expensive. Check whether hashing, sorting, prefix sums, two pointers, or DP can reduce repeated work.");
    }
    if (hasRecursion && !/memo|cache|dp|visited/i.test(code)) {
      suggestions.push("Recursive code has no obvious memoization/visited guard. Verify it terminates and does not recompute states.");
    }
    if (!/return|print|cout|System\.out|console\.log/.test(code)) {
      issues.push("No obvious output or return statement was found.");
    }

    const complexity = hasNestedLoops ? "Likely O(n^2) or worse" : loopCount > 0 ? "Likely O(n)" : hasRecursion ? "Depends on recursion tree" : "Likely O(1) to O(n)";
    return {
      language,
      issues: issues.length ? issues : ["No obvious static issues found. Run platform tests for runtime validation."],
      complexity,
      pattern: inferPattern(problem, code),
      suggestions: suggestions.length ? suggestions : ["Add focused tests for the generated edge cases and compare against sample outputs."]
    };
  }

  function explanation(problem, code, level) {
    const pattern = inferPattern(problem, code);
    const audience = level === "interview" ? "Use invariants, proof idea, and complexity tradeoffs." : "Use simple language and a small dry run.";
    return [
      `Detected pattern: ${pattern}.`,
      `Why it works: define what each variable or state represents, then show how every update preserves that meaning.`,
      `Dry run: choose one sample, write the state after each major iteration, and verify the final output matches the requirement.`,
      `Complexity: count the dominant loop, recursion states, or data-structure operations. ${audience}`
    ];
  }

  async function maybeAskBackend(payload) {
    const { codesenseiSettings } = await chrome.storage.local.get(["codesenseiSettings"]);
    const backendUrl = codesenseiSettings?.backendUrl?.trim();
    if (!backendUrl) return null;
    const response = await fetch(`${backendUrl.replace(/\/$/, "")}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error(`Backend returned ${response.status}`);
    return response.json();
  }

  window.CodeSenseiAnalysis = {
    summarize,
    hints,
    edgeCases,
    analyzeCode,
    explanation,
    inferPattern,
    maybeAskBackend
  };
})();
