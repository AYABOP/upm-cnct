require("../src/config/env");

const Parse = require("parse/node");

Parse.initialize(
  process.env.APP_ID || "myAppId",
  null,
  process.env.MASTER_KEY || "myMasterKey"
);
Parse.serverURL = process.env.SERVER_URL || "http://localhost:1337/parse";

async function deleteRoleByName(roleName) {
  const query = new Parse.Query(Parse.Role);
  query.equalTo("name", roleName);
  const role = await query.first({ useMasterKey: true });

  if (!role) {
    console.log(`Role absent: ${roleName}`);
    return;
  }

  await role.destroy({ useMasterKey: true });
  console.log(`Role supprime: ${roleName}`);
}

async function main() {
  console.log(`Nettoyage des roles sur ${Parse.serverURL}`);
  await deleteRoleByName("staff");
  console.log("Nettoyage termine.");
}

main().catch((error) => {
  console.error("Echec du nettoyage du role staff:", error.message);
  process.exitCode = 1;
});
