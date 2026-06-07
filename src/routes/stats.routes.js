const express = require("express");
const {
  getGlobalStatsController,
  getSystemHealthController,
  getActivityStatsController,
  getRoleDistributionController,
} = require("../controllers/stats.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate);
router.use(authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]));

router.get("/global", asyncHandler(getGlobalStatsController));
router.get("/health", asyncHandler(getSystemHealthController));
router.get("/activity", asyncHandler(getActivityStatsController));
router.get("/roles", asyncHandler(getRoleDistributionController));

module.exports = router;
