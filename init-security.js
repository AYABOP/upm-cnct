require("./src/config/env");

const { permissionsByClass } = require("./src/config/permissions");

const APP_ID = process.env.APP_ID || "myAppId";
const MASTER_KEY = process.env.MASTER_KEY || "myMasterKey";
const SERVER_URL = process.env.SERVER_URL || "http://localhost:1337/parse";

async function updateClassPermissions(className, classLevelPermissions) {
  const response = await fetch(`${SERVER_URL.replace(/\/$/, "")}/schemas/${className}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Parse-Application-Id": APP_ID,
      "X-Parse-Master-Key": MASTER_KEY,
    },
    body: JSON.stringify({
      classLevelPermissions,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to secure ${className}: ${errorText}`);
  }

  console.log(`Security applied: ${className}`);
}

async function main() {
  console.log(`Applying class permissions on ${SERVER_URL}`);

  for (const [className, classLevelPermissions] of Object.entries(permissionsByClass)) {
    await updateClassPermissions(className, classLevelPermissions);
  }

  console.log("All class permissions have been applied.");
}

if (require.main === module) {
  main().catch((error) => {
    console.error("Security initialization failed:", error);
    process.exit(1);
  });
}
