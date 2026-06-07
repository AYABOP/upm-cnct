import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/dashboard-modern.css";

// Icons
const Icons = {
  dashboard: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" />
    </svg>
  ),
  students: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  teachers: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
      <path d="M12 11v4" /><path d="M9 14h6" />
    </svg>
  ),
  announcements: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 8.5c0 5.5-7 9-7 9s-7-3.5-7-9a7 7 0 0 1 14 0Z" /><circle cx="12" cy="8.5" r="2.5" fill="currentColor" />
    </svg>
  ),
  payments: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  ),
  requests: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  stats: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
  bell: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  ),
  user: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  ),
  logout: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  home: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  search: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  plus: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  edit: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  trash: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  ),
  close: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  menu: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  ),
  chevronDown: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  check: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  settings: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
};

// Utils
const getInitials = (name) => {
  return String(name || "U").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
};

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
};

const formatMoney = (value) => {
  const amount = Number(value || 0);
  return `${amount.toLocaleString("fr-FR")} MAD`;
};

const getStatusTone = (value) => {
  const normalized = String(value || "").toLowerCase();
  if (normalized.includes("retard") || normalized.includes("urgent") || normalized.includes("refus") || normalized.includes("suspend")) return "red";
  if (normalized.includes("attente") || normalized.includes("partiel") || normalized.includes("brouillon") || normalized.includes("normal")) return "orange";
  if (normalized.includes("publ") || normalized.includes("traite") || normalized.includes("inscrit") || normalized.includes("recu") || normalized.includes("jour") || normalized.includes("actif") || normalized.includes("pay")) return "green";
  return "gray";
};

// API Service
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:1337/api/v1";

const api = {
  async request(endpoint, options = {}) {
    const auth = JSON.parse(localStorage.getItem("upm-auth") || "{}");
    const token = auth?.token;
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `HTTP ${response.status}`);
    }
    return response.json();
  },
  get: (endpoint) => api.request(endpoint, { method: "GET" }),
  post: (endpoint, data) => api.request(endpoint, { method: "POST", body: JSON.stringify(data) }),
  put: (endpoint, data) => api.request(endpoint, { method: "PUT", body: JSON.stringify(data) }),
  delete: (endpoint) => api.request(endpoint, { method: "DELETE" }),
};

// Toast Component
const Toast = ({ message, type = "success", onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  return <div className={`dm-toast ${type}`}>{message}</div>;
};

// Badge Component
const Badge = ({ children, tone }) => <span className={`dm-badge ${tone}`}>{children}</span>;

// KPI Card Component
const KpiCard = ({ icon, tone, label, value, hint }) => {
  const Icon = Icons[icon] || Icons.dashboard;
  return (
    <div className="dm-kpi-card" style={{ animation: "fadeInUp 0.5s ease" }}>
      <div className={`dm-kpi-icon ${tone}`}><Icon width={22} height={22} /></div>
      <div className="dm-kpi-content">
        <div className="dm-kpi-label">{label}</div>
        <div className="dm-kpi-value">{value}</div>
        {hint && <div className="dm-kpi-hint">{hint}</div>}
      </div>
    </div>
  );
};

// Modal Component
const Modal = ({ title, children, onClose, onConfirm, confirmText = "Confirmer", cancelText = "Annuler", loading = false }) => (
  <div className="dm-modal-backdrop" onClick={onClose}>
    <div className="dm-modal" onClick={(e) => e.stopPropagation()}>
      <div className="dm-modal-header">
        <h3 className="dm-modal-title">{title}</h3>
        <button className="dm-modal-close" onClick={onClose}><Icons.close width={20} height={20} /></button>
      </div>
      <div className="dm-modal-body">{children}</div>
      <div className="dm-modal-footer">
        <button className="dm-btn dm-btn-secondary" onClick={onClose} disabled={loading}>{cancelText}</button>
        {onConfirm && <button className="dm-btn dm-btn-primary" onClick={onConfirm} disabled={loading}>{loading ? "Chargement..." : confirmText}</button>}
      </div>
    </div>
  </div>
);

// Navigation items
const adminNavItems = [
  { slug: "dashboard", label: "Tableau de bord", icon: "dashboard" },
  { slug: "etudiants", label: "Étudiants", icon: "students" },
  { slug: "enseignants", label: "Enseignants", icon: "teachers" },
  { slug: "annonces", label: "Annonces", icon: "announcements" },
  { slug: "paiements", label: "Paiements", icon: "payments" },
  { slug: "demandes", label: "Demandes", icon: "requests" },
  { slug: "statistiques", label: "Statistiques", icon: "stats" },
];

const getAdminRoute = (slug) => {
  const map = {
    dashboard: "/dashboard/admin",
    etudiants: "/dashboard/admin/etudiants",
    enseignants: "/dashboard/admin/enseignants",
    annonces: "/dashboard/admin/annonces",
    paiements: "/dashboard/admin/paiements",
    demandes: "/dashboard/admin/demandes",
    statistiques: "/dashboard/admin/statistiques",
  };
  return map[slug] || "/dashboard/admin";
};

// ============ VIEWS ============

// Dashboard View with special styling
const DashboardView = ({ data }) => {
  const summary = data.summary || {};
  const recentStudents = [...(data.students || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const pendingRequests = (data.requests || []).filter(r => getStatusTone(r.status) === "orange").slice(0, 4);
  const recentAnnouncements = [...(data.announcements || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);

  return (
    <div className="dm-dashboard-container">
      <div className="dm-hero-section">
        <h1 className="dm-hero-title">Tableau de bord</h1>
        <p className="dm-hero-subtitle">Vue d'ensemble de l'université - Année 2025-2026</p>
      </div>

      <div className="dm-kpi-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        <KpiCard icon="students" tone="blue" label="Étudiants inscrits" value={summary.totalStudents || data.students?.length || 0} hint="Base étudiante active" />
        <KpiCard icon="requests" tone="orange" label="Demandes en attente" value={summary.pendingRequests || pendingRequests.length} hint="À traiter" />
        <KpiCard icon="payments" tone="green" label="Paiements reçus" value={summary.paidCount || (data.payments || []).filter(p => getStatusTone(p.status) === "green").length} hint="Ce mois" />
        <KpiCard icon="announcements" tone="purple" label="Annonces publiées" value={summary.announcementCount || (data.announcements || []).filter(a => getStatusTone(a.status) === "green").length} hint="Actives" />
      </div>

      <div className="dm-grid-2">
        <div className="dm-card dm-card-elevated">
          <div className="dm-card-header"><h3 className="dm-card-title">Étudiants récents</h3></div>
          <div className="dm-card-body">
            <div className="dm-table-wrap">
              <table className="dm-table dm-table-hover">
                <thead><tr><th>Étudiant</th><th>Niveau</th><th>Statut</th></tr></thead>
                <tbody>
                  {recentStudents.map((s, idx) => (
                    <tr key={s.id} style={{ animationDelay: `${idx * 0.05}s` }} className="dm-fade-in-row">
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div className="dm-avatar sm">{getInitials(s.name)}</div>
                          <div>
                            <div style={{ fontWeight: 500 }}>{s.name}</div>
                            <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{s.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>{s.niveau}</td>
                      <td><Badge tone={getStatusTone(s.statut)}>{s.statut}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <div className="dm-card dm-card-elevated" style={{ marginBottom: "20px" }}>
            <div className="dm-card-header"><h3 className="dm-card-title">Demandes en attente</h3></div>
            <div className="dm-card-body">
              {pendingRequests.length ? pendingRequests.map((r, idx) => (
                <div key={r.id} style={{ animationDelay: `${idx * 0.05}s` }} className="dm-fade-in-row dm-request-item">
                  <div className="dm-request-icon"><Icons.requests width={18} height={18} /></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: "var(--dm-font-sm)" }}>{r.title}</div>
                    <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{r.studentName} - {r.date}</div>
                  </div>
                  <Badge tone={getStatusTone(r.priority)}>{r.priority}</Badge>
                </div>
              )) : <div className="dm-empty"><p className="dm-empty-text">Aucune demande en attente</p></div>}
            </div>
          </div>

          <div className="dm-card dm-card-elevated">
            <div className="dm-card-header"><h3 className="dm-card-title">Annonces récentes</h3></div>
            <div className="dm-card-body">
              {recentAnnouncements.map((a, idx) => (
                <div key={a.id} style={{ animationDelay: `${idx * 0.05}s` }} className="dm-fade-in-row dm-request-item">
                  <div className="dm-request-icon" style={{ background: "var(--dm-primary-light)", color: "var(--dm-primary)" }}>
                    <Icons.announcements width={18} height={18} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: "var(--dm-font-sm)" }}>{a.title}</div>
                    <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{a.date} - {a.target}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Students View with working data loading
const StudentsView = ({ students, filters, setFilters, onAdd, loading }) => {
  const levels = Array.from(new Set(students.map(s => s.niveau).filter(Boolean)));
  const statuses = Array.from(new Set(students.map(s => s.statut).filter(Boolean)));
  const poles = Array.from(new Set(students.map(s => s.pole).filter(Boolean)));

  const filtered = students.filter(s => {
    const matchesSearch = !filters.search || s.name?.toLowerCase().includes(filters.search.toLowerCase()) || s.matricule?.toLowerCase().includes(filters.search.toLowerCase());
    const matchesNiveau = !filters.niveau || s.niveau === filters.niveau;
    const matchesStatut = !filters.statut || s.statut === filters.statut;
    const matchesPole = !filters.pole || s.pole === filters.pole;
    return matchesSearch && matchesNiveau && matchesStatut && matchesPole;
  });

  return (
    <div>
      <div className="dm-page-header-compact">
        <div>
          <h1 className="dm-page-title-sm">Gestion des Étudiants</h1>
          <p className="dm-page-subtitle">{students.length} étudiants - Année 2025-2026</p>
        </div>
        <button className="dm-btn dm-btn-primary dm-btn-hover" onClick={onAdd}><Icons.plus width={16} height={16} /> Ajouter</button>
      </div>

      <div className="dm-filters">
        <div className="dm-filter dm-search"><Icons.search width={16} height={16} className="dm-search-icon" /><input className="dm-input" placeholder="Rechercher..." value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} /></div>
        <select className="dm-input dm-filter" value={filters.niveau} onChange={e => setFilters(f => ({ ...f, niveau: e.target.value }))}><option value="">Tous niveaux</option>{levels.map(l => <option key={l} value={l}>{l}</option>)}</select>
        <select className="dm-input dm-filter" value={filters.statut} onChange={e => setFilters(f => ({ ...f, statut: e.target.value }))}><option value="">Tous statuts</option>{statuses.map(s => <option key={s} value={s}>{s}</option>)}</select>
        <select className="dm-input dm-filter" value={filters.pole} onChange={e => setFilters(f => ({ ...f, pole: e.target.value }))}><option value="">Tous pôles</option>{poles.map(p => <option key={p} value={p}>{p}</option>)}</select>
      </div>

      <div className="dm-card dm-card-elevated">
        <div className="dm-card-body">
          {loading ? (
            <div className="dm-loading">Chargement...</div>
          ) : (
            <div className="dm-table-wrap">
              <table className="dm-table dm-table-hover">
                <thead><tr><th>Étudiant</th><th>Matricule</th><th>Niveau</th><th>Pôle</th><th>Statut</th><th>Paiement</th></tr></thead>
                <tbody>
                  {filtered.map((s, idx) => (
                    <tr key={s.id} style={{ animationDelay: `${idx * 0.03}s` }} className="dm-fade-in-row">
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div className="dm-avatar sm">{getInitials(s.name)}</div>
                          <div><div style={{ fontWeight: 500 }}>{s.name}</div><div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{s.email}</div></div>
                        </div>
                      </td>
                      <td>{s.matricule}</td>
                      <td>{s.niveau}</td>
                      <td><span className="dm-tag">{s.pole}</span></td>
                      <td><Badge tone={getStatusTone(s.statut)}>{s.statut}</Badge></td>
                      <td><Badge tone={getStatusTone(s.paymentStatus)}>{s.paymentStatus}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Add Student View with correct API call
const AddStudentView = ({ onSave, onCancel }) => {
  const [draft, setDraft] = useState({ nom: "", email: "", matricule: "", niveau: "", filiere: "", pole: "", statut: "Inscrit", paiement: "A jour" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");
    if (!draft.nom.trim() || !draft.email.trim() || !draft.matricule.trim()) {
      setError("Nom, email et matricule sont requis");
      return;
    }
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(draft.email)) {
      setError("Email invalide");
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
    } catch (e) {
      setError(e.message || "Erreur lors de l'ajout");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="dm-page-header-compact">
        <div><h1 className="dm-page-title-sm">Ajouter un Étudiant</h1><p className="dm-page-subtitle">Création d'un nouveau dossier étudiant</p></div>
      </div>

      <div className="dm-card dm-card-elevated" style={{ maxWidth: "800px" }}>
        <div className="dm-card-body">
          {error && <div className="dm-alert dm-alert-error" style={{ marginBottom: "16px" }}>{error}</div>}
          <div className="dm-grid-2">
            <div className="dm-form-group">
              <label className="dm-label">Nom complet *</label>
              <input className="dm-input" value={draft.nom} onChange={e => setDraft(d => ({ ...d, nom: e.target.value }))} placeholder="Nom et prénom" />
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Email *</label>
              <input className="dm-input" type="email" value={draft.email} onChange={e => setDraft(d => ({ ...d, email: e.target.value }))} placeholder="email@upm.ac.ma" />
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Matricule *</label>
              <input className="dm-input" value={draft.matricule} onChange={e => setDraft(d => ({ ...d, matricule: e.target.value }))} placeholder="L3I-2026-0001" />
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Niveau</label>
              <input className="dm-input" value={draft.niveau} onChange={e => setDraft(d => ({ ...d, niveau: e.target.value }))} placeholder="L1, L2, M1..." />
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Filière</label>
              <input className="dm-input" value={draft.filiere} onChange={e => setDraft(d => ({ ...d, filiere: e.target.value }))} placeholder="Informatique" />
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Pôle</label>
              <input className="dm-input" value={draft.pole} onChange={e => setDraft(d => ({ ...d, pole: e.target.value }))} placeholder="Ingénierie" />
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Statut</label>
              <select className="dm-input" value={draft.statut} onChange={e => setDraft(d => ({ ...d, statut: e.target.value }))}>
                <option>Inscrit</option><option>En attente</option><option>Suspendu</option>
              </select>
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Paiement</label>
              <select className="dm-input" value={draft.paiement} onChange={e => setDraft(d => ({ ...d, paiement: e.target.value }))}>
                <option>A jour</option><option>Partiel</option><option>En retard</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
            <button className="dm-btn dm-btn-secondary dm-btn-hover" onClick={onCancel}>Annuler</button>
            <button className="dm-btn dm-btn-primary dm-btn-hover" onClick={handleSubmit} disabled={saving}>{saving ? "Enregistrement..." : "Ajouter l'étudiant"}</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Teachers View
const TeachersView = ({ teachers, filters, setFilters, onAdd, onEdit, onDelete, loading }) => {
  const departments = Array.from(new Set(teachers.map(t => t.departement).filter(Boolean)));
  const statuses = Array.from(new Set(teachers.map(t => t.statut).filter(Boolean)));

  const filtered = teachers.filter(t => {
    const matchesSearch = !filters.search || t.name?.toLowerCase().includes(filters.search.toLowerCase()) || t.email?.toLowerCase().includes(filters.search.toLowerCase());
    const matchesDept = !filters.departement || t.departement === filters.departement;
    const matchesStatus = !filters.statut || t.statut === filters.statut;
    return matchesSearch && matchesDept && matchesStatus;
  });

  return (
    <div>
      <div className="dm-page-header-compact">
        <div><h1 className="dm-page-title-sm">Gestion des Enseignants</h1><p className="dm-page-subtitle">{teachers.length} enseignants</p></div>
        <button className="dm-btn dm-btn-primary dm-btn-hover" onClick={onAdd}><Icons.plus width={16} height={16} /> Ajouter</button>
      </div>

      <div className="dm-filters">
        <div className="dm-filter dm-search"><Icons.search width={16} height={16} className="dm-search-icon" /><input className="dm-input" placeholder="Rechercher..." value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} /></div>
        <select className="dm-input dm-filter" value={filters.departement} onChange={e => setFilters(f => ({ ...f, departement: e.target.value }))}><option value="">Tous départements</option>{departments.map(d => <option key={d} value={d}>{d}</option>)}</select>
        <select className="dm-input dm-filter" value={filters.statut} onChange={e => setFilters(f => ({ ...f, statut: e.target.value }))}><option value="">Tous statuts</option>{statuses.map(s => <option key={s} value={s}>{s}</option>)}</select>
      </div>

      <div className="dm-card dm-card-elevated">
        <div className="dm-card-body">
          {loading ? (
            <div className="dm-loading">Chargement...</div>
          ) : (
            <div className="dm-table-wrap">
              <table className="dm-table dm-table-hover">
                <thead><tr><th>Nom</th><th>Email</th><th>Département</th><th>Spécialité</th><th>Grade</th><th>Statut</th><th>Actions</th></tr></thead>
                <tbody>
                  {filtered.map((t, idx) => (
                    <tr key={t.id} style={{ animationDelay: `${idx * 0.03}s` }} className="dm-fade-in-row">
                      <td><div style={{ display: "flex", alignItems: "center", gap: "10px" }}><div className="dm-avatar sm">{getInitials(t.name)}</div><span style={{ fontWeight: 500 }}>{t.name}</span></div></td>
                      <td>{t.email}</td>
                      <td>{t.departement}</td>
                      <td>{t.specialite}</td>
                      <td>{t.grade}</td>
                      <td><Badge tone={getStatusTone(t.statut)}>{t.statut}</Badge></td>
                      <td>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button className="dm-btn dm-btn-sm dm-btn-secondary dm-btn-icon dm-btn-hover" onClick={() => onEdit(t)}><Icons.edit width={16} height={16} /></button>
                          <button className="dm-btn dm-btn-sm dm-btn-secondary dm-btn-icon dm-btn-hover dm-btn-danger" onClick={() => onDelete(t)}><Icons.trash width={16} height={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Add Teacher View with correct API
const AddTeacherView = ({ onSave, onCancel, editing }) => {
  const [draft, setDraft] = useState(editing || { nom: "", email: "", telephone: "", departement: "", specialite: "", grade: "", statut: "Actif" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editing) setDraft(editing);
  }, [editing]);

  const handleSubmit = async () => {
    setError("");
    if (!draft.nom.trim() || !draft.email.trim()) {
      setError("Nom et email sont requis");
      return;
    }
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(draft.email)) {
      setError("Email invalide");
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
    } catch (e) {
      setError(e.message || "Erreur");
    } finally {
      setSaving(false);
    }
  };

  const departments = ["Informatique", "Management", "Médecine", "Architecture", "Hôtellerie", "Pharmacie"];
  const grades = ["Professeur", "Docteur", "Assistant", "Maître de conférences"];

  return (
    <div>
      <div className="dm-page-header-compact">
        <div><h1 className="dm-page-title-sm">{editing ? "Modifier" : "Ajouter"} un Enseignant</h1><p className="dm-page-subtitle">{editing ? "Modification" : "Création"} d'un compte enseignant</p></div>
      </div>

      <div className="dm-card dm-card-elevated" style={{ maxWidth: "800px" }}>
        <div className="dm-card-body">
          {error && <div className="dm-alert dm-alert-error" style={{ marginBottom: "16px" }}>{error}</div>}
          <div className="dm-grid-2">
            <div className="dm-form-group">
              <label className="dm-label">Nom complet *</label>
              <input className="dm-input" value={draft.nom} onChange={e => setDraft(d => ({ ...d, nom: e.target.value }))} placeholder="Nom et prénom" />
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Email *</label>
              <input className="dm-input" type="email" value={draft.email} onChange={e => setDraft(d => ({ ...d, email: e.target.value }))} placeholder="email@upm.ac.ma" />
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Téléphone</label>
              <input className="dm-input" value={draft.telephone} onChange={e => setDraft(d => ({ ...d, telephone: e.target.value }))} placeholder="+212 6xx xxx xxx" />
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Département</label>
              <select className="dm-input" value={draft.departement} onChange={e => setDraft(d => ({ ...d, departement: e.target.value }))}>
                <option value="">Sélectionner</option>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Spécialité</label>
              <input className="dm-input" value={draft.specialite} onChange={e => setDraft(d => ({ ...d, specialite: e.target.value }))} placeholder="Spécialité" />
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Grade</label>
              <select className="dm-input" value={draft.grade} onChange={e => setDraft(d => ({ ...d, grade: e.target.value }))}>
                <option value="">Sélectionner</option>
                {grades.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Statut</label>
              <select className="dm-input" value={draft.statut} onChange={e => setDraft(d => ({ ...d, statut: e.target.value }))}>
                <option>Actif</option><option>Inactif</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
            <button className="dm-btn dm-btn-secondary dm-btn-hover" onClick={onCancel}>Annuler</button>
            <button className="dm-btn dm-btn-primary dm-btn-hover" onClick={handleSubmit} disabled={saving}>{saving ? "Enregistrement..." : editing ? "Mettre à jour" : "Ajouter"}</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Announcements View with add functionality
const AnnouncementsView = ({ announcements, onAdd, onToggle, loading }) => {
  const [showModal, setShowModal] = useState(false);
  const [newAnn, setNewAnn] = useState({ titre: "", description: "", target: "Tous", priority: "normale", status: "brouillon" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    setError("");
    if (!newAnn.titre.trim() || !newAnn.description.trim()) {
      setError("Titre et description sont requis");
      return;
    }
    setSaving(true);
    try {
      await onAdd(newAnn);
      setShowModal(false);
      setNewAnn({ titre: "", description: "", target: "Tous", priority: "normale", status: "brouillon" });
    } catch (e) {
      setError(e.message || "Erreur");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="dm-page-header-compact">
        <div><h1 className="dm-page-title-sm">Annonces</h1><p className="dm-page-subtitle">{announcements.filter(a => getStatusTone(a.status) === "green").length} publiées</p></div>
        <button className="dm-btn dm-btn-primary dm-btn-hover" onClick={() => setShowModal(true)}><Icons.plus width={16} height={16} /> Nouvelle</button>
      </div>

      {loading ? (
        <div className="dm-loading">Chargement...</div>
      ) : (
        <div style={{ display: "grid", gap: "16px" }}>
          {announcements.map((a, idx) => (
            <div key={a.id} style={{ animationDelay: `${idx * 0.05}s` }} className="dm-fade-in-row dm-card dm-card-elevated">
              <div className="dm-card-body">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                      <Badge tone={getStatusTone(a.priority)}>{a.priority}</Badge>
                      <Badge tone={getStatusTone(a.status)}>{a.status}</Badge>
                    </div>
                    <h3 style={{ fontSize: "var(--dm-font-md)", fontWeight: 600, margin: "0 0 8px" }}>{a.title}</h3>
                    <p style={{ fontSize: "var(--dm-font-sm)", color: "var(--dm-text-secondary)", margin: "0 0 12px" }}>{a.content}</p>
                    <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>Par {a.author} - {a.date} - Destinataires: {a.target}</div>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button className="dm-btn dm-btn-sm dm-btn-secondary dm-btn-hover" onClick={() => onToggle(a)}>{getStatusTone(a.status) === "green" ? "Dépublier" : "Publier"}</button>
                    <button className="dm-btn dm-btn-sm dm-btn-secondary dm-btn-icon dm-btn-hover"><Icons.edit width={16} height={16} /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title="Nouvelle Annonce" onClose={() => setShowModal(false)} onConfirm={handleSave} confirmText="Publier" loading={saving}>
          {error && <div className="dm-alert dm-alert-error" style={{ marginBottom: "16px" }}>{error}</div>}
          <div className="dm-form-group">
            <label className="dm-label">Titre *</label>
            <input className="dm-input" value={newAnn.titre} onChange={e => setNewAnn(n => ({ ...n, titre: e.target.value }))} placeholder="Titre de l'annonce" />
          </div>
          <div className="dm-form-group">
            <label className="dm-label">Description *</label>
            <textarea className="dm-input" rows={4} value={newAnn.description} onChange={e => setNewAnn(n => ({ ...n, description: e.target.value }))} placeholder="Contenu de l'annonce" />
          </div>
          <div className="dm-grid-2">
            <div className="dm-form-group">
              <label className="dm-label">Destinataires</label>
              <select className="dm-input" value={newAnn.target} onChange={e => setNewAnn(n => ({ ...n, target: e.target.value }))}>
                <option value="Tous">Tous</option>
                <option value="Étudiants">Étudiants</option>
                <option value="Enseignants">Enseignants</option>
              </select>
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Priorité</label>
              <select className="dm-input" value={newAnn.priority} onChange={e => setNewAnn(n => ({ ...n, priority: e.target.value }))}>
                <option value="normale">Normale</option>
                <option value="haute">Haute</option>
                <option value="urgente">Urgente</option>
              </select>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// Continue with other views and main component...
