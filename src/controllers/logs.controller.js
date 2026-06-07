const { BaseParseService } = require("../services/base-parse.service");
const { CLASSES } = require("../config/classes");
const { successResponse } = require("../utils/api-response");

const auditLogService = new BaseParseService(CLASSES.AUDIT_LOG);

const LOG_TYPES = {
  info: { icon: "info", color: "blue", label: "Info" },
  success: { icon: "check", color: "green", label: "Succès" },
  warning: { icon: "alert", color: "orange", label: "Attention" },
  error: { icon: "error", color: "red", label: "Erreur" },
  security: { icon: "shield", color: "purple", label: "Sécurité" },
};

const ACTION_LABELS = {
  login: "Connexion",
  logout: "Déconnexion",
  create: "Création",
  update: "Modification",
  delete: "Suppression",
  password_reset: "Réinitialisation MDP",
  password_change: "Changement MDP",
  activation: "Activation compte",
  export: "Export données",
  import: "Import données",
  backup: "Sauvegarde",
  restore: "Restauration",
  settings_change: "Changement paramètres",
  permission_change: "Changement permissions",
};

function formatLogEntry(log) {
  const type = log.get("type") || "info";
  const action = log.get("action") || "unknown";
  const user = log.get("utilisateur");
  const metadata = log.get("metadata") || {};
  
  return {
    id: log.id,
    timestamp: log.get("createdAt"),
    type: type,
    typeInfo: LOG_TYPES[type] || LOG_TYPES.info,
    action: action,
    actionLabel: ACTION_LABELS[action] || action,
    user: user ? {
      id: user.id,
      name: user.get("nomComplet") || user.get("username") || "Unknown",
      email: user.get("email"),
      role: user.get("roleCode"),
    } : null,
    ip: metadata.ip || log.get("ipAdresse") || "N/A",
    userAgent: metadata.userAgent || log.get("userAgent") || "N/A",
    description: log.get("description") || `${ACTION_LABELS[action] || action}`,
    target: metadata.target || log.get("target"),
    status: log.get("statut") || "completed",
    metadata: metadata,
  };
}

async function listLogsController(req, res) {
  const filters = {};
  
  // Filtres optionnels
  if (req.query.type && req.query.type !== "all") {
    filters.type = req.query.type;
  }
  if (req.query.action) {
    filters.action = req.query.action;
  }
  if (req.query.userId) {
    filters.utilisateur = { pointerClass: CLASSES.USER, objectId: req.query.userId };
  }
  if (req.query.dateFrom && req.query.dateTo) {
    filters.createdAt = {
      $gte: new Date(req.query.dateFrom),
      $lt: new Date(req.query.dateTo),
    };
  }

  const limit = parseInt(req.query.limit) || 50;
  const skip = parseInt(req.query.skip) || 0;

  const logs = await auditLogService.list({ filters, limit, skip, include: ["utilisateur"] });
  const total = await auditLogService.count({ filters });

  res.json(
    successResponse({
      message: "Logs fetched successfully.",
      data: logs.map(formatLogEntry),
      meta: {
        total,
        limit,
        skip,
        hasMore: skip + logs.length < total,
      },
    })
  );
}

async function getRecentActivityController(req, res) {
  const limit = parseInt(req.query.limit) || 10;
  
  const logs = await auditLogService.list({
    filters: {},
    limit,
    include: ["utilisateur"],
  });

  res.json(
    successResponse({
      message: "Recent activity fetched successfully.",
      data: logs.map(formatLogEntry),
    })
  );
}

async function getLogStatsController(req, res) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [total, todayCount, errors, warnings, logins] = await Promise.all([
    auditLogService.count(),
    auditLogService.count({ filters: { createdAt: { $gte: today } } }),
    auditLogService.count({ filters: { type: "error" } }),
    auditLogService.count({ filters: { type: "warning" } }),
    auditLogService.count({ filters: { action: "login" } }),
  ]);

  res.json(
    successResponse({
      message: "Log statistics fetched successfully.",
      data: {
        total,
        today: todayCount,
        errors,
        warnings,
        logins,
        byType: {
          info: total - errors - warnings,
          error: errors,
          warning: warnings,
        },
      },
    })
  );
}

async function createLogController(req, res) {
  const { type, action, description, target, metadata } = req.body;

  const log = await auditLogService.create({
    type: type || "info",
    action,
    description,
    utilisateur: req.auth?.sub ? { pointerClass: CLASSES.USER, objectId: req.auth.sub } : null,
    target,
    metadata: {
      ...metadata,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    },
    statut: "completed",
  });

  res.status(201).json(
    successResponse({
      message: "Log entry created successfully.",
      data: formatLogEntry(log),
    })
  );
}

module.exports = {
  listLogsController,
  getRecentActivityController,
  getLogStatsController,
  createLogController,
  LOG_TYPES,
  ACTION_LABELS,
};
