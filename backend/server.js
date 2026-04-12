import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

const GEMINI_API_KEY = "AIzaSyCXEL1dWMAIshF9Aq1AUhA5kFaZikFhvyk";
const GEMINI_MODEL = "gemini-2.5-flash";

function parseJsonResponse(rawText) {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");

  return JSON.parse(cleaned);
}

async function callGemini(parts) {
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

app.post("/chat", async (req, res) => {
  try {
    const { prompt } = req.body;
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

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
