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
  calendar: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  fileText: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  absence: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  book: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  message: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  payments: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" />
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
  chevronRight: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  search: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  send: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  upload: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  check: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  clock: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  x: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  download: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  announcement: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 11l18-5v12L3 14v-3z" /><path d="M11.8 10.9c-.2.2-.3.5-.3.8 0 .8.8 1.5 1.5 1.5h.5v.5c0 .6.4 1 1 1h.3" />
    </svg>
  ),
  news: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2" /><path d="M9 7h6" /><path d="M9 11h6" /><path d="M9 15h4" />
    </svg>
  ),
  event: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><path d="M8 14v.01" /><path d="M12 14v.01" /><path d="M16 14v.01" /><path d="M8 18v.01" /><path d="M12 18v.01" />
    </svg>
  ),
  car: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2" /><circle cx="6.5" cy="16.5" r="2.5" /><circle cx="16.5" cy="16.5" r="2.5" />
    </svg>
  ),
  building: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21h18" /><path d="M5 21V7l8-4 8 4v14" /><path d="M8 11v6" /><path d="M12 11v6" /><path d="M16 11v6" />
    </svg>
  ),
  grid: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
};

// Utils
const getInitials = (name) => {
  return String(name || "E").split(" ").filter(Boolean).slice(0, 2).map(p => p[0]).join("").toUpperCase();
};

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
};

const getStatusTone = (value) => {
  const n = String(value || "").toLowerCase();
  if (n.includes("pay") || n.includes("jour") || n.includes("valide") || n.includes("présent") || n.includes("justifi")) return "green";
  if (n.includes("retard") || n.includes("absent") || n.includes("non justifi")) return "red";
  if (n.includes("attente") || n.includes("partiel")) return "orange";
  return "gray";
};

// API
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:1337/api/v1";

const api = {
  async request(endpoint, options = {}) {
    const auth = JSON.parse(localStorage.getItem("upm-auth") || "{}");
    const token = auth?.token;
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }), ...options.headers },
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || `HTTP ${res.status}`);
    return res.json();
  },
  get: (e) => api.request(e, { method: "GET" }),
  post: (e, d) => api.request(e, { method: "POST", body: JSON.stringify(d) }),
  put: (e, d) => api.request(e, { method: "PUT", body: JSON.stringify(d) }),
};

// Components
const Toast = ({ message, onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className="dm-toast">{message}</div>;
};

const Badge = ({ children, tone }) => <span className={`dm-badge ${tone}`}>{children}</span>;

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

// Views
const DashboardView = ({ data, onNavigate }) => {
  const payments = data.payments || [];
  const requests = data.requests || [];
  const notes = data.grades || [];
  const moyenne = notes.length ? (notes.reduce((s, n) => s + (Number(n.note) || 0), 0) / notes.length).toFixed(2) : "-";
  const absences = data.absences || [];
  const absencesNonJustifiees = absences.filter(a => !a.justifie).length;

  // Données statiques pour Campus et Contenu (prêt pour API future)
  const campusItems = [
    { id: "emploi", label: "Emploi du temps", icon: "calendar", route: "emploi-du-temps", color: "#3D7DB3" },
    { id: "modules", label: "Modules", icon: "book", route: "cours", color: "#8b5cf6" },
    { id: "absences", label: "Absences", icon: "absence", route: "absences", color: "#ef4444" },
    { id: "demandes", label: "Demandes de documents", icon: "fileText", route: "demandes", color: "#216BA5" },
  ];

  const contenuItems = [
    { id: "annonces", label: "Annonces", icon: "announcement", route: "annonces", color: "#f59e0b", badge: "3" },
    { id: "actualites", label: "Actualités", icon: "news", route: "actualites", color: "#6366f1" },
    { id: "evenements", label: "Événements", icon: "event", route: "evenements", color: "#ec4899" },
    { id: "covoiturage", label: "Covoiturage", icon: "car", route: "covoiturage", color: "#14b8a6" },
  ];

  const MenuItem = ({ item, onClick }) => {
    const I = Icons[item.icon] || Icons.fileText;
    return (
      <button
        onClick={onClick}
        style={{
          display: "flex",
          alignItems: "center",
          width: "100%",
          padding: "14px 16px",
          border: "none",
          background: "transparent",
          cursor: "pointer",
          transition: "all 0.2s ease",
          borderBottom: "1px solid #f3f4f6",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "#f9fafb";
          e.currentTarget.style.transform = "translateX(4px)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.transform = "translateX(0)";
        }}
      >
        <div style={{
          width: "36px",
          height: "36px",
          borderRadius: "10px",
          background: `linear-gradient(135deg, ${item.color}20, ${item.color}10)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginRight: "12px",
          flexShrink: 0,
        }}>
          <I width={18} height={18} style={{ color: item.color }} />
        </div>
        <span style={{
          flex: 1,
          fontSize: "14px",
          fontWeight: 500,
          color: "#374151",
          textAlign: "left",
        }}>
          {item.label}
        </span>
        {item.badge && (
          <span style={{
            background: item.color,
            color: "white",
            fontSize: "12px",
            fontWeight: 600,
            padding: "2px 8px",
            borderRadius: "12px",
            marginRight: "8px",
          }}>
            {item.badge}
          </span>
        )}
        <Icons.chevronRight width={16} height={16} style={{ color: "#9ca3af", flexShrink: 0 }} />
      </button>
    );
  };

  const SectionCard = ({ title, children, icon }) => {
    const I = Icons[icon] || Icons.grid;
    return (
      <div style={{
        background: "white",
        borderRadius: "16px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        overflow: "hidden",
        border: "1px solid #e5e7eb",
      }}>
        <div style={{
          padding: "16px 20px",
          borderBottom: "1px solid #f3f4f6",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}>
          <I width={20} height={20} style={{ color: "#6b7280" }} />
          <h3 style={{
            fontSize: "16px",
            fontWeight: 600,
            color: "#111827",
            margin: 0,
          }}>
            {title}
          </h3>
        </div>
        <div style={{ padding: "8px 0" }}>
          {children}
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="dm-kpi-grid">
        <KpiCard icon="fileText" tone="blue" label="Moyenne générale" value={moyenne} hint="Sur toutes les matières" />
        <KpiCard icon="absence" tone={absencesNonJustifiees > 3 ? "red" : "green"} label="Absences" value={absences.length} hint={`${absencesNonJustifiees} non justifiées`} />
        <KpiCard icon="book" tone="purple" label="Cours" value={(data.cours || []).length} hint="Matières suivies" />
        <KpiCard icon="payments" tone={getStatusTone(data.paymentStatus)} label="Paiement" value={data.paymentStatus || "À jour"} hint="Statut financier" />
      </div>

      <div className="dm-grid-2">
        <div className="dm-card">
          <div className="dm-card-header"><h3 className="dm-card-title">Derniers paiements</h3></div>
          <div className="dm-card-body">
            <div className="dm-table-wrap">
              <table className="dm-table">
                <thead><tr><th>Référence</th><th>Montant</th><th>Date</th><th>Statut</th></tr></thead>
                <tbody>
                  {payments.slice(0, 5).map(p => (
                    <tr key={p.id}>
                      <td>{p.reference}</td>
                      <td>{p.amountLabel}</td>
                      <td>{p.date}</td>
                      <td><Badge tone={getStatusTone(p.status)}>{p.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="dm-card">
          <div className="dm-card-header"><h3 className="dm-card-title">Demandes récentes</h3></div>
          <div className="dm-card-body">
            {requests.slice(0, 4).map(r => (
              <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid var(--dm-border)" }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{r.title}</div>
                  <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{r.date}</div>
                </div>
                <Badge tone={getStatusTone(r.status)}>{r.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sections Campus et Contenu */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        gap: "20px",
        marginTop: "24px",
        padding: "0 4px",
      }}>
        <SectionCard title="Campus" icon="building">
          {campusItems.map((item) => (
            <MenuItem
              key={item.id}
              item={item}
              onClick={() => onNavigate?.(item.route)}
            />
          ))}
        </SectionCard>

        <SectionCard title="Contenu" icon="grid">
          {contenuItems.map((item) => (
            <MenuItem
              key={item.id}
              item={item}
              onClick={() => onNavigate?.(item.route)}
            />
          ))}
        </SectionCard>
      </div>
    </div>
  );
};

const EmploiDuTempsView = ({ data }) => {
  const [view, setView] = useState("semaine");
  const emploi = data.emploiDuTemps || [];
  const jours = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

  return (
    <div>
      <div className="dm-page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div><h1 className="dm-page-title">Emploi du temps</h1><p className="dm-page-subtitle">Semaine du {formatDate(new Date())}</p></div>
        <div className="dm-tabs">
          <button className={`dm-tab ${view === "semaine" ? "active" : ""}`} onClick={() => setView("semaine")}>Semaine</button>
          <button className={`dm-tab ${view === "liste" ? "active" : ""}`} onClick={() => setView("liste")}>Liste</button>
        </div>
      </div>

      <div className="dm-card">
        <div className="dm-card-body">
          {view === "semaine" ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "12px" }}>
              {jours.map(jour => (
                <div key={jour} style={{ border: "1px solid var(--dm-border)", borderRadius: "var(--dm-radius)", padding: "12px" }}>
                  <div style={{ fontWeight: 600, fontSize: "var(--dm-font-sm)", marginBottom: "12px", textAlign: "center" }}>{jour}</div>
                  {emploi.filter(e => e.jour === jour).map((e, i) => (
                    <div key={i} style={{ background: "var(--dm-primary-light)", borderRadius: "var(--dm-radius-sm)", padding: "8px", marginBottom: "8px", fontSize: "var(--dm-font-xs)" }}>
                      <div style={{ fontWeight: 500 }}>{e.matiere}</div>
                      <div style={{ color: "var(--dm-text-muted)" }}>{e.heure}</div>
                      <div style={{ color: "var(--dm-primary)" }}>{e.salle}</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="dm-table-wrap">
              <table className="dm-table">
                <thead><tr><th>Jour</th><th>Heure</th><th>Matière</th><th>Professeur</th><th>Salle</th></tr></thead>
                <tbody>
                  {emploi.map((e, i) => (
                    <tr key={i}><td>{e.jour}</td><td>{e.heure}</td><td>{e.matiere}</td><td>{e.professeur}</td><td>{e.salle}</td></tr>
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

const NotesView = ({ data }) => {
  const notes = data.grades || [];
  const moyenne = notes.length ? (notes.reduce((s, n) => s + (Number(n.note) || 0), 0) / notes.length).toFixed(2) : "-";

  return (
    <div>
      <div className="dm-page-header">
        <h1 className="dm-page-title">Mes Notes</h1>
        <p className="dm-page-subtitle">Moyenne générale: <strong>{moyenne}/20</strong></p>
      </div>

      <div className="dm-kpi-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: "24px" }}>
        <KpiCard icon="fileText" tone="blue" label="Moyenne" value={moyenne} hint="/20" />
        <KpiCard icon="book" tone="green" label="Matières" value={notes.length} hint="Évaluées" />
        <KpiCard icon="check" tone="purple" label="Validées" value={notes.filter(n => Number(n.note) >= 10).length} hint="≥ 10/20" />
      </div>

      <div className="dm-card">
        <div className="dm-card-body">
          <div className="dm-table-wrap">
            <table className="dm-table">
              <thead><tr><th>Matière</th><th>Contrôle</th><th>Note</th><th>Coefficient</th><th>Observation</th></tr></thead>
              <tbody>
                {notes.map(n => (
                  <tr key={n.id}>
                    <td><strong>{n.matiere}</strong></td>
                    <td>{n.type}</td>
                    <td><span style={{ fontWeight: 700, color: Number(n.note) >= 10 ? "var(--dm-success)" : "var(--dm-danger)" }}>{n.note}/20</span></td>
                    <td>{n.coefficient}</td>
                    <td>{Number(n.note) >= 10 ? "Validé" : "À rattraper"}</td>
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

const AbsencesView = ({ data, onJustify }) => {
  const absences = data.absences || [];
  const [selectedFile, setSelectedFile] = useState(null);
  const [justifying, setJustifying] = useState(null);

  const handleJustify = async (absenceId) => {
    if (!selectedFile) { alert("Veuillez sélectionner un fichier"); return; }
    setJustifying(absenceId);
    try {
      await onJustify(absenceId, selectedFile);
      setSelectedFile(null);
    } finally {
      setJustifying(null);
    }
  };

  return (
    <div>
      <div className="dm-page-header">
        <h1 className="dm-page-title">Mes Absences</h1>
        <p className="dm-page-subtitle">{absences.filter(a => !a.justifie).length} non justifiées</p>
      </div>

      <div className="dm-kpi-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: "24px" }}>
        <KpiCard icon="absence" tone="blue" label="Total" value={absences.length} hint="Absences" />
        <KpiCard icon="check" tone="green" label="Justifiées" value={absences.filter(a => a.justifie).length} hint="Validées" />
        <KpiCard icon="x" tone="red" label="Non justifiées" value={absences.filter(a => !a.justifie).length} hint="À régulariser" />
      </div>

      <div className="dm-card">
        <div className="dm-card-body">
          <div className="dm-table-wrap">
            <table className="dm-table">
              <thead><tr><th>Date</th><th>Matière</th><th>Professeur</th><th>Statut</th><th>Justification</th></tr></thead>
              <tbody>
                {absences.map(a => (
                  <tr key={a.id}>
                    <td>{a.date}</td>
                    <td>{a.matiere}</td>
                    <td>{a.professeur}</td>
                    <td><Badge tone={a.justifie ? "green" : "red"}>{a.justifie ? "Justifiée" : "Non justifiée"}</Badge></td>
                    <td>
                      {!a.justifie ? (
                        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                          <input type="file" onChange={e => setSelectedFile(e.target.files[0])} style={{ fontSize: "var(--dm-font-xs)" }} />
                          <button className="dm-btn dm-btn-sm dm-btn-primary" onClick={() => handleJustify(a.id)} disabled={justifying === a.id || !selectedFile}>
                            {justifying === a.id ? "Envoi..." : "Justifier"}
                          </button>
                        </div>
                      ) : <Icons.check width={16} height={16} style={{ color: "var(--dm-success)" }} />}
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

const CoursView = ({ data }) => {
  const cours = data.cours || [];

  return (
    <div>
      <div className="dm-page-header">
        <h1 className="dm-page-title">Mes Cours</h1>
        <p className="dm-page-subtitle">Documents et ressources pédagogiques</p>
      </div>

      <div style={{ display: "grid", gap: "16px" }}>
        {cours.map(c => (
          <div key={c.id} className="dm-card">
            <div className="dm-card-body">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ padding: "12px", borderRadius: "var(--dm-radius)", background: "var(--dm-primary-light)", color: "var(--dm-primary)" }}>
                    <Icons.book width={24} height={24} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{c.matiere}</div>
                    <div style={{ fontSize: "var(--dm-font-sm)", color: "var(--dm-text-secondary)" }}>{c.professeur} • {c.documents?.length || 0} documents</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  {c.documents?.map((doc, i) => (
                    <a key={i} href={doc.url} target="_blank" rel="noreferrer" className="dm-btn dm-btn-sm dm-btn-secondary" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Icons.download width={14} height={14} /> {doc.nom}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MessagesView = ({ data, onSend }) => {
  const messages = data.messages || [];
  const conversations = data.conversations || [];
  const [activeConv, setActiveConv] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    setSending(true);
    try {
      await onSend(activeConv?.id, newMessage);
      setNewMessage("");
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <div className="dm-page-header"><h1 className="dm-page-title">Messagerie</h1><p className="dm-page-subtitle">Étudiants et enseignants</p></div>

      <div className="dm-grid-2" style={{ gridTemplateColumns: "320px 1fr", height: "calc(100vh - 200px)" }}>
        <div className="dm-card" style={{ overflow: "hidden" }}>
          <div className="dm-card-header"><h3 className="dm-card-title">Conversations</h3></div>
          <div style={{ overflowY: "auto", maxHeight: "calc(100% - 60px)" }}>
            {conversations.map(c => (
              <div key={c.id} onClick={() => setActiveConv(c)} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", cursor: "pointer", background: activeConv?.id === c.id ? "var(--dm-surface-hover)" : "transparent", borderLeft: c.unread ? "3px solid var(--dm-primary)" : "none" }}>
                <div className="dm-avatar sm">{getInitials(c.name)}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: c.unread ? 600 : 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</div>
                  <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.lastMessage}</div>
                </div>
                {c.unread && <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--dm-primary)" }} />}
              </div>
            ))}
          </div>
        </div>

        <div className="dm-card" style={{ display: "flex", flexDirection: "column" }}>
          {activeConv ? (
            <>
              <div className="dm-card-header" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div className="dm-avatar sm">{getInitials(activeConv.name)}</div>
                <h3 className="dm-card-title" style={{ margin: 0 }}>{activeConv.name}</h3>
              </div>
              <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
                {messages.filter(m => m.conversationId === activeConv.id).map(m => (
                  <div key={m.id} style={{ alignSelf: m.isMe ? "flex-end" : "flex-start", maxWidth: "70%", padding: "12px 16px", borderRadius: "var(--dm-radius)", background: m.isMe ? "var(--dm-primary)" : "var(--dm-surface-hover)", color: m.isMe ? "white" : "var(--dm-text)", fontSize: "var(--dm-font-sm)" }}>
                    <div>{m.content}</div>
                    <div style={{ fontSize: "var(--dm-font-xs)", opacity: 0.7, marginTop: "4px" }}>{m.time}</div>
                  </div>
                ))}
              </div>
              <div style={{ padding: "16px", borderTop: "1px solid var(--dm-border)", display: "flex", gap: "12px" }}>
                <input className="dm-input" placeholder="Écrire un message..." value={newMessage} onChange={e => setNewMessage(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSend()} />
                <button className="dm-btn dm-btn-primary dm-btn-icon" onClick={handleSend} disabled={sending}><Icons.send width={18} height={18} /></button>
              </div>
            </>
          ) : (
            <div className="dm-empty" style={{ flex: 1, display: "grid", placeItems: "center" }}>
              <div><Icons.message width={48} height={48} style={{ color: "var(--dm-text-muted)", marginBottom: "16px" }} /><p className="dm-empty-title">Sélectionnez une conversation</p></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const PaiementsView = ({ data, onPay }) => {
  const payments = data.payments || [];
  const totalPaye = payments.filter(p => getStatusTone(p.status) === "green").reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const totalDue = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const reste = totalDue - totalPaye;

  const [showForm, setShowForm] = useState(false);
  const [cardData, setCardData] = useState({ numero: "", nom: "", expiry: "", cvv: "" });
  const [processing, setProcessing] = useState(false);

  const handlePayment = async () => {
    setProcessing(true);
    try {
      await onPay(cardData);
      setShowForm(false);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      <div className="dm-page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div><h1 className="dm-page-title">Mes Paiements</h1><p className="dm-page-subtitle">Historique et paiement en ligne</p></div>
        {reste > 0 && <button className="dm-btn dm-btn-primary" onClick={() => setShowForm(true)}><Icons.payments width={16} height={16} /> Payer en ligne</button>}
      </div>

      <div className="dm-kpi-grid">
        <KpiCard icon="payments" tone="green" label="Payé" value={`${totalPaye.toLocaleString("fr-FR")} MAD`} hint="Versements confirmés" />
        <KpiCard icon="payments" tone="orange" label="Reste" value={`${reste.toLocaleString("fr-FR")} MAD`} hint="À régulariser" />
        <KpiCard icon="clock" tone="blue" label="Échéance" value={data.prochaineEcheance || "-"} hint="Prochain paiement" />
        <KpiCard icon="check" tone="purple" label="Transactions" value={payments.length} hint="Nombre de paiements" />
      </div>

      <div className="dm-card">
        <div className="dm-card-body">
          <div className="dm-table-wrap">
            <table className="dm-table">
              <thead><tr><th>Référence</th><th>Libellé</th><th>Montant</th><th>Date d'échéance</th><th>Statut</th></tr></thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.id}>
                    <td>{p.reference}</td>
                    <td>{p.label}</td>
                    <td><strong>{p.amountLabel}</strong></td>
                    <td>{p.dueDate}</td>
                    <td><Badge tone={getStatusTone(p.status)}>{p.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="dm-modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="dm-modal" onClick={e => e.stopPropagation()}>
            <div className="dm-modal-header">
              <h3 className="dm-modal-title">Paiement par carte</h3>
              <button className="dm-modal-close" onClick={() => setShowForm(false)}><Icons.x width={20} height={20} /></button>
            </div>
            <div className="dm-modal-body">
              <div className="dm-form-group">
                <label className="dm-label">Numéro de carte</label>
                <input className="dm-input" placeholder="0000 0000 0000 0000" value={cardData.numero} onChange={e => setCardData(c => ({ ...c, numero: e.target.value }))} />
              </div>
              <div className="dm-form-group">
                <label className="dm-label">Nom sur la carte</label>
                <input className="dm-input" placeholder="NOM PRÉNOM" value={cardData.nom} onChange={e => setCardData(c => ({ ...c, nom: e.target.value }))} />
              </div>
              <div className="dm-grid-2">
                <div className="dm-form-group">
                  <label className="dm-label">Date d'expiration</label>
                  <input className="dm-input" placeholder="MM/AA" value={cardData.expiry} onChange={e => setCardData(c => ({ ...c, expiry: e.target.value }))} />
                </div>
                <div className="dm-form-group">
                  <label className="dm-label">CVV</label>
                  <input className="dm-input" type="password" placeholder="123" maxLength={3} value={cardData.cvv} onChange={e => setCardData(c => ({ ...c, cvv: e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="dm-modal-footer">
              <button className="dm-btn dm-btn-secondary" onClick={() => setShowForm(false)}>Annuler</button>
              <button className="dm-btn dm-btn-primary" onClick={handlePayment} disabled={processing}>{processing ? "Traitement..." : `Payer ${reste.toLocaleString("fr-FR")} MAD`}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Main Layout Component
export default function StudentPortalLayout({ activePage, token, session, authUser, onLogout }) {
  const navigate = useNavigate();
  const [data, setData] = useState({ payments: [], requests: [], grades: [], absences: [], cours: [], emploiDuTemps: [], messages: [], conversations: [], notifications: [] });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [payments, requests, grades, absences, cours, emploi, messages, convs, notifs] = await Promise.allSettled([
          api.get("/payments"),
          api.get("/requests/student"),
          api.get("/grades/student"),
          api.get("/absences/student"),
          api.get("/cours/student"),
          api.get("/emploi-du-temps/student"),
          api.get("/messages"),
          api.get("/messages/threads"),
          api.get("/notifications"),
        ]);
        if (cancelled) return;
        const unwrap = (r) => r.value?.data || r.value || [];
        setData({
          payments: unwrap(payments),
          requests: unwrap(requests),
          grades: unwrap(grades),
          absences: unwrap(absences),
          cours: unwrap(cours),
          emploiDuTemps: unwrap(emploi),
          messages: unwrap(messages),
          conversations: unwrap(convs),
          notifications: unwrap(notifs),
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
  const profileName = session?.displayName || authUser?.username || "Étudiant";

  const navItems = [
    { slug: "dashboard", label: "Tableau de bord", icon: Icons.dashboard },
    { slug: "emploi-du-temps", label: "Emploi du temps", icon: Icons.calendar },
    { slug: "notes", label: "Notes", icon: Icons.fileText },
    { slug: "absences", label: "Absences", icon: Icons.absence },
    { slug: "cours", label: "Cours", icon: Icons.book },
    { slug: "messages", label: "Messages", icon: Icons.message },
    { slug: "paiements", label: "Paiements", icon: Icons.payments },
  ];

  const getStudentRoute = (slug) => slug === "dashboard" ? "/dashboard/etudiant" : `/dashboard/etudiant/${slug}`;

  const handleJustify = async (absenceId, file) => {
    const formData = new FormData();
    formData.append("file", file);
    try {
      await api.post(`/absences/${absenceId}/justify`, formData);
      setData(d => ({ ...d, absences: d.absences.map(a => a.id === absenceId ? { ...a, justifie: true } : a) }));
      setToast("Absence justifiée");
    } catch (e) {
      setToast(e.message || "Erreur");
    }
  };

  const handleSendMessage = async (convId, content) => {
    try {
      const res = await api.post("/messages", { conversationId: convId, content });
      setData(d => ({ ...d, messages: [...d.messages, res.data || res] }));
    } catch (e) {
      setToast(e.message || "Erreur d'envoi");
    }
  };

  const handlePay = async (cardData) => {
    try {
      await api.post("/payments/pay", cardData);
      setData(d => ({ ...d, payments: d.payments.map(p => p.status === "En attente" ? { ...p, status: "Payé" } : p) }));
      setToast("Paiement effectué avec succès");
    } catch (e) {
      setToast(e.message || "Erreur de paiement");
    }
  };

  const handleNavigate = (route) => {
    navigate(`/dashboard/etudiant/${route}`);
  };

  const renderContent = () => {
    if (loading) return <div className="dm-empty"><div className="dm-empty-icon"><Icons.dashboard width={32} height={32} /></div><p className="dm-empty-title">Chargement...</p></div>;

    switch (activePage) {
      case "dashboard": return <DashboardView data={data} onNavigate={handleNavigate} />;
      case "emploi-du-temps": return <EmploiDuTempsView data={data} />;
      case "notes": return <NotesView data={data} />;
      case "absences": return <AbsencesView data={data} onJustify={handleJustify} />;
      case "cours": return <CoursView data={data} />;
      case "messages": return <MessagesView data={data} onSend={handleSendMessage} />;
      case "paiements": return <PaiementsView data={data} onPay={handlePay} />;
      default: return <DashboardView data={data} onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="dm-shell dm-reset">
      {/* Sidebar */}
      <aside className={`dm-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="dm-sidebar-header">
          <div className="dm-brand">
            <div className="dm-brand-icon">E</div>
            <div>
              <div className="dm-brand-text">Étudiant</div>
              <div className="dm-brand-sub">Espace UPM</div>
            </div>
          </div>
        </div>

        <nav className="dm-nav">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <Link key={item.slug} to={getStudentRoute(item.slug)} className={`dm-nav-item ${activePage === item.slug ? "active" : ""}`} onClick={() => setSidebarOpen(false)}>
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

      {sidebarOpen && <div className="dm-sidebar-backdrop visible" onClick={() => setSidebarOpen(false)} />}

      <main className="dm-main">
        <header className="dm-header">
          <div className="dm-header-left">
            <button className="dm-menu-btn" onClick={() => setSidebarOpen(true)}><Icons.menu width={20} height={20} /></button>
            <span className="dm-header-title">Bienvenue, {profileName}</span>
          </div>

          <div className="dm-header-right">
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
                </div>
              )}
            </div>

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
                  <Link to="/dashboard/etudiant" className="dm-dropdown-item" onClick={() => setProfileOpen(false)}><Icons.home width={16} height={16} /> Accueil</Link>
                  <Link to="/profile" className="dm-dropdown-item" onClick={() => setProfileOpen(false)}><Icons.user width={16} height={16} /> Mon profil</Link>
                  <div style={{ borderTop: "1px solid var(--dm-border)", marginTop: "8px", paddingTop: "8px" }}>
                    <button className="dm-dropdown-item danger" onClick={() => { setProfileOpen(false); onLogout(); }}><Icons.logout width={16} height={16} /> Déconnexion</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="dm-content">{renderContent()}</div>
      </main>

      {toast && <Toast message={toast} onClose={() => setToast("")} />}
    </div>
  );
}
