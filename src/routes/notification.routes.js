const express = require("express");
const { listNotificationsController, markAllNotificationsReadController } = require("../controllers/notification.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { AUTH_ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate, authorize(AUTH_ROLES));
router.get("/", asyncHandler(listNotificationsController));
router.post("/read-all", asyncHandler(markAllNotificationsReadController));

module.exports = router;
