const express = require("express");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");
const { listClassroomsController, listClassroomStudentsController } = require("../controllers/classroom.controller");

const router = express.Router();

router.use(authenticate);
router.get("/", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN, ROLES.TEACHER]), asyncHandler(listClassroomsController));
router.get("/:id/students", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN, ROLES.TEACHER]), asyncHandler(listClassroomStudentsController));

module.exports = router;
