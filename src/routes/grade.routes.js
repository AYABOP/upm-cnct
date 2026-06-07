const express = require("express");
const { listGradesController, createGradeController, listStudentGradesController } = require("../controllers/grade.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { validate } = require("../middlewares/validate.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate);
router.get("/", authorize([ROLES.TEACHER, ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(listGradesController));
router.get("/student", authorize([ROLES.STUDENT]), asyncHandler(listStudentGradesController));
router.post(
  "/",
  authorize([ROLES.TEACHER, ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]),
  validate({
    valeur: { required: true, type: "number" },
  }),
  asyncHandler(createGradeController)
);

module.exports = router;
