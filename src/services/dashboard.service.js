const { BaseParseService } = require("./base-parse.service");
const { CLASSES } = require("../config/classes");
const { ROLES } = require("../config/roles");

const userService = new BaseParseService(CLASSES.USER);
const timetableService = new BaseParseService(CLASSES.TIMETABLE, ["module", "salle", "enseignant"]);
const gradeService = new BaseParseService(CLASSES.GRADE, ["module", "session"]);
const absenceService = new BaseParseService(CLASSES.ABSENCE, ["seance"]);
const paymentService = new BaseParseService(CLASSES.PAYMENT, ["echeance"]);
const messageService = new BaseParseService(CLASSES.MESSAGE, ["conversation", "auteur"]);
const notificationService = new BaseParseService(CLASSES.NOTIFICATION);
const announcementService = new BaseParseService(CLASSES.ANNOUNCEMENT, ["auteur"]);
const requestService = new BaseParseService(CLASSES.REQUEST, ["demandeur"]);
const resourceService = new BaseParseService(CLASSES.RESOURCE, ["module"]);
const auditLogService = new BaseParseService(CLASSES.AUDIT_LOG);
const configService = new BaseParseService(CLASSES.SYSTEM_CONFIG);

function asPointer(className, objectId) {
  return { pointerClass: className, objectId };
}

async function getStudentDashboard(userId) {
  const userPointer = asPointer(CLASSES.USER, userId);

  const [notifications, grades, absences, payments, requests, classes] = await Promise.all([
    notificationService.list({ filters: { destinataire: userPointer }, limit: 5 }),
    gradeService.list({ filters: { etudiant: userPointer }, limit: 5 }),
    absenceService.list({ filters: { etudiant: userPointer }, limit: 5 }),
    paymentService.list({ filters: { etudiant: userPointer }, limit: 5 }),
    requestService.list({ filters: { demandeur: userPointer }, limit: 5 }),
    timetableService.list({ limit: 5 }),
  ]);

  return {
    role: ROLES.STUDENT,
    summary: {
      nextClasses: classes.length,
      unreadNotifications: notifications.filter((item) => !item.get("lu")).length,
      pendingRequests: requests.filter((item) => item.get("statut") !== "closed").length,
      pendingPayments: payments.filter((item) => item.get("statut") !== "paid").length,
    },
    collections: {
      classes,
      grades,
      absences,
      payments,
      notifications,
    },
  };
}

async function getTeacherDashboard(userId) {
  const userPointer = asPointer(CLASSES.USER, userId);

  const [classes, grades, messages, resources] = await Promise.all([
    timetableService.list({ filters: { enseignant: userPointer }, limit: 8 }),
    gradeService.list({ limit: 8 }),
    messageService.list({ filters: { auteur: userPointer }, limit: 8 }),
    resourceService.list({ limit: 8 }),
  ]);

  return {
    role: ROLES.TEACHER,
    summary: {
      classesToday: classes.length,
      unpublishedGrades: grades.filter((item) => !item.get("publiee")).length,
      messageThreads: messages.length,
      uploadedResources: resources.length,
    },
    collections: {
      classes,
      grades,
      messages,
      resources,
    },
  };
}

async function getAdminDashboard() {
  const [students, requests, payments, announcements, notifications] = await Promise.all([
    userService.list({ filters: { roleCode: ROLES.STUDENT }, limit: 200 }),
    requestService.list({ limit: 100 }),
    paymentService.list({ limit: 100 }),
    announcementService.list({ limit: 100 }),
    notificationService.list({ limit: 100 }),
  ]);

  const studentsCount = students.length;
  const pendingRequests = requests.filter((item) => !["traite", "closed", "refuse"].includes(String(item.get("statut") || "").toLowerCase()));
  const paidPayments = payments.filter((item) => ["paye", "paid", "recu"].includes(String(item.get("statut") || "").toLowerCase()));
  const overduePayments = payments.filter((item) => String(item.get("statut") || "").toLowerCase().includes("retard"));
  const publishedAnnouncements = announcements.filter((item) => String(item.get("statut") || "").toLowerCase() === "publiee");
  const unreadNotifications = notifications.filter((item) => !item.get("lu"));

  return {
    role: ROLES.ADMIN_SCOLARITE,
    summary: {
      totalStudents: studentsCount,
      openRequests: pendingRequests.length,
      paymentRecords: paidPayments.length,
      absenceRecords: overduePayments.length,
      publishedAnnouncements: publishedAnnouncements.length,
      unreadNotifications: unreadNotifications.length,
    },
    collections: {
      students: students.slice(0, 12),
      requests: requests.slice(0, 12),
      payments: payments.slice(0, 12),
      announcements: announcements.slice(0, 12),
      notifications: notifications.slice(0, 12),
    },
  };
}

async function getSuperAdminDashboard() {
  const [usersCount, logsCount, configsCount, resourcesCount] = await Promise.all([
    userService.count(),
    auditLogService.count(),
    configService.count(),
    resourceService.count(),
  ]);

  return {
    role: ROLES.SUPER_ADMIN,
    summary: {
      totalUsers: usersCount,
      auditLogs: logsCount,
      systemConfigs: configsCount,
      resources: resourcesCount,
    },
    collections: {
      logs: await auditLogService.list({ limit: 10 }),
      configs: await configService.list({ limit: 10 }),
      parseDashboardUrl: process.env.DASHBOARD_URL || "http://localhost:1337/dashboard",
    },
  };
}

module.exports = {
  getStudentDashboard,
  getTeacherDashboard,
  getAdminDashboard,
  getSuperAdminDashboard,
};
