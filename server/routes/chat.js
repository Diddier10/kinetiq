
"use strict";

const express = require("express");
const { generateAnswer } = require("../services/openrouter");

const router = express.Router();

const sensitivePatterns = [
  /\bdiagn[oó]stic[oa]s?\b/i,
  /\bmedicamentos?\b/i,
  /\bdosis\b/i,
  /\btratamientos?\b/i,
  /\benfermedades?\b/i,
  /\btrastornos? alimentarios?\b/i,
  /\bdesmayos?\b/i,
  /\bembarazo\b/i,
  /\b(?:tengo|presento|sufro) (?:un|una)? ?(?:lesi[oó]n|dolor intenso|s[ií]ntoma)\b/i
];

router.post("/chat", async (req, res) => {
    console.log("[KINETIQ] Se recibió una solicitud en /api/chat");
  const question = req.body?.question;

  if (typeof question !== "string" || !question.trim()) {
    return res.status(400).json({
      error: "Escribe una pregunta para continuar."
    });
  }

  const cleanQuestion = question.trim();
  const safeQuestion = cleanQuestion
  .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[correo]")
  .replace(/\b3\d{9}\b/g, "[celular]")
  .replace(/\b\d{6,10}\b/g, "[documento]");

  if (cleanQuestion.length > 500) {
    return res.status(400).json({
      error: "La consulta no puede superar los 500 caracteres."
    });
  }
  if (sensitivePatterns.some((pattern) => pattern.test(safeQuestion))) {
    return res.status(422).json({
      needsHuman: true,
      error: "Esta consulta necesita orientación profesional. KINETIQ no ofrece diagnósticos ni tratamientos personalizados."
    });
  }

  try {
    const result = await generateAnswer(safeQuestion);

    return res.status(200).json({
      answer: result.answer,
      model: result.model,
      disclaimer: "Información educativa generada por IA. Verifica su contenido y consulta a un profesional cuando corresponda."
    });
  } catch (error) {
    console.error("[KINETIQ] Código de error OpenRouter:", error.message);
    const messages = {
      OPENROUTER_NOT_CONFIGURED: "El servicio de IA todavía no está configurado.",
      OPENROUTER_MODEL_NOT_CONFIGURED: "No hay un modelo configurado.",
      OPENROUTER_RATE_LIMIT: "El servicio está recibiendo demasiadas solicitudes. Inténtalo más tarde.",
      OPENROUTER_AUTH_ERROR: "No fue posible autenticar el servicio de IA.",
      OPENROUTER_NO_COMPATIBLE_ENDPOINT: "No hay un proveedor disponible que cumpla los requisitos de privacidad de KINETIQ.",
      OPENROUTER_EMPTY_RESPONSE: "El modelo no devolvió una respuesta válida.",
      OPENROUTER_REQUEST_FAILED: "No fue posible completar la consulta.",
      TimeoutError: "El servicio tardó demasiado en responder."
    };

    const publicMessage = messages[error.message] ||
      messages[error.name] ||
      "Ocurrió un error al procesar la consulta.";

    const status = error.message === "OPENROUTER_NOT_CONFIGURED" ||
      error.message === "OPENROUTER_MODEL_NOT_CONFIGURED"
      ? 503
      : error.message === "OPENROUTER_AUTH_ERROR"
        ? 502
        : 502;

    return res.status(status).json({
      error: publicMessage
    });
  }
});

module.exports = router;
