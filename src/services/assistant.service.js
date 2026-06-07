const { AppError } = require("../utils/app-error");

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";

function normalizeHistory(history) {
  if (!Array.isArray(history)) {
    return [];
  }

  return history
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      role: item.role === "assistant" ? "assistant" : "user",
      content: String(item.text || item.content || "").trim(),
    }))
    .filter((item) => item.content.length > 0)
    .slice(-8);
}

async function askAssistant({ message, history = [] }) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  if (!apiKey) {
    throw new AppError("OPENAI_API_KEY is not configured on the server.", 503);
  }

  const userMessage = String(message || "").trim();
  if (!userMessage) {
    throw new AppError("message is required.", 422);
  }

  const messages = [
    {
      role: "system",
      content:
        "Tu es Assistant UPM. Reponds en francais, de maniere concise, utile et polie pour un futur etudiant de l'UPM. Si une information exacte n'est pas connue, dis-le clairement puis propose l'etape suivante (contact, admission, etc.).",
    },
    ...normalizeHistory(history),
    { role: "user", content: userMessage },
  ];

  const response = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.4,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new AppError(payload?.error?.message || "OpenAI request failed.", 502, payload?.error || null);
  }

  const text = payload?.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new AppError("Assistant returned an empty response.", 502);
  }

  return {
    answer: text,
    model,
  };
}

module.exports = {
  askAssistant,
};
