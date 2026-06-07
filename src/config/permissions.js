const ROLE = {
  STUDENT: "role:student",
  TEACHER: "role:teacher",
  ADMIN_SCOLARITE: "role:laureat",
  SUPER_ADMIN: "role:staff_administratif",
};

const ADMIN_ROLES = {
  [ROLE.ADMIN_SCOLARITE]: true,
  [ROLE.SUPER_ADMIN]: true,
};

const ACADEMIC_ROLES = {
  [ROLE.TEACHER]: true,
  [ROLE.ADMIN_SCOLARITE]: true,
  [ROLE.SUPER_ADMIN]: true,
};

const AUTHENTICATED_ONLY = {
  requiresAuthentication: true,
};

function withProtectedFields(fieldsByScope = {}) {
  return {
    "*": [],
    ...fieldsByScope,
  };
}

function buildPermissions({
  find = ADMIN_ROLES,
  count = find,
  get = find,
  create = ADMIN_ROLES,
  update = ADMIN_ROLES,
  remove = ADMIN_ROLES,
  protectedFields = withProtectedFields(),
} = {}) {
  return {
    find,
    count,
    get,
    create,
    update,
    delete: remove,
    addField: ADMIN_ROLES,
    protectedFields,
  };
}

const permissionsByClass = {
  _User: buildPermissions({
    find: ACADEMIC_ROLES,
    count: ACADEMIC_ROLES,
    get: ACADEMIC_ROLES,
    create: { "*": true },
    update: ACADEMIC_ROLES,
    remove: { [ROLE.SUPER_ADMIN]: true },
    protectedFields: withProtectedFields({
      "*": ["authData", "password"],
      [ROLE.STUDENT]: ["authData", "password", "email", "cin"],
      [ROLE.TEACHER]: ["authData", "password", "email", "cin"],
    }),
  }),
  _Role: buildPermissions({
    find: ADMIN_ROLES,
    count: ADMIN_ROLES,
    get: ADMIN_ROLES,
    create: { [ROLE.SUPER_ADMIN]: true },
    update: { [ROLE.SUPER_ADMIN]: true },
    remove: { [ROLE.SUPER_ADMIN]: true },
  }),
  AnneeAcademique: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
  }),
  Filiere: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
  }),
  Programme: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
  }),
  Promotion: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
  }),
  Groupe: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
  }),
  Section: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
  }),
  Salle: buildPermissions({
    find: ACADEMIC_ROLES,
    count: ACADEMIC_ROLES,
    get: ACADEMIC_ROLES,
    create: ADMIN_ROLES,
    update: ADMIN_ROLES,
    remove: ADMIN_ROLES,
  }),
  Module: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: ACADEMIC_ROLES,
    update: ACADEMIC_ROLES,
    remove: ADMIN_ROLES,
  }),
  Session: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: ACADEMIC_ROLES,
    update: ACADEMIC_ROLES,
    remove: ADMIN_ROLES,
  }),
  Seance: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: ACADEMIC_ROLES,
    update: ACADEMIC_ROLES,
    remove: ADMIN_ROLES,
  }),
  Echeance: buildPermissions({
    find: ACADEMIC_ROLES,
    count: ACADEMIC_ROLES,
    get: ACADEMIC_ROLES,
  }),
  Note: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: ACADEMIC_ROLES,
    update: ACADEMIC_ROLES,
    remove: ADMIN_ROLES,
  }),
  Absence: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: ACADEMIC_ROLES,
    update: ACADEMIC_ROLES,
    remove: ADMIN_ROLES,
  }),
  Justificatif: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: AUTHENTICATED_ONLY,
    update: ACADEMIC_ROLES,
    remove: ADMIN_ROLES,
  }),
  Publication: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: ADMIN_ROLES,
    update: ADMIN_ROLES,
    remove: ADMIN_ROLES,
  }),
  CategoriePublication: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
  }),
  Evenement: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: ADMIN_ROLES,
    update: ADMIN_ROLES,
    remove: ADMIN_ROLES,
  }),
  InscriptionEvenement: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: AUTHENTICATED_ONLY,
    update: ADMIN_ROLES,
    remove: ADMIN_ROLES,
  }),
  Notification: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: ADMIN_ROLES,
    update: ADMIN_ROLES,
    remove: ADMIN_ROLES,
  }),
  Conversation: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: AUTHENTICATED_ONLY,
    update: AUTHENTICATED_ONLY,
    remove: ADMIN_ROLES,
  }),
  Message: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: AUTHENTICATED_ONLY,
    update: AUTHENTICATED_ONLY,
    remove: ADMIN_ROLES,
  }),
  Paiement: buildPermissions({
    find: ACADEMIC_ROLES,
    count: ACADEMIC_ROLES,
    get: ACADEMIC_ROLES,
    create: ADMIN_ROLES,
    update: ADMIN_ROLES,
    remove: { [ROLE.SUPER_ADMIN]: true },
  }),
  BourseRemise: buildPermissions({
    find: ACADEMIC_ROLES,
    count: ACADEMIC_ROLES,
    get: ACADEMIC_ROLES,
  }),
  Ressource: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: ACADEMIC_ROLES,
    update: ACADEMIC_ROLES,
    remove: ADMIN_ROLES,
  }),
  DemandeAdmin: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: AUTHENTICATED_ONLY,
    update: ADMIN_ROLES,
    remove: ADMIN_ROLES,
  }),
  Club: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: ADMIN_ROLES,
    update: ADMIN_ROLES,
    remove: ADMIN_ROLES,
  }),
  Annonce: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: AUTHENTICATED_ONLY,
    update: ADMIN_ROLES,
    remove: ADMIN_ROLES,
  }),
  Sondage: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: ADMIN_ROLES,
    update: ADMIN_ROLES,
    remove: ADMIN_ROLES,
  }),
  ReponseSondage: buildPermissions({
    find: AUTHENTICATED_ONLY,
    count: AUTHENTICATED_ONLY,
    get: AUTHENTICATED_ONLY,
    create: AUTHENTICATED_ONLY,
    update: ADMIN_ROLES,
    remove: ADMIN_ROLES,
  }),
  ModeleDocument: buildPermissions(),
  AuditLog: buildPermissions({
    find: ADMIN_ROLES,
    count: ADMIN_ROLES,
    get: ADMIN_ROLES,
    create: { [ROLE.SUPER_ADMIN]: true },
    update: { [ROLE.SUPER_ADMIN]: true },
    remove: { [ROLE.SUPER_ADMIN]: true },
  }),
  SystemeConfig: buildPermissions(),
};

module.exports = {
  permissionsByClass,
};
