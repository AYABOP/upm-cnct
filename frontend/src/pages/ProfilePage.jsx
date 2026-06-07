import { useEffect, useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/dashboard-modern.css";

// Icons
const Icons = {
  user: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>),
  mail: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>),
  briefcase: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>),
  book: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>),
  phone: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>),
  settings: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>),
  lock: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>),
  arrowLeft: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>),
  chevronDown: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>),
  close: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>),
  logout: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>),
  check: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>),
  edit: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>),
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:1337/api/v1";

const api = {
  async request(endpoint, options = {}) {
    const auth = JSON.parse(localStorage.getItem("upm-auth") || "{}");
    const token = auth?.token;
    const response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }), ...options.headers } });
    if (!response.ok) { const error = await response.json().catch(() => ({})); throw new Error(error.message || `HTTP ${response.status}`); }
    return response.json();
  },
  get: (e) => api.request(e, { method: "GET" }),
  put: (e, d) => api.request(e, { method: "PUT", body: JSON.stringify(d) }),
};

const getInitials = (name) => String(name || "U").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
const getRoleLabel = (role) => ({ admin_scolarite: "Laureat", super_admin: "Staff administratif", student: "Étudiant", teacher: "Enseignant" }[role] || role);

const Toast = ({ message, type = "success", onClose }) => { useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]); return <div className={`dm-toast ${type}`}>{message}</div>; };

export default function ProfilePage() {
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({ firstName: "", lastName: "", email: "", phone: "" });
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({ current: "", new: "", confirm: "" });

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        const endpoint = user?.role === "student" ? "/students/me" : "/auth/me";
        const res = await api.get(endpoint);
        const data = res.data || res;
        setProfile(data);
        setFormData({ firstName: data.firstName || "", lastName: data.lastName || "", email: data.email || "", phone: data.phone || "" });
      } catch (e) {
        setToast({ message: e.message || "Erreur de chargement du profil", type: "error" });
      } finally {
        setLoading(false);
      }
    }
    if (token) loadProfile();
  }, [token, user]);

  if (!token) return <Navigate to="/welcome" replace />;

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/auth/profile", formData);
      setProfile({ ...profile, ...formData });
      setEditing(false);
      setToast({ message: "Profil mis à jour avec succès", type: "success" });
    } catch (e) {
      setToast({ message: e.message || "Erreur lors de la mise à jour", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.new !== passwordData.confirm) {
      setToast({ message: "Les mots de passe ne correspondent pas", type: "error" });
      return;
    }
    try {
      await api.put("/auth/password", { currentPassword: passwordData.current, newPassword: passwordData.new });
      setShowPasswordModal(false);
      setPasswordData({ current: "", new: "", confirm: "" });
      setToast({ message: "Mot de passe modifié avec succès", type: "success" });
    } catch (e) {
      setToast({ message: e.message || "Erreur lors du changement de mot de passe", type: "error" });
    }
  };

  const displayName = `${profile?.firstName || user?.firstName || ""} ${profile?.lastName || user?.lastName || ""}`.trim() || user?.username || "Utilisateur";
  const backLink = user?.role === "student" ? "/dashboard/etudiant" : user?.role === "super_admin" ? "/dashboard/staff-administratif" : "/dashboard/laureat";
  const accentColor = "#216BA5";

  return (
    <div className="dm-shell dm-reset" style={{ background: "var(--dm-bg)" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "24px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
          <Link to={backLink} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "40px", height: "40px", borderRadius: "var(--dm-radius)", background: "var(--dm-surface)", color: "var(--dm-text)", textDecoration: "none", boxShadow: "var(--dm-shadow-sm)" }}>
            <Icons.arrowLeft width={20} height={20} />
          </Link>
          <h1 style={{ fontSize: "var(--dm-font-xl)", fontWeight: 600, margin: 0 }}>Mon Profil</h1>
        </div>

        {loading ? (
          <div className="dm-loading">Chargement...</div>
        ) : (
          <>
            {/* Profile Card */}
            <div className="dm-card dm-card-elevated" style={{ marginBottom: "24px", background: `linear-gradient(135deg, ${accentColor}15 0%, var(--dm-surface) 100%)`, border: `1px solid ${accentColor}30` }}>
              <div className="dm-card-body" style={{ display: "flex", alignItems: "center", gap: "20px" }}>
                <div className="dm-avatar xl" style={{ background: accentColor, fontSize: "28px", width: "80px", height: "80px" }}>{getInitials(displayName)}</div>
                <div style={{ flex: 1 }}>
                  <h2 style={{ fontSize: "var(--dm-font-xl)", fontWeight: 600, margin: "0 0 4px" }}>{displayName}</h2>
                  <p style={{ fontSize: "var(--dm-font-sm)", color: "var(--dm-text-secondary)", margin: 0 }}>{getRoleLabel(user?.role)}</p>
                  <p style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)", margin: "4px 0 0" }}>{profile?.email || user?.email}</p>
                </div>
                <button className="dm-btn dm-btn-secondary dm-btn-icon dm-btn-hover" onClick={() => setEditing(!editing)}><Icons.edit width={18} height={18} /></button>
              </div>
            </div>

            {/* Info Sections */}
            <div className="dm-card dm-card-elevated" style={{ marginBottom: "24px" }}>
              <div className="dm-card-header"><h3 className="dm-card-title">Informations personnelles</h3></div>
              <div className="dm-card-body">
                {editing ? (
                  <div className="dm-grid-2">
                    <div className="dm-form-group"><label className="dm-label">Prénom</label><input className="dm-input" value={formData.firstName} onChange={e => setFormData(f => ({ ...f, firstName: e.target.value }))} /></div>
                    <div className="dm-form-group"><label className="dm-label">Nom</label><input className="dm-input" value={formData.lastName} onChange={e => setFormData(f => ({ ...f, lastName: e.target.value }))} /></div>
                    <div className="dm-form-group"><label className="dm-label">Email</label><input className="dm-input" type="email" value={formData.email} onChange={e => setFormData(f => ({ ...f, email: e.target.value }))} /></div>
                    <div className="dm-form-group"><label className="dm-label">Téléphone</label><input className="dm-input" value={formData.phone} onChange={e => setFormData(f => ({ ...f, phone: e.target.value }))} placeholder="+212 6xx xxx xxx" /></div>
                  </div>
                ) : (
                  <div style={{ display: "grid", gap: "16px" }}>
                    <InfoRow icon="user" label="Nom complet" value={displayName} />
                    <InfoRow icon="mail" label="Email" value={profile?.email || user?.email} />
                    <InfoRow icon="phone" label="Téléphone" value={profile?.phone || "Non renseigné"} />
                    <InfoRow icon="briefcase" label="Rôle" value={getRoleLabel(user?.role)} />
                    {user?.role === "student" && <InfoRow icon="book" label="Niveau" value={profile?.niveau || "Non renseigné"} />}
                    {user?.role === "student" && <InfoRow icon="book" label="Filière" value={profile?.filiereLabel || profile?.filiere || "Non renseignée"} />}
                  </div>
                )}
                {editing && (
                  <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
                    <button className="dm-btn dm-btn-secondary" onClick={() => setEditing(false)}>Annuler</button>
                    <button className="dm-btn dm-btn-primary dm-btn-hover" onClick={handleSave} disabled={saving}>{saving ? "Enregistrement..." : "Enregistrer"}</button>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="dm-card dm-card-elevated" style={{ marginBottom: "24px" }}>
              <div className="dm-card-header"><h3 className="dm-card-title">Paramètres</h3></div>
              <div className="dm-card-body" style={{ display: "grid", gap: "12px" }}>
                <button className="dm-settings-btn" onClick={() => setShowPasswordModal(true)}>
                  <div className="dm-settings-icon"><Icons.lock width={20} height={20} /></div>
                  <div style={{ flex: 1, textAlign: "left" }}><div style={{ fontWeight: 500 }}>Changer le mot de passe</div><div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>Mettre à jour votre mot de passe</div></div>
                  <Icons.chevronDown width={16} height={16} style={{ transform: "rotate(-90deg)" }} />
                </button>
              </div>
            </div>

            {/* Logout */}
            <button className="dm-btn dm-btn-danger" style={{ width: "100%" }} onClick={() => { if (logout()) navigate("/welcome", { replace: true }); }}>
              <Icons.logout width={18} height={18} /> Se déconnecter
            </button>
          </>
        )}
      </div>

      {/* Password Modal */}
      {showPasswordModal && (
        <div className="dm-modal-backdrop" onClick={() => setShowPasswordModal(false)}>
          <div className="dm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dm-modal-header"><h3 className="dm-modal-title">Changer le mot de passe</h3><button className="dm-modal-close" onClick={() => setShowPasswordModal(false)}><Icons.close width={20} height={20} /></button></div>
            <div className="dm-modal-body">
              <div className="dm-form-group"><label className="dm-label">Mot de passe actuel</label><input className="dm-input" type="password" value={passwordData.current} onChange={e => setPasswordData(p => ({ ...p, current: e.target.value }))} placeholder="••••••••" /></div>
              <div className="dm-form-group"><label className="dm-label">Nouveau mot de passe</label><input className="dm-input" type="password" value={passwordData.new} onChange={e => setPasswordData(p => ({ ...p, new: e.target.value }))} placeholder="••••••••" /></div>
              <div className="dm-form-group"><label className="dm-label">Confirmer le mot de passe</label><input className="dm-input" type="password" value={passwordData.confirm} onChange={e => setPasswordData(p => ({ ...p, confirm: e.target.value }))} placeholder="••••••••" /></div>
            </div>
            <div className="dm-modal-footer"><button className="dm-btn dm-btn-secondary" onClick={() => setShowPasswordModal(false)}>Annuler</button><button className="dm-btn dm-btn-primary" onClick={handlePasswordChange}>Changer</button></div>
          </div>
        </div>
      )}

      {/* Add styles */}
      <style>{`
        .dm-settings-btn { display: flex; align-items: center; gap: 12px; padding: 16px; border-radius: var(--dm-radius); border: 1px solid var(--dm-border); background: var(--dm-surface); cursor: pointer; transition: all 0.2s ease; }
        .dm-settings-btn:hover { background: var(--dm-surface-hover); border-color: var(--dm-primary); }
        .dm-settings-icon { width: 40px; height: 40px; border-radius: var(--dm-radius); background: var(--dm-primary-light); color: var(--dm-primary); display: grid; place-items: center; }
      `}</style>

      {toast.message && <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "success" })} />}
    </div>
  );
}

const InfoRow = ({ icon, label, value }) => {
  const Icon = Icons[icon] || Icons.user;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 0", borderBottom: "1px solid var(--dm-border)" }}>
      <div style={{ width: "36px", height: "36px", borderRadius: "var(--dm-radius)", background: "var(--dm-surface-hover)", display: "grid", placeItems: "center", color: "var(--dm-text-secondary)" }}>
        <Icon width={18} height={18} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)", marginBottom: "2px" }}>{label}</div>
        <div style={{ fontWeight: 500, color: "var(--dm-text)" }}>{value}</div>
      </div>
    </div>
  );
};
