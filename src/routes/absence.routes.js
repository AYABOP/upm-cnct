const express = require("express");
const { listAbsencesController, createAbsenceController, justifyAbsenceController, listStudentAbsencesController } = require("../controllers/absence.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate);
router.get("/", authorize([ROLES.TEACHER, ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(listAbsencesController));
router.get("/student", authorize([ROLES.STUDENT]), asyncHandler(listStudentAbsencesController));
router.post("/", authorize([ROLES.TEACHER, ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(createAbsenceController));
router.post("/:id/justify", authorize([ROLES.STUDENT]), asyncHandler(justifyAbsenceController));

module.exports = router;
