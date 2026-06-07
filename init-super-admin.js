require("./src/config/env");

const Parse = require("parse/node");

const APP_ID = process.env.APP_ID || "myAppId";
const MASTER_KEY = process.env.MASTER_KEY || "myMasterKey";
const SERVER_URL = process.env.SERVER_URL || "http://localhost:1337/parse";
const USERNAME = process.env.SUPER_ADMIN_USERNAME || "superadmin";
const EMAIL = process.env.SUPER_ADMIN_EMAIL || "admin@upm.local";
const PASSWORD = process.env.SUPER_ADMIN_PASSWORD || "ChangeMe123!";

Parse.initialize(APP_ID, null, MASTER_KEY);
Parse.serverURL = SERVER_URL;

function buildAdminAcl(userId) {
  const acl = new Parse.ACL();
  acl.setPublicReadAccess(false);
  acl.setPublicWriteAccess(false);
  acl.setReadAccess(userId, true);
  acl.setWriteAccess(userId, true);
  acl.setRoleReadAccess("staff", true);
  acl.setRoleWriteAccess("staff", true);
  acl.setRoleReadAccess("super-admin", true);
  acl.setRoleWriteAccess("super-admin", true);
  return acl;
}

async function getRole(roleName) {
  const query = new Parse.Query(Parse.Role);
  query.equalTo("name", roleName);
  return query.first({ useMasterKey: true });
}

async function main() {
  console.log(`Connecting to ${SERVER_URL}`);

  const userQuery = new Parse.Query(Parse.User);
  userQuery.equalTo("username", USERNAME);

  let user = await userQuery.first({ useMasterKey: true });

  if (!user) {
    user = new Parse.User();
    user.set("username", USERNAME);
    user.set("email", EMAIL);
    user.set("password", PASSWORD);
    user.set("firstName", "Super");
    user.set("lastName", "Admin");
    user.set("roleLabel", "super-admin");
    user.set("status", "active");

    await user.signUp(null, { useMasterKey: true });
    console.log(`Super admin created: ${USERNAME}`);
  } else {
    console.log(`Super admin already exists: ${USERNAME}`);
  }

  user.setACL(buildAdminAcl(user.id));
  await user.save(null, { useMasterKey: true });

  const role = await getRole("super-admin");

  if (!role) {
    throw new Error('Role "super-admin" does not exist. Run init:roles first.');
  }

  const relation = role.getUsers();
  relation.add(user);
  await role.save(null, { useMasterKey: true });

  console.log("Super admin linked to role: super-admin");
}

if (require.main === module) {
  main().catch((error) => {
    console.error("Super admin initialization failed:", error);
    process.exit(1);
  });
}
