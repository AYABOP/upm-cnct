const STAFF_ROLES = ["staff", "super-admin"];
const TEACHING_ROLES = ["teacher", "staff", "super-admin"];

async function userHasAnyRole(user, roleNames) {
  if (!user) {
    return false;
  }

  const roleQuery = new Parse.Query(Parse.Role);
  roleQuery.equalTo("users", user);
  roleQuery.containedIn("name", roleNames);

  const role = await roleQuery.first({ useMasterKey: true });
  return Boolean(role);
}

function buildUserAcl(userId) {
  const acl = new Parse.ACL();
  acl.setPublicReadAccess(false);
  acl.setPublicWriteAccess(false); 
  acl.setReadAccess(userId, true);
  acl.setWriteAccess(userId, true);
  acl.setRoleReadAccess("teacher", true);
  acl.setRoleReadAccess("staff", true);
  acl.setRoleWriteAccess("staff", true);
  acl.setRoleReadAccess("super-admin", true);
  acl.setRoleWriteAccess("super-admin", true);
  return acl;
}

function buildStaffOwnedAcl(ownerId, { allowTeacherRead = false } = {}) {
  const acl = new Parse.ACL();
  acl.setPublicReadAccess(false);
  acl.setPublicWriteAccess(false);

  if (ownerId) {
    acl.setReadAccess(ownerId, true);
    acl.setWriteAccess(ownerId, true);
  }

  if (allowTeacherRead) {
    acl.setRoleReadAccess("teacher", true);
  }

  acl.setRoleReadAccess("staff", true);
  acl.setRoleWriteAccess("staff", true);
  acl.setRoleReadAccess("super-admin", true);
  acl.setRoleWriteAccess("super-admin", true);
  return acl;
}

function ensureAuthenticated(user) {
  if (!user) {
    throw new Parse.Error(Parse.Error.SESSION_MISSING, "Authentication required.");
  }
}

async function ensureStaff(user) {
  ensureAuthenticated(user);

  const allowed = await userHasAnyRole(user, STAFF_ROLES);

  if (!allowed) {
    throw new Parse.Error(Parse.Error.OPERATION_FORBIDDEN, "Staff access required.");
  }
}

async function ensureTeachingStaff(user) {
  ensureAuthenticated(user);

  const allowed = await userHasAnyRole(user, TEACHING_ROLES);

  if (!allowed) {
    throw new Parse.Error(Parse.Error.OPERATION_FORBIDDEN, "Teacher or staff access required.");
  }
}

Parse.Cloud.define("healthCheck", async () => {
  return {
    status: "ok",
    service: "upm-backend",
    timestamp: new Date().toISOString(),
  };
});

Parse.Cloud.beforeSave("_User", async ({ object }) => {
  const firstName = object.get("firstName");
  const lastName = object.get("lastName");

  if (typeof firstName === "string") {
    object.set("firstName", firstName.trim());
  }

  if (typeof lastName === "string") {
    object.set("lastName", lastName.trim());
  }
});

Parse.Cloud.afterSave("_User", async ({ object }) => {
  const acl = object.getACL();

  if (acl) {
    return;
  }

  object.setACL(buildUserAcl(object.id));
  await object.save(null, { useMasterKey: true });
});

Parse.Cloud.beforeSave("Note", async ({ user, object, original }) => {
  await ensureTeachingStaff(user);

  if (!object.getACL()) {
    const student = object.get("etudiant");
    object.setACL(buildStaffOwnedAcl(student?.id, { allowTeacherRead: true }));
  } else if (original && user && !(await userHasAnyRole(user, STAFF_ROLES))) {
    throw new Parse.Error(Parse.Error.OPERATION_FORBIDDEN, "Only staff can override note ACL.");
  }
});

Parse.Cloud.beforeSave("Absence", async ({ user, object, original }) => {
  await ensureTeachingStaff(user);

  if (!object.getACL()) {
    const student = object.get("etudiant");
    object.setACL(buildStaffOwnedAcl(student?.id, { allowTeacherRead: true }));
  } else if (original && user && !(await userHasAnyRole(user, STAFF_ROLES))) {
    throw new Parse.Error(Parse.Error.OPERATION_FORBIDDEN, "Only staff can override absence ACL.");
  }
});

Parse.Cloud.beforeSave("Paiement", async ({ user, object }) => {
  await ensureStaff(user);

  if (!object.getACL()) {
    const student = object.get("etudiant");
    object.setACL(buildStaffOwnedAcl(student?.id));
  }
});

Parse.Cloud.beforeSave("Message", async ({ user, object, master }) => {
  if (!master) {
    ensureAuthenticated(user);
  }

  const author = object.get("auteur");

  if (master && author) {
    // Allow trusted backend writes that already provide the author pointer.
  } else if (author && author.id !== user.id) {
    const isStaff = await userHasAnyRole(user, STAFF_ROLES);

    if (!isStaff) {
      throw new Parse.Error(Parse.Error.OPERATION_FORBIDDEN, "You can only create messages as yourself.");
    }
  } else if (!author && user) {
    object.set("auteur", Parse.User.createWithoutData(user.id));
  }

  if (!object.getACL()) {
    object.setACL(buildStaffOwnedAcl(author?.id || user?.id, { allowTeacherRead: true }));
  }
});

Parse.Cloud.beforeSave("DemandeAdmin", async ({ user, object }) => {
  ensureAuthenticated(user);

  const demandeur = object.get("demandeur");

  if (demandeur && demandeur.id !== user.id) {
    const isStaff = await userHasAnyRole(user, STAFF_ROLES);

    if (!isStaff) {
      throw new Parse.Error(Parse.Error.OPERATION_FORBIDDEN, "You can only create your own requests.");
    }
  } else if (!demandeur) {
    object.set("demandeur", Parse.User.createWithoutData(user.id));
  }

  if (!object.getACL()) {
    object.setACL(buildStaffOwnedAcl(user.id));
  }
});
