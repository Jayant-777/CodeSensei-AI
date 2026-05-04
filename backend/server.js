import "dotenv/config";
import cors from "cors";
import express from "express";
import OpenAI from "openai";

const app = express();
const port = process.env.PORT || 8787;
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

app.use(cors({ origin: [/^chrome-extension:\/\//, /^http:\/\/localhost/, /^http:\/\/127\.0\.0\.1/] }));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, ai: Boolean(openai) });
});

app.post("/analyze", async (req, res) => {
  if (!openai) {
    return res.status(400).json({ error: "OPENAI_API_KEY is not configured." });
  }

  const { action, mode, explanationLevel, problem, code } = req.body || {};
  const system = [
    "You are CodeSensei, a coding tutor inside a Chrome extension.",
    "Return only valid JSON with keys: summary, hints, edgeCases, analysis, solutionNotes.",
    "In interview mode, do not reveal full code or final solution unless the action explicitly asks for Solution and the mode is learning.",
    "Be concise, accurate, and beginner friendly."
  ].join(" ");

  const user = {
    action,
    mode,
    explanationLevel,
    problem: {
      platform: problem?.platform,
      title: problem?.title,
      statement: String(problem?.statement || "").slice(0, 18000),
      constraints: problem?.constraints,
      inputOutput: problem?.inputOutput,
      tags: problem?.tags || []
    },
    code: {
      language: code?.language,
      source: String(code?.code || "").slice(0, 12000)
    }
  };

  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: system },
      { role: "user", content: JSON.stringify(user) }
    ]
  });

  res.type("json").send(completion.choices[0]?.message?.content || "{}");
});

app.listen(port, () => {
  console.log(`CodeSensei backend listening on http://localhost:${port}`);
});
