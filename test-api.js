// Quick API test
const http = require("http");

function testEndpoint(path) {
  return new Promise((resolve) => {
    const options = {
      hostname: "localhost",
      port: 1337,
      path: path,
      method: "GET",
      headers: {
        "Authorization": "Bearer test",
        "Content-Type": "application/json"
      }
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => data += chunk);
      res.on("end", () => {
        console.log(`${path}: ${res.statusCode}`);
        if (res.statusCode !== 200) {
          console.log("  Response:", data.substring(0, 200));
        }
        resolve({ path, status: res.statusCode });
      });
    });

    req.on("error", (err) => {
      console.log(`${path}: ERROR - ${err.message}`);
      resolve({ path, status: "error", error: err.message });
    });

    req.end();
  });
}

async function runTests() {
  console.log("Testing API endpoints...\n");
  
  await testEndpoint("/api/v1/users");
  await testEndpoint("/api/v1/stats/global");
  await testEndpoint("/api/v1/logs");
  await testEndpoint("/health");
  
  console.log("\nDone!");
}

runTests();
