const express = require("express");
const {
  listTimetableController,
  listStudentTimetableController,
  createTimetableController,
  updateTimetableController,
  deleteTimetableController,
  getTeachersForScheduleController,
} = require("../controllers/timetable.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate);

// Routes pour admin/scolarité
router.get("/", authorize([ROLES.TEACHER, ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(listTimetableController));
router.post("/", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(createTimetableController));
router.put("/:id", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(updateTimetableController));
router.delete("/:id", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(deleteTimetableController));
router.get("/teachers", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(getTeachersForScheduleController));

// Route pour étudiant
router.get("/student", authorize([ROLES.STUDENT]), asyncHandler(listStudentTimetableController));

module.exports = router;
