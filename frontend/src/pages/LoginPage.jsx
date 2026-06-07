import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { findRolePortal } from "../data/rolePortal";
import heroCampus from "../assets/hero-campus.png";
import "./LoginPage.css";

function LanguageIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 12h18M12 3c2.5 2.7 3.9 5.7 3.9 9S14.5 18.3 12 21c-2.5-2.7-3.9-5.7-3.9-9S9.5 5.7 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function SecurityIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5 6 6v5.3c0 4 2.5 7.6 6 9.2 3.5-1.6 6-5.2 6-9.2V6l-6-2.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M9.8 12.2 11.4 14l3.2-3.7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FieldUserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 12a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7Zm-6.2 6.8a6.9 6.9 0 0 1 12.4 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function FieldLockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8.5 10V8a3.5 3.5 0 1 1 7 0v2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function FieldOtpIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="5" width="16" height="14" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m8 12 2.2 2.2L16 8.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StudentIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m3 9 9-4 9 4-9 4-9-4Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M7 11.2V15c0 1.8 2.3 3.2 5 3.2s5-1.4 5-3.2v-3.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 10v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function TeacherIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="5" width="16" height="11" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 19h8M12 16v3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="m8.5 9 2.2 2.2L15.8 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LaureateIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 19h16M6 17V9l6-4 6 4v8M9 19v-5h6v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StaffIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5 6 6v5.3c0 4 2.5 7.6 6 9.2 3.5-1.6 6-5.2 6-9.2V6l-6-2.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 8.2v4.8M9.7 10.5h4.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m7.5 12.4 3 3.1 6-6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12s3.6-6 9.5-6 9.5 6 9.5 6-3.6 6-9.5 6-9.5-6-9.5-6Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 3l18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M10.6 5.3A10.7 10.7 0 0 1 12 5.2c5.9 0 9.5 6 9.5 6a17 17 0 0 1-4 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.5 6.7A17 17 0 0 0 2.5 12s3.6 6 9.5 6c1 0 2-.2 2.9-.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.9 9.9A3 3 0 0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

const roleCards = [
  {
    slug: "etudiant",
    label: "Etudiant",
    description: "Accedez a vos cours, notes, calendrier et messagerie.",
    accent: "student",
    Icon: StudentIcon,
  },
  {
    slug: "enseignant",
    label: "Enseignant",
    description: "Gerez vos classes, supports de cours et echanges pedagogiques.",
    accent: "teacher",
    Icon: TeacherIcon,
  },
  {
    slug: "laureat",
    label: "Laureat",
    description: "Suivez vos documents, demandes et services dedies.",
    accent: "laureate",
    Icon: LaureateIcon,
  },
  {
    slug: "staff-administratif",
    label: "Staff administratif",
    description: "Accedez aux outils administratifs et aux validations internes.",
    accent: "staff",
    Icon: StaffIcon,
  },
];

const languageOptions = [
  { value: "fr", label: "Francais" },
  { value: "en", label: "English" },
];

const translations = {
  fr: {
    welcome: "Bienvenue sur le",
    portalTop: "Portail",
    portalBottom: "Universitaire",
    heroDescription: "Accedez a vos cours, notes, messagerie et bien plus.",
    securityTitle: "Connexion securisee et donnees protegees",
    securityText: "UPM Connect applique une verification renforcee a chaque acces sensible.",
    chooseLanguage: "Choisir la langue",
    signIn: "Se connecter",
    chooseProfile: "Choisissez votre profil pour acceder a votre espace.",
    forgotPassword: "Mot de passe oublie ?",
    forgotText: "Renseignez votre email pour recevoir un lien de reinitialisation securise.",
    email: "Email",
    emailPlaceholder: "votre@email.com",
    sendLink: "Envoyer le lien",
    sending: "Envoi...",
    backToLogin: "Retour a la connexion",
    identifier: "Identifiant",
    password: "Mot de passe",
    identifierPlaceholder: "Votre identifiant",
    passwordPlaceholder: "Votre mot de passe",
    loginAction: "Entrer dans mon espace",
    loadingLogin: "Connexion...",
    forgotLink: "Mot de passe oublie ?",
    noAccount: "Vous n'avez pas encore de compte ?",
    createAccount: "Creer un compte",
    twoFactorTitle: "Verification en 2 etapes",
    twoFactorText: "Saisissez le code recu sur",
    yourEmail: "votre adresse email",
    remainingTime: "Temps restant",
    resendCode: "Renvoi du code",
    ready: "Pret",
    verificationCode: "Code de verification",
    verifying: "Verification...",
    validateCode: "Valider le code",
    resendIn: "Renvoyer dans",
    resendCodeAction: "Renvoyer le code",
    hidePassword: "Masquer le mot de passe",
    showPassword: "Afficher le mot de passe",
    roleLabels: {
      etudiant: "Etudiant",
      enseignant: "Enseignant",
      laureat: "Laureat",
      "staff-administratif": "Staff administratif",
    },
    roleDescriptions: {
      etudiant: "Accedez a vos cours, notes, calendrier et messagerie.",
      enseignant: "Gerez vos classes, supports de cours et echanges pedagogiques.",
      laureat: "Suivez vos documents, demandes et services dedies.",
      "staff-administratif": "Accedez aux outils administratifs et aux validations internes.",
    },
  },
  en: {
    welcome: "Welcome to",
    portalTop: "University",
    portalBottom: "Portal",
    heroDescription: "Access your courses, grades, messaging, and more.",
    securityTitle: "Secure login and protected data",
    securityText: "UPM Connect applies enhanced verification for every sensitive access.",
    chooseLanguage: "Choose language",
    signIn: "Sign in",
    chooseProfile: "Choose your profile to access your space.",
    forgotPassword: "Forgot password?",
    forgotText: "Enter your email to receive a secure reset link.",
    email: "Email",
    emailPlaceholder: "your@email.com",
    sendLink: "Send link",
    sending: "Sending...",
    backToLogin: "Back to login",
    identifier: "Username",
    password: "Password",
    identifierPlaceholder: "Your username",
    passwordPlaceholder: "Your password",
    loginAction: "Enter my space",
    loadingLogin: "Signing in...",
    forgotLink: "Forgot password?",
    noAccount: "Don't have an account yet?",
    createAccount: "Create an account",
    twoFactorTitle: "Two-step verification",
    twoFactorText: "Enter the code sent to",
    yourEmail: "your email address",
    remainingTime: "Time left",
    resendCode: "Code resend",
    ready: "Ready",
    verificationCode: "Verification code",
    verifying: "Verifying...",
    validateCode: "Confirm code",
    resendIn: "Resend in",
    resendCodeAction: "Resend code",
    hidePassword: "Hide password",
    showPassword: "Show password",
    roleLabels: {
      etudiant: "Student",
      enseignant: "Teacher",
      laureat: "Graduate",
      "staff-administratif": "Administrative staff",
    },
    roleDescriptions: {
      etudiant: "Access your courses, grades, schedule, and messages.",
      enseignant: "Manage your classes, teaching materials, and academic exchanges.",
      laureat: "Track your documents, requests, and dedicated services.",
      "staff-administratif": "Access administrative tools and internal approvals.",
    },
  },
};

function getLoginIdentifierMeta() {
  return {
    label: "Identifiant",
    placeholder: "Votre identifiant",
    type: "text",
    autoComplete: "username",
  };
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, requestPasswordReset, verifyEmailOtp, resendEmailOtp } = useAuth();
  const [selectedRoleSlug, setSelectedRoleSlug] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("fr");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [forgotMode, setForgotMode] = useState(false);
  const [twoFactorChallenge, setTwoFactorChallenge] = useState(null);
  const [otpExpiresIn, setOtpExpiresIn] = useState(0);
  const [otpResendIn, setOtpResendIn] = useState(0);
  const [form, setForm] = useState({
    identifier: "",
    password: "",
    otpCode: "",
    email: "",
  });

  const selectedRole = useMemo(() => findRolePortal(selectedRoleSlug), [selectedRoleSlug]);
  const t = translations[selectedLanguage] || translations.fr;
  const loginIdentifierMeta = useMemo(
    () => ({
      ...getLoginIdentifierMeta(),
      label: t.identifier,
      placeholder: t.identifierPlaceholder,
    }),
    [t]
  );
  useEffect(() => {
    if (!twoFactorChallenge) {
      setOtpExpiresIn(0);
      setOtpResendIn(0);
      return undefined;
    }

    setOtpExpiresIn(Number(twoFactorChallenge.expiresInSeconds || 0));
    setOtpResendIn(Number(twoFactorChallenge.resendAvailableInSeconds || 0));

    const interval = window.setInterval(() => {
      setOtpExpiresIn((current) => (current > 0 ? current - 1 : 0));
      setOtpResendIn((current) => (current > 0 ? current - 1 : 0));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [twoFactorChallenge]);

  function formatSeconds(totalSeconds) {
    const safeSeconds = Math.max(0, Number(totalSeconds || 0));
    const minutes = Math.floor(safeSeconds / 60);
    const seconds = String(safeSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
    setInfo("");
  }

  function resetTransientAuthState() {
    setForgotMode(false);
    setTwoFactorChallenge(null);
    setOtpExpiresIn(0);
    setOtpResendIn(0);
    setError("");
    setInfo("");
  }

  function handleRoleChange(role) {
    setSelectedRoleSlug(role.slug);
    resetTransientAuthState();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!selectedRole) {
      setError("Veuillez choisir un profil.");
      return;
    }

    setLoading(true);
    setError("");
    setInfo("");

    try {
      const result = await login({
        credential: form.identifier.trim(),
        password: form.password,
        role: selectedRole.authRoles?.[0] || "",
      });

      if (result?.requiresTwoFactor) {
        setTwoFactorChallenge({
          challengeId: result.challengeId,
          maskedEmail: result.maskedEmail,
          deliveryMode: result.deliveryMode,
          expiresInSeconds: result.expiresInSeconds,
          resendAvailableInSeconds: result.resendAvailableInSeconds,
        });
        setInfo(
          result.devOtpCode
            ? `Code OTP de test: ${result.devOtpCode}`
            : `Un code de verification a ete envoye a ${result.maskedEmail}.`
        );
        return;
      }

      if (!selectedRole.authRoles?.includes(result.user?.role)) {
        throw new Error(`Ce compte n'est pas autorise pour le profil ${selectedRole.title}.`);
      }

      if (result.user?.isFirstLogin) {
        navigate("/premiere-connexion", { replace: true });
      } else {
        navigate(`/espace/${selectedRole.slug}`, { replace: true });
      }
    } catch (err) {
      setError(err.message || "Connexion impossible pour le moment.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(event) {
    event.preventDefault();

    if (!twoFactorChallenge?.challengeId) {
      setError("Aucune verification en attente.");
      return;
    }

    setLoading(true);
    setError("");
    setInfo("");

    try {
      const result = await verifyEmailOtp({
        challengeId: twoFactorChallenge.challengeId,
        code: form.otpCode.trim(),
      });

      if (!selectedRole.authRoles?.includes(result.user?.role)) {
        throw new Error(`Ce compte n'est pas autorise pour le profil ${selectedRole.title}.`);
      }

      setTwoFactorChallenge(null);
      setForm((current) => ({ ...current, otpCode: "" }));

      if (result.user?.isFirstLogin) {
        navigate("/premiere-connexion", { replace: true });
      } else {
        navigate(`/espace/${selectedRole.slug}`, { replace: true });
      }
    } catch (err) {
      setError(err.message || "Verification impossible pour le moment.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    if (!twoFactorChallenge?.challengeId) {
      return;
    }

    setLoading(true);
    setError("");
    setInfo("");

    try {
      const result = await resendEmailOtp({
        challengeId: twoFactorChallenge.challengeId,
      });

      setTwoFactorChallenge((current) =>
        current
          ? {
              ...current,
              challengeId: result.challengeId || current.challengeId,
              maskedEmail: result.maskedEmail || current.maskedEmail,
              deliveryMode: result.deliveryMode || current.deliveryMode,
              expiresInSeconds: result.expiresInSeconds || current.expiresInSeconds,
              resendAvailableInSeconds: result.resendAvailableInSeconds || current.resendAvailableInSeconds,
            }
          : current
      );

      setInfo(
        result.devOtpCode
          ? `Nouveau code OTP de test: ${result.devOtpCode}`
          : `Un nouveau code a ete envoye a ${result.maskedEmail || twoFactorChallenge.maskedEmail}.`
      );
    } catch (err) {
      setError(err.message || "Renvoi du code impossible pour le moment.");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword(event) {
    event.preventDefault();
    if (!form.email.trim()) {
      setError("Entrez votre email pour recevoir le lien de reinitialisation.");
      return;
    }

    setLoading(true);
    setError("");
    setInfo("");

    try {
      const result = await requestPasswordReset({
        credential: form.email.trim(),
      });
      setInfo("Si ce compte existe, un email de reinitialisation a ete envoye.");
      if (result?.devResetUrl) {
        setInfo(`Lien de test local: ${result.devResetUrl}`);
      }
    } catch (err) {
      setError(err.message || "Envoi de l'email impossible pour le moment.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-premium-page">
      <div className="login-premium-glow login-premium-glow-left" />
      <div className="login-premium-glow login-premium-glow-right" />

      <div className="login-premium-shell">
        <section className="login-premium-hero">
          <img src={heroCampus} alt="Campus UPM Marrakech" className="login-premium-hero-bg" />
          <div className="login-premium-hero-overlay" />
          <div className="login-premium-hero-blur" />

          <div className="login-premium-hero-content">
            <div className="login-premium-copy">
              <span className="login-premium-kicker">{t.welcome}</span>
              <h1>
                <span>{t.portalTop}</span>
                <strong>{t.portalBottom}</strong>
              </h1>
              <p>{t.heroDescription}</p>
            </div>

            <div className="login-premium-security-card">
              <div className="login-premium-security-icon">
                <SecurityIcon />
              </div>
              <div>
                <strong>{t.securityTitle}</strong>
                <span>{t.securityText}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="login-premium-panel">
          <div className="login-premium-topbar">
            <div className="login-premium-language">
              <LanguageIcon />
              <select value={selectedLanguage} onChange={(event) => setSelectedLanguage(event.target.value)} aria-label={t.chooseLanguage}>
                {languageOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="login-premium-card">
            <div className="login-premium-card-head">
              <h2>{t.signIn}</h2>
              <p>{t.chooseProfile}</p>
            </div>

            <div className="login-premium-role-grid">
              {roleCards.map((role, index) => {
                const isSelected = selectedRoleSlug === role.slug;
                const IconComponent = role.Icon;

                return (
                  <button
                    key={role.slug}
                    type="button"
                    className={`login-premium-role-card ${isSelected ? `selected ${role.accent}` : ""}`}
                    style={{ animationDelay: `${index * 90}ms` }}
                    onClick={() => handleRoleChange(role)}
                  >
                    <span className="login-premium-role-ring" />
                    <div className="login-premium-role-icon">
                      <IconComponent />
                    </div>
                    <div className="login-premium-role-copy">
                      <strong>{t.roleLabels[role.slug] || role.label}</strong>
                      <span>{t.roleDescriptions[role.slug] || role.description}</span>
                    </div>
                    <span className="login-premium-role-check" aria-hidden="true">
                      {isSelected ? <CheckIcon /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedRole ? forgotMode ? (
              <form className="login-premium-form fade-in-panel" onSubmit={handleForgotPassword}>
                <div className="login-premium-subhead">
                  <h3>{t.forgotPassword}</h3>
                  <p>{t.forgotText}</p>
                </div>

                <label className="login-premium-label">
                  <span>{t.email}</span>
                  <div className="login-premium-field">
                    <span className="login-premium-field-icon">@</span>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(event) => updateField("email", event.target.value)}
                      placeholder={t.emailPlaceholder}
                      autoComplete="email"
                      required
                    />
                  </div>
                </label>

                {info ? <div className="login-premium-info">{info}</div> : null}
                {error ? <div className="login-premium-error">{error}</div> : null}

                <div className="login-premium-actions">
                  <button type="submit" className="login-premium-submit" disabled={loading}>
                    <span>{loading ? t.sending : t.sendLink}</span>
                  </button>
                  <button type="button" className="login-premium-secondary" onClick={resetTransientAuthState}>
                    {t.backToLogin}
                  </button>
                </div>
              </form>
            ) : twoFactorChallenge ? (
              <form className="login-premium-form fade-in-panel" onSubmit={handleVerifyOtp}>
                <div className="login-premium-subhead">
                  <h3>{t.twoFactorTitle}</h3>
                  <p>{t.twoFactorText} {twoFactorChallenge.maskedEmail || t.yourEmail}.</p>
                </div>

                <div className="login-premium-otp-meta">
                  <article>
                    <strong>{formatSeconds(otpExpiresIn)}</strong>
                    <span>{t.remainingTime}</span>
                  </article>
                  <article>
                    <strong>{otpResendIn > 0 ? formatSeconds(otpResendIn) : t.ready}</strong>
                    <span>{t.resendCode}</span>
                  </article>
                </div>

                <label className="login-premium-label">
                  <span>{t.verificationCode}</span>
                  <div className="login-premium-field">
                    <span className="login-premium-field-icon">
                      <FieldOtpIcon />
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={form.otpCode}
                      onChange={(event) => updateField("otpCode", event.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="123456"
                      autoComplete="one-time-code"
                      required
                    />
                  </div>
                </label>

                {info ? <div className="login-premium-info">{info}</div> : null}
                {error ? <div className="login-premium-error">{error}</div> : null}

                <div className="login-premium-actions">
                  <button type="submit" className="login-premium-submit" disabled={loading || form.otpCode.trim().length !== 6}>
                    <span>{loading ? t.verifying : t.validateCode}</span>
                  </button>
                  <button type="button" className="login-premium-secondary" onClick={handleResendOtp} disabled={loading || otpResendIn > 0}>
                    {otpResendIn > 0 ? `${t.resendIn} ${formatSeconds(otpResendIn)}` : t.resendCodeAction}
                  </button>
                  <button
                    type="button"
                    className="login-premium-link"
                    onClick={() => {
                      setTwoFactorChallenge(null);
                      setForm((current) => ({ ...current, otpCode: "" }));
                      setError("");
                      setInfo("");
                    }}
                  >
                    Retour a la connexion
                  </button>
                </div>
              </form>
            ) : (
              <form className="login-premium-form fade-in-panel" onSubmit={handleSubmit}>
                <div className="login-premium-subhead">
                  <h3>{t.roleLabels[selectedRole.slug] || selectedRole.label}</h3>
                  <p>Connectez-vous a votre espace avec l'identifiant et le mot de passe associes a ce profil.</p>
                </div>

                <label className="login-premium-label">
                  <span>{loginIdentifierMeta.label}</span>
                  <div className="login-premium-field">
                    <span className="login-premium-field-icon">
                      <FieldUserIcon />
                    </span>
                    <input
                      type={loginIdentifierMeta.type}
                      value={form.identifier}
                      onChange={(event) => updateField("identifier", event.target.value)}
                      placeholder={loginIdentifierMeta.placeholder}
                      autoComplete={loginIdentifierMeta.autoComplete}
                      required
                    />
                  </div>
                </label>

                <label className="login-premium-label">
                  <span>{t.password}</span>
                  <div className="login-premium-field password">
                    <span className="login-premium-field-icon">
                      <FieldLockIcon />
                    </span>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={(event) => updateField("password", event.target.value)}
                      placeholder={t.passwordPlaceholder}
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      className="login-premium-password-toggle"
                      onClick={() => setShowPassword((current) => !current)}
                      aria-label={showPassword ? t.hidePassword : t.showPassword}
                    >
                      {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </div>
                </label>

                {info ? <div className="login-premium-info">{info}</div> : null}
                {error ? <div className="login-premium-error">{error}</div> : null}

                <div className="login-premium-actions">
                  <button type="submit" className="login-premium-submit" disabled={loading}>
                    <span>{loading ? t.loadingLogin : t.signIn}</span>
                  </button>
                  <button
                    type="button"
                    className="login-premium-inline-link login-premium-forgot-link"
                    onClick={() => {
                      setForgotMode(true);
                      setError("");
                      setInfo("");
                    }}
                  >
                    {t.forgotLink}
                  </button>
                </div>
              </form>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
