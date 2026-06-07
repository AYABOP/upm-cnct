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
  message: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  calendar: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  book: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  fileText: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  upload: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
};

// Utils
const getInitials = (name) => {
  return String(name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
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

// Navigation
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

// Components
const Toast = ({ message, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  return <div className="dm-toast">{message}</div>;
};

const KpiCard = ({ icon, tone, label, value, hint }) => {
  const Icon = Icons[icon] || Icons.dashboard;
  return (
    <div className="dm-kpi-card">
      <div className={`dm-kpi-icon ${tone}`}><Icon width={22} height={22} /></div>
      <div className="dm-kpi-content">
        <div className="dm-kpi-label">{label}</div>
        <div className="dm-kpi-value">{value}</div>
        {hint && <div className="dm-kpi-hint">{hint}</div>}
      </div>
    </div>
  );
};

const Badge = ({ children, tone }) => <span className={`dm-badge ${tone}`}>{children}</span>;

// Views
const DashboardView = ({ data }) => {
  const summary = data.summary || {};
  const recentStudents = [...(data.students || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const pendingRequests = (data.requests || []).filter(r => getStatusTone(r.status) === "orange").slice(0, 4);
  const recentAnnouncements = [...(data.announcements || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);

  return (
    <div>
      <div className="dm-kpi-grid">
        <KpiCard icon="students" tone="blue" label="Étudiants inscrits" value={summary.totalStudents || data.students?.length || 0} hint="Base étudiante active" />
        <KpiCard icon="requests" tone="orange" label="Demandes en attente" value={summary.pendingRequests || pendingRequests.length} hint="À traiter" />
        <KpiCard icon="payments" tone="green" label="Paiements reçus" value={summary.paidCount || (data.payments || []).filter(p => getStatusTone(p.status) === "green").length} hint="Ce mois" />
        <KpiCard icon="announcements" tone="purple" label="Annonces publiées" value={summary.announcementCount || (data.announcements || []).filter(a => getStatusTone(a.status) === "green").length} hint="Actives" />
      </div>

      <div className="dm-grid-2">
        <div className="dm-card">
          <div className="dm-card-header"><h3 className="dm-card-title">Étudiants récents</h3></div>
          <div className="dm-card-body">
            <div className="dm-table-wrap">
              <table className="dm-table">
                <thead><tr><th>Étudiant</th><th>Niveau</th><th>Statut</th><th>Paiement</th></tr></thead>
                <tbody>
                  {recentStudents.map(s => (
                    <tr key={s.id}>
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
                      <td><Badge tone={getStatusTone(s.paymentStatus)}>{s.paymentStatus}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <div className="dm-card" style={{ marginBottom: "20px" }}>
            <div className="dm-card-header"><h3 className="dm-card-title">Demandes en attente</h3></div>
            <div className="dm-card-body">
              {pendingRequests.length ? pendingRequests.map(r => (
                <div key={r.id} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 0", borderBottom: "1px solid var(--dm-border)" }}>
                  <div style={{ padding: "10px", borderRadius: "var(--dm-radius)", background: "var(--dm-warning-light)", color: "var(--dm-warning)" }}>
                    <Icons.requests width={18} height={18} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: "var(--dm-font-sm)" }}>{r.title}</div>
                    <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{r.studentName} - {r.date}</div>
                  </div>
                  <Badge tone={getStatusTone(r.priority)}>{r.priority}</Badge>
                </div>
              )) : <div className="dm-empty"><p className="dm-empty-text">Aucune demande en attente</p></div>}
            </div>
          </div>

          <div className="dm-card">
            <div className="dm-card-header"><h3 className="dm-card-title">Annonces récentes</h3></div>
            <div className="dm-card-body">
              {recentAnnouncements.map(a => (
                <div key={a.id} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 0", borderBottom: "1px solid var(--dm-border)" }}>
                  <div style={{ padding: "10px", borderRadius: "var(--dm-radius)", background: "var(--dm-primary-light)", color: "var(--dm-primary)" }}>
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

const StudentsView = ({ students, filters, setFilters, onAdd }) => {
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
      <div className="dm-page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="dm-page-title">Gestion des Étudiants</h1>
          <p className="dm-page-subtitle">{students.length} étudiants - Année 2025-2026</p>
        </div>
        <button className="dm-btn dm-btn-primary" onClick={onAdd}><Icons.plus width={16} height={16} /> Ajouter</button>
      </div>

      <div className="dm-filters">
        <div className="dm-filter dm-search"><Icons.search width={16} height={16} className="dm-search-icon" /><input className="dm-input" placeholder="Rechercher..." value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} /></div>
        <select className="dm-input dm-filter" value={filters.niveau} onChange={e => setFilters(f => ({ ...f, niveau: e.target.value }))}><option value="">Tous niveaux</option>{levels.map(l => <option key={l} value={l}>{l}</option>)}</select>
        <select className="dm-input dm-filter" value={filters.statut} onChange={e => setFilters(f => ({ ...f, statut: e.target.value }))}><option value="">Tous statuts</option>{statuses.map(s => <option key={s} value={s}>{s}</option>)}</select>
        <select className="dm-input dm-filter" value={filters.pole} onChange={e => setFilters(f => ({ ...f, pole: e.target.value }))}><option value="">Tous pôles</option>{poles.map(p => <option key={p} value={p}>{p}</option>)}</select>
      </div>

      <div className="dm-card">
        <div className="dm-card-body">
          <div className="dm-table-wrap">
            <table className="dm-table">
              <thead><tr><th>Étudiant</th><th>Matricule</th><th>Niveau</th><th>Pôle</th><th>Statut</th><th>Paiement</th></tr></thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div className="dm-avatar sm">{getInitials(s.name)}</div>
                        <div><div style={{ fontWeight: 500 }}>{s.name}</div><div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{s.email}</div></div>
                      </div>
                    </td>
                    <td>{s.matricule}</td>
                    <td>{s.niveau}</td>
                    <td><span style={{ padding: "4px 10px", borderRadius: "var(--dm-radius-full)", background: "var(--dm-surface-hover)", fontSize: "var(--dm-font-xs)" }}>{s.pole}</span></td>
                    <td><Badge tone={getStatusTone(s.statut)}>{s.statut}</Badge></td>
                    <td><Badge tone={getStatusTone(s.paymentStatus)}>{s.paymentStatus}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const AddStudentView = ({ onSave, onCancel }) => {
  const [draft, setDraft] = useState({ nom: "", email: "", matricule: "", niveau: "", filiere: "", pole: "", statut: "Inscrit", paiement: "À jour" });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!draft.nom.trim() || !draft.email.trim() || !draft.matricule.trim()) {
      alert("Nom, email et matricule sont requis");
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="dm-page-header">
        <h1 className="dm-page-title">Ajouter un Étudiant</h1>
        <p className="dm-page-subtitle">Création d'un nouveau dossier étudiant</p>
      </div>

      <div className="dm-card" style={{ maxWidth: "800px" }}>
        <div className="dm-card-body">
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
                <option>À jour</option><option>Partiel</option><option>En retard</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
            <button className="dm-btn dm-btn-secondary" onClick={onCancel}>Annuler</button>
            <button className="dm-btn dm-btn-primary" onClick={handleSubmit} disabled={saving}>{saving ? "Enregistrement..." : "Ajouter l'étudiant"}</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const TeachersView = ({ teachers, filters, setFilters, onAdd, onEdit, onDelete }) => {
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
      <div className="dm-page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="dm-page-title">Gestion des Enseignants</h1>
          <p className="dm-page-subtitle">{teachers.length} enseignants</p>
        </div>
        <button className="dm-btn dm-btn-primary" onClick={onAdd}><Icons.plus width={16} height={16} /> Ajouter</button>
      </div>

      <div className="dm-filters">
        <div className="dm-filter dm-search"><Icons.search width={16} height={16} className="dm-search-icon" /><input className="dm-input" placeholder="Rechercher..." value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} /></div>
        <select className="dm-input dm-filter" value={filters.departement} onChange={e => setFilters(f => ({ ...f, departement: e.target.value }))}><option value="">Tous départements</option>{departments.map(d => <option key={d} value={d}>{d}</option>)}</select>
        <select className="dm-input dm-filter" value={filters.statut} onChange={e => setFilters(f => ({ ...f, statut: e.target.value }))}><option value="">Tous statuts</option>{statuses.map(s => <option key={s} value={s}>{s}</option>)}</select>
      </div>

      <div className="dm-card">
        <div className="dm-card-body">
          <div className="dm-table-wrap">
            <table className="dm-table">
              <thead><tr><th>Nom</th><th>Email</th><th>Département</th><th>Spécialité</th><th>Grade</th><th>Statut</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t.id}>
                    <td><div style={{ display: "flex", alignItems: "center", gap: "10px" }}><div className="dm-avatar sm">{getInitials(t.name)}</div><span style={{ fontWeight: 500 }}>{t.name}</span></div></td>
                    <td>{t.email}</td>
                    <td>{t.departement}</td>
                    <td>{t.specialite}</td>
                    <td>{t.grade}</td>
                    <td><Badge tone={getStatusTone(t.statut)}>{t.statut}</Badge></td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button className="dm-btn dm-btn-sm dm-btn-secondary dm-btn-icon" onClick={() => onEdit(t)}><Icons.edit width={16} height={16} /></button>
                        <button className="dm-btn dm-btn-sm dm-btn-secondary dm-btn-icon" style={{ color: "var(--dm-danger)" }} onClick={() => onDelete(t)}><Icons.trash width={16} height={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const AddTeacherView = ({ onSave, onCancel, editing }) => {
  const [draft, setDraft] = useState(editing || { nom: "", email: "", telephone: "", departement: "", specialite: "", grade: "", statut: "Actif" });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!draft.nom.trim() || !draft.email.trim()) {
      alert("Nom et email sont requis");
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
    } finally {
      setSaving(false);
    }
  };

  const departments = ["Informatique", "Management", "Médecine", "Architecture", "Hôtellerie", "Pharmacie"];
  const grades = ["Professeur", "Docteur", "Assistant", "Maître de conférences"];

  return (
    <div>
      <div className="dm-page-header">
        <h1 className="dm-page-title">{editing ? "Modifier" : "Ajouter"} un Enseignant</h1>
        <p className="dm-page-subtitle">{editing ? "Modification" : "Création"} d'un compte enseignant</p>
      </div>

      <div className="dm-card" style={{ maxWidth: "800px" }}>
        <div className="dm-card-body">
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
            <button className="dm-btn dm-btn-secondary" onClick={onCancel}>Annuler</button>
            <button className="dm-btn dm-btn-primary" onClick={handleSubmit} disabled={saving}>{saving ? "Enregistrement..." : editing ? "Mettre à jour" : "Ajouter"}</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AnnouncementsView = ({ announcements, onAdd, onToggle }) => {
  return (
    <div>
      <div className="dm-page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="dm-page-title">Annonces</h1>
          <p className="dm-page-subtitle">{announcements.filter(a => getStatusTone(a.status) === "green").length} publiées</p>
        </div>
        <button className="dm-btn dm-btn-primary" onClick={onAdd}><Icons.plus width={16} height={16} /> Nouvelle</button>
      </div>

      <div style={{ display: "grid", gap: "16px" }}>
        {announcements.map(a => (
          <div key={a.id} className="dm-card">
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
                  <button className="dm-btn dm-btn-sm dm-btn-secondary" onClick={() => onToggle(a)}>{getStatusTone(a.status) === "green" ? "Dépublier" : "Publier"}</button>
                  <button className="dm-btn dm-btn-sm dm-btn-secondary dm-btn-icon"><Icons.edit width={16} height={16} /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const PaymentsView = ({ payments, filters, setFilters }) => {
  const totalReceived = payments.filter(p => getStatusTone(p.status) === "green").reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const totalLate = payments.filter(p => getStatusTone(p.status) === "red").reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const statuses = Array.from(new Set(payments.map(p => p.status).filter(Boolean)));

  const filtered = payments.filter(p => {
    const matchesSearch = !filters.search || p.studentName?.toLowerCase().includes(filters.search.toLowerCase()) || p.reference?.toLowerCase().includes(filters.search.toLowerCase());
    const matchesStatus = !filters.status || p.status === filters.status;
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <div className="dm-page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="dm-page-title">Gestion des Paiements</h1>
          <p className="dm-page-subtitle">Suivi financier - Année 2025-2026</p>
        </div>
        <button className="dm-btn dm-btn-secondary"><Icons.fileText width={16} height={16} /> Exporter</button>
      </div>

      <div className="dm-kpi-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        <KpiCard icon="payments" tone="green" label="Encaissements" value={formatMoney(totalReceived)} hint="Versements confirmés" />
        <KpiCard icon="payments" tone="red" label="Retards" value={formatMoney(totalLate)} hint="Relances prioritaires" />
        <KpiCard icon="stats" tone="blue" label="Taux recouvrement" value={`${payments.length ? Math.round((payments.filter(p => getStatusTone(p.status) === "green").length / payments.length) * 100) : 0}%`} hint="Base calculée" />
        <KpiCard icon="students" tone="orange" label="En retard" value={payments.filter(p => getStatusTone(p.status) === "red").length} hint="Actions à suivre" />
      </div>

      <div className="dm-filters">
        <div className="dm-filter dm-search"><Icons.search width={16} height={16} className="dm-search-icon" /><input className="dm-input" placeholder="Rechercher..." value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} /></div>
        <select className="dm-input dm-filter" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}><option value="">Tous statuts</option>{statuses.map(s => <option key={s} value={s}>{s}</option>)}</select>
      </div>

      <div className="dm-card">
        <div className="dm-card-body">
          <div className="dm-table-wrap">
            <table className="dm-table">
              <thead><tr><th>Référence</th><th>Étudiant</th><th>Tranche</th><th>Montant</th><th>Date</th><th>Statut</th></tr></thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td>{p.reference}</td>
                    <td><div style={{ fontWeight: 500 }}>{p.studentName}</div><div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{p.matricule}</div></td>
                    <td>{p.tranche}</td>
                    <td><strong>{p.amountLabel}</strong></td>
                    <td>{p.date}</td>
                    <td><Badge tone={getStatusTone(p.status)}>{p.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const RequestsView = ({ requests, onTreat }) => {
  const [tab, setTab] = useState("Tous");
  const tabs = ["Tous", "En attente", "Traitées", "Refusées"];
  const filtered = tab === "Tous" ? requests : requests.filter(r => r.status?.toLowerCase().includes(tab.toLowerCase()));

  return (
    <div>
      <div className="dm-page-header">
        <h1 className="dm-page-title">Demandes Étudiantes</h1>
        <p className="dm-page-subtitle">{(requests || []).filter(r => getStatusTone(r.status) === "orange").length} en attente</p>
      </div>

      <div className="dm-tabs">
        {tabs.map(t => <button key={t} className={`dm-tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      <div style={{ display: "grid", gap: "16px" }}>
        {filtered.map(r => (
          <div key={r.id} className="dm-card">
            <div className="dm-card-body">
              <div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
                <div style={{ padding: "12px", borderRadius: "var(--dm-radius)", background: "var(--dm-primary-light)", color: "var(--dm-primary)" }}>
                  <Icons.requests width={20} height={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                    <Badge tone={getStatusTone(r.type)}>{r.type}</Badge>
                    <Badge tone={getStatusTone(r.priority)}>{r.priority}</Badge>
                  </div>
                  <div style={{ fontWeight: 600, marginBottom: "4px" }}>{r.studentName}</div>
                  <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)", marginBottom: "8px" }}>{r.matricule} - {r.date}</div>
                  <p style={{ fontSize: "var(--dm-font-sm)", color: "var(--dm-text-secondary)", margin: 0 }}>{r.description}</p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-end" }}>
                  <Badge tone={getStatusTone(r.status)}>{r.status}</Badge>
                  {getStatusTone(r.status) === "orange" && <button className="dm-btn dm-btn-sm dm-btn-primary" onClick={() => onTreat(r)}>Traiter</button>}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const StatisticsView = ({ data }) => {
  const students = data.students || [];
  const payments = data.payments || [];
  const byPole = students.reduce((acc, s) => { acc[s.pole] = (acc[s.pole] || 0) + 1; return acc; }, {});
  const byYear = students.reduce((acc, s) => { const y = new Date(s.createdAt || Date.now()).getFullYear(); acc[y] = (acc[y] || 0) + 1; return acc; }, {});

  return (
    <div>
      <div className="dm-page-header">
        <h1 className="dm-page-title">Statistiques</h1>
        <p className="dm-page-subtitle">Vue d'ensemble - Année 2025-2026</p>
      </div>

      <div className="dm-kpi-grid">
        <KpiCard icon="students" tone="blue" label="Étudiants inscrits" value={students.length} hint="+5% vs année précédente" />
        <KpiCard icon="stats" tone="green" label="Taux de réussite" value="84%" hint="+2 pts" />
        <KpiCard icon="requests" tone="blue" label="Demandes traitées" value="92%" hint="Ce mois" />
        <KpiCard icon="payments" tone="purple" label="Paiements suivis" value={payments.length} hint="Transactions" />
      </div>

      <div className="dm-grid-2">
        <div className="dm-card">
          <div className="dm-card-header"><h3 className="dm-card-title">Répartition par Pôle</h3></div>
          <div className="dm-card-body">
            {Object.entries(byPole).sort((a, b) => b[1] - a[1]).map(([pole, count]) => (
              <div key={pole} style={{ marginBottom: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "var(--dm-font-sm)", marginBottom: "6px" }}>
                  <span>{pole}</span><span>{count} étudiants</span>
                </div>
                <div style={{ height: "8px", background: "var(--dm-surface-hover)", borderRadius: "var(--dm-radius-full)" }}>
                  <div style={{ width: `${Math.max(5, (count / students.length) * 100)}%`, height: "100%", background: "var(--dm-primary)", borderRadius: "var(--dm-radius-full)" }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dm-card">
          <div className="dm-card-header"><h3 className="dm-card-title">Évolution des inscriptions</h3></div>
          <div className="dm-card-body">
            {Object.entries(byYear).sort((a, b) => a[0] - b[0]).map(([year, count]) => (
              <div key={year} style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "16px" }}>
                <div style={{ width: "50px", fontWeight: 500 }}>{year}</div>
                <div style={{ flex: 1, height: "8px", background: "var(--dm-surface-hover)", borderRadius: "var(--dm-radius-full)" }}>
                  <div style={{ width: `${Math.max(5, (count / Math.max(...Object.values(byYear))) * 100)}%`, height: "100%", background: "var(--dm-success)", borderRadius: "var(--dm-radius-full)" }} />
                </div>
                <div style={{ width: "50px", textAlign: "right" }}>{count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Layout Component
export default function AdminPortalLayout({ activePage, token, session, authUser, onLogout }) {
  const navigate = useNavigate();
  const [data, setData] = useState({ students: [], teachers: [], payments: [], requests: [], announcements: [], notifications: [], summary: {} });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [studentFilters, setStudentFilters] = useState({ search: "", niveau: "", statut: "", pole: "" });
  const [teacherFilters, setTeacherFilters] = useState({ search: "", departement: "", statut: "" });
  const [paymentFilters, setPaymentFilters] = useState({ search: "", status: "" });
  const [editingTeacher, setEditingTeacher] = useState(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Load data
  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [studentsRes, teachersRes, paymentsRes, requestsRes, announcementsRes, notificationsRes] = await Promise.allSettled([
          api.get("/students"),
          api.get("/teachers"),
          api.get("/payments"),
          api.get("/requests"),
          api.get("/announcements"),
          api.get("/notifications"),
        ]);
        if (cancelled) return;
        const unwrap = (r) => r.value?.data || r.value || [];
        setData({
          students: unwrap(studentsRes),
          teachers: unwrap(teachersRes),
          payments: unwrap(paymentsRes),
          requests: unwrap(requestsRes),
          announcements: unwrap(announcementsRes),
          notifications: unwrap(notificationsRes),
          summary: {},
        });
      } catch (e) {
        setToast(e.message || "Erreur de chargement");
      } finally {
        setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const unreadCount = useMemo(() => (data.notifications || []).filter(n => !n.read).length, [data.notifications]);
  const profileName = session?.displayName || authUser?.username || "Admin";

  const navItems = [
    { slug: "dashboard", label: "Tableau de bord", icon: Icons.dashboard },
    { slug: "etudiants", label: "Étudiants", icon: Icons.students },
    { slug: "enseignants", label: "Enseignants", icon: Icons.teachers },
    { slug: "annonces", label: "Annonces", icon: Icons.announcements },
    { slug: "paiements", label: "Paiements", icon: Icons.payments },
    { slug: "demandes", label: "Demandes", icon: Icons.requests },
    { slug: "statistiques", label: "Statistiques", icon: Icons.stats },
  ];

  const handleAddStudent = async (draft) => {
    try {
      const res = await api.post("/students", draft);
      setData(d => ({ ...d, students: [res.data || res, ...d.students] }));
      setToast("Étudiant ajouté avec succès");
      navigate("/dashboard/admin/etudiants");
    } catch (e) {
      setToast(e.message || "Erreur lors de l'ajout");
      throw e;
    }
  };

  const handleAddTeacher = async (draft) => {
    try {
      if (editingTeacher) {
        const res = await api.put(`/teachers/${editingTeacher.id}`, draft);
        setData(d => ({ ...d, teachers: d.teachers.map(t => t.id === editingTeacher.id ? (res.data || res) : t) }));
        setToast("Enseignant mis à jour");
        setEditingTeacher(null);
      } else {
        const res = await api.post("/teachers", draft);
        setData(d => ({ ...d, teachers: [res.data || res, ...d.teachers] }));
        setToast("Enseignant ajouté avec succès");
      }
      navigate("/dashboard/admin/enseignants");
    } catch (e) {
      setToast(e.message || "Erreur lors de l'ajout");
      throw e;
    }
  };

  const handleDeleteTeacher = async (teacher) => {
    if (!confirm(`Supprimer ${teacher.name} ?`)) return;
    try {
      await api.delete(`/teachers/${teacher.id}`);
      setData(d => ({ ...d, teachers: d.teachers.filter(t => t.id !== teacher.id) }));
      setToast("Enseignant supprimé");
    } catch (e) {
      setToast(e.message || "Erreur lors de la suppression");
    }
  };

  const handleToggleAnnouncement = async (ann) => {
    try {
      const newStatus = getStatusTone(ann.status) === "green" ? "brouillon" : "publiée";
      const res = await api.put(`/announcements/${ann.id}`, { ...ann, status: newStatus });
      setData(d => ({ ...d, announcements: d.announcements.map(a => a.id === ann.id ? (res.data || res) : a) }));
      setToast("Statut mis à jour");
    } catch (e) {
      setToast(e.message || "Erreur");
    }
  };

  const handleTreatRequest = async (req) => {
    try {
      const res = await api.put(`/requests/${req.id}`, { ...req, status: "Traitée" });
      setData(d => ({ ...d, requests: d.requests.map(r => r.id === req.id ? (res.data || res) : r) }));
      setToast("Demande traitée");
    } catch (e) {
      setToast(e.message || "Erreur");
    }
  };

  const renderContent = () => {
    if (loading) return <div className="dm-empty"><div className="dm-empty-icon"><Icons.dashboard width={32} height={32} /></div><p className="dm-empty-title">Chargement...</p></div>;

    switch (activePage) {
      case "dashboard":
        return <DashboardView data={data} />;
      case "etudiants":
        return <StudentsView students={data.students} filters={studentFilters} setFilters={setStudentFilters} onAdd={() => navigate("/dashboard/admin/etudiants/nouveau")} />;
      case "ajout-etudiant":
        return <AddStudentView onSave={handleAddStudent} onCancel={() => navigate("/dashboard/admin/etudiants")} />;
      case "enseignants":
        return <TeachersView teachers={data.teachers} filters={teacherFilters} setFilters={setTeacherFilters} onAdd={() => { setEditingTeacher(null); navigate("/dashboard/admin/enseignants/nouveau"); }} onEdit={(t) => { setEditingTeacher(t); navigate("/dashboard/admin/enseignants/nouveau"); }} onDelete={handleDeleteTeacher} />;
      case "ajout-enseignant":
        return <AddTeacherView onSave={handleAddTeacher} onCancel={() => navigate("/dashboard/admin/enseignants")} editing={editingTeacher} />;
      case "annonces":
        return <AnnouncementsView announcements={data.announcements} onAdd={() => setToast("Fonctionnalité en développement")} onToggle={handleToggleAnnouncement} />;
      case "paiements":
        return <PaymentsView payments={data.payments} filters={paymentFilters} setFilters={setPaymentFilters} />;
      case "demandes":
        return <RequestsView requests={data.requests} onTreat={handleTreatRequest} />;
      case "statistiques":
        return <StatisticsView data={data} />;
      default:
        return <div className="dm-empty"><p className="dm-empty-title">Page non trouvée</p></div>;
    }
  };

  return (
    <div className="dm-shell dm-reset">
      {/* Sidebar */}
      <aside className={`dm-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="dm-sidebar-header">
          <div className="dm-brand">
            <div className="dm-brand-icon">A</div>
            <div>
              <div className="dm-brand-text">Admin</div>
              <div className="dm-brand-sub">UPM Dashboard</div>
            </div>
          </div>
        </div>

        <nav className="dm-nav">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <Link key={item.slug} to={getAdminRoute(item.slug)} className={`dm-nav-item ${activePage === item.slug ? "active" : ""}`} onClick={() => setSidebarOpen(false)}>
                <Icon width={18} height={18} className="dm-nav-icon" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="dm-sidebar-footer">
          <button className="dm-user-trigger" onClick={() => setProfileOpen(true)}>
            <div className="dm-avatar">{getInitials(profileName)}</div>
            <div className="dm-user-info">
              <div className="dm-user-name">{profileName}</div>
              <div className="dm-user-role">{authUser?.email}</div>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {sidebarOpen && <div className="dm-sidebar-backdrop visible" onClick={() => setSidebarOpen(false)} />}

      {/* Main content */}
      <main className="dm-main">
        {/* Header */}
        <header className="dm-header">
          <div className="dm-header-left">
            <button className="dm-menu-btn" onClick={() => setSidebarOpen(true)}><Icons.menu width={20} height={20} /></button>
            <span className="dm-header-title">Bienvenue, {profileName}</span>
          </div>

          <div className="dm-header-right">
            {/* Notifications */}
            <div ref={notifRef} style={{ position: "relative" }}>
              <button className="dm-notif-btn" onClick={() => setNotifOpen(v => !v)}>
                <Icons.bell width={20} height={20} />
                {unreadCount > 0 && <span className="dm-notif-badge">{unreadCount}</span>}
              </button>
              {notifOpen && (
                <div className="dm-dropdown" style={{ width: "320px" }}>
                  <div className="dm-dropdown-header">
                    <div className="dm-dropdown-name">Notifications</div>
                    <div className="dm-dropdown-email">{unreadCount} non lues</div>
                  </div>
                  {data.notifications.slice(0, 5).map(n => (
                    <div key={n.id} className="dm-dropdown-item" style={{ borderLeft: n.read ? "none" : "3px solid var(--dm-primary)" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: n.read ? 400 : 600 }}>{n.title}</div>
                        <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{n.message}</div>
                      </div>
                    </div>
                  ))}
                  <div style={{ borderTop: "1px solid var(--dm-border)", marginTop: "8px", paddingTop: "8px" }}>
                    <Link to="/notifications" className="dm-dropdown-item" onClick={() => setNotifOpen(false)}>
                      <Icons.bell width={16} height={16} /> Voir toutes
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}
            <div ref={profileRef} style={{ position: "relative" }}>
              <button className="dm-profile-btn" onClick={() => setProfileOpen(v => !v)}>
                <div className="dm-avatar sm">{getInitials(profileName)}</div>
                <Icons.chevronDown width={16} height={16} style={{ color: "var(--dm-text-muted)" }} />
              </button>
              {profileOpen && (
                <div className="dm-dropdown">
                  <div className="dm-dropdown-header">
                    <div className="dm-dropdown-name">{profileName}</div>
                    <div className="dm-dropdown-email">{authUser?.email}</div>
                  </div>
                  <Link to="/dashboard/admin" className="dm-dropdown-item" onClick={() => setProfileOpen(false)}><Icons.home width={16} height={16} /> Accueil</Link>
                  <Link to="/profile" className="dm-dropdown-item" onClick={() => setProfileOpen(false)}><Icons.user width={16} height={16} /> Mon profil</Link>
                  <Link to="/notifications" className="dm-dropdown-item" onClick={() => setProfileOpen(false)}><Icons.bell width={16} height={16} /> Notifications</Link>
                  <div style={{ borderTop: "1px solid var(--dm-border)", marginTop: "8px", paddingTop: "8px" }}>
                    <button className="dm-dropdown-item danger" onClick={() => { setProfileOpen(false); onLogout(); }}><Icons.logout width={16} height={16} /> Déconnexion</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="dm-content">
          {renderContent()}
        </div>
      </main>

      {toast && <Toast message={toast} onClose={() => setToast("")} />}
    </div>
  );
}
