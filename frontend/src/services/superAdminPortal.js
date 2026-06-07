import { api } from "./api";

function unwrap(response) {
  return response?.data ?? null;
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function normalizeUser(user) {
  return {
    id: user?.id || user?.objectId,
    name: user?.name || user?.nomComplet || "Utilisateur",
    email: user?.email || "",
    matricule: user?.matricule || "",
    role: user?.role || user?.roleCode || "",
    roleLabel: user?.roleLabel || user?.role || "",
    status: user?.statusLabel || user?.statut || user?.status || "Actif",
    niveau: user?.niveau || "",
    pole: user?.pole || user?.departement || user?.department || user?.filiereLabel || "",
    phone: user?.phone || user?.telephone || "",
    createdAt: user?.createdAt || null,
    createdAtLabel: formatDate(user?.createdAt),
    lastLogin: user?.lastLogin || null,
    lastLoginLabel: formatDate(user?.lastLogin),
  };
}

function normalizeLog(log) {
  return {
    id: log?.id || log?.objectId || `${log?.action || "log"}-${log?.timestamp || log?.createdAt || Math.random()}`,
    type: log?.type || "info",
    action: log?.action || "action",
    description: log?.description || "",
    timestamp: log?.timestamp || log?.createdAt || null,
    timestampLabel: formatDate(log?.timestamp || log?.createdAt),
  };
}

function normalizeConfig(config) {
  return {
    id: config?.id || config?.objectId || config?.key,
    key: config?.key || "",
    value: config?.value,
  };
}

async function safeGet(path, token) {
  try {
    return await api.get(path, token);
  } catch {
    return null;
  }
}

export async function fetchSuperAdminSnapshot(token) {
  const [
    dashboardRes,
    studentsRes,
    teachersRes,
    adminsRes,
    superAdminsRes,
    allUsersRes,
    logsRes,
    configsRes,
    databaseRes,
  ] = await Promise.all([
    safeGet("/superadmin/dashboard", token),
    safeGet("/users?role=student&limit=500", token),
    safeGet("/users?role=teacher&limit=500", token),
    safeGet("/users?role=admin_scolarite&limit=500", token),
    safeGet("/users?role=super_admin&limit=500", token),
    safeGet("/users?limit=500", token),
    safeGet("/superadmin/logs", token),
    safeGet("/superadmin/configs", token),
    safeGet("/superadmin/database/stats", token),
  ]);

  const students = asArray(unwrap(studentsRes)).map(normalizeUser);
  const teachers = asArray(unwrap(teachersRes)).map(normalizeUser);
  const admins = asArray(unwrap(adminsRes)).map(normalizeUser);
  const superAdmins = asArray(unwrap(superAdminsRes)).map(normalizeUser);
  const allUsers = asArray(unwrap(allUsersRes)).map(normalizeUser);
  const logs = asArray(unwrap(logsRes)).map(normalizeLog);
  const configs = asArray(unwrap(configsRes)).map(normalizeConfig);
  const dashboard = unwrap(dashboardRes) || {};
  const database = unwrap(databaseRes) || {};

  return {
    dashboard,
    database,
    students,
    teachers,
    admins,
    superAdmins,
    allUsers,
    logs,
    configs,
    counts: {
      students: students.length,
      teachers: teachers.length,
      admins: admins.length,
      superAdmins: superAdmins.length,
      totalUsers: allUsers.length || dashboard?.summary?.totalUsers || 0,
    },
  };
}
