const express = require("express");
const { AUTH_ROLES } = require("../config/roles");
const {
  registerController,
  loginController,
  requestPasswordResetController,
  resetPasswordController,
  verifyEmailOtpController,
  resendEmailOtpController,
  quickAccessController,
  changePasswordController,
  activateAccountController,
  getCurrentUserController,
  updateProfileController,
  updatePasswordController,
} = require("../controllers/auth.controller");
const { validate } = require("../middlewares/validate.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { authenticate } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post(
  "/register",
  validate({
    username: { required: true, type: "string", minLength: 4 },
    email: { required: true, type: "string", minLength: 5 },
    password: { required: true, type: "string", minLength: 8 },
    firstName: { required: true, type: "string" },
    lastName: { required: true, type: "string" },
    matricule: { required: false, type: "string" },
    phone: { required: false, type: "string" },
    department: { required: false, type: "string" },
    filiere: { required: false, type: "string" },
    role: { required: false, type: "string", enum: AUTH_ROLES },
  }),
  asyncHandler(registerController)
);

router.post(
  "/login",
  validate({
    credential: { required: true, type: "string" },
    password: { required: true, type: "string", minLength: 8 },
    role: { required: false, type: "string", enum: AUTH_ROLES },
  }),
  asyncHandler(loginController)
);

router.post(
  "/forgot-password",
  validate({
    credential: { required: true, type: "string", minLength: 5 },
  }),
  asyncHandler(requestPasswordResetController)
);

router.post(
  "/reset-password",
  validate({
    token: { required: true, type: "string", minLength: 12 },
    password: { required: true, type: "string", minLength: 8 },
  }),
  asyncHandler(resetPasswordController)
);

router.post(
  "/verify-email-otp",
  validate({
    challengeId: { required: true, type: "string", minLength: 10 },
    code: { required: true, type: "string", minLength: 6, maxLength: 6 },
  }),
  asyncHandler(verifyEmailOtpController)
);

router.post(
  "/resend-email-otp",
  validate({
    challengeId: { required: true, type: "string", minLength: 10 },
  }),
  asyncHandler(resendEmailOtpController)
);

router.post(
  "/verify-student-email-otp",
  validate({
    challengeId: { required: true, type: "string", minLength: 10 },
    code: { required: true, type: "string", minLength: 6, maxLength: 6 },
  }),
  asyncHandler(verifyEmailOtpController)
);

router.post(
  "/resend-student-email-otp",
  validate({
    challengeId: { required: true, type: "string", minLength: 10 },
  }),
  asyncHandler(resendEmailOtpController)
);

router.post(
  "/quick-access",
  validate({
    role: { required: true, type: "string", enum: AUTH_ROLES },
  }),
  asyncHandler(quickAccessController)
);

router.post(
  "/activate-account",
  validate({
    token: { required: true, type: "string", minLength: 12 },
    password: { required: true, type: "string", minLength: 8 },
  }),
  asyncHandler(activateAccountController)
);

router.post(
  "/change-password",
  authenticate,
  validate({
    password: { required: true, type: "string", minLength: 8 },
  }),
  asyncHandler(changePasswordController)
);

// Profile routes
router.get("/me", authenticate, asyncHandler(getCurrentUserController));
router.put("/profile", authenticate, asyncHandler(updateProfileController));
router.put("/password", authenticate, validate({ currentPassword: { required: true, type: "string" }, newPassword: { required: true, type: "string", minLength: 8 } }), asyncHandler(updatePasswordController));

module.exports = router;
