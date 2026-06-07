// Test full server startup
const http = require("http");
const { createApp } = require("./src/app");
const { createParseServer } = require("./src/config/parse-server");
const { initializeParseClient } = require("./src/config/parse-client");
const { initializeSocket } = require("./src/realtime/socket");
require("./src/config/env");

async function testServer() {
  console.log("Testing full server startup...");
  
  try {
    console.log("1. Initializing Parse Client...");
    initializeParseClient();
    console.log("✓ Parse Client initialized");

    console.log("2. Creating app...");
    const app = createApp();
    console.log("✓ App created");

    console.log("3. Creating Parse Server...");
    const parseServer = createParseServer();
    console.log("✓ Parse Server created");

    console.log("4. Starting Parse Server...");
    await parseServer.start();
    console.log("✓ Parse Server started");

    console.log("5. Mounting Parse Server...");
    app.use("/parse", parseServer.app);
    console.log("✓ Parse Server mounted");

    console.log("6. Creating HTTP server...");
    const httpServer = http.createServer(app);
    console.log("✓ HTTP server created");

    console.log("7. Initializing Socket...");
    initializeSocket(httpServer);
    console.log("✓ Socket initialized");

    console.log("8. Starting HTTP server on port 1337...");
    httpServer.listen(1337, () => {
      console.log("✓ Server started on port 1337!");
      console.log("Test successful!");
      process.exit(0);
    });
  } catch (e) {
    console.error("✗ Server failed at step:", e.message);
    console.error(e.stack);
    process.exit(1);
  }
}

testServer();
