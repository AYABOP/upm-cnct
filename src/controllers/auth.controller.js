const { register, login, requestPasswordReset, resetPassword, verifyEmailOtp, resendEmailOtp, quickAccess, changePassword, activateAccount } = require("../services/auth.service");
const { userService } = require("../services/user-directory.service");
const { verifyPassword, hashPassword } = require("../utils/password");
const { successResponse } = require("../utils/api-response");
const { AppError } = require("../utils/app-error");

async function registerController(req, res) {
  const result = await register(req.body);
  res.status(201).json(successResponse({ message: "User registered successfully.", data: result }));
}

async function loginController(req, res) {
  const result = await login(req.body);
  res.json(successResponse({ message: "Login successful.", data: result }));
}

async function requestPasswordResetController(req, res) {
  const result = await requestPasswordReset(req.body);
  res.json(successResponse({ message: "If the account exists, a reset email has been sent.", data: result }));
}

async function resetPasswordController(req, res) {
  const result = await resetPassword(req.body.token, req.body.password);
  res.json(successResponse({ message: "Password reset successfully.", data: result }));
}

async function quickAccessController(req, res) {
  const result = await quickAccess(req.body.role);
  res.json(successResponse({ message: "Quick access successful.", data: result }));
}

async function verifyEmailOtpController(req, res) {
  const result = await verifyEmailOtp(req.body);
  res.json(successResponse({ message: "Two-factor verification successful.", data: result }));
}

async function resendEmailOtpController(req, res) {
  const result = await resendEmailOtp(req.body);
  res.json(successResponse({ message: "Verification code sent.", data: result }));
}

async function changePasswordController(req, res) {
  const user = await changePassword(req.auth.sub, req.body.password);
  res.json(successResponse({ message: "Password changed successfully.", data: user }));
}

async function activateAccountController(req, res) {
  const result = await activateAccount(req.body.token, req.body.password);
  res.json(successResponse({ message: "Account activated successfully.", data: result }));
}

async function getCurrentUserController(req, res) {
  const user = await userService.getById(req.auth.sub);
  res.json(successResponse({ message: "Current user fetched successfully.", data: {
    id: user.id,
    firstName: user.get("firstName"),
    lastName: user.get("lastName"),
    email: user.get("email"),
    phone: user.get("phone"),
    telephone: user.get("phone"),
    role: user.get("roleCode"),
    roleCode: user.get("roleCode"),
    roleLabel: user.get("roleLabel"),
    matricule: user.get("matricule"),
    niveau: user.get("niveau"),
    filiere: user.get("filiereLabel") || user.get("filiere"),
    pole: user.get("pole"),
    department: user.get("department"),
    grade: user.get("grade"),
    office: user.get("office"),
    avatar: user.get("avatar"),
    status: user.get("status"),
    createdAt: user.createdAt,
  }}));
}

async function updateProfileController(req, res) {
  const { firstName, lastName, email, phone, department, grade, office, avatar } = req.body;
  const user = await userService.getById(req.auth.sub);
  if (firstName !== undefined) user.set("firstName", String(firstName).trim());
  if (lastName !== undefined) user.set("lastName", String(lastName).trim());
  if (email !== undefined) user.set("email", String(email).trim().toLowerCase());
  if (phone !== undefined) user.set("phone", String(phone).trim());
  if (department !== undefined) user.set("department", String(department).trim());
  if (grade !== undefined) user.set("grade", String(grade).trim());
  if (office !== undefined) user.set("office", String(office).trim());
  if (avatar !== undefined) user.set("avatar", String(avatar).trim());
  const updated = await user.save(null, { useMasterKey: true });
  res.json(successResponse({ message: "Profile updated successfully.", data: updated }));
}

async function updatePasswordController(req, res) {
  const { currentPassword, newPassword } = req.body;
  const user = await userService.getById(req.auth.sub);
  const currentHash = user.get("passwordHash");
  if (!currentHash) {
    throw new AppError("Password not set for this user.", 400);
  }
  const isValid = await verifyPassword(currentPassword, currentHash);
  if (!isValid) {
    throw new AppError("Current password is incorrect.", 401);
  }
  const newHash = await hashPassword(newPassword);
  user.set("passwordHash", newHash);
  await user.save(null, { useMasterKey: true });
  res.json(successResponse({ message: "Password updated successfully." }));
}

module.exports = {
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
};
