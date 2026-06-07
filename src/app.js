require("./config/env");

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const { logger } = require("./config/logger");
const { successResponse } = require("./utils/api-response");
const apiRoutes = require("./routes");

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );
  app.use(morgan("combined", { stream: logger.stream }));

  app.get("/health", (req, res) => {
    res.json(
      successResponse({
        message: "UPM backend is healthy.",
        data: {
          uptime: process.uptime(),
          timestamp: new Date().toISOString(),
        },
      })
    );
  });

  app.use("/api/v1", apiRoutes);

  return app;
}

module.exports = {
  createApp,
};
