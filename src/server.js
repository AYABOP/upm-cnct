require("./config/env");

const http = require("http");
const { createApp } = require("./app");
const { initializeParseClient } = require("./config/parse-client");
const { createParseServer } = require("./config/parse-server");
const { logger } = require("./config/logger");
const { notFoundHandler } = require("./middlewares/not-found.middleware");
const { errorHandler } = require("./middlewares/error-handler.middleware");
const { initializeSocket } = require("./realtime/socket");

function buildServiceUrls(port) {
  return {
    apiBaseUrl: `http://localhost:${port}/api/v1`,
    parseServerUrl: process.env.SERVER_URL || `http://localhost:${port}/parse`,
    parseDashboardUrl:
      process.env.DASHBOARD_URL ||
      `http://localhost:${process.env.DASHBOARD_PORT || 4040}`,
  };
}

async function startServer() {
  initializeParseClient();

  const app = createApp();
  const parseServer = createParseServer();
  const port = Number(process.env.PORT || 1337);
  const serviceUrls = buildServiceUrls(port);

  await parseServer.start();

  app.use("/parse", parseServer.app);

  app.get("/", (req, res) => {
    res.json({
      success: true,
      message: "UPM backend is running.",
      data: serviceUrls,
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  const httpServer = http.createServer(app);
  initializeSocket(httpServer);

  httpServer.listen(port, () => {
    logger.info("UPM backend started successfully.", {
      port,
      ...serviceUrls,
    });
  });
}

module.exports = {
  startServer,
};
