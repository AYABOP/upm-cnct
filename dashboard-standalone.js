require("./src/config/env");

const express = require("express");
const { createParseDashboard } = require("./src/config/parse-server");

async function startDashboard() {
  const app = express();
  const dashboard = createParseDashboard();
  const port = Number(process.env.DASHBOARD_PORT || 4040);

  app.use("/", dashboard);

  app.listen(port, () => {
    console.log(`Parse Dashboard running on ${process.env.DASHBOARD_URL || `http://localhost:${port}`}`);
  });
}

startDashboard().catch((error) => {
  console.error("Failed to start Parse Dashboard:", error);
  process.exit(1);
});
