const { getEnv } = require("../config/env");
const { logger } = require("../config/logger");

function isResendConfigured() {
  return Boolean(getEnv("RESEND_API_KEY", "") && getEnv("RESEND_FROM_EMAIL", ""));
}

function allowEmailFallback() {
  return getEnv("NODE_ENV", "development") !== "production";
}

async function sendLoginOtpEmail({ to, firstName, code, roleLabel = "Utilisateur" }) {
  const subject = "Votre code de connexion UPM";
  const displayName = firstName || roleLabel;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #0f2a44; line-height: 1.6;">
      <h2 style="margin-bottom: 12px;">Connexion UPM</h2>
      <p>Bonjour ${displayName},</p>
      <p>Voici votre code de verification pour finaliser la connexion a votre espace UPM :</p>
      <div style="margin: 24px 0; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #0f2a44;">
        ${code}
      </div>
      <p>Ce code expire dans 10 minutes.</p>
      <p>Si vous n'etes pas a l'origine de cette demande, vous pouvez ignorer cet email.</p>
    </div>
  `;

  if (isResendConfigured() && typeof fetch === "function") {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getEnv("RESEND_API_KEY", "")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: getEnv("RESEND_FROM_EMAIL", ""),
          to: [to],
          subject,
          html,
        }),
      });

      if (!response.ok) {
        const payload = await response.text().catch(() => "");
        logger.error("Failed to send OTP email via Resend", { to, payload, status: response.status });

        if (!allowEmailFallback()) {
          throw new Error("Impossible d'envoyer le code de verification par email.");
        }

        logger.warn("Falling back to local OTP delivery mode", { to });
        logger.info("Student login OTP generated (fallback mode)", { to, code });
        return { mode: "log" };
      }

      return { mode: "email" };
    } catch (error) {
      logger.error("Unexpected OTP email delivery failure", { to, error: error?.message || error });

      if (!allowEmailFallback()) {
        throw new Error("Impossible d'envoyer le code de verification par email.");
      }

      logger.warn("Falling back to local OTP delivery mode after exception", { to });
      logger.info("Student login OTP generated (fallback mode)", { to, code });
      return { mode: "log" };
    }
  }

  logger.info("Student login OTP generated (email provider not configured)", { to, code });
  return { mode: "log" };
}

async function sendPasswordResetEmail({ to, firstName, roleLabel = "Utilisateur", resetUrl }) {
  const subject = "Reinitialisation de votre mot de passe UPM";
  const displayName = firstName || roleLabel;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #0f2a44; line-height: 1.6;">
      <h2 style="margin-bottom: 12px;">Mot de passe oublie</h2>
      <p>Bonjour ${displayName},</p>
      <p>Nous avons recu une demande de reinitialisation de mot de passe pour votre espace UPM.</p>
      <p>
        <a href="${resetUrl}" style="display:inline-block;padding:12px 18px;background:#0f2a44;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700;">
          Reinitialiser mon mot de passe
        </a>
      </p>
      <p>Ce lien expire dans 30 minutes.</p>
      <p>Si vous n'etes pas a l'origine de cette demande, vous pouvez ignorer cet email.</p>
    </div>
  `;

  if (isResendConfigured() && typeof fetch === "function") {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getEnv("RESEND_API_KEY", "")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: getEnv("RESEND_FROM_EMAIL", ""),
          to: [to],
          subject,
          html,
        }),
      });

      if (!response.ok) {
        const payload = await response.text().catch(() => "");
        logger.error("Failed to send password reset email via Resend", { to, payload, status: response.status });

        if (!allowEmailFallback()) {
          throw new Error("Impossible d'envoyer l'email de reinitialisation.");
        }

        logger.warn("Falling back to local password reset delivery mode", { to });
        logger.info("Password reset link generated (fallback mode)", { to, resetUrl });
        return { mode: "log" };
      }

      return { mode: "email" };
    } catch (error) {
      logger.error("Unexpected password reset email failure", { to, error: error?.message || error });

      if (!allowEmailFallback()) {
        throw new Error("Impossible d'envoyer l'email de reinitialisation.");
      }

      logger.warn("Falling back to local password reset delivery mode after exception", { to });
      logger.info("Password reset link generated (fallback mode)", { to, resetUrl });
      return { mode: "log" };
    }
  }

  logger.info("Password reset link generated (email provider not configured)", { to, resetUrl });
  return { mode: "log" };
}

module.exports = {
  sendLoginOtpEmail,
  sendPasswordResetEmail,
};
