const express = require("express");
const {
  listAnnouncementsController,
  createAnnouncementController,
  updateAnnouncementController,
} = require("../controllers/announcement.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate);
router.get("/", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(listAnnouncementsController));
router.post("/", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(createAnnouncementController));
router.put("/:id", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(updateAnnouncementController));

module.exports = router;
