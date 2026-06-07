const crypto = require("crypto");
const { Parse, initializeParseClient } = require("../config/parse-client");
const { getEnv } = require("../config/env");
const { AUTH_ROLES, ROLES } = require("../config/roles");
const { AppError } = require("../utils/app-error");
const { hashPassword, comparePassword } = require("../utils/password");
const { signAccessToken } = require("../utils/jwt");
const { logger } = require("../config/logger");
const { hashActivationToken } = require("./user-directory.service");
const { sendLoginOtpEmail, sendPasswordResetEmail } = require("./email.service");

initializeParseClient();

function sanitizeUser(user) {
  return {
    id: user.id,
    username: user.get("username"),
    email: user.get("email"),
    firstName: user.get("firstName"),
    lastName: user.get("lastName"),
    matricule: user.get("matricule"),
    phone: user.get("phone"),
    department: user.get("department"),
    role: user.get("roleCode"),
    roleLabel: user.get("roleLabel"),
    status: user.get("status"),
    grade: user.get("grade") || "",
    specialite: user.get("specialite") || "",
    isFirstLogin: Boolean(user.get("isFirstLogin")),
  };
}

function maskEmail(email) {
  const [localPart = "", domain = ""] = String(email || "").split("@");
  if (!localPart || !domain) {
    return email || "";
  }
  const visibleStart = localPart.slice(0, 2);
  const masked = "*".repeat(Math.max(localPart.length - 2, 2));
  return `${visibleStart}${masked}@${domain}`;
}

function generateOtpCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function hashOtpCode(code) {
  return crypto.createHash("sha256").update(String(code)).digest("hex");
}

function generateResetToken() {
  return crypto.randomBytes(24).toString("hex");
}

function hashResetToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

function requiresEmailTwoFactor(role) {
  return false;
}

function clearEmailOtpState(user) {
  user.unset("emailOtpHash");
  user.unset("emailOtpChallengeId");
  user.unset("emailOtpExpiresAt");
  user.unset("emailOtpAttempts");
  user.unset("emailOtpLastSentAt");
}

async function issueEmailOtp(user, options = {}) {
  const force = Boolean(options.force);
  const now = Date.now();
  const lastSentAt = user.get("emailOtpLastSentAt");
  const resendCooldownMs = 60 * 1000;

  if (!force && lastSentAt) {
    const cooldownRemainingMs = new Date(lastSentAt).getTime() + resendCooldownMs - now;
    if (cooldownRemainingMs > 0) {
      const waitSeconds = Math.ceil(cooldownRemainingMs / 1000);
      throw new AppError(`Veuillez patienter ${waitSeconds}s avant de renvoyer un nouveau code.`, 429);
    }
  }

  const code = generateOtpCode();
  const challengeId = crypto.randomUUID();
  const expiresAt = new Date(now + 10 * 60 * 1000);

  user.set("emailOtpHash", hashOtpCode(code));
  user.set("emailOtpChallengeId", challengeId);
  user.set("emailOtpExpiresAt", expiresAt);
  user.set("emailOtpAttempts", 0);
  user.set("emailOtpLastSentAt", new Date(now));
  await user.save(null, { useMasterKey: true });

  const roleCode = user.get("roleCode");
  const roleLabel = roleCode === ROLES.TEACHER
    ? "Enseignant"
    : roleCode === ROLES.ADMIN_SCOLARITE
      ? "Laureat"
      : roleCode === ROLES.SUPER_ADMIN
        ? "Staff administratif"
        : "Etudiant";

  const delivery = await sendLoginOtpEmail({
    to: user.get("email"),
    firstName: user.get("firstName"),
    code,
    roleLabel,
  });

  const response = {
    requiresTwoFactor: true,
    twoFactorMethod: "email",
    challengeId,
    maskedEmail: maskEmail(user.get("email")),
    deliveryMode: delivery.mode,
    expiresInSeconds: 10 * 60,
    resendAvailableInSeconds: Math.floor(resendCooldownMs / 1000),
  };

  if (delivery.mode === "log" && getEnv("NODE_ENV", "development") !== "production") {
    response.devOtpCode = code;
  }

  return response;
}

function getQuickAccessProfile(role) {
  switch (role) {
    case ROLES.STUDENT:
      return {
        username: "demo.student@upm.local",
        email: "demo.student@upm.local",
        firstName: "Demo",
        lastName: "Etudiant",
        matricule: "DEMO-STUDENT",
        department: "Informatique",
        roleLabel: "Etudiant",
        status: "Inscrit",
      };
    case ROLES.TEACHER:
      return {
        username: "demo.teacher@upm.local",
        email: "demo.teacher@upm.local",
        firstName: "Demo",
        lastName: "Enseignant",
        matricule: "DEMO-TEACHER",
        department: "Informatique",
        roleLabel: "Enseignant",
        status: "Actif",
      };
    case ROLES.ADMIN_SCOLARITE:
      return {
        username: "demo.admin@upm.local",
        email: "demo.admin@upm.local",
        firstName: "Demo",
        lastName: "Administration",
        matricule: "DEMO-ADMIN",
        department: "Scolarite",
        roleLabel: "Admin Scolarite",
        status: "Actif",
      };
    case ROLES.SUPER_ADMIN:
      return {
        username: "demo.superadmin@upm.local",
        email: "demo.superadmin@upm.local",
        firstName: "Demo",
        lastName: "Super Admin",
        matricule: "DEMO-SUPERADMIN",
        department: "Direction",
        roleLabel: "Super Admin",
        status: "Actif",
      };
    default:
      throw new AppError("Invalid role selected.", 400);
  }
}

function assertStrongPassword(password) {
  const value = String(password || "");
  const strong = value.length >= 8 && /[A-Z]/.test(value) && /\d/.test(value);

  if (!strong) {
    throw new AppError("Password must be at least 8 characters long and include one uppercase letter and one digit.", 422);
  }
}

async function findUserByCredential(credential) {
  const rawCredential = String(credential || "").trim();
  const lowerCredential = rawCredential.toLowerCase();
  const upperCredential = rawCredential.toUpperCase();

  const usernameQuery = new Parse.Query(Parse.User);
  usernameQuery.equalTo("username", rawCredential);

  const emailQuery = new Parse.Query(Parse.User);
  emailQuery.equalTo("email", lowerCredential);

  const matriculeQuery = new Parse.Query(Parse.User);
  matriculeQuery.equalTo("matricule", rawCredential);

  if (upperCredential !== rawCredential) {
    const matriculeUpperQuery = new Parse.Query(Parse.User);
    matriculeUpperQuery.equalTo("matricule", upperCredential);
    return Parse.Query.or(usernameQuery, emailQuery, matriculeQuery, matriculeUpperQuery).first({ useMasterKey: true });
  }

  return Parse.Query.or(usernameQuery, emailQuery, matriculeQuery).first({ useMasterKey: true });
}

async function ensureParseRole(roleName) {
  const roleQuery = new Parse.Query(Parse.Role);
  roleQuery.equalTo("name", roleName);

  let role = await roleQuery.first({ useMasterKey: true });

  if (!role) {
    const acl = new Parse.ACL();
    acl.setPublicReadAccess(false);
    acl.setPublicWriteAccess(false);
    role = new Parse.Role(roleName, acl);
    await role.save(null, { useMasterKey: true });
  }

  return role;
}

async function assignRole(user, roleName) {
  const role = await ensureParseRole(roleName);
  role.getUsers().add(user);
  await role.save(null, { useMasterKey: true });
}

async function register(payload) {
  const role = payload.role || ROLES.STUDENT;

  if (!AUTH_ROLES.includes(role)) {
    throw new AppError("Invalid role selected.", 400);
  }

  assertStrongPassword(payload.password);

  const [existingByUsername, existingByEmail] = await Promise.all([
    findUserByCredential(payload.username),
    findUserByCredential(payload.email),
  ]);

  if (existingByUsername || existingByEmail) {
    throw new AppError("A user with the same username or email already exists.", 409);
  }

  const user = new Parse.User();
  user.set("username", payload.username);
  user.set("email", payload.email);
  user.set("firstName", payload.firstName);
  user.set("lastName", payload.lastName);
  user.set("roleCode", role);
  user.set("roleLabel", role);
  user.set("matricule", payload.matricule || "");
  user.set("phone", payload.phone || "");
  user.set("department", payload.department || "");
  user.set("filiereLabel", payload.filiere || "");
  user.set("status", "active");
  user.set("passwordHash", await hashPassword(payload.password));
  user.set("password", crypto.randomBytes(16).toString("hex"));
  user.set("isFirstLogin", false);

  await user.signUp(null, { useMasterKey: true });
  await assignRole(user, role);

  logger.info("User registered", { userId: user.id, role });

  const sanitized = sanitizeUser(user);

  return {
    user: sanitized,
    token: signAccessToken({
      sub: user.id,
      username: sanitized.username,
      role: sanitized.role,
      email: sanitized.email,
    }),
  };
}

async function login(payload) {
  const user = await findUserByCredential(payload.credential);

  if (!user) {
    throw new AppError("Invalid credentials.", 401);
  }

  if (user.get("status") && ["inactive", "inactif"].includes(String(user.get("status")).toLowerCase())) {
    throw new AppError("This account is not active.", 403);
  }

  const passwordHash = user.get("passwordHash");
  if (!passwordHash) {
    throw new AppError("Ce compte utilise une authentification externe et ne peut pas se connecter avec un mot de passe local.", 400);
  }

  const isValid = await comparePassword(payload.password, passwordHash);

  if (!isValid) {
    throw new AppError("Invalid credentials.", 401);
  }

  const requestedRole = String(payload.role || "").trim().toLowerCase();
  if (requestedRole && requestedRole !== String(user.get("roleCode") || "").trim().toLowerCase()) {
    throw new AppError("Ce compte n'est pas autorise pour le profil selectionne.", 403);
  }

  if (requiresEmailTwoFactor(user.get("roleCode"))) {
    return issueEmailOtp(user);
  }

  const sanitized = sanitizeUser(user);

  return {
    user: sanitized,
    token: signAccessToken({
      sub: user.id,
      username: sanitized.username,
      role: sanitized.role,
      email: sanitized.email,
      requiresPasswordChange: sanitized.isFirstLogin,
    }),
  };
}

async function requestPasswordReset(payload) {
  const email = String(payload.email || payload.credential || "").trim().toLowerCase();

  if (!email || !email.includes("@")) {
    throw new AppError("Email invalide.", 400);
  }

  const query = new Parse.Query(Parse.User);
  query.equalTo("email", email);
  const user = await query.first({ useMasterKey: true });

  if (!user) {
    return { sent: true };
  }

  const roleCode = user.get("roleCode");
  if (![ROLES.STUDENT, ROLES.TEACHER].includes(roleCode)) {
    return { sent: true };
  }

  const token = generateResetToken();
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
  user.set("passwordResetTokenHash", hashResetToken(token));
  user.set("passwordResetTokenExpiresAt", expiresAt);
  await user.save(null, { useMasterKey: true });

  const frontendUrl = getEnv("FRONTEND_URL", "http://localhost:5173");
  const resetUrl = `${frontendUrl.replace(/\/$/, "")}/mot-de-passe-oublie?token=${encodeURIComponent(token)}`;
  const delivery = await sendPasswordResetEmail({
    to: user.get("email"),
    firstName: user.get("firstName"),
    roleLabel: roleCode === ROLES.TEACHER ? "Enseignant" : "Etudiant",
    resetUrl,
  });

  const response = { sent: true, deliveryMode: delivery.mode };
  if (delivery.mode === "log" && getEnv("NODE_ENV", "development") !== "production") {
    response.devResetUrl = resetUrl;
  }

  return response;
}

async function resetPassword(token, password) {
  assertStrongPassword(password);

  const query = new Parse.Query(Parse.User);
  query.equalTo("passwordResetTokenHash", hashResetToken(token));
  const user = await query.first({ useMasterKey: true });

  if (!user) {
    throw new AppError("Lien de reinitialisation invalide.", 404);
  }

  const expiresAt = user.get("passwordResetTokenExpiresAt");
  if (!expiresAt || new Date(expiresAt).getTime() < Date.now()) {
    throw new AppError("Le lien de reinitialisation a expire.", 410);
  }

  user.set("passwordHash", await hashPassword(password));
  user.set("isFirstLogin", false);
  user.unset("passwordResetTokenHash");
  user.unset("passwordResetTokenExpiresAt");
  await user.save(null, { useMasterKey: true });

  const sanitized = sanitizeUser(user);
  return {
    user: sanitized,
    token: signAccessToken({
      sub: user.id,
      username: sanitized.username,
      role: sanitized.role,
      email: sanitized.email,
      requiresPasswordChange: false,
    }),
  };
}

async function verifyEmailOtp(payload) {
  const challengeId = String(payload.challengeId || "").trim();
  const code = String(payload.code || "").trim();

  if (!challengeId || !code) {
    throw new AppError("Code de verification invalide.", 400);
  }

  const query = new Parse.Query(Parse.User);
  query.equalTo("emailOtpChallengeId", challengeId);
  const user = await query.first({ useMasterKey: true });

  if (!user) {
    throw new AppError("Demande de verification introuvable.", 404);
  }

  const expiresAt = user.get("emailOtpExpiresAt");
  if (!expiresAt || new Date(expiresAt).getTime() < Date.now()) {
    throw new AppError("Le code de verification a expire.", 410);
  }

  const attempts = Number(user.get("emailOtpAttempts") || 0) + 1;
  user.set("emailOtpAttempts", attempts);

  if (attempts > 5) {
    clearEmailOtpState(user);
    await user.save(null, { useMasterKey: true });
    throw new AppError("Trop de tentatives. Veuillez vous reconnecter.", 429);
  }

  if (user.get("emailOtpHash") !== hashOtpCode(code)) {
    await user.save(null, { useMasterKey: true });
    throw new AppError("Code de verification incorrect.", 401);
  }

  clearEmailOtpState(user);
  await user.save(null, { useMasterKey: true });

  const sanitized = sanitizeUser(user);
  return {
    user: sanitized,
    token: signAccessToken({
      sub: user.id,
      username: sanitized.username,
      role: sanitized.role,
      email: sanitized.email,
      requiresPasswordChange: sanitized.isFirstLogin,
    }),
  };
}

async function resendEmailOtp(payload) {
  const challengeId = String(payload.challengeId || "").trim();
  const query = new Parse.Query(Parse.User);
  query.equalTo("emailOtpChallengeId", challengeId);
  const user = await query.first({ useMasterKey: true });

  if (!user) {
    throw new AppError("Demande de verification introuvable.", 404);
  }

  if (!requiresEmailTwoFactor(user.get("roleCode"))) {
    throw new AppError("La double verification email n'est pas activee pour ce compte.", 403);
  }

  return issueEmailOtp(user);
}

async function quickAccess(roleInput) {
  const role = String(roleInput || "").trim().toLowerCase();

  if (!AUTH_ROLES.includes(role)) {
    throw new AppError("Invalid role selected.", 400);
  }

  const query = new Parse.Query(Parse.User);
  query.equalTo("roleCode", role);
  query.ascending("createdAt");

  let user = await query.first({ useMasterKey: true });

  if (!user) {
    const profile = getQuickAccessProfile(role);
    user = new Parse.User();
    user.set("username", profile.username);
    user.set("email", profile.email);
    user.set("firstName", profile.firstName);
    user.set("lastName", profile.lastName);
    user.set("roleCode", role);
    user.set("roleLabel", profile.roleLabel);
    user.set("matricule", profile.matricule);
    user.set("phone", "");
    user.set("department", profile.department);
    user.set("filiereLabel", role === ROLES.STUDENT || role === ROLES.TEACHER ? "Informatique" : "");
    user.set("pole", profile.department);
    user.set("niveau", role === ROLES.STUDENT ? "L1" : "");
    user.set("status", profile.status);
    user.set("passwordHash", await hashPassword(`QuickAccess${Date.now()}A1`));
    user.set("password", crypto.randomBytes(16).toString("hex"));
    user.set("isFirstLogin", false);
    await user.signUp(null, { useMasterKey: true });
    await assignRole(user, role);
  }

  const sanitized = sanitizeUser(user);

  return {
    user: sanitized,
    token: signAccessToken({
      sub: user.id,
      username: sanitized.username,
      role: sanitized.role,
      email: sanitized.email,
      requiresPasswordChange: false,
    }),
  };
}

async function changePassword(userId, password) {
  assertStrongPassword(password);

  const user = await new Parse.Query(Parse.User).get(userId, { useMasterKey: true });
  user.set("passwordHash", await hashPassword(password));
  user.set("isFirstLogin", false);
  user.unset("activationTokenHash");
  user.unset("activationTokenExpiresAt");
  await user.save(null, { useMasterKey: true });

  return sanitizeUser(user);
}

async function activateAccount(token, password) {
  assertStrongPassword(password);

  const query = new Parse.Query(Parse.User);
  query.equalTo("activationTokenHash", hashActivationToken(token));
  const user = await query.first({ useMasterKey: true });

  if (!user) {
    throw new AppError("Invalid activation token.", 404);
  }

  const expiresAt = user.get("activationTokenExpiresAt");
  if (!expiresAt || new Date(expiresAt).getTime() < Date.now()) {
    throw new AppError("Activation token has expired.", 410);
  }

  user.set("passwordHash", await hashPassword(password));
  user.set("isFirstLogin", false);
  user.unset("activationTokenHash");
  user.unset("activationTokenExpiresAt");
  await user.save(null, { useMasterKey: true });

  const sanitized = sanitizeUser(user);

  return {
    user: sanitized,
    token: signAccessToken({
      sub: user.id,
      username: sanitized.username,
      role: sanitized.role,
      email: sanitized.email,
      requiresPasswordChange: false,
    }),
  };
}

module.exports = {
  register,
  login,
  requestPasswordReset,
  resetPassword,
  verifyEmailOtp,
  resendEmailOtp,
  quickAccess,
  changePassword,
  activateAccount,
};
