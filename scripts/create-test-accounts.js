require("../src/config/env");

const Parse = require("parse/node");
const { ROLES } = require("../src/config/roles");
const { hashPassword } = require("../src/utils/password");

Parse.initialize(
  process.env.APP_ID || "myAppId",
  process.env.JAVASCRIPT_KEY || "",
  process.env.MASTER_KEY || "myMasterKey"
);
Parse.serverURL = process.env.SERVER_URL || "http://localhost:1337/parse";

const TEST_ACCOUNTS = [
  {
    username: "ETU2025001",
    email: "etudiant@upm.ma",
    password: "Etudiant123!",
    firstName: "Ahmed",
    lastName: "Alami",
    nomComplet: "Ahmed Alami",
    roleCode: ROLES.STUDENT,
    roleLabel: "Etudiant",
    matricule: "ETU2025001",
    niveau: "Licence 3",
    pole: "Informatique",
    department: "Informatique",
    status: "active",
  },
  {
    username: "ENS2025001",
    email: "enseignant@upm.ma",
    password: "Enseignant123!",
    firstName: "Karim",
    lastName: "Bennani",
    nomComplet: "Karim Bennani",
    roleCode: ROLES.TEACHER,
    roleLabel: "Enseignant",
    matricule: "ENS2025001",
    specialite: "Developpement Web",
    department: "Informatique",
    status: "active",
  },
  {
    username: "LAU2025001",
    email: "admin@upm.ma",
    password: "Laureat123!",
    firstName: "Fatima",
    lastName: "Zahra",
    nomComplet: "Fatima Zahra",
    roleCode: ROLES.ADMIN_SCOLARITE,
    roleLabel: "Laureat",
    matricule: "LAU2025001",
    department: "Administration",
    status: "active",
  },
  {
    username: "STA2025001",
    email: "superadmin@upm.ma",
    password: "Staff123456!",
    firstName: "Super",
    lastName: "Administrateur",
    nomComplet: "Super Administrateur",
    roleCode: ROLES.SUPER_ADMIN,
    roleLabel: "Staff administratif",
    matricule: "STA2025001",
    department: "Direction",
    status: "active",
  },
];

async function ensureParseRole(roleName) {
  const query = new Parse.Query(Parse.Role);
  query.equalTo("name", roleName);

  let role = await query.first({ useMasterKey: true });

  if (!role) {
    const acl = new Parse.ACL();
    acl.setPublicReadAccess(false);
    acl.setPublicWriteAccess(false);
    role = new Parse.Role(roleName, acl);
    await role.save(null, { useMasterKey: true });
  }

  return role;
}

async function upsertAccount(account) {
  const query = new Parse.Query(Parse.User);
  query.equalTo("email", account.email);

  let user = await query.first({ useMasterKey: true });
  const isNewUser = !user;

  if (!user) {
    user = new Parse.User();
  }

  user.set("username", account.username);
  user.set("email", account.email);
  user.set("password", account.password);
  user.set("passwordHash", await hashPassword(account.password));
  user.set("firstName", account.firstName);
  user.set("lastName", account.lastName);
  user.set("nomComplet", account.nomComplet);
  user.set("roleCode", account.roleCode);
  user.set("roleLabel", account.roleLabel);
  user.set("status", account.status || "active");
  user.set("isFirstLogin", false);

  if (account.matricule) user.set("matricule", account.matricule);
  if (account.niveau) user.set("niveau", account.niveau);
  if (account.pole) user.set("pole", account.pole);
  if (account.specialite) user.set("specialite", account.specialite);
  if (account.department) user.set("department", account.department);

  if (isNewUser) {
    await user.signUp(null, { useMasterKey: true });
  } else {
    await user.save(null, { useMasterKey: true });
  }

  const role = await ensureParseRole(account.roleCode);
  role.getUsers().add(user);
  await role.save(null, { useMasterKey: true });

  return { user, isNewUser };
}

async function createTestAccounts() {
  console.log("Creation des comptes de test...\n");
  console.log(`Connexion a: ${Parse.serverURL}\n`);

  for (const account of TEST_ACCOUNTS) {
    try {
      const { user, isNewUser } = await upsertAccount(account);

      console.log(`${isNewUser ? "Cree" : "Mis a jour"}: ${account.roleCode.toUpperCase()}`);
      console.log(`   Identifiant: ${account.username}`);
      console.log(`   Email: ${account.email}`);
      console.log(`   Mot de passe: ${account.password}`);
      console.log(`   Nom: ${account.nomComplet}`);
      console.log(`   ID Parse: ${user.id}`);
      console.log();
    } catch (error) {
      console.error(`Erreur pour ${account.email}:`, error.message);
      if (error.message.includes("Illegal arguments")) {
        console.error("   Verifiez que le serveur Parse est demarre.");
      }
    }
  }

  console.log("\nRecapitulatif des identifiants:");
  console.log("================================");

  for (const account of TEST_ACCOUNTS) {
    console.log(`\n${account.roleCode.toUpperCase()}`);
    console.log(`   Identifiant : ${account.username}`);
    console.log(`   Email       : ${account.email}`);
    console.log(`   Password    : ${account.password}`);
  }

  console.log("\n================================");
}

createTestAccounts().catch(console.error);
