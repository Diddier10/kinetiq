
"use strict";

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const chatRouter = require("./routes/chat");

const app = express();
const port = Number(process.env.PORT) || 3000;

// Orígenes autorizados para el frontend.
const allowedOrigins = new Set([
  "https://diddier10.github.io",
  ...(
    process.env.FRONTEND_ORIGINS || ""
  )
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean)
]);

app.disable("x-powered-by");

// Render funciona detrás de un proxy.
app.set("trust proxy", 1);

app.use(helmet());

// CORS: autorizar frontend y solicitudes previas OPTIONS.
const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);

    const normalizedOrigin = origin.trim().replace(/\/+$/, "");
    return callback(
      null,
      allowedOrigins.has(normalizedOrigin)
    );
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));

app.use(express.json({ limit: "10kb" }));

// Limitar solicitudes antes de ejecutar las rutas.
app.use("/api", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    error: "Has enviado demasiadas solicitudes. Inténtalo más tarde."
  }
}));

app.use("/api", chatRouter);

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "kinetiq-api"
  });
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      error: "El cuerpo JSON no es válido."
    });
  }

  console.error("Unexpected server error:", error.message);

  return res.status(500).json({
    error: "Error interno del servidor."
  });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`KINETIQ API listening on port ${port}`);
});
