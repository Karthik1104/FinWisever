import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
const PORT = Number(process.env.PORT || 5000);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Origin ${origin} is not allowed by CORS.`));
  },
}));
app.use(express.json({ limit: "10mb" }));

function parseJsonResponse(rawText) {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");

  return JSON.parse(cleaned);
}

function requireGeminiKey() {
  if (!GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY on the backend.");
  }
}

function tryParseJsonResponse(rawText) {
  try {
    return parseJsonResponse(rawText);
  } catch {
    return null;
  }
}

async function callGemini(parts) {
  requireGeminiKey();
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error?.message || "Gemini API request failed.");
  }

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return text;
}

app.get("/healthz", (_req, res) => {
  res.json({ ok: true });
});

app.post("/chat", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Missing prompt." });
    }

    const reply = await callGemini([{ text: prompt }]);
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/scan-receipt", async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "Missing receipt image." });
    }

    const prompt = `Extract receipt details from this image and return only valid JSON with this exact shape:
{
  "amount": number | null,
  "category": "food" | "shopping" | "transport" | "entertainment" | "bills" | "health" | "other",
  "description": string,
  "transaction_date": "YYYY-MM-DDTHH:mm" | null,
  "type": "outflow"
}
If a value is unclear, return null for it. Keep category limited to the allowed values.`;

    const rawText = await callGemini([
      { text: prompt },
      {
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: imageBase64,
        },
      },
    ]);

    const parsed = parseJsonResponse(rawText);
    res.json(parsed);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Gemini was not able to scan this receipt." });
  }
});

app.post("/personalization-rewards", async (req, res) => {
  try {
    const { payload, systemPrompt } = req.body;
    if (!payload || !systemPrompt) {
      return res.status(400).json({ error: "Missing payload or systemPrompt." });
    }

    const rawText = await callGemini([
      { text: `${systemPrompt}\nINPUT:\n${JSON.stringify(payload)}` },
    ]);

    const result = tryParseJsonResponse(rawText);
    res.json({ result, rawText });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Gemini rewards request failed." });
  }
});

app.post("/insights", async (req, res) => {
  try {
    const { expenseData } = req.body;
    if (!Array.isArray(expenseData)) {
      return res.status(400).json({ error: "Missing expenseData array." });
    }

    const prompt = `You are an expert data visualization assistant specialized in personal finance insights. Given the dataset, produce JSON with fields "insights" and "charts". Dataset: ${JSON.stringify(expenseData)}`;
    const rawText = await callGemini([{ text: prompt }]);
    const result = tryParseJsonResponse(rawText);
    res.json({ result, rawText });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Gemini insights request failed." });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
