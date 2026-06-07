const { initializeParseClient } = require("../src/config/parse-client");
const {
  DEV_CLASSROOM_PAYLOAD,
  buildClassroomIdentity,
  ensureDevClassroomSetup,
} = require("../src/services/classroom.service");
const { ensureDevStudentTeacherSetup } = require("../src/utils/dev-auth");

initializeParseClient();

async function main() {
  const identity = buildClassroomIdentity(DEV_CLASSROOM_PAYLOAD);
  const { studentUser, teacherUser } = await ensureDevStudentTeacherSetup();
  const classroom = await ensureDevClassroomSetup({
    studentUser,
    teacherUser,
    payload: DEV_CLASSROOM_PAYLOAD,
  });

  console.log("Classe de dev creee/mise a jour avec succes.");
  console.log(`Classe: ${identity.nom} (${classroom.id})`);
  console.log(`Etudiant: ${studentUser.get("email")} -> ${identity.nom}`);
  console.log(`Enseignant: ${teacherUser.get("email")} -> ${identity.nom}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Impossible de creer la classe de dev :", error.message);
    process.exit(1);
  });
