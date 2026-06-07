const express = require("express");
const {
  listAllUsersController,
  getUserDetailsController,
  updateUserController,
  updateUserStatusController,
  deleteUserController,
  getUsersByRoleController,
} = require("../controllers/users.controller");
const { resetUserPasswordController } = require("../controllers/superadmin.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate);
router.use(authorize([ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]));

router.get("/", asyncHandler(listAllUsersController));
router.get("/role/:role", asyncHandler(getUsersByRoleController));
router.get("/:id", asyncHandler(getUserDetailsController));
router.put("/:id", asyncHandler(updateUserController));
router.put("/:id/status", asyncHandler(updateUserStatusController));
router.post("/:id/reset-password", asyncHandler(resetUserPasswordController));
router.delete("/:id", asyncHandler(deleteUserController));

module.exports = router;
