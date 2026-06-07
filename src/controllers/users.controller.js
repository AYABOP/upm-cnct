const { BaseParseService } = require("../services/base-parse.service");
const { updateManagedUser } = require("../services/user-directory.service");
const { CLASSES } = require("../config/classes");
const { ROLES } = require("../config/roles");
const { successResponse } = require("../utils/api-response");
const { AppError } = require("../utils/app-error");

const userService = new BaseParseService(CLASSES.USER, ["promotion", "programme", "filiere"]);

const ROLE_LABELS = {
  [ROLES.STUDENT]: "Etudiant",
  [ROLES.TEACHER]: "Enseignant",
  [ROLES.ADMIN_SCOLARITE]: "Admin Scolarite",
  [ROLES.SUPER_ADMIN]: "Super Admin",
};

const ROLE_COLORS = {
  [ROLES.STUDENT]: "blue",
  [ROLES.TEACHER]: "green",
  [ROLES.ADMIN_SCOLARITE]: "orange",
  [ROLES.SUPER_ADMIN]: "red",
};

const STATUS_LABELS = {
  active: "Actif",
  inactive: "Inactif",
  pending: "En attente",
  suspended: "Suspendu",
  inscrit: "Inscrit",
  actif: "Actif",
};

function formatDate(date) {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getField(object, fieldName) {
  return object?.get ? object.get(fieldName) : object?.[fieldName];
}

function cleanText(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function getFiliereLabel(user) {
  const filiere = getField(user, "filiere");
  if (filiere?.get) {
    return filiere.get("nom") || filiere.get("intitule") || filiere.id || null;
  }
  return getField(user, "filiereLabel") || filiere || null;
}

function formatUser(user) {
  if (!user) return null;

  const role = cleanText(getField(user, "roleCode")) || "unknown";
  const status = cleanText(getField(user, "status")) || "active";
  const firstName = cleanText(getField(user, "firstName") || getField(user, "prenom"));
  const lastName = cleanText(getField(user, "lastName") || getField(user, "nom"));
  const fullName = cleanText(getField(user, "nomComplet")) || `${firstName} ${lastName}`.trim() || cleanText(getField(user, "username")) || "Unknown";
  const pole = cleanText(getField(user, "pole")) || cleanText(getField(user, "department")) || null;
  const filiereLabel = getFiliereLabel(user);

  return {
    id: user.id,
    objectId: user.id,
    firstName,
    lastName,
    name: fullName,
    nomComplet: fullName,
    email: cleanText(getField(user, "email")),
    username: cleanText(getField(user, "username")),
    matricule: cleanText(getField(user, "matricule")),
    phone: cleanText(getField(user, "phone") || getField(user, "telephone")),
    telephone: cleanText(getField(user, "phone") || getField(user, "telephone")),
    role,
    roleCode: role,
    roleLabel: cleanText(getField(user, "roleLabel")) || ROLE_LABELS[role] || role,
    roleColor: ROLE_COLORS[role] || "gray",
    status,
    statut: status,
    statusLabel: cleanText(getField(user, "statusLabel")) || STATUS_LABELS[status.toLowerCase()] || status,
    avatar: getField(user, "avatar") || null,
    lastLogin: getField(user, "lastLogin") ? new Date(getField(user, "lastLogin")).toISOString() : null,
    lastLoginFormatted: getField(user, "lastLogin") ? formatDate(getField(user, "lastLogin")) : "Jamais",
    createdAt: user.createdAt ? user.createdAt.toISOString() : null,
    createdAtFormatted: user.createdAt ? formatDate(user.createdAt) : "N/A",
    niveau: cleanText(getField(user, "niveau")),
    filiere: cleanText(filiereLabel),
    filiereLabel: cleanText(filiereLabel),
    pole: pole || "",
    departement: cleanText(getField(user, "department") || getField(user, "departement")) || pole || "",
    specialite: cleanText(getField(user, "specialite")),
    grade: cleanText(getField(user, "grade")),
    dateNaissance: getField(user, "dateNaissance") || null,
    session: getField(user, "lastLogin") ? formatDate(getField(user, "lastLogin")) : "Jamais",
  };
}

async function listAllUsersController(req, res) {
  const filters = {};
  if (req.query.role && req.query.role !== "all") filters.roleCode = req.query.role;
  if (req.query.status) filters.status = req.query.status;

  const limit = parseInt(req.query.limit, 10) || 100;
  const skip = parseInt(req.query.skip, 10) || 0;
  let users = await userService.list({ filters, limit, skip });

  if (req.query.search) {
    const search = String(req.query.search).trim().toLowerCase();
    users = users.filter((user) => {
      const formatted = formatUser(user);
      return [formatted.name, formatted.email, formatted.username, formatted.matricule, formatted.phone]
        .join(" ")
        .toLowerCase()
        .includes(search);
    });
  }

  const data = users.map(formatUser);
  const total = await userService.count(filters);

  res.json(
    successResponse({
      message: "Users fetched successfully.",
      data,
      meta: {
        total,
        limit,
        skip,
        hasMore: skip + data.length < total,
      },
    })
  );
}

async function getUserDetailsController(req, res) {
  const user = await userService.getById(req.params.id);
  if (!user) {
    throw new AppError("User not found.", 404);
  }

  res.json(successResponse({ message: "User details fetched successfully.", data: formatUser(user) }));
}

async function updateUserController(req, res) {
  const updated = await updateManagedUser(req.params.id, req.body);
  res.json(successResponse({ message: "User updated successfully.", data: formatUser(updated) }));
}

async function updateUserStatusController(req, res) {
  const user = await userService.getById(req.params.id);
  if (!user) {
    throw new AppError("User not found.", 404);
  }

  user.set("status", String(req.body.status || "active").trim());
  const updated = await user.save(null, { useMasterKey: true });
  res.json(successResponse({ message: "User status updated successfully.", data: formatUser(updated) }));
}

async function deleteUserController(req, res) {
  const user = await userService.getById(req.params.id);
  if (!user) {
    throw new AppError("User not found.", 404);
  }

  await user.destroy({ useMasterKey: true });
  res.json(successResponse({ message: "User deleted successfully.", data: { id: req.params.id } }));
}

async function getUsersByRoleController(req, res) {
  const { role } = req.params;
  if (!Object.values(ROLES).includes(role)) {
    throw new AppError("Invalid role.", 400);
  }

  const users = await userService.list({
    filters: { roleCode: role },
    limit: parseInt(req.query.limit, 10) || 100,
  });

  res.json(successResponse({ message: `Users with role ${role} fetched successfully.`, data: users.map(formatUser) }));
}

module.exports = {
  listAllUsersController,
  getUserDetailsController,
  updateUserController,
  updateUserStatusController,
  deleteUserController,
  getUsersByRoleController,
  formatUser,
};
