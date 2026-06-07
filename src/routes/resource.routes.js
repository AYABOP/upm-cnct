const express = require("express");
const { listResourcesController, createResourceController } = require("../controllers/resource.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { AUTH_ROLES, ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate);
router.get("/", authorize(AUTH_ROLES), asyncHandler(listResourcesController));
router.post("/", authorize([ROLES.TEACHER, ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(createResourceController));

module.exports = router;
