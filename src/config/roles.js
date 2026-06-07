const ROLES = {
  STUDENT: "student",
  TEACHER: "teacher",
  ADMIN_SCOLARITE: "admin_scolarite",
  SUPER_ADMIN: "super_admin",
};

const STAFF_ROLES = [ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN];
const ACADEMIC_ROLES = [ROLES.TEACHER, ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN];
const AUTH_ROLES = Object.values(ROLES);

module.exports = {
  ROLES,
  STAFF_ROLES,
  ACADEMIC_ROLES,
  AUTH_ROLES,
};
