
"use strict";

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const chatRouter = require("./routes/chat");

const app = express();
const port = Number(process.env.PORT) || 3000;

const allowedOrigins = (
  process.env.FRONTEND_ORIGINS ||
  "http://localhost:5500,http://127.0.0.1:5500"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

  app.disable("x-powered-by");

  // Render opera detrás de un proxy.
  app.set("trust proxy", 1);
  
  app.use(helmet());

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Origin not allowed by CORS"));
  },
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"]
}));

app.use(express.json({ limit: "10kb" }));

// Limitar solicitudes ANTES de ejecutar las rutas.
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
  if (error.message === "Origin not allowed by CORS") {
    return res.status(403).json({
      error: "Origen no autorizado."
    });
  }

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
