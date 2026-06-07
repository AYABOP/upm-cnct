// Test Parse Server startup
const { createParseServer } = require("./src/config/parse-server");

async function testParse() {
  console.log("Testing Parse Server startup...");
  
  try {
    const parseServer = createParseServer();
    console.log("Parse Server created, starting...");
    await parseServer.start();
    console.log("✓ Parse Server started successfully!");
    process.exit(0);
  } catch (e) {
    console.error("✗ Parse Server failed:", e.message);
    console.error(e.stack);
    process.exit(1);
  }
}

testParse();
