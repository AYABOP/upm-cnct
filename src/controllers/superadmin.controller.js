const crypto = require("crypto");
const { getSuperAdminDashboard } = require("../services/dashboard.service");
const { configService, auditLogService } = require("../services/superadmin.service");
const { BaseParseService } = require("../services/base-parse.service");
const { createUserByRole } = require("../services/user-directory.service");
const { CLASSES } = require("../config/classes");
const { successResponse } = require("../utils/api-response");
const { AppError } = require("../utils/app-error");
const { hashPassword } = require("../utils/password");

const userService = new BaseParseService(CLASSES.USER);
const notificationService = new BaseParseService(CLASSES.NOTIFICATION);

async function getSuperAdminDashboardController(req, res) {
  const dashboard = await getSuperAdminDashboard();
  res.json(successResponse({ message: "Super admin dashboard fetched successfully.", data: dashboard }));
}

async function listAuditLogsController(req, res) {
  const logs = await auditLogService.list({ limit: 100 });
  res.json(successResponse({ message: "Audit logs fetched successfully.", data: logs }));
}

async function listConfigsController(req, res) {
  const configs = await configService.list({ limit: 100 });
  res.json(successResponse({ message: "System configs fetched successfully.", data: configs }));
}

async function createUserController(req, res) {
  const fullName = [req.body.firstName || req.body.prenom, req.body.lastName || req.body.nom]
    .map((part) => String(part || "").trim())
    .filter(Boolean)
    .join(" ");
  const email = String(req.body.email || "").trim();
  const role = String(req.body.role || req.body.roleCode || "").trim();

  if ((!fullName && !String(req.body.name || req.body.fullName || "").trim()) || !email || !role) {
    throw new AppError("Tous les champs obligatoires doivent etre remplis.", 400);
  }

  const result = await createUserByRole(req.body);
  const user = result.user;
  const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  const activationLink = result.activationToken
    ? `${baseUrl}/activation-compte?token=${result.activationToken}`
    : null;

  if (req.body.sendWelcomeEmail) {
    await notificationService.create({
      destinataire: { pointerClass: CLASSES.USER, objectId: user.id },
      type: "welcome",
      titre: "Bienvenue sur UPM",
      message: activationLink
        ? `Votre compte a ete cree. Activez-le ici: ${activationLink}`
        : "Votre compte a ete cree.",
    });
  }

  await auditLogService.create({
    type: "security",
    action: "user_created",
    description: `Creation du compte ${user.get("email")} (${user.get("roleCode")})`,
    utilisateur: req.auth?.sub ? { pointerClass: CLASSES.USER, objectId: req.auth.sub } : null,
    target: user.id,
    metadata: { role: user.get("roleCode"), sendWelcomeEmail: Boolean(req.body.sendWelcomeEmail) },
  });

  res.status(201).json(
    successResponse({
      message: "Utilisateur cree avec succes.",
      data: {
        id: user.id,
        objectId: user.id,
        firstName: user.get("firstName"),
        lastName: user.get("lastName"),
        name: user.get("nomComplet") || `${user.get("firstName") || ""} ${user.get("lastName") || ""}`.trim(),
        email: user.get("email"),
        role: user.get("roleCode"),
        status: user.get("status"),
        phone: user.get("phone"),
      },
      meta: {
        activationLink,
      },
    })
  );
}

async function resetUserPasswordController(req, res) {
  const { id } = req.params;
  const user = await userService.getById(id);

  if (!user) {
    throw new AppError("Utilisateur non trouve.", 404);
  }

  const newPassword = crypto.randomBytes(8).toString("hex");
  const hashedPassword = await hashPassword(newPassword);

  user.set("passwordHash", hashedPassword);
  user.set("mustChangePassword", true);
  user.set("passwordChangedAt", new Date());
  await user.save(null, { useMasterKey: true });

  await notificationService.create({
    destinataire: { pointerClass: CLASSES.USER, objectId: user.id },
    type: "security",
    titre: "Mot de passe reinitialise",
    message: `Votre mot de passe a ete reinitialise par l'administrateur. Nouveau mot de passe temporaire: ${newPassword}`,
  });

  await auditLogService.create({
    type: "security",
    action: "password_reset",
    description: `Reinitialisation du mot de passe pour ${user.get("email")}`,
    utilisateur: req.auth?.sub ? { pointerClass: CLASSES.USER, objectId: req.auth.sub } : null,
    target: user.id,
  });

  res.json(
    successResponse({
      message: "Mot de passe reinitialise avec succes.",
      data: {
        userId: user.id,
        email: user.get("email"),
        newPassword,
      },
    })
  );
}

async function updateConfigController(req, res) {
  const {
    maintenanceMode,
    emailNotifications,
    twoFactorAuth,
    autoBackup,
    defaultPasswordExpiry,
    universityName,
    academicYear,
    studentPoles,
    userStatuses,
  } = req.body;
  const configs = [];

  if (maintenanceMode !== undefined) configs.push({ key: "maintenanceMode", value: maintenanceMode });
  if (emailNotifications !== undefined) configs.push({ key: "emailNotifications", value: emailNotifications });
  if (twoFactorAuth !== undefined) configs.push({ key: "twoFactorAuth", value: twoFactorAuth });
  if (autoBackup !== undefined) configs.push({ key: "autoBackup", value: autoBackup });
  if (defaultPasswordExpiry !== undefined) configs.push({ key: "defaultPasswordExpiry", value: defaultPasswordExpiry });
  if (universityName !== undefined) configs.push({ key: "universityName", value: universityName });
  if (academicYear !== undefined) configs.push({ key: "academicYear", value: academicYear });
  if (studentPoles !== undefined) configs.push({ key: "studentPoles", value: studentPoles });
  if (userStatuses !== undefined) configs.push({ key: "userStatuses", value: userStatuses });

  for (const config of configs) {
    await configService.upsert({ key: config.key }, config);
  }

  await auditLogService.create({
    type: "info",
    action: "settings_change",
    description: "Modification des parametres systeme",
    utilisateur: req.auth?.sub ? { pointerClass: CLASSES.USER, objectId: req.auth.sub } : null,
    metadata: req.body,
  });

  res.json(successResponse({ message: "Configuration mise a jour avec succes.", data: configs }));
}

async function getDatabaseStatsController(req, res) {
  const stats = {
    totalUsers: await userService.count(),
    totalLogs: await auditLogService.count(),
    totalConfigs: await configService.count(),
    lastUpdated: new Date().toISOString(),
  };

  res.json(successResponse({ message: "Database stats fetched successfully.", data: stats }));
}

module.exports = {
  getSuperAdminDashboardController,
  listAuditLogsController,
  listConfigsController,
  createUserController,
  resetUserPasswordController,
  updateConfigController,
  getDatabaseStatsController,
};
