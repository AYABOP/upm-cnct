const crypto = require("crypto");
const { Parse, initializeParseClient } = require("../config/parse-client");
const { ROLES } = require("../config/roles");
const { hashPassword } = require("./password");
const { DEV_CLASSROOM_PAYLOAD, ensureDevClassroomSetup } = require("../services/classroom.service");

initializeParseClient();

const DEV_TOKEN_PROFILES = {
  "dev-student": {
    role: ROLES.STUDENT,
    username: "dev.student@upm.local",
    email: "dev.student@upm.local",
    firstName: "Dev",
    lastName: "Etudiant",
    matricule: "DEV-STUDENT",
    roleLabel: "Etudiant",
    status: "Inscrit",
    department: "Informatique",
    pole: "Informatique",
    filiereLabel: "Informatique",
    niveau: "L1",
  },
  "dev-student-2": {
    role: ROLES.STUDENT,
    username: "sara.test@upm.local",
    email: "sara.test@upm.local",
    firstName: "Sara",
    lastName: "Test",
    matricule: "DEV-STUDENT-2",
    roleLabel: "Etudiant",
    status: "Inscrit",
    department: "Informatique",
    pole: "Informatique",
    filiereLabel: "Informatique",
    niveau: "L1",
  },
  "dev-teacher": {
    role: ROLES.TEACHER,
    username: "dev.teacher@upm.local",
    email: "dev.teacher@upm.local",
    firstName: "Dev",
    lastName: "Enseignant",
    matricule: "DEV-TEACHER",
    roleLabel: "Enseignant",
    status: "Actif",
    department: "Informatique",
    pole: "Informatique",
    filiereLabel: "Informatique",
    niveau: "",
  },
  "dev-admin": {
    role: ROLES.ADMIN_SCOLARITE,
    username: "dev.admin@upm.local",
    email: "dev.admin@upm.local",
    firstName: "Dev",
    lastName: "Administration",
    matricule: "DEV-ADMIN",
    roleLabel: "Admin Scolarite",
    status: "Actif",
    department: "Scolarite",
    pole: "Scolarite",
    filiereLabel: "",
    niveau: "",
  },
  "dev-superadmin": {
    role: ROLES.SUPER_ADMIN,
    username: "dev.superadmin@upm.local",
    email: "dev.superadmin@upm.local",
    firstName: "Dev",
    lastName: "Super Admin",
    matricule: "DEV-SUPERADMIN",
    roleLabel: "Super Admin",
    status: "Actif",
    department: "Direction",
    pole: "Direction",
    filiereLabel: "",
    niveau: "",
  },
};

function getDevProfile(token) {
  return DEV_TOKEN_PROFILES[String(token || "").trim()] || null;
}

function isDevToken(token) {
  return Boolean(getDevProfile(token));
}

async function ensureDevUser(token) {
  const profile = getDevProfile(token);
  if (!profile) {
    return null;
  }

  const query = new Parse.Query(Parse.User);
  query.equalTo("username", profile.username);

  let user = await query.first({ useMasterKey: true });

  if (!user) {
    user = new Parse.User();
    user.set("username", profile.username);
    user.set("email", profile.email);
    user.set("firstName", profile.firstName);
    user.set("lastName", profile.lastName);
    user.set("roleCode", profile.role);
    user.set("roleLabel", profile.roleLabel);
    user.set("matricule", profile.matricule);
    user.set("phone", "");
    user.set("department", profile.department);
    user.set("pole", profile.pole);
    user.set("filiereLabel", profile.filiereLabel);
    user.set("niveau", profile.niveau);
    user.set("status", profile.status);
    user.set("isFirstLogin", false);
    user.set("passwordHash", await hashPassword(`DevAccess${Date.now()}A1`));
    user.set("password", crypto.randomBytes(16).toString("hex"));
    await user.signUp(null, { useMasterKey: true });
  } else {
    user.set("email", profile.email);
    user.set("firstName", profile.firstName);
    user.set("lastName", profile.lastName);
    user.set("roleCode", profile.role);
    user.set("roleLabel", profile.roleLabel);
    user.set("matricule", profile.matricule);
    user.set("department", profile.department);
    user.set("pole", profile.pole);
    user.set("filiereLabel", profile.filiereLabel);
    user.set("niveau", profile.niveau);
    user.set("status", profile.status);
    user.set("isFirstLogin", false);
    await user.save(null, { useMasterKey: true });
  }

  return user;
}

async function ensureDevStudentTeacherSetup() {
  const [studentUser, altStudentUser, teacherUser] = await Promise.all([
    ensureDevUser("dev-student"),
    ensureDevUser("dev-student-2"),
    ensureDevUser("dev-teacher"),
  ]);

  await ensureDevClassroomSetup({
    studentUser,
    teacherUser,
    payload: DEV_CLASSROOM_PAYLOAD,
  });

  return { studentUser, altStudentUser, teacherUser };
}

async function authenticateDevToken(token) {
  const profile = getDevProfile(token);
  if (!profile) {
    return null;
  }

  if (token === "dev-student" || token === "dev-student-2" || token === "dev-teacher") {
    const { studentUser, altStudentUser, teacherUser } = await ensureDevStudentTeacherSetup();
    const user = token === "dev-student"
      ? studentUser
      : token === "dev-student-2"
        ? altStudentUser
        : teacherUser;

    return {
      sub: user.id,
      username: user.get("username"),
      role: profile.role,
      email: user.get("email"),
      requiresPasswordChange: false,
      dev: true,
    };
  }

  const user = await ensureDevUser(token);

  return {
    sub: user.id,
    username: user.get("username"),
    role: profile.role,
    email: user.get("email"),
    requiresPasswordChange: false,
    dev: true,
  };
}

module.exports = {
  isDevToken,
  authenticateDevToken,
  ensureDevStudentTeacherSetup,
};
