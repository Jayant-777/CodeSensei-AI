(function () {
  const text = (node) => (node ? node.innerText || node.textContent || "" : "").trim();

  const clean = (value) =>
    String(value || "")
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

  const firstText = (selectors) => {
    for (const selector of selectors) {
      const value = text(document.querySelector(selector));
      if (value) return clean(value);
    }
    return "";
  };

  const largestTextBlock = () => {
    const candidates = [...document.querySelectorAll("main, article, section, [role='main'], .content, .problem-statement")]
      .map((node) => ({ node, value: clean(text(node)) }))
      .filter((item) => item.value.length > 500)
      .sort((a, b) => b.value.length - a.value.length);
    return candidates[0]?.value || clean(document.body.innerText).slice(0, 12000);
  };

  const titleFromPage = () => {
    const h1 = firstText(["h1", "[data-cy='question-title']", ".problem-statement .title"]);
    return h1 || document.title.replace(/\s+-\s+.*$/, "").trim();
  };

  const platformFromHost = () => {
    const host = location.hostname.replace(/^www\./, "");
    const map = {
      "leetcode.com": "LeetCode",
      "hackerrank.com": "HackerRank",
      "codechef.com": "CodeChef",
      "codeforces.com": "Codeforces",
      "atcoder.jp": "AtCoder",
      "geeksforgeeks.org": "GeeksforGeeks",
      "interviewbit.com": "InterviewBit",
      "codingninjas.com": "Coding Ninjas",
      "topcoder.com": "TopCoder",
      "spoj.com": "SPOJ",
      "hackerearth.com": "HackerEarth",
      "github.com": "GitHub",
      "gitlab.com": "GitLab",
      "replit.com": "Replit",
      "studio.code.org": "Code.org",
      "freecodecamp.org": "freeCodeCamp",
      "codecademy.com": "Codecademy",
      "projecteuler.net": "Project Euler",
      "exercism.org": "Exercism",
      "codewars.com": "Codewars"
    };
    return map[host] || host;
  };

  const baseResult = (overrides = {}) => ({
    platform: platformFromHost(),
    url: location.href,
    title: titleFromPage(),
    statement: "",
    constraints: "",
    inputOutput: "",
    tags: [],
    ...overrides
  });

  const extractSections = (raw) => {
    const statement = clean(raw);
    const constraintsMatch = statement.match(/constraints?:?([\s\S]*?)(?:\n\n[A-Z][^\n]{2,40}:|\n\nExample|\n\nSample|$)/i);
    const ioMatch = statement.match(/(?:input|output)\s*(?:format)?:?([\s\S]*?)(?:\n\nConstraints|\n\nExample|\n\nSample|$)/i);
    return {
      constraints: clean(constraintsMatch?.[1] || ""),
      inputOutput: clean(ioMatch?.[0] || "")
    };
  };

  const scrapers = [
    {
      name: "LeetCode",
      test: () => /(^|\.)leetcode\.com$/.test(location.hostname),
      scrape: () => {
        const statement =
          firstText([
            "[data-track-load='description_content']",
            "[data-cy='question-content']",
            ".elfjS",
            ".question-content"
          ]) || largestTextBlock();
        const metaTags = [...document.querySelectorAll("[class*='topic-tag'], a[href*='/tag/']")]
          .map(text)
          .filter(Boolean);
        return baseResult({
          platform: "LeetCode",
          title: firstText(["[data-cy='question-title']", "div.text-title-large a", "h1"]) || titleFromPage(),
          statement,
          tags: [...new Set(metaTags)]
        });
      }
    },
    {
      name: "Codeforces",
      test: () => /(^|\.)codeforces\.com$/.test(location.hostname),
      scrape: () => {
        const body = firstText([".problem-statement"]) || largestTextBlock();
        return baseResult({
          platform: "Codeforces",
          title: firstText([".problem-statement .title"]) || titleFromPage(),
          statement: body,
          inputOutput: firstText([".input-specification", ".output-specification"]),
          constraints: firstText([".time-limit", ".memory-limit"])
        });
      }
    },
    {
      name: "AtCoder",
      test: () => /(^|\.)atcoder\.jp$/.test(location.hostname),
      scrape: () => {
        const task = firstText(["#task-statement"]) || largestTextBlock();
        return baseResult({
          platform: "AtCoder",
          title: firstText([".h2", "span.h2", "h2"]) || titleFromPage(),
          statement: task
        });
      }
    },
    {
      name: "Project Euler",
      test: () => /(^|\.)projecteuler\.net$/.test(location.hostname),
      scrape: () =>
        baseResult({
          platform: "Project Euler",
          title: firstText(["h2", "h1"]) || titleFromPage(),
          statement: firstText([".problem_content", "#content"]) || largestTextBlock()
        })
    },
    {
      name: "GenericCodingPlatform",
      test: () => true,
      scrape: () => {
        const statement =
          firstText([
            "[data-testid*='problem']",
            "[class*='problem']",
            "[class*='challenge']",
            "[class*='statement']",
            "article",
            "main"
          ]) || largestTextBlock();
        return baseResult({ statement });
      }
    }
  ];

  function scrapeProblem() {
    const scraper = scrapers.find((candidate) => candidate.test());
    const result = scraper.scrape();
    const sections = extractSections(result.statement);
    return {
      ...result,
      scraper: scraper.name,
      constraints: result.constraints || sections.constraints,
      inputOutput: result.inputOutput || sections.inputOutput,
      statement: clean(result.statement).slice(0, 30000)
    };
  }

  window.CodeSenseiScrapers = { scrapeProblem, clean };
})();
