const express = require("express");
const {
  getAdminDashboardController,
  listAdministrativeRequestsController,
  listAdminPaymentsController,
  listAdminAnnouncementsController,
  listAdminNotificationsController,
} = require("../controllers/admin.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate, authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]));
router.get("/dashboard", asyncHandler(getAdminDashboardController));
router.get("/requests", asyncHandler(listAdministrativeRequestsController));
router.get("/payments", asyncHandler(listAdminPaymentsController));
router.get("/announcements", asyncHandler(listAdminAnnouncementsController));
router.get("/notifications", asyncHandler(listAdminNotificationsController));

module.exports = router;
