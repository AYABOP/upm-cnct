import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import "../styles/dashboard-modern.css";

// ============================================
// ADMIN COMPLETE - DASHBOARD UPM V2
// ============================================

// ============================================
// ICONS
// ============================================
const Icons = {
  dashboard: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/></svg>),
  users: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>),
  students: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>),
  teachers: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/><path d="M12 11v4"/><path d="M9 14h6"/></svg>),
  settings: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>),
  chart: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>),
  logs: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>),
  calendar: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>),
  bell: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>),
  user: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>),
  logout: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>),
  home: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>),
  search: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>),
  plus: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>),
  edit: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>),
  trash: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>),
  close: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>),
  menu: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>),
  chevronDown: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>),
  check: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>),
  info: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>),
  warning: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>),
  error: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>),
  loader: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg>),
  refresh: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>),
  filter: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>),
  eye: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>),
  moreHorizontal: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>),
  activity: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>),
  cpu: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>),
  database: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>),
  hardDrive: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg>),
  server: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"/><rect x="2" y="14" width="20" height="8" rx="2" ry="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>),
  shield: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>),
  ban: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>),
  unlock: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>),
  download: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>),
  fileText: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>),
  trendUp: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>),
  mail: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>),
  book: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>),
  messageSquare: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>),
  clock: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>),
  save: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>),
};

// ============================================
// UTILS
// ============================================
const getInitials = (name) => String(name || "U").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(date);
};

const formatDateShort = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
};

const formatMoney = (value) => {
  const amount = Number(value || 0);
  return `${amount.toLocaleString("fr-FR")} MAD`;
};

const normalizeRole = (value) => {
  const role = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/-/g, "_");
  if (["student", "etudiant", "étudiant"].includes(role)) return "student";
  if (["teacher", "enseignant"].includes(role)) return "teacher";
  if (["admin", "admin_scolarite", "admin_scolarité"].includes(role)) return "admin_scolarite";
  if (["super_admin", "superadmin"].includes(role)) return "super_admin";
  return role;
};

const getField = (record, key) => {
  if (!record || typeof record !== "object") return null;
  if (key in record) return record[key];
  if (record.attributes && key in record.attributes) return record.attributes[key];
  return null;
};

const cleanText = (value) => {
  if (value === null || value === undefined) return "";
  return String(value).trim();
};

const normalizeUserRecord = (record = {}) => {
  const firstName = cleanText(getField(record, "firstName") || getField(record, "prenom"));
  const lastName = cleanText(getField(record, "lastName") || getField(record, "nom"));
  const name =
    cleanText(getField(record, "name")) ||
    cleanText(getField(record, "nomComplet")) ||
    `${firstName} ${lastName}`.trim() ||
    cleanText(getField(record, "username")) ||
    cleanText(getField(record, "email")) ||
    "Utilisateur";
  const statusValue = cleanText(getField(record, "status") || getField(record, "statut"));
  const roleValue = cleanText(getField(record, "role") || getField(record, "roleCode") || getField(record, "roleNom"));

  return {
    ...record,
    id: record.id || getField(record, "objectId") || getField(record, "id"),
    objectId: getField(record, "objectId") || record.id || getField(record, "id"),
    name,
    email: cleanText(getField(record, "email")),
    matricule: cleanText(getField(record, "matricule")),
    niveau: cleanText(getField(record, "niveau")),
    pole:
      cleanText(getField(record, "pole")) ||
      cleanText(getField(record, "departement")) ||
      cleanText(getField(record, "department")) ||
      cleanText(getField(record, "filiereLabel")) ||
      cleanText(getField(record, "filiere")) ||
      "",
    departement:
      cleanText(getField(record, "departement")) ||
      cleanText(getField(record, "department")) ||
      cleanText(getField(record, "pole")) ||
      "",
    role: normalizeRole(roleValue),
    roleCode: normalizeRole(cleanText(getField(record, "roleCode")) || roleValue),
    roleLabel: cleanText(getField(record, "roleLabel")),
    status: statusValue,
    statut: cleanText(getField(record, "statut")) || cleanText(getField(record, "statusLabel")) || statusValue,
    statusLabel: cleanText(getField(record, "statusLabel")) || cleanText(getField(record, "statutLabel")) || statusValue,
    lastLogin: getField(record, "lastLogin") || null,
  };
};

const getStatusTone = (value) => {
  const n = String(value || "").toLowerCase();
  if (n.includes("retard") || n.includes("urgent") || n.includes("refus") || n.includes("suspend") || n.includes("non") || n.includes("error") || n.includes("inactive")) return "red";
  if (n.includes("attente") || n.includes("partiel") || n.includes("brouillon") || n.includes("pending")) return "orange";
  if (n.includes("publ") || n.includes("traite") || n.includes("inscrit") || n.includes("recu") || n.includes("jour") || n.includes("actif") || n.includes("pay") || n.includes("justif") || n.includes("active")) return "green";
  return "gray";
};

// ============================================
// UI COMPONENTS
// ============================================
const Toast = ({ message, type = "success", onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  return <div className={`dm-toast ${type}`}>{message}</div>;
};

const Badge = ({ children, tone }) => <span className={`dm-badge ${tone}`}>{children}</span>;

const KpiCard = ({ icon, tone, label, value, hint, trend }) => {
  const Icon = Icons[icon] || Icons.dashboard;
  return (
    <div className="dm-kpi-card" style={{ animation: "fadeInUp 0.5s ease" }}>
      <div className={`dm-kpi-icon ${tone}`}>
        <Icon width={22} height={22} />
      </div>
      <div className="dm-kpi-content">
        <div className="dm-kpi-label">{label}</div>
        <div className="dm-kpi-value">{value}</div>
        {hint && <div className="dm-kpi-hint">{hint}</div>}
        {trend && (
          <div className={`dm-kpi-trend ${trend > 0 ? "up" : "down"}`}>
            {trend > 0 ? "↑" : "↓"} {Math.abs(trend)}%
          </div>
        )}
      </div>
    </div>
  );
};

const Loading = ({ message = "Chargement..." }) => (
  <div className="dm-loading-container">
    <div className="dm-loading-spinner"></div>
    <p className="dm-loading-text">{message}</p>
  </div>
);

const ErrorDisplay = ({ message, onRetry }) => (
  <div className="dm-error-container">
    <div className="dm-error-icon">
      <Icons.error width={48} height={48} />
    </div>
    <h3 className="dm-error-title">Erreur</h3>
    <p className="dm-error-message">{message}</p>
    {onRetry && (
      <button className="dm-btn dm-btn-primary" onClick={onRetry}>
        <Icons.refresh width={16} height={16} style={{ marginRight: "8px" }} />
        Réessayer
      </button>
    )}
  </div>
);

const EmptyState = ({ icon, title, message, action }) => (
  <div className="dm-empty">
    {icon && <div className="dm-empty-icon">{icon}</div>}
    <h3 className="dm-empty-title">{title}</h3>
    <p className="dm-empty-text">{message}</p>
    {action && <div className="dm-empty-action">{action}</div>}
  </div>
);

const Modal = ({ title, children, onClose, onConfirm, confirmText = "Confirmer", cancelText = "Annuler", loading = false }) => (
  <div className="dm-modal-backdrop" onClick={onClose}>
    <div className="dm-modal" onClick={(e) => e.stopPropagation()}>
      <div className="dm-modal-header">
        <h3 className="dm-modal-title">{title}</h3>
        <button className="dm-modal-close" onClick={onClose}>×</button>
      </div>
      <div className="dm-modal-body">{children}</div>
      <div className="dm-modal-footer">
        <button className="dm-btn dm-btn-secondary" onClick={onClose} disabled={loading}>
          {cancelText}
        </button>
        {onConfirm && (
          <button className="dm-btn dm-btn-primary" onClick={onConfirm} disabled={loading}>
            {loading ? "Chargement..." : confirmText}
          </button>
        )}
      </div>
    </div>
  </div>
);

// ============================================
// NAVIGATION
// ============================================
const adminNavItems = [
  { slug: "dashboard", label: "Vue globale", icon: "dashboard" },
  { slug: "utilisateurs", label: "Utilisateurs", icon: "users" },
  { slug: "etudiants", label: "Étudiants", icon: "students" },
  { slug: "enseignants", label: "Enseignants", icon: "teachers" },
  { slug: "emploi-du-temps", label: "Emploi du temps", icon: "calendar" },
  { slug: "statistiques", label: "Statistiques", icon: "chart" },
  { slug: "logs", label: "Logs système", icon: "logs" },
  { slug: "configuration", label: "Configuration", icon: "settings" },
];

const getAdminRoute = (slug) => `/dashboard/admin/${slug}`;

export default function AdminComplete({ activePage, token, session, authUser, onLogout }) {
  const navigate = useNavigate();
  const [data, setData] = useState({
    students: [],
    teachers: [],
    users: [],
    payments: [],
    requests: [],
    announcements: [],
    notifications: [],
    schedule: [],
    stats: null,
    health: null,
    logs: [],
    summary: {},
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close dropdowns on click outside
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
    const timeoutId = setTimeout(() => {
      if (loading && !cancelled) {
        setLoading(false);
        setError("Le chargement a pris trop de temps. Vérifiez que le serveur backend est démarré.");
      }
    }, 10000);

    async function load() {
      setLoading(true);
      setError(null);
      try {
        
        const [studentsRes, teachersRes, usersRes, paymentsRes, requestsRes, announcementsRes, notificationsRes, scheduleRes, statsRes, healthRes] = await Promise.allSettled([
          api.get("/students"),
          api.get("/teachers"),
          api.get("/users"),
          api.get("/payments"),
          api.get("/requests"),
          api.get("/announcements"),
          api.get("/notifications"),
          api.get("/emploi-du-temps"),
          api.get("/stats/global"),
          api.get("/stats/health"),
        ]);

        if (cancelled) return;

        const unwrap = (r) => {
          if (r.status === "rejected") {
            console.error("API Error:", r.reason);
            return null;
          }
          return r.value?.data || r.value || [];
        };

        setData({
          students: (unwrap(studentsRes) || []).map(normalizeUserRecord),
          teachers: (unwrap(teachersRes) || []).map(normalizeUserRecord),
          users: (unwrap(usersRes) || []).map(normalizeUserRecord),
          payments: unwrap(paymentsRes) || [],
          requests: unwrap(requestsRes) || [],
          announcements: unwrap(announcementsRes) || [],
          notifications: unwrap(notificationsRes) || [],
          schedule: unwrap(scheduleRes) || [],
          stats: unwrap(statsRes),
          health: unwrap(healthRes),
          summary: {},
        });
      } catch (e) {
        console.error("Erreur de chargement:", e);
        setError(e.message || "Erreur de connexion au serveur");
        setToast({ message: e.message || "Erreur de chargement", type: "error" });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, []);

  const unreadCount = useMemo(() => (data.notifications || []).filter(n => !n.read).length, [data.notifications]);
  const profileName = session?.displayName || authUser?.username || "Admin";

  // Actions
  const handleRefresh = async () => {
    setLoading(true);
    window.location.reload();
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post("/notifications/read-all");
      setData(d => ({ ...d, notifications: d.notifications.map(n => ({ ...n, read: true })) }));
      setToast({ message: "Toutes les notifications marquées comme lues", type: "success" });
    } catch (e) {
      setToast({ message: e.message || "Erreur", type: "error" });
    }
  };

  // RENDER CONTENT
  const renderContent = () => {
    if (error && !data.stats) {
      return <ErrorDisplay message={error} onRetry={handleRefresh} />;
    }

    switch (activePage) {
      case "dashboard":
        return <DashboardView data={data} loading={loading} />;
      case "utilisateurs":
        return <UsersView users={data.users} loading={loading} onRefresh={handleRefresh} />;
      case "etudiants":
        return <StudentsView students={data.students} loading={loading} onRefresh={handleRefresh} />;
      case "enseignants":
        return <TeachersView teachers={data.teachers} loading={loading} onRefresh={handleRefresh} />;
      case "emploi-du-temps":
        return <TimetableView schedule={data.schedule} teachers={data.teachers} loading={loading} onRefresh={handleRefresh} />;
      case "statistiques":
        return <StatsView data={data} loading={loading} />;
      case "logs":
        return <LogsView loading={loading} onRefresh={handleRefresh} />;
      case "configuration":
        return <ConfigView loading={loading} />;
      default:
        return <DashboardView data={data} loading={loading} />;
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
          {adminNavItems.map(item => {
            const Icon = Icons[item.icon];
            return (
              <Link
                key={item.slug}
                to={getAdminRoute(item.slug)}
                className={`dm-nav-item ${activePage === item.slug ? "active" : ""}`}
                onClick={() => setSidebarOpen(false)}
              >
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

      {/* Main */}
      <main className="dm-main">
        {/* Header */}
        <header className="dm-header">
          <div className="dm-header-left">
            <button className="dm-menu-btn" onClick={() => setSidebarOpen(true)}>
              <Icons.menu width={20} height={20} />
            </button>
            <span className="dm-header-title">{adminNavItems.find(i => i.slug === activePage)?.label || "Tableau de bord"}</span>
          </div>
          <div className="dm-header-right">
            {/* Notifications */}
            <div ref={notifRef} style={{ position: "relative" }}>
              <button className="dm-notif-btn" onClick={() => setNotifOpen(v => !v)}>
                <Icons.bell width={20} height={20} />
                {unreadCount > 0 && <span className="dm-notif-badge">{unreadCount}</span>}
              </button>
              {notifOpen && (
                <div className="dm-dropdown" style={{ width: "360px", maxHeight: "400px", overflow: "auto" }}>
                  <div className="dm-dropdown-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div className="dm-dropdown-name">Notifications</div>
                      <div className="dm-dropdown-email">{unreadCount} non lues</div>
                    </div>
                    {unreadCount > 0 && (
                      <button className="dm-btn dm-btn-sm dm-btn-secondary" onClick={handleMarkAllRead}>
                        Tout marquer lu
                      </button>
                    )}
                  </div>
                  {data.notifications.length === 0 ? (
                    <div className="dm-empty" style={{ padding: "20px" }}>
                      <p className="dm-empty-text">Aucune notification</p>
                    </div>
                  ) : (
                    data.notifications.slice(0, 8).map(n => (
                      <div key={n.id} className="dm-dropdown-item" style={{ borderLeft: n.read ? "none" : "3px solid var(--dm-primary)", padding: "12px" }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: n.read ? 400 : 600, fontSize: "var(--dm-font-sm)" }}>{n.title}</div>
                          <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)", marginTop: "4px" }}>{n.message}</div>
                          <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)", marginTop: "4px" }}>{formatDate(n.createdAt)}</div>
                        </div>
                      </div>
                    ))
                  )}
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
                  <Link to="/dashboard/admin" className="dm-dropdown-item" onClick={() => setProfileOpen(false)}>
                    <Icons.home width={16} height={16} /> Accueil
                  </Link>
                  <Link to="/profile" className="dm-dropdown-item" onClick={() => setProfileOpen(false)}>
                    <Icons.user width={16} height={16} /> Mon profil
                  </Link>
                  <div style={{ borderTop: "1px solid var(--dm-border)", marginTop: "8px", paddingTop: "8px" }}>
                    <button className="dm-dropdown-item danger" onClick={() => { setProfileOpen(false); onLogout(); }}>
                      <Icons.logout width={16} height={16} /> Déconnexion
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="dm-content">{renderContent()}</div>
      </main>

      {toast.message && <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "success" })} />}
    </div>
  );
}

// ============================================
// PAGE VIEWS
// ============================================

// 1. DASHBOARD VIEW
function DashboardView({ data, loading }) {
  if (loading) return <Loading message="Chargement du tableau de bord..." />;

  const stats = data.stats || {};
  const health = data.health || {};

  return (
    <div className="dm-dashboard-container">
      <div className="dm-hero-section compact">
        <h1 className="dm-hero-title">Vue globale</h1>
        <p className="dm-hero-subtitle">Vue d'ensemble de l'université - Année 2025-2026</p>
      </div>

      {/* Stats Grid */}
      <div className="dm-kpi-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        <KpiCard icon="students" tone="blue" label="Étudiants" value={stats.users?.students || data.students.length || 0} hint="Inscrits actifs" />
        <KpiCard icon="teachers" tone="green" label="Enseignants" value={stats.users?.teachers || data.teachers.length || 0} hint="Corps professoral" />
        <KpiCard icon="users" tone="orange" label="Administratifs" value={stats.users?.admins || 0} hint="Staff admin" />
        <KpiCard icon="users" tone="purple" label="Total utilisateurs" value={stats.users?.total || data.users.length || 0} hint="Tous rôles" />
      </div>

      {/* System Health */}
      <div className="dm-card dm-card-elevated" style={{ marginTop: "20px" }}>
        <div className="dm-card-header">
          <h3 className="dm-card-title"><Icons.server width={18} height={18} style={{ marginRight: "8px" }} /> Santé du système</h3>
        </div>
        <div className="dm-card-body">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
            <div className="dm-health-item">
              <div className="dm-health-icon green"><Icons.cpu width={20} height={20} /></div>
              <div className="dm-health-label">CPU</div>
              <div className="dm-health-value">{health.cpu || "12%"}</div>
            </div>
            <div className="dm-health-item">
              <div className="dm-health-icon blue"><Icons.database width={20} height={20} /></div>
              <div className="dm-health-label">Base de données</div>
              <div className="dm-health-value">{health.database || "Connectée"}</div>
            </div>
            <div className="dm-health-item">
              <div className="dm-health-icon purple"><Icons.hardDrive width={20} height={20} /></div>
              <div className="dm-health-label">Stockage</div>
              <div className="dm-health-value">{health.storage || "OK"}</div>
            </div>
            <div className="dm-health-item">
              <div className="dm-health-icon orange"><Icons.activity width={20} height={20} /></div>
              <div className="dm-health-label">Temps de réponse</div>
              <div className="dm-health-value">{health.responseTime || "45ms"}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Today */}
      <div className="dm-kpi-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginTop: "20px" }}>
        <KpiCard icon="user" tone="blue" label="Connexions aujourd'hui" value={stats.activity?.connectionsToday || 0} />
        <KpiCard icon="messageSquare" tone="green" label="Messages" value={stats.activity?.messagesToday || 0} />
        <KpiCard icon="book" tone="purple" label="Cours programmés" value={data.schedule.length} />
      </div>

      {/* Pending */}
      <div className="dm-kpi-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)", marginTop: "20px" }}>
        <KpiCard icon="requests" tone="orange" label="Demandes en attente" value={stats.pending?.requests || data.requests.filter(r => getStatusTone(r.status) === "orange").length} />
        <KpiCard icon="payments" tone="red" label="Paiements en attente" value={stats.pending?.payments || data.payments.filter(p => getStatusTone(p.status) === "orange").length} />
      </div>
    </div>
  );
}

// 2. USERS VIEW
function UsersView({ users, loading, onRefresh }) {
  const [filters, setFilters] = useState({ search: "", role: "all", status: "all" });
  const [filteredUsers, setFilteredUsers] = useState(users);

  useEffect(() => {
    let result = [...users];
    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(u => 
        (u.name || "").toLowerCase().includes(search) ||
        (u.email || "").toLowerCase().includes(search) ||
        (u.matricule || "").toLowerCase().includes(search)
      );
    }
    if (filters.role !== "all") {
      result = result.filter(u => u.role === filters.role);
    }
    if (filters.status !== "all") {
      result = result.filter(u => u.status === filters.status);
    }
    setFilteredUsers(result);
  }, [users, filters]);

  if (loading) return <Loading message="Chargement des utilisateurs..." />;

  if (users.length === 0) {
    return (
      <EmptyState
        icon={<Icons.users width={48} height={48} />}
        title="Aucun utilisateur"
        message="Aucun utilisateur n'a été trouvé dans la base de données."
        action={<button className="dm-btn dm-btn-primary" onClick={onRefresh}>Rafraîchir</button>}
      />
    );
  }

  return (
    <div>
      <div className="dm-page-header-compact">
        <div>
          <h1 className="dm-page-title-sm">Utilisateurs & Rôles</h1>
          <p className="dm-page-subtitle">{filteredUsers.length} utilisateurs</p>
        </div>
        <button className="dm-btn dm-btn-secondary" onClick={onRefresh}>
          <Icons.refresh width={16} height={16} />
        </button>
      </div>

      {/* Filters */}
      <div className="dm-filters">
        <div className="dm-filter dm-search">
          <Icons.search width={16} height={16} className="dm-search-icon" />
          <input
            className="dm-input"
            placeholder="Rechercher..."
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          />
        </div>
        <select
          className="dm-input dm-filter"
          value={filters.role}
          onChange={e => setFilters(f => ({ ...f, role: e.target.value }))}
        >
          <option value="all">Tous les rôles</option>
          <option value="student">Étudiant</option>
          <option value="teacher">Enseignant</option>
          <option value="admin_scolarite">Admin Scolarité</option>
          <option value="super_admin">Super Admin</option>
        </select>
        <select
          className="dm-input dm-filter"
          value={filters.status}
          onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
        >
          <option value="all">Tous les statuts</option>
          <option value="active">Actif</option>
          <option value="inactive">Inactif</option>
          <option value="pending">En attente</option>
        </select>
      </div>

      {/* Table */}
      <div className="dm-card dm-card-elevated">
        <div className="dm-card-body">
          <div className="dm-table-wrap">
            <table className="dm-table dm-table-hover">
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th>Rôle</th>
                  <th>Statut</th>
                  <th>Dernière connexion</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u, idx) => (
                  <tr key={u.id} style={{ animationDelay: `${idx * 0.03}s` }} className="dm-fade-in-row">
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div className="dm-avatar sm">{getInitials(u.name)}</div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{u.name}</div>
                          <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge tone={getStatusTone(u.role)}>
                        {u.roleLabel || u.role}
                      </Badge>
                    </td>
                    <td>
                      <Badge tone={getStatusTone(u.status)}>
                        {u.statusLabel || u.status}
                      </Badge>
                    </td>
                    <td>{formatDateShort(u.lastLogin)}</td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button className="dm-btn dm-btn-sm dm-btn-secondary dm-btn-hover">
                          <Icons.edit width={14} height={14} />
                        </button>
                        <button className="dm-btn dm-btn-sm dm-btn-secondary dm-btn-icon dm-btn-hover">
                          <Icons.trash width={14} height={14} />
                        </button>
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
}

// 3. STUDENTS VIEW
function StudentsView({ students, loading, onRefresh }) {
  const [filters, setFilters] = useState({ search: "", niveau: "", statut: "", pole: "" });

  const levels = useMemo(() => Array.from(new Set(students.map(s => s.niveau).filter(Boolean))), [students]);
  const statuses = useMemo(() => Array.from(new Set(students.map(s => s.statut).filter(Boolean))), [students]);
  const poles = useMemo(() => Array.from(new Set(students.map(s => s.pole).filter(Boolean))), [students]);

  const filtered = useMemo(() => {
    return students.filter(s => {
      const matchesSearch = !filters.search ||
        (s.name || "").toLowerCase().includes(filters.search.toLowerCase()) ||
        (s.matricule || "").toLowerCase().includes(filters.search.toLowerCase());
      const matchesNiveau = !filters.niveau || s.niveau === filters.niveau;
      const matchesStatut = !filters.statut || s.statut === filters.statut;
      const matchesPole = !filters.pole || s.pole === filters.pole;
      return matchesSearch && matchesNiveau && matchesStatut && matchesPole;
    });
  }, [students, filters]);

  if (loading) return <Loading message="Chargement des étudiants..." />;

  if (students.length === 0) {
    return (
      <EmptyState
        icon={<Icons.students width={48} height={48} />}
        title="Aucun étudiant"
        message="Aucun étudiant n'a été trouvé dans la base de données."
        action={<button className="dm-btn dm-btn-primary" onClick={onRefresh}>Rafraîchir</button>}
      />
    );
  }

  return (
    <div>
      <div className="dm-page-header-compact">
        <div>
          <h1 className="dm-page-title-sm">Gestion des Étudiants</h1>
          <p className="dm-page-subtitle">{filtered.length} étudiants - Année 2025-2026</p>
        </div>
        <button className="dm-btn dm-btn-secondary" onClick={onRefresh}>
          <Icons.refresh width={16} height={16} />
        </button>
      </div>

      {/* Filters */}
      <div className="dm-filters">
        <div className="dm-filter dm-search">
          <Icons.search width={16} height={16} className="dm-search-icon" />
          <input
            className="dm-input"
            placeholder="Rechercher..."
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          />
        </div>
        <select
          className="dm-input dm-filter"
          value={filters.niveau}
          onChange={e => setFilters(f => ({ ...f, niveau: e.target.value }))}
        >
          <option value="">Tous niveaux</option>
          {levels.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        <select
          className="dm-input dm-filter"
          value={filters.statut}
          onChange={e => setFilters(f => ({ ...f, statut: e.target.value }))}
        >
          <option value="">Tous statuts</option>
          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          className="dm-input dm-filter"
          value={filters.pole}
          onChange={e => setFilters(f => ({ ...f, pole: e.target.value }))}
        >
          <option value="">Tous pôles</option>
          {poles.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="dm-card dm-card-elevated">
        <div className="dm-card-body">
          <div className="dm-table-wrap">
            <table className="dm-table dm-table-hover">
              <thead>
                <tr>
                  <th>Étudiant</th>
                  <th>Matricule</th>
                  <th>Niveau</th>
                  <th>Pôle</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, idx) => (
                  <tr key={s.id} style={{ animationDelay: `${idx * 0.03}s` }} className="dm-fade-in-row">
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div className="dm-avatar sm">{getInitials(s.name)}</div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{s.name}</div>
                          <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{s.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{s.matricule || "-"}</td>
                    <td>{s.niveau || "-"}</td>
                    <td>{s.pole || "-"}</td>
                    <td><Badge tone={getStatusTone(s.statut)}>{s.statut || "-"}</Badge></td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button className="dm-btn dm-btn-sm dm-btn-secondary">
                          <Icons.eye width={14} height={14} />
                        </button>
                        <button className="dm-btn dm-btn-sm dm-btn-secondary">
                          <Icons.edit width={14} height={14} />
                        </button>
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
}

// 4. TEACHERS VIEW - CORRIGÉ
function TeachersView({ teachers, loading, onRefresh }) {
  const [filters, setFilters] = useState({ search: "", departement: "", statut: "" });

  const departments = useMemo(() => Array.from(new Set(teachers.map(t => t.departement).filter(Boolean))), [teachers]);
  const statuses = useMemo(() => Array.from(new Set(teachers.map(t => t.statut).filter(Boolean))), [teachers]);

  const filtered = useMemo(() => {
    return teachers.filter(t => {
      const matchesSearch = !filters.search ||
        (t.name || "").toLowerCase().includes(filters.search.toLowerCase()) ||
        (t.email || "").toLowerCase().includes(filters.search.toLowerCase());
      const matchesDept = !filters.departement || t.departement === filters.departement;
      const matchesStatus = !filters.statut || t.statut === filters.statut;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [teachers, filters]);

  if (loading) return <Loading message="Chargement des enseignants..." />;

  // Page blanche CORRIGÉE - toujours afficher quelque chose
  return (
    <div>
      <div className="dm-page-header-compact">
        <div>
          <h1 className="dm-page-title-sm">Gestion des Enseignants</h1>
          <p className="dm-page-subtitle">{filtered.length} enseignants</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="dm-btn dm-btn-secondary" onClick={onRefresh}>
            <Icons.refresh width={16} height={16} />
          </button>
          <button className="dm-btn dm-btn-primary">
            <Icons.plus width={16} height={16} style={{ marginRight: "8px" }} />
            Ajouter
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="dm-filters">
        <div className="dm-filter dm-search">
          <Icons.search width={16} height={16} className="dm-search-icon" />
          <input
            className="dm-input"
            placeholder="Rechercher un enseignant..."
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          />
        </div>
        <select
          className="dm-input dm-filter"
          value={filters.departement}
          onChange={e => setFilters(f => ({ ...f, departement: e.target.value }))}
        >
          <option value="">Tous départements</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select
          className="dm-input dm-filter"
          value={filters.statut}
          onChange={e => setFilters(f => ({ ...f, statut: e.target.value }))}
        >
          <option value="">Tous statuts</option>
          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Content - jamais vide */}
      {filtered.length === 0 ? (
        <div className="dm-card dm-card-elevated">
          <div className="dm-card-body">
            <EmptyState
              icon={<Icons.teachers width={48} height={48} />}
              title="Aucun enseignant trouvé"
              message={teachers.length === 0 
                ? "Aucun enseignant n'a été enregistré dans la base de données."
                : "Aucun enseignant ne correspond aux critères de recherche."
              }
              action={
                <button className="dm-btn dm-btn-primary" onClick={() => setFilters({ search: "", departement: "", statut: "" })}>
                  Réinitialiser les filtres
                </button>
              }
            />
          </div>
        </div>
      ) : (
        <div className="dm-card dm-card-elevated">
          <div className="dm-card-body">
            <div className="dm-table-wrap">
              <table className="dm-table dm-table-hover">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Email</th>
                    <th>Département</th>
                    <th>Spécialité</th>
                    <th>Grade</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t, idx) => (
                    <tr key={t.id} style={{ animationDelay: `${idx * 0.03}s` }} className="dm-fade-in-row">
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div className="dm-avatar sm">{getInitials(t.name)}</div>
                          <span style={{ fontWeight: 500 }}>{t.name}</span>
                        </div>
                      </td>
                      <td>{t.email || "-"}</td>
                      <td>{t.departement || "-"}</td>
                      <td>{t.specialite || "-"}</td>
                      <td>{t.grade || "-"}</td>
                      <td><Badge tone={getStatusTone(t.statut)}>{t.statut || "Actif"}</Badge></td>
                      <td>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button className="dm-btn dm-btn-sm dm-btn-secondary dm-btn-hover">
                            <Icons.eye width={14} height={14} />
                          </button>
                          <button className="dm-btn dm-btn-sm dm-btn-secondary dm-btn-hover">
                            <Icons.edit width={14} height={14} />
                          </button>
                          <button className="dm-btn dm-btn-sm dm-btn-danger dm-btn-icon dm-btn-hover">
                            <Icons.trash width={14} height={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 5. TIMETABLE VIEW
function TimetableView({ schedule, teachers, loading, onRefresh }) {
  const [filtreJour, setFiltreJour] = useState("");
  const [filtreGroupe, setFiltreGroupe] = useState("");

  const jours = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const groupes = useMemo(() => Array.from(new Set(schedule.map(s => s.groupe).filter(Boolean))), [schedule]);

  const filtered = useMemo(() => {
    return schedule.filter(s => {
      const matchJour = !filtreJour || s.jour === filtreJour;
      const matchGroupe = !filtreGroupe || s.groupe === filtreGroupe;
      return matchJour && matchGroupe;
    }).sort((a, b) => {
      const jourOrder = { "Lundi": 1, "Mardi": 2, "Mercredi": 3, "Jeudi": 4, "Vendredi": 5, "Samedi": 6 };
      if (jourOrder[a.jour] !== jourOrder[b.jour]) return jourOrder[a.jour] - jourOrder[b.jour];
      return (a.heureDebut || "").localeCompare(b.heureDebut || "");
    });
  }, [schedule, filtreJour, filtreGroupe]);

  if (loading) return <Loading message="Chargement de l'emploi du temps..." />;

  return (
    <div>
      <div className="dm-page-header-compact">
        <div>
          <h1 className="dm-page-title-sm">Emploi du temps</h1>
          <p className="dm-page-subtitle">{schedule.length} cours programmés</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="dm-btn dm-btn-secondary" onClick={onRefresh}>
            <Icons.refresh width={16} height={16} />
          </button>
          <button className="dm-btn dm-btn-primary">
            <Icons.plus width={16} height={16} style={{ marginRight: "8px" }} />
            Ajouter un cours
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="dm-filters">
        <select className="dm-input dm-filter" value={filtreJour} onChange={e => setFiltreJour(e.target.value)}>
          <option value="">Tous les jours</option>
          {jours.map(j => <option key={j} value={j}>{j}</option>)}
        </select>
        <select className="dm-input dm-filter" value={filtreGroupe} onChange={e => setFiltreGroupe(e.target.value)}>
          <option value="">Tous les groupes</option>
          {groupes.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="dm-card dm-card-elevated">
        <div className="dm-card-body">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<Icons.calendar width={48} height={48} />}
              title="Aucun cours"
              message="Aucun cours n'est programmé pour le moment."
            />
          ) : (
            <div className="dm-table-wrap">
              <table className="dm-table dm-table-hover">
                <thead>
                  <tr>
                    <th>Jour</th>
                    <th>Heure</th>
                    <th>Cours</th>
                    <th>Enseignant</th>
                    <th>Salle</th>
                    <th>Groupe</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s, idx) => (
                    <tr key={s.id} style={{ animationDelay: `${idx * 0.03}s` }} className="dm-fade-in-row">
                      <td><Badge tone="blue">{s.jour}</Badge></td>
                      <td>{s.heureDebut} - {s.heureFin}</td>
                      <td><strong>{s.cours}</strong></td>
                      <td>{s.enseignant?.name || s.enseignantName || "-"}</td>
                      <td>{s.salle || "-"}</td>
                      <td>{s.groupe || "-"}</td>
                      <td>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button className="dm-btn dm-btn-sm dm-btn-secondary">
                            <Icons.edit width={14} height={14} />
                          </button>
                          <button className="dm-btn dm-btn-sm dm-btn-danger">
                            <Icons.trash width={14} height={14} />
                          </button>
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
}

// 6. STATS VIEW
function StatsView({ data, loading }) {
  if (loading) return <Loading message="Chargement des statistiques..." />;

  return (
    <div>
      <div className="dm-page-header-compact">
        <div>
          <h1 className="dm-page-title-sm">Statistiques</h1>
          <p className="dm-page-subtitle">Analyse et rapports</p>
        </div>
      </div>

      <div className="dm-kpi-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
        <KpiCard icon="users" tone="blue" label="Répartition des rôles" value="Voir détails" />
        <KpiCard icon="activity" tone="green" label="Activité 7 jours" value="Voir détails" />
      </div>

      <div className="dm-card dm-card-elevated" style={{ marginTop: "20px" }}>
        <div className="dm-card-header">
          <h3 className="dm-card-title">Graphiques à venir</h3>
        </div>
        <div className="dm-card-body">
          <EmptyState
            icon={<Icons.chart width={48} height={48} />}
            title="Statistiques détaillées"
            message="Les graphiques et rapports détaillés seront disponibles prochainement."
          />
        </div>
      </div>
    </div>
  );
}

// 7. LOGS VIEW
function LogsView({ loading, onRefresh }) {
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(true);
  const [logsError, setLogsError] = useState(null);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setLogsLoading(true);
    setLogsError(null);
    try {
      const response = await api.get("/logs");
      setLogs(response.data || []);
    } catch (e) {
      setLogsError(e.message);
    } finally {
      setLogsLoading(false);
    }
  };

  const getLogIcon = (type) => {
    switch (type) {
      case "error": return <Icons.error width={16} height={16} />;
      case "warning": return <Icons.warning width={16} height={16} />;
      case "success": return <Icons.check width={16} height={16} />;
      case "security": return <Icons.shield width={16} height={16} />;
      default: return <Icons.info width={16} height={16} />;
    }
  };

  const getLogColor = (type) => {
    switch (type) {
      case "error": return "red";
      case "warning": return "orange";
      case "success": return "green";
      case "security": return "purple";
      default: return "blue";
    }
  };

  if (loading || logsLoading) return <Loading message="Chargement des logs..." />;

  if (logsError) {
    return <ErrorDisplay message={logsError} onRetry={loadLogs} />;
  }

  return (
    <div>
      <div className="dm-page-header-compact">
        <div>
          <h1 className="dm-page-title-sm">Logs système</h1>
          <p className="dm-page-subtitle">{logs.length} entrées</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="dm-btn dm-btn-secondary" onClick={loadLogs}>
            <Icons.refresh width={16} height={16} />
          </button>
          <button className="dm-btn dm-btn-primary">
            <Icons.download width={16} height={16} style={{ marginRight: "8px" }} />
            Exporter
          </button>
        </div>
      </div>

      <div className="dm-card dm-card-elevated">
        <div className="dm-card-body">
          {logs.length === 0 ? (
            <EmptyState
              icon={<Icons.logs width={48} height={48} />}
              title="Aucun log"
              message="Aucune activité n'a été enregistrée."
            />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {logs.map((log) => (
                <div key={log.id} className="dm-log-item" style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "12px", 
                  padding: "12px", 
                  borderRadius: "8px",
                  background: "var(--dm-surface)",
                  borderLeft: `4px solid var(--dm-${getLogColor(log.type)})`
                }}>
                  <div style={{ color: `var(--dm-${getLogColor(log.type)})` }}>
                    {getLogIcon(log.type)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500 }}>{log.actionLabel || log.action}</div>
                    <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)", marginTop: "4px" }}>
                      {log.description} • {formatDate(log.timestamp)}
                    </div>
                  </div>
                  <Badge tone={getLogColor(log.type)}>{log.type}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// 8. CONFIG VIEW
function ConfigView({ loading }) {
  const [config, setConfig] = useState({
    universityName: "Université Privée de Marrakech",
    academicYear: "2025-2026",
    maintenanceMode: false,
    emailNotifications: true,
  });

  if (loading) return <Loading message="Chargement..." />;

  return (
    <div>
      <div className="dm-page-header-compact">
        <div>
          <h1 className="dm-page-title-sm">Configuration</h1>
          <p className="dm-page-subtitle">Paramètres système</p>
        </div>
        <button className="dm-btn dm-btn-primary">
          <Icons.save width={16} height={16} style={{ marginRight: "8px" }} />
          Sauvegarder
        </button>
      </div>

      <div className="dm-card dm-card-elevated">
        <div className="dm-card-header">
          <h3 className="dm-card-title">Informations générales</h3>
        </div>
        <div className="dm-card-body">
          <div className="dm-grid-2">
            <div className="dm-form-group">
              <label className="dm-label">Nom de l'université</label>
              <input
                className="dm-input"
                value={config.universityName}
                onChange={e => setConfig(c => ({ ...c, universityName: e.target.value }))}
              />
            </div>
            <div className="dm-form-group">
              <label className="dm-label">Année académique</label>
              <input
                className="dm-input"
                value={config.academicYear}
                onChange={e => setConfig(c => ({ ...c, academicYear: e.target.value }))}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="dm-card dm-card-elevated" style={{ marginTop: "20px" }}>
        <div className="dm-card-header">
          <h3 className="dm-card-title">Paramètres système</h3>
        </div>
        <div className="dm-card-body">
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", background: "var(--dm-surface)", borderRadius: "8px" }}>
              <div>
                <div style={{ fontWeight: 500 }}>Mode maintenance</div>
                <div style={{ fontSize: "var(--dm-font-sm)", color: "var(--dm-text-muted)" }}>Rendre le site inaccessible aux utilisateurs</div>
              </div>
              <label className="dm-switch">
                <input
                  type="checkbox"
                  checked={config.maintenanceMode}
                  onChange={e => setConfig(c => ({ ...c, maintenanceMode: e.target.checked }))}
                />
                <span className="dm-switch-slider"></span>
              </label>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", background: "var(--dm-surface)", borderRadius: "8px" }}>
              <div>
                <div style={{ fontWeight: 500 }}>Notifications email</div>
                <div style={{ fontSize: "var(--dm-font-sm)", color: "var(--dm-text-muted)" }}>Envoyer des notifications par email</div>
              </div>
              <label className="dm-switch">
                <input
                  type="checkbox"
                  checked={config.emailNotifications}
                  onChange={e => setConfig(c => ({ ...c, emailNotifications: e.target.checked }))}
                />
                <span className="dm-switch-slider"></span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="dm-card dm-card-elevated" style={{ marginTop: "20px" }}>
        <div className="dm-card-header">
          <h3 className="dm-card-title">Sauvegardes</h3>
        </div>
        <div className="dm-card-body">
          <div style={{ display: "flex", gap: "12px" }}>
            <button className="dm-btn dm-btn-primary">
              <Icons.save width={16} height={16} style={{ marginRight: "8px" }} />
              Sauvegarde manuelle
            </button>
            <button className="dm-btn dm-btn-secondary">
              <Icons.download width={16} height={16} style={{ marginRight: "8px" }} />
              Exporter les données
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
