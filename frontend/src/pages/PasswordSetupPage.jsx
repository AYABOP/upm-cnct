import { useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import UpmLogo from "../components/UpmLogo";
import heroCampus from "../assets/hero-campus.png";
import "./PasswordSetupPage.css";

function isStrongPassword(value) {
  return String(value).length >= 8 && /[A-Z]/.test(value) && /\d/.test(value);
}

function getHomeRoute(role) {
  if (role === "teacher") return "/espace/enseignant";
  if (role === "student") return "/espace/etudiant";
  if (role === "super_admin") return "/dashboard/staff-administratif";
  return "/dashboard/laureat";
}

export default function PasswordSetupPage({ mode = "change" }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { token, user, loading, changePassword, activateAccount, requestPasswordReset, resetPassword } = useAuth();
  const [form, setForm] = useState({ email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const actionToken = searchParams.get("token") || "";
  const isRecoverMode = mode === "recover";
  const isRecoverResetMode = isRecoverMode && Boolean(actionToken);

  if (mode === "change" && !token) {
    return <Navigate to="/welcome" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (isRecoverMode && !isRecoverResetMode) {
      if (!form.email.trim()) {
        setError("Veuillez saisir votre email.");
        return;
      }

      try {
        const result = await requestPasswordReset({ credential: form.email.trim() });
        setSuccess(result?.devResetUrl
          ? `Lien de test local: ${result.devResetUrl}`
          : "Si ce compte existe, un email de reinitialisation a ete envoye.");
      } catch (err) {
        setError(err.message || "Impossible d'envoyer l'email de reinitialisation.");
      }
      return;
    }

    if (!isStrongPassword(form.password)) {
      setError("Le mot de passe doit contenir au moins 8 caracteres, une majuscule et un chiffre.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      if (mode === "activate") {
        const result = await activateAccount({ token: actionToken, password: form.password });
        setSuccess("Compte active avec succes.");
        navigate(getHomeRoute(result?.user?.role), { replace: true });
        return;
      }

      if (isRecoverResetMode) {
        const result = await resetPassword({ token: actionToken, password: form.password });
        setSuccess("Mot de passe reinitialise avec succes.");
        navigate(getHomeRoute(result?.user?.role), { replace: true });
        return;
      }

      await changePassword(form.password);
      setSuccess("Mot de passe mis a jour.");
      navigate(getHomeRoute(user?.role), { replace: true });
    } catch (err) {
      setError(err.message || "Impossible de mettre a jour le mot de passe.");
    }
  }

  const title = isRecoverMode
    ? isRecoverResetMode
      ? "Reinitialiser le mot de passe"
      : "Mot de passe oublie"
    : mode === "activate"
      ? "Activer le compte"
      : "Changer le mot de passe";

  const intro = isRecoverMode && !isRecoverResetMode
    ? "Saisissez votre email pour recevoir un lien de reinitialisation."
    : "Definissez un mot de passe securise pour continuer.";

  const heroTitle = isRecoverMode && !isRecoverResetMode
    ? "Recuperer l'acces"
    : isRecoverResetMode
      ? "Reinitialiser le mot de passe"
      : mode === "activate"
        ? "Activer votre compte"
        : "Mettre a jour votre mot de passe";

  return (
    <div className="reset-auth-page">
      <div className="reset-auth-shell">
        <section className="reset-auth-hero">
          <img src={heroCampus} alt="Campus UPM Marrakech" className="reset-auth-hero-bg" />
          <div className="reset-auth-hero-overlay" />

          <div className="reset-auth-hero-content">
            <div className="reset-auth-brand">
              <UpmLogo />
            </div>

            <div className="reset-auth-copy">
              <h1>
                <span>Portail</span>
                <strong>Universitaire</strong>
              </h1>
              <h2>{heroTitle}</h2>
              <p>{intro}</p>
            </div>

            <div className="reset-auth-stats">
              <article>
                <strong>Securise</strong>
                <span>Mot de passe fort requis</span>
              </article>
              <article>
                <strong>30 min</strong>
                <span>Lien de reinitialisation temporaire</span>
              </article>
            </div>
          </div>
        </section>

        <section className="reset-auth-panel">
          <div className="reset-auth-card">
            <div className="reset-auth-head">
              <h2>{title}</h2>
              <p>{intro}</p>
            </div>

            <form className="reset-auth-form" onSubmit={handleSubmit}>
              {isRecoverMode && !isRecoverResetMode ? (
                <label>
                  <span>Email</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                    placeholder="votre@email.com"
                    autoComplete="email"
                  />
                </label>
              ) : (
                <>
                  <label>
                    <span>Nouveau mot de passe</span>
                    <input
                      type="password"
                      value={form.password}
                      onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                      placeholder="Minimum 8 caracteres"
                      autoComplete="new-password"
                    />
                  </label>

                  <label>
                    <span>Confirmer le mot de passe</span>
                    <input
                      type="password"
                      value={form.confirmPassword}
                      onChange={(event) => setForm((current) => ({ ...current, confirmPassword: event.target.value }))}
                      placeholder="Retapez votre mot de passe"
                      autoComplete="new-password"
                    />
                  </label>
                </>
              )}

              {error ? <div className="reset-auth-error">{error}</div> : null}
              {success ? <div className="reset-auth-info">{success}</div> : null}

              <div className="reset-auth-actions">
                <button className="reset-auth-submit" type="submit" disabled={loading}>
                  {loading ? "Validation..." : isRecoverMode && !isRecoverResetMode ? "Envoyer le lien" : "Valider"}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
