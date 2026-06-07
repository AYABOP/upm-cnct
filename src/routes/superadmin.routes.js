const express = require("express");
const {
  getSuperAdminDashboardController,
  listAuditLogsController,
  listConfigsController,
  createUserController,
  resetUserPasswordController,
  updateConfigController,
  getDatabaseStatsController,
} = require("../controllers/superadmin.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate, authorize([ROLES.SUPER_ADMIN]));

// Dashboard et stats
router.get("/dashboard", asyncHandler(getSuperAdminDashboardController));
router.get("/database/stats", asyncHandler(getDatabaseStatsController));

// Logs et configs
router.get("/logs", asyncHandler(listAuditLogsController));
router.get("/configs", asyncHandler(listConfigsController));
router.put("/config", asyncHandler(updateConfigController));

// Gestion des utilisateurs (actions super admin)
router.post("/users", asyncHandler(createUserController));
router.post("/users/:id/reset-password", asyncHandler(resetUserPasswordController));

module.exports = router;
