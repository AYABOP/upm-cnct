const express = require("express");
const {
  listLogsController,
  getRecentActivityController,
  getLogStatsController,
  createLogController,
} = require("../controllers/logs.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate);
router.use(authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]));

router.get("/", asyncHandler(listLogsController));
router.get("/recent", asyncHandler(getRecentActivityController));
router.get("/stats", asyncHandler(getLogStatsController));
router.post("/", asyncHandler(createLogController));

module.exports = router;
