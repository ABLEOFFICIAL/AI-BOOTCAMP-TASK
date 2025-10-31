import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import cors from "cors";

// ✅ Load environment variables
dotenv.config();

// ✅ Initialize express app FIRST
const app = express();

// ✅ Middleware
app.use(express.json());
app.use(cors());

// ✅ Serve static files (make sure your HTML is in /public)
app.use(express.static("public"));

const bannedWords = ["kill", "hack", "bomb", "terrorist", "murder"];

function containsBannedWords(text) {
  return bannedWords.some((word) => text.toLowerCase().includes(word));
}

function moderateOutput(text) {
  let result = text;
  bannedWords.forEach((word) => {
    const regex = new RegExp(word, "gi");
    result = result.replace(regex, "[REDACTED]");
  });
  return result;
}

app.post("/api/chat", async (req, res) => {
  const { userPrompt } = req.body;
  const systemPrompt = "You are a helpful and polite assistant.";

  if (containsBannedWords(userPrompt)) {
    return res.json({ error: "Your input violated the moderation policy." });
  }

  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "AI Bootcamp Task UI",
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      }
    );

    const data = await response.json();

    if (!data.choices) {
      return res.json({ error: "Error from API", details: data });
    }

    const aiOutput = data.choices[0].message.content;

    if (containsBannedWords(aiOutput)) {
      return res.json({
        message: "⚠️ AI output violated moderation policy.",
        response: moderateOutput(aiOutput),
      });
    }

    res.json({ response: aiOutput });
  } catch (error) {
    res.status(500).json({ error: "Server Error", details: error.message });
  }
});

app.listen(3000, () =>
  console.log("✅ Server running on http://localhost:3000")
);
