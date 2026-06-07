const express = require("express");
const {
  getStudentDashboardController,
  listStudentsController,
  createStudentController,
  getCurrentStudentProfileController,
  getStudentProfileController,
} = require("../controllers/student.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate);
router.get("/dashboard", authorize([ROLES.STUDENT]), asyncHandler(getStudentDashboardController));
router.get("/me", authorize([ROLES.STUDENT]), asyncHandler(getCurrentStudentProfileController));
router.get("/", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(listStudentsController));
router.post("/", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(createStudentController));
router.get("/:id", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(getStudentProfileController));

module.exports = router;
