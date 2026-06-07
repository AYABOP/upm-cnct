const express = require("express");
const {
  getTeacherDashboardController,
  listTeachersController,
  createTeacherController,
  updateTeacherController,
  deleteTeacherController,
  getTeacherProfileController,
  getCurrentTeacherProfileController,
} = require("../controllers/teacher.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate);
router.get("/dashboard", authorize([ROLES.TEACHER]), asyncHandler(getTeacherDashboardController));
router.get("/me", authorize([ROLES.TEACHER]), asyncHandler(getCurrentTeacherProfileController));
router.get("/", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(listTeachersController));
router.post("/", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(createTeacherController));
router.put("/:id", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(updateTeacherController));
router.delete("/:id", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(deleteTeacherController));
router.get("/:id", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(getTeacherProfileController));

module.exports = router;
