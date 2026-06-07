import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "../styles/dashboard-modern.css";

const Icons = {
  lock: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>),
  check: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>),
  warning: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>),
};

export default function ForcePasswordChange() {
  const { user, changePassword, logout } = useAuth();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }

    setLoading(true);
    try {
      await changePassword(newPassword);
      // Redirection selon le rôle
      if (user?.role === "student") {
        navigate("/dashboard/etudiant", { replace: true });
      } else if (user?.role === "admin_scolarite") {
        navigate("/dashboard/laureat", { replace: true });
      } else if (user?.role === "super_admin") {
        navigate("/dashboard/staff-administratif", { replace: true });
      } else if (user?.role === "teacher") {
        navigate("/dashboard/enseignant", { replace: true });
      }
    } catch (err) {
      setError(err.message || "Erreur lors du changement de mot de passe");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dm-shell dm-reset" style={{ background: "var(--dm-bg)", minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <div style={{ maxWidth: "400px", width: "100%", padding: "24px" }}>
        <div className="dm-card dm-card-elevated" style={{ textAlign: "center" }}>
          <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "linear-gradient(135deg, #f59e0b, #d97706)", color: "white", display: "grid", placeItems: "center", margin: "0 auto 20px" }}>
            <Icons.warning width={32} height={32} />
          </div>
          <h2 style={{ margin: "0 0 8px", fontSize: "var(--dm-font-xl)" }}>Changement de mot de passe requis</h2>
          <p style={{ color: "var(--dm-text-muted)", fontSize: "var(--dm-font-sm)", marginBottom: "24px" }}>
            Pour des raisons de sécurité, vous devez changer votre mot de passe temporaire avant de continuer.
          </p>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "16px", textAlign: "left" }}>
              <label className="dm-label">Nouveau mot de passe</label>
              <div style={{ position: "relative" }}>
                <Icons.lock width={18} height={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--dm-text-muted)" }} />
                <input
                  type="password"
                  className="dm-input"
                  style={{ paddingLeft: "40px" }}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              <p style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)", marginTop: "4px" }}>Minimum 8 caractères</p>
            </div>

            <div style={{ marginBottom: "20px", textAlign: "left" }}>
              <label className="dm-label">Confirmer le mot de passe</label>
              <div style={{ position: "relative" }}>
                <Icons.lock width={18} height={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--dm-text-muted)" }} />
                <input
                  type="password"
                  className="dm-input"
                  style={{ paddingLeft: "40px" }}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && (
              <div style={{ padding: "12px", borderRadius: "var(--dm-radius)", background: "#fee2e2", color: "#991b1b", fontSize: "var(--dm-font-sm)", marginBottom: "16px" }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="dm-btn dm-btn-primary dm-btn-hover"
              style={{ width: "100%", marginBottom: "12px" }}
              disabled={loading}
            >
              {loading ? "Enregistrement..." : "Changer mon mot de passe"}
            </button>

            <button
              type="button"
              onClick={logout}
              style={{ background: "none", border: "none", color: "var(--dm-text-muted)", fontSize: "var(--dm-font-sm)", cursor: "pointer" }}
            >
              Se déconnecter
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
