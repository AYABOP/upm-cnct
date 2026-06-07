const crypto = require("crypto");
const { BaseParseService } = require("./base-parse.service");
const { Parse } = require("../config/parse-client");
const userModel = require("../models/user.model");
const { ROLES } = require("../config/roles");
const { hashPassword } = require("../utils/password");
const { ensureClassroomFromStudentPayload, buildClassroomIdentity } = require("./classroom.service");

const userService = new BaseParseService(userModel.className, userModel.defaultIncludes);

function ensureValidEmail(email) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Invalid email address.");
  }
}

function buildNameParts(fullName) {
  const nameParts = String(fullName || "")
    .split(/\s+/)
    .filter(Boolean);

  return {
    firstName: nameParts.slice(0, -1).join(" ") || nameParts[0] || "",
    lastName: nameParts.length > 1 ? nameParts.at(-1) : nameParts[0] || "",
  };
}

function generateRandomSecret(prefix = "Upm!") {
  return `${prefix}${Math.random().toString(36).slice(2, 10)}`;
}

function generateActivationToken() {
  return crypto.randomBytes(24).toString("hex");
}

function hashActivationToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

async function ensureUniqueIdentity({ username, email, matricule, excludeUserId = "" }) {
  const queries = [];

  if (username) {
    const usernameQuery = new Parse.Query(Parse.User);
    usernameQuery.equalTo("username", username);
    queries.push(usernameQuery);
  }

  if (email) {
    const emailQuery = new Parse.Query(Parse.User);
    emailQuery.equalTo("email", email);
    queries.push(emailQuery);
  }

  if (matricule) {
    const matriculeQuery = new Parse.Query(Parse.User);
    matriculeQuery.equalTo("matricule", matricule);
    queries.push(matriculeQuery);
  }

  if (!queries.length) {
    return;
  }

  const existing = await Parse.Query.or(...queries).find({ useMasterKey: true });
  const duplicate = existing.find((item) => item.id !== excludeUserId);

  if (duplicate) {
    throw new Error("A user with the same email or matricule already exists.");
  }
}

async function ensureParseRole(roleName) {
  const roleQuery = new Parse.Query(Parse.Role);
  roleQuery.equalTo("name", roleName);

  let role = await roleQuery.first({ useMasterKey: true });

  if (!role) {
    const acl = new Parse.ACL();
    acl.setPublicReadAccess(false);
    acl.setPublicWriteAccess(false);
    role = new Parse.Role(roleName, acl);
    await role.save(null, { useMasterKey: true });
  }

  return role;
}

async function assignRole(user, roleName) {
  const role = await ensureParseRole(roleName);
  role.getUsers().add(user);
  await role.save(null, { useMasterKey: true });
}

function applyCommonUserFields(user, payload = {}) {
  if (payload.niveau !== undefined) user.set("niveau", String(payload.niveau || "").trim());
  if (payload.phone !== undefined) user.set("phone", String(payload.phone || "").trim());
  if (payload.department !== undefined) user.set("department", String(payload.department || "").trim());
  if (payload.status !== undefined) user.set("status", String(payload.status || "").trim());
}

function getNormalizedRole(value) {
  const role = String(value || "").trim().toLowerCase();

  if (["student", "etudiant", "étudiant"].includes(role)) return ROLES.STUDENT;
  if (["teacher", "enseignant"].includes(role)) return ROLES.TEACHER;
  if (["admin", "admin_scolarite", "admin-scolarite", "admin scolarite", "admin scolarité"].includes(role)) return ROLES.ADMIN_SCOLARITE;
  if (["super_admin", "super-admin", "super admin", "superadmin"].includes(role)) return ROLES.SUPER_ADMIN;

  return role;
}

function getRoleLabel(roleCode) {
  switch (roleCode) {
    case ROLES.STUDENT:
      return "Etudiant";
    case ROLES.TEACHER:
      return "Enseignant";
    case ROLES.ADMIN_SCOLARITE:
      return "Admin Scolarite";
    case ROLES.SUPER_ADMIN:
      return "Super Admin";
    default:
      return roleCode;
  }
}

function buildFullName(payload = {}) {
  const fullName = String(payload.nomComplet || payload.fullName || payload.name || "").trim();
  if (fullName) {
    return fullName;
  }

  return [payload.firstName || payload.prenom, payload.lastName || payload.nom]
    .map((part) => String(part || "").trim())
    .filter(Boolean)
    .join(" ");
}

async function createManagedUser(payload, options) {
  const {
    roleCode,
    roleLabel,
    fullName,
    email: rawEmail,
    matricule = "",
    username: rawUsername = "",
    extraFields = {},
    defaultStatus = "active",
  } = options;

  const email = String(rawEmail || "").trim().toLowerCase();
  const username = String(rawUsername || email).trim().toLowerCase();
  const cleanMatricule = String(matricule || "").trim();

  if (!fullName || !email) {
    throw new Error("nom and email are required.");
  }

  ensureValidEmail(email);
  await ensureUniqueIdentity({ username, email, matricule: cleanMatricule });

  const { firstName, lastName } = buildNameParts(fullName);
  const activationToken = generateActivationToken();
  const passwordSecret = generateRandomSecret();

  const user = new Parse.User();
  user.set("username", username);
  user.set("email", email);
  user.set("firstName", firstName);
  user.set("lastName", lastName);
  user.set("roleCode", roleCode);
  user.set("roleLabel", roleLabel);
  user.set("matricule", cleanMatricule);
  user.set("status", String(extraFields.status || defaultStatus).trim());
  user.set("passwordHash", await hashPassword(passwordSecret));
  user.set("password", generateRandomSecret("Parse!"));
  user.set("isFirstLogin", true);
  user.set("activationTokenHash", hashActivationToken(activationToken));
  user.set("activationTokenExpiresAt", new Date(Date.now() + 1000 * 60 * 60 * 24 * 7));

  applyCommonUserFields(user, payload);

  for (const [key, value] of Object.entries(extraFields)) {
    if (value !== undefined) {
      user.set(key, value);
    }
  }

  await user.signUp(null, { useMasterKey: true });
  await assignRole(user, roleCode);

  return {
    user,
    activationToken,
  };
}

async function listStudents() {
  return userService.list({
    filters: { roleCode: ROLES.STUDENT },
    limit: 100,
  });
}

async function listTeachers() {
  return userService.list({
    filters: { roleCode: ROLES.TEACHER },
    limit: 100,
  });
}

async function listStudentsFiltered({ search = "", niveau = "", statut = "", pole = "" } = {}) {
  const query = new Parse.Query(userModel.className);

  for (const includeField of userModel.defaultIncludes) {
    query.include(includeField);
  }

  query.equalTo("roleCode", ROLES.STUDENT);
  query.limit(200);
  query.ascending("firstName");

  const items = await query.find({ useMasterKey: true });
  const normalizedSearch = String(search || "").trim().toLowerCase();
  const normalizedNiveau = String(niveau || "").trim().toLowerCase();
  const normalizedStatut = String(statut || "").trim().toLowerCase();
  const normalizedPole = String(pole || "").trim().toLowerCase();

  return items.filter((item) => {
    const firstName = String(item.get("firstName") || "").toLowerCase();
    const lastName = String(item.get("lastName") || "").toLowerCase();
    const fullName = `${firstName} ${lastName}`.trim();
    const matricule = String(item.get("matricule") || "").toLowerCase();
    const userNiveau = String(item.get("niveau") || "").toLowerCase();
    const userStatut = String(item.get("status") || "").toLowerCase();
    const userPole = String(item.get("pole") || item.get("filiereLabel") || item.get("department") || "").toLowerCase();
    const email = String(item.get("email") || "").toLowerCase();

    const matchesSearch =
      !normalizedSearch ||
      fullName.includes(normalizedSearch) ||
      matricule.includes(normalizedSearch) ||
      email.includes(normalizedSearch);
    const matchesNiveau = !normalizedNiveau || userNiveau === normalizedNiveau;
    const matchesStatut = !normalizedStatut || userStatut === normalizedStatut;
    const matchesPole = !normalizedPole || userPole === normalizedPole;

    return matchesSearch && matchesNiveau && matchesStatut && matchesPole;
  });
}

async function listTeachersFiltered({ search = "", departement = "", statut = "" } = {}) {
  const query = new Parse.Query(userModel.className);

  for (const includeField of userModel.defaultIncludes) {
    query.include(includeField);
  }

  query.equalTo("roleCode", ROLES.TEACHER);
  query.limit(200);
  query.ascending("firstName");

  const items = await query.find({ useMasterKey: true });
  const normalizedSearch = String(search || "").trim().toLowerCase();
  const normalizedDepartment = String(departement || "").trim().toLowerCase();
  const normalizedStatus = String(statut || "").trim().toLowerCase();

  return items.filter((item) => {
    const firstName = String(item.get("firstName") || "").toLowerCase();
    const lastName = String(item.get("lastName") || "").toLowerCase();
    const fullName = `${firstName} ${lastName}`.trim();
    const email = String(item.get("email") || "").toLowerCase();
    const phone = String(item.get("phone") || "").toLowerCase();
    const department = String(item.get("department") || "").toLowerCase();
    const status = String(item.get("status") || "").toLowerCase();

    const matchesSearch =
      !normalizedSearch ||
      fullName.includes(normalizedSearch) ||
      email.includes(normalizedSearch) ||
      phone.includes(normalizedSearch);
    const matchesDepartment = !normalizedDepartment || department === normalizedDepartment;
    const matchesStatus = !normalizedStatus || status === normalizedStatus;

    return matchesSearch && matchesDepartment && matchesStatus;
  });
}

async function createStudent(payload) {
  const classroom = await ensureClassroomFromStudentPayload(payload);
  const classroomIdentity = buildClassroomIdentity(payload);
  const { user, activationToken } = await createManagedUser(payload, {
    roleCode: ROLES.STUDENT,
    roleLabel: "Etudiant",
    fullName: String(payload.nom || payload.name || payload.fullName || "").trim(),
    email: payload.email,
    matricule: payload.matricule,
    extraFields: {
      annee: classroomIdentity.annee,
      niveau: classroomIdentity.niveau,
      filiereLabel: String(payload.filiere || "").trim(),
      groupe: classroomIdentity.groupe,
      classe: classroom || undefined,
      classeNom: classroomIdentity.nom,
      classeSlug: classroomIdentity.slug,
      pole: String(payload.pole || "").trim(),
      department: String(payload.pole || "").trim(),
      paymentStatus: String(payload.paiement || "A jour").trim(),
      status: String(payload.statut || "Inscrit").trim(),
    },
  });

  return { user, activationToken };
}

async function createTeacher(payload) {
  const { user, activationToken } = await createManagedUser(payload, {
    roleCode: ROLES.TEACHER,
    roleLabel: "Enseignant",
    fullName: String(payload.nom || payload.name || payload.fullName || "").trim(),
    email: payload.email,
    matricule: payload.email,
    extraFields: {
      phone: String(payload.telephone || payload.phone || "").trim(),
      department: String(payload.departement || payload.department || "").trim(),
      specialite: String(payload.specialite || "").trim(),
      grade: String(payload.grade || "").trim(),
      status: String(payload.statut || "Actif").trim(),
    },
    defaultStatus: "Actif",
  });

  return { user, activationToken };
}

async function createUserByRole(payload) {
  const roleCode = getNormalizedRole(payload.role || payload.roleCode);

  if (!Object.values(ROLES).includes(roleCode)) {
    throw new Error("Invalid role.");
  }

  if (roleCode === ROLES.STUDENT) {
    return createStudent({
      ...payload,
      nom: buildFullName(payload),
      phone: payload.phone ?? payload.telephone,
      statut: payload.status ?? payload.statut,
      matricule: payload.matricule ?? payload.studentId ?? payload.idEtudiant,
    });
  }

  if (roleCode === ROLES.TEACHER) {
    return createTeacher({
      ...payload,
      nom: buildFullName(payload),
      telephone: payload.telephone ?? payload.phone,
      departement: payload.departement ?? payload.department ?? payload.pole,
      statut: payload.status ?? payload.statut,
      matricule: payload.matricule ?? payload.teacherId ?? payload.idEnseignant,
    });
  }

  const fullName = buildFullName(payload);
  const email = String(payload.email || "").trim().toLowerCase();
  const matricule = String(
    payload.matricule
      ?? payload.adminId
      ?? payload.superAdminId
      ?? payload.idAdmin
      ?? payload.idSuperAdmin
      ?? ""
  ).trim();
  const phone = String(payload.phone ?? payload.telephone ?? "").trim();
  const status = String(payload.status ?? payload.statut ?? "active").trim();

  if (!fullName || !email) {
    throw new Error("firstName, lastName and email are required.");
  }

  const { user, activationToken } = await createManagedUser(payload, {
    roleCode,
    roleLabel: getRoleLabel(roleCode),
    fullName,
    email,
    matricule,
    extraFields: {
      phone,
      status,
      department: String(payload.department ?? payload.pole ?? "").trim(),
      filiereLabel: String(payload.filiere || "").trim(),
      pole: String(payload.pole || "").trim(),
    },
    defaultStatus: "active",
  });

  return { user, activationToken };
}

async function updateManagedUser(id, payload) {
  const user = await userService.getById(id);
  const roleCode = user.get("roleCode");
  const currentFirstName = String(user.get("firstName") || "").trim();
  const currentLastName = String(user.get("lastName") || "").trim();
  const fullName = buildFullName(payload) || `${currentFirstName} ${currentLastName}`.trim();
  const email = payload.email !== undefined ? String(payload.email || "").trim().toLowerCase() : String(user.get("email") || "").trim().toLowerCase();
  const username = email || String(user.get("username") || "").trim().toLowerCase();
  const matricule =
    payload.matricule !== undefined
      ? String(payload.matricule || "").trim()
      : String(
          user.get("matricule")
          || payload.studentId
          || payload.teacherId
          || payload.adminId
          || payload.superAdminId
          || ""
        ).trim();

  ensureValidEmail(email);
  await ensureUniqueIdentity({ username, email, matricule, excludeUserId: id });

  if (fullName) {
    const { firstName, lastName } = buildNameParts(fullName);
    user.set("firstName", firstName);
    user.set("lastName", lastName);
    user.set("nomComplet", `${firstName} ${lastName}`.trim());
  }

  user.set("email", email);
  user.set("username", username);

  const phone = payload.phone ?? payload.telephone;
  if (phone !== undefined) user.set("phone", String(phone || "").trim());
  if (payload.status !== undefined || payload.statut !== undefined) user.set("status", String(payload.status ?? payload.statut ?? "").trim());
  if (payload.matricule !== undefined) user.set("matricule", matricule);

  if (roleCode === ROLES.STUDENT) {
    const nextPayload = {
      annee: payload.annee ?? user.get("annee") ?? user.get("niveau"),
      niveau: payload.niveau ?? payload.annee ?? user.get("niveau"),
      filiere: payload.filiere ?? user.get("filiereLabel"),
      groupe: payload.groupe ?? user.get("groupe"),
    };
    const classroom = await ensureClassroomFromStudentPayload(nextPayload);
    const classroomIdentity = buildClassroomIdentity(nextPayload);

    if (classroom) user.set("classe", classroom);
    if (classroomIdentity.nom) {
      user.set("classeNom", classroomIdentity.nom);
      user.set("classeSlug", classroomIdentity.slug);
    }
    if (classroomIdentity.annee) user.set("annee", classroomIdentity.annee);
    if (classroomIdentity.niveau) user.set("niveau", classroomIdentity.niveau);
    if (classroomIdentity.groupe) user.set("groupe", classroomIdentity.groupe);
    if (payload.niveau !== undefined) user.set("niveau", String(payload.niveau || "").trim());
    if (payload.annee !== undefined) user.set("annee", String(payload.annee || "").trim());
    if (payload.filiere !== undefined) user.set("filiereLabel", String(payload.filiere || "").trim());
    if (payload.groupe !== undefined) user.set("groupe", String(payload.groupe || "").trim());
    if (payload.pole !== undefined) {
      const pole = String(payload.pole || "").trim();
      user.set("pole", pole);
      user.set("department", pole);
    }
    if (payload.dateNaissance !== undefined || payload.birthDate !== undefined) {
      user.set("dateNaissance", payload.dateNaissance || payload.birthDate || null);
    }
  }

  if (roleCode === ROLES.TEACHER) {
    if (payload.departement !== undefined || payload.department !== undefined || payload.pole !== undefined) {
      user.set("department", String(payload.departement ?? payload.department ?? payload.pole ?? "").trim());
    }
    if (payload.filiere !== undefined) user.set("filiereLabel", String(payload.filiere || "").trim());
    if (payload.specialite !== undefined) user.set("specialite", String(payload.specialite || "").trim());
    if (payload.grade !== undefined) user.set("grade", String(payload.grade || "").trim());
  }

  if (roleCode === ROLES.ADMIN_SCOLARITE || roleCode === ROLES.SUPER_ADMIN) {
    if (payload.pole !== undefined) user.set("pole", String(payload.pole || "").trim());
    if (payload.filiere !== undefined) user.set("filiereLabel", String(payload.filiere || "").trim());
  }

  return user.save(null, { useMasterKey: true });
}

async function updateTeacher(id, payload) {
  const teacher = await userService.getById(id);

  if (teacher.get("roleCode") !== ROLES.TEACHER) {
    throw new Error("Teacher not found.");
  }

  const email = payload.email !== undefined ? String(payload.email || "").trim().toLowerCase() : String(teacher.get("email") || "").trim().toLowerCase();
  const username = email;
  ensureValidEmail(email);
  await ensureUniqueIdentity({ username, email, matricule: teacher.get("matricule"), excludeUserId: id });

  if (payload.nom !== undefined || payload.name !== undefined || payload.fullName !== undefined) {
    const { firstName, lastName } = buildNameParts(payload.nom || payload.name || payload.fullName || "");
    teacher.set("firstName", firstName);
    teacher.set("lastName", lastName);
  }

  teacher.set("email", email);
  teacher.set("username", username);
  if (payload.telephone !== undefined || payload.phone !== undefined) teacher.set("phone", String(payload.telephone ?? payload.phone ?? "").trim());
  if (payload.departement !== undefined || payload.department !== undefined) teacher.set("department", String(payload.departement ?? payload.department ?? "").trim());
  if (payload.specialite !== undefined) teacher.set("specialite", String(payload.specialite || "").trim());
  if (payload.grade !== undefined) teacher.set("grade", String(payload.grade || "").trim());
  if (payload.statut !== undefined || payload.status !== undefined) teacher.set("status", String(payload.statut ?? payload.status ?? "").trim());

  return teacher.save(null, { useMasterKey: true });
}

async function deleteTeacher(id) {
  const teacher = await userService.getById(id);

  if (teacher.get("roleCode") !== ROLES.TEACHER) {
    throw new Error("Teacher not found.");
  }

  await teacher.destroy({ useMasterKey: true });
  return true;
}

module.exports = {
  userService,
  listStudents,
  listTeachers,
  listStudentsFiltered,
  listTeachersFiltered,
  createStudent,
  createTeacher,
  createUserByRole,
  updateManagedUser,
  getNormalizedRole,
  updateTeacher,
  deleteTeacher,
  hashActivationToken,
};
