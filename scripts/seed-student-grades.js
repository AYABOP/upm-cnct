require("../src/config/env");

const { MongoClient } = require("mongodb");
const { hashPassword } = require("../src/utils/password");
const { ROLES } = require("../src/config/roles");

const DATABASE_URI = process.env.DATABASE_URI || "mongodb://localhost:27017/dev";

const STUDENT_ACCOUNT = {
  id: "tfxEmHv8C3",
  username: "ETU2025001",
  email: "etudiant@upm.ma",
  password: "Etudiant123!",
  firstName: "Ahmed",
  lastName: "Alami",
  roleCode: ROLES.STUDENT,
  roleLabel: "Etudiant",
  matricule: "ETU2025001",
  niveau: "Licence 3",
  pole: "Informatique",
  department: "Informatique",
  status: "active",
};

const GRADE_SEED = [
  { id: "note_demo_algo", moduleId: "mod_demo_algo", moduleName: "Algorithmique avancee", coefficient: 4, valeur: 15.5, teacher: "Dr. Mehdi Alaoui" },
  { id: "note_demo_bdd", moduleId: "mod_demo_bdd", moduleName: "Bases de donnees", coefficient: 3, valeur: 14, teacher: "Pr. Salma Idrissi" },
  { id: "note_demo_reseaux", moduleId: "mod_demo_reseaux", moduleName: "Reseaux informatiques", coefficient: 2, valeur: 12.5, teacher: "Dr. Nadia Benali" },
  { id: "note_demo_web", moduleId: "mod_demo_web", moduleName: "Developpement web", coefficient: 3, valeur: 16.25, teacher: "Pr. Karim Bennani" },
  { id: "note_demo_os", moduleId: "mod_demo_os", moduleName: "Systemes d'exploitation", coefficient: 2, valeur: 10.75, teacher: "Dr. Youssef Karimi" },
];

function buildStudentDocument(passwordHash) {
  const now = new Date().toISOString();
  return {
    _id: STUDENT_ACCOUNT.id,
    username: STUDENT_ACCOUNT.username,
    email: STUDENT_ACCOUNT.email,
    firstName: STUDENT_ACCOUNT.firstName,
    lastName: STUDENT_ACCOUNT.lastName,
    roleCode: STUDENT_ACCOUNT.roleCode,
    roleLabel: STUDENT_ACCOUNT.roleLabel,
    matricule: STUDENT_ACCOUNT.matricule,
    niveau: STUDENT_ACCOUNT.niveau,
    pole: STUDENT_ACCOUNT.pole,
    department: STUDENT_ACCOUNT.department,
    status: STUDENT_ACCOUNT.status,
    passwordHash,
    isFirstLogin: false,
    _updated_at: now,
  };
}

function buildModuleDocument(seed) {
  const now = new Date().toISOString();
  return {
    _id: seed.moduleId,
    nom: seed.moduleName,
    intitule: seed.moduleName,
    coefficient: seed.coefficient,
    _updated_at: now,
  };
}

function buildGradeDocument(seed) {
  const now = new Date().toISOString();
  return {
    _id: seed.id,
    _p_etudiant: `_User$${STUDENT_ACCOUNT.id}`,
    _p_module: `Module$${seed.moduleId}`,
    valeur: seed.valeur,
    coefficient: seed.coefficient,
    commentaire: seed.teacher,
    publiee: true,
    _updated_at: now,
    _rperm: [STUDENT_ACCOUNT.id, "role:teacher", "role:laureat", "role:staff_administratif"],
    _wperm: ["role:teacher", "role:laureat", "role:staff_administratif"],
    _acl: {
      [STUDENT_ACCOUNT.id]: { r: true },
      "role:teacher": { r: true, w: true },
      "role:laureat": { r: true, w: true },
      "role:staff_administratif": { r: true, w: true },
    },
  };
}

async function seedStudentGrades() {
  const client = new MongoClient(DATABASE_URI);
  await client.connect();

  try {
    const db = client.db();
    const userCollection = db.collection("_User");
    const moduleCollection = db.collection("Module");
    const noteCollection = db.collection("Note");

    const passwordHash = await hashPassword(STUDENT_ACCOUNT.password);
    const studentDoc = buildStudentDocument(passwordHash);

    await userCollection.updateOne(
      { _id: STUDENT_ACCOUNT.id },
      {
        $set: studentDoc,
        $setOnInsert: {
          _created_at: new Date().toISOString(),
        },
      },
      { upsert: true }
    );

    console.log(`Etudiant pret: ${STUDENT_ACCOUNT.firstName} ${STUDENT_ACCOUNT.lastName} (${STUDENT_ACCOUNT.username})`);

    for (const seed of GRADE_SEED) {
      await moduleCollection.updateOne(
        { _id: seed.moduleId },
        {
          $set: buildModuleDocument(seed),
          $setOnInsert: {
            _created_at: new Date().toISOString(),
          },
        },
        { upsert: true }
      );

      await noteCollection.updateOne(
        { _id: seed.id },
        {
          $set: buildGradeDocument(seed),
          $setOnInsert: {
            _created_at: new Date().toISOString(),
          },
        },
        { upsert: true }
      );

      console.log(`Note inseree: ${seed.moduleName} -> ${seed.valeur}/20`);
    }

    console.log("\nSeed termine.");
    console.log(`Identifiant: ${STUDENT_ACCOUNT.username}`);
    console.log(`Mot de passe: ${STUDENT_ACCOUNT.password}`);
  } finally {
    await client.close();
  }
}

seedStudentGrades().catch((error) => {
  console.error("Echec du seed des notes:", error.message);
  process.exitCode = 1;
});
