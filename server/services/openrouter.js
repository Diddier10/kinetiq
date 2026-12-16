
"use strict";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

async function generateAnswer(question) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL;

  if (!apiKey) {
    throw new Error("OPENROUTER_NOT_CONFIGURED");
  }

  if (!model) {
    throw new Error("OPENROUTER_MODEL_NOT_CONFIGURED");
  }

  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://diddier10.github.io/kinetiq/",
      "X-Title": "KINETIQ"
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content: [
            "Eres KINETIQ, un asistente educativo sobre nutrición deportiva.",
            "Responde en español claro y comprensible.",
            "Ofrece información general y educativa, no diagnósticos ni tratamientos.",
            "No prescribas medicamentos, dosis ni planes clínicos personalizados.",
            "No inventes estudios, cifras, fuentes ni referencias.",
            "Si la consulta requiere valoración médica o nutricional individual,",
            "explica los límites de la información y recomienda acudir a un profesional.",
            "Distingue claramente los hechos generales de la incertidumbre.",
            "Usa respuestas organizadas y concisas."
          ].join(" ")
        },
        {
          role: "user",
          content: question
        }
      ],
      provider: {
        zdr: true,
        data_collection: "deny",
        allow_fallbacks: false
      },
      temperature: 0.4,
      max_tokens: 700
    }),
    signal: AbortSignal.timeout(45000)
  });

  if (!response.ok) {
    // No registramos la consulta ni la respuesta del proveedor.
    if (response.status === 429) {
      throw new Error("OPENROUTER_RATE_LIMIT");
    }

    if (response.status === 401 || response.status === 403) {
      throw new Error("OPENROUTER_AUTH_ERROR");
    }

    if (response.status === 404 || response.status === 503) {
      throw new Error("OPENROUTER_NO_COMPATIBLE_ENDPOINT");
    }

    throw new Error("OPENROUTER_REQUEST_FAILED");
  }

  const data = await response.json();
  const answer = data.choices?.[0]?.message?.content;

  if (typeof answer !== "string" || !answer.trim()) {
    throw new Error("OPENROUTER_EMPTY_RESPONSE");
  }

  return {
    answer: answer.trim(),
    model: data.model || model
  };
}

module.exports = { generateAnswer };
