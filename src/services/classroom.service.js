const { Parse } = require("../config/parse-client");
const { CLASSES } = require("../config/classes");
const { ROLES } = require("../config/roles");

function cleanSegment(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ");
}

function slugify(value) {
  return cleanSegment(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildClassroomIdentity(payload = {}) {
  const annee = cleanSegment(payload.annee || payload.niveau);
  const filiere = cleanSegment(payload.filiere || payload.filiereLabel);
  const groupe = cleanSegment(payload.groupe || "A");
  const nom = [annee, filiere, groupe].filter(Boolean).join(" ");
  const slug = slugify([annee, filiere, groupe].filter(Boolean).join("-"));

  return {
    annee,
    niveau: annee,
    filiere,
    groupe,
    nom,
    slug,
  };
}

const DEV_CLASSROOM_PAYLOAD = Object.freeze({
  annee: "L1",
  niveau: "L1",
  filiere: "Informatique",
  filiereLabel: "Informatique",
  groupe: "A",
});

async function ensureClassroomFromStudentPayload(payload = {}) {
  const identity = buildClassroomIdentity(payload);

  if (!identity.annee || !identity.filiere) {
    return null;
  }

  const query = new Parse.Query(CLASSES.CLASSROOM);
  query.equalTo("slug", identity.slug);
  let classroom = await query.first({ useMasterKey: true });

  if (!classroom) {
    classroom = new Parse.Object(CLASSES.CLASSROOM);
  }

  classroom.set("nom", identity.nom);
  classroom.set("slug", identity.slug);
  classroom.set("annee", identity.annee);
  classroom.set("niveau", identity.niveau);
  classroom.set("filiereLabel", identity.filiere);
  classroom.set("groupe", identity.groupe);

  await classroom.save(null, { useMasterKey: true });
  return classroom;
}

async function listClassrooms() {
  const classroomQuery = new Parse.Query(CLASSES.CLASSROOM);
  classroomQuery.include("enseignantPrincipal");
  classroomQuery.include("teacher");
  classroomQuery.limit(500);
  classroomQuery.ascending("annee");
  classroomQuery.ascending("filiereLabel");
  classroomQuery.ascending("groupe");

  const studentQuery = new Parse.Query(Parse.User);
  studentQuery.equalTo("roleCode", ROLES.STUDENT);
  studentQuery.include("classe");
  studentQuery.limit(1000);

  const [classrooms, students] = await Promise.all([
    classroomQuery.find({ useMasterKey: true }),
    studentQuery.find({ useMasterKey: true }),
  ]);

  const classStats = new Map();

  students.forEach((student) => {
    const classe = student.get("classe");
    if (!classe?.id) {
      return;
    }

    const existing = classStats.get(classe.id) || {
      studentCount: 0,
      students: [],
    };

    existing.studentCount += 1;
    existing.students.push({
      id: student.id,
      fullName: `${student.get("firstName") || ""} ${student.get("lastName") || ""}`.trim() || student.get("username") || "Etudiant",
      email: student.get("email") || "",
      matricule: student.get("matricule") || "",
    });

    classStats.set(classe.id, existing);
  });

  return classrooms.map((classroom) => {
    const stats = classStats.get(classroom.id) || { studentCount: 0, students: [] };
    const teacher =
      classroom.get("enseignantPrincipal")
      || classroom.get("teacher")
      || null;
    const teacherName = teacher
      ? `${teacher.get("firstName") || ""} ${teacher.get("lastName") || ""}`.trim() || teacher.get("username") || ""
      : classroom.get("enseignantPrincipalNom") || "";

    return {
      id: classroom.id,
      nom: classroom.get("nom") || "",
      annee: classroom.get("annee") || classroom.get("niveau") || "",
      niveau: classroom.get("niveau") || classroom.get("annee") || "",
      filiere: classroom.get("filiereLabel") || "",
      groupe: classroom.get("groupe") || "",
      slug: classroom.get("slug") || "",
      teacherId: teacher?.id || "",
      teacherName,
      studentCount: stats.studentCount,
      studentsPreview: stats.students.slice(0, 5),
      createdAt: classroom.createdAt,
      updatedAt: classroom.updatedAt,
    };
  });
}

async function listStudentsByClassroom(classroomId) {
  const classroomPointer = Parse.Object.extend(CLASSES.CLASSROOM).createWithoutData(classroomId);
  const query = new Parse.Query(Parse.User);
  query.equalTo("roleCode", ROLES.STUDENT);
  query.equalTo("classe", classroomPointer);
  query.include("classe");
  query.limit(500);
  query.ascending("firstName");

  return query.find({ useMasterKey: true });
}

async function ensureTeacherAssignedToClassroom(classroom, teacher) {
  if (!classroom || !teacher) {
    return classroom;
  }

  classroom.set("enseignantPrincipal", teacher);
  classroom.set("teacher", teacher);
  classroom.set(
    "enseignantPrincipalNom",
    `${teacher.get("firstName") || ""} ${teacher.get("lastName") || ""}`.trim() || teacher.get("username") || "Enseignant"
  );

  await classroom.save(null, { useMasterKey: true });
  return classroom;
}

async function attachStudentToClassroom(student, classroom, payload = {}) {
  if (!student || !classroom) {
    return student;
  }

  const identity = buildClassroomIdentity({ ...DEV_CLASSROOM_PAYLOAD, ...payload });
  const pole = cleanSegment(payload.pole || payload.filiere || payload.filiereLabel || identity.filiere);

  student.set("classe", classroom);
  student.set("annee", identity.annee);
  student.set("niveau", identity.niveau);
  student.set("groupe", identity.groupe);
  student.set("filiereLabel", identity.filiere);
  student.set("pole", pole);
  student.set("department", pole);
  student.set("classeNom", identity.nom);
  student.set("classeSlug", identity.slug);

  await student.save(null, { useMasterKey: true });
  return student;
}

async function attachTeacherToClassroom(teacher, classroom, payload = {}) {
  if (!teacher || !classroom) {
    return teacher;
  }

  const identity = buildClassroomIdentity({ ...DEV_CLASSROOM_PAYLOAD, ...payload });
  const pole = cleanSegment(payload.pole || payload.filiere || payload.filiereLabel || identity.filiere);

  teacher.set("filiereLabel", identity.filiere);
  teacher.set("department", cleanSegment(payload.department || teacher.get("department") || pole));
  teacher.set("pole", cleanSegment(payload.pole || teacher.get("pole") || pole));
  teacher.set("classePrincipale", classroom);
  teacher.set("classeNom", identity.nom);
  teacher.set("classeSlug", identity.slug);

  await teacher.save(null, { useMasterKey: true });
  return teacher;
}

async function ensureDevClassroomSetup({ studentUser = null, teacherUser = null, payload = DEV_CLASSROOM_PAYLOAD } = {}) {
  const classroom = await ensureClassroomFromStudentPayload(payload);

  await ensureTeacherAssignedToClassroom(classroom, teacherUser);
  await attachStudentToClassroom(studentUser, classroom, payload);
  await attachTeacherToClassroom(teacherUser, classroom, payload);

  return classroom;
}

module.exports = {
  DEV_CLASSROOM_PAYLOAD,
  buildClassroomIdentity,
  ensureClassroomFromStudentPayload,
  ensureTeacherAssignedToClassroom,
  attachStudentToClassroom,
  attachTeacherToClassroom,
  ensureDevClassroomSetup,
  listClassrooms,
  listStudentsByClassroom,
};
