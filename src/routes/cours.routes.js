const express = require("express");
const { listCoursController, listStudentCoursController } = require("../controllers/cours.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate);
router.get("/", authorize([ROLES.TEACHER, ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(listCoursController));
router.get("/student", authorize([ROLES.STUDENT]), asyncHandler(listStudentCoursController));

module.exports = router;
