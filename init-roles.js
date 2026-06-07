require("./src/config/env");

const Parse = require("parse/node");

const APP_ID = process.env.APP_ID || "myAppId";
const MASTER_KEY = process.env.MASTER_KEY || "myMasterKey";
const SERVER_URL = process.env.SERVER_URL || "http://localhost:1337/parse";

const ROLE_NAMES = ["student", "teacher", "laureat", "staff_administratif"];

Parse.initialize(APP_ID, null, MASTER_KEY);
Parse.serverURL = SERVER_URL;

async function ensureRole(roleName) {
  const query = new Parse.Query(Parse.Role);
  query.equalTo("name", roleName);

  const existingRole = await query.first({ useMasterKey: true });

  if (existingRole) {
    console.log(`Role already exists: ${roleName}`);
    return existingRole;
  }

  const acl = new Parse.ACL();
  acl.setPublicReadAccess(false);
  acl.setPublicWriteAccess(false);

  const role = new Parse.Role(roleName, acl);
  await role.save(null, { useMasterKey: true });

  console.log(`Role created: ${roleName}`);
  return role;
}

async function main() {
  console.log(`Connecting to ${SERVER_URL}`);

  for (const roleName of ROLE_NAMES) {
    await ensureRole(roleName);
  }

  console.log("All roles have been created or verified.");
}

if (require.main === module) {
  main().catch((error) => {
    console.error("Role initialization failed:", error);
    process.exit(1);
  });
}
