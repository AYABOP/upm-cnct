const fs = require("fs");
const path = require("path");

const logsDir = path.resolve(__dirname, "../../logs");

if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const appLogPath = path.join(logsDir, "app.log");
const errorLogPath = path.join(logsDir, "error.log");

function append(filePath, payload) {
  fs.appendFileSync(filePath, `${JSON.stringify(payload)}\n`);
}

function log(level, message, meta) {
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(meta ? { meta } : {}),
  };

  if (level === "error") {
    console.error(`[ERROR] ${message}`, meta || "");
    append(errorLogPath, payload);
  } else {
    console.log(`[${level.toUpperCase()}] ${message}`, meta || "");
  }

  append(appLogPath, payload);
}

const logger = {
  info(message, meta) {
    log("info", message, meta);
  },
  warn(message, meta) {
    log("warn", message, meta);
  },
  error(message, meta) {
    log("error", message, meta);
  },
};

logger.stream = {
  write(message) {
    logger.info(message.trim());
  },
};

module.exports = {
  logger,
};
