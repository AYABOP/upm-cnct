const express = require("express");
const { listRequestsController, createRequestController, updateRequestController, listStudentRequestsController } = require("../controllers/request.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate);
router.get("/", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(listRequestsController));
router.get("/student", authorize([ROLES.STUDENT]), asyncHandler(listStudentRequestsController));
router.post("/", authorize([ROLES.STUDENT, ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(createRequestController));
router.put("/:id", authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(updateRequestController));

module.exports = router;
