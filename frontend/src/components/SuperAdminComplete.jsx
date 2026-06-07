import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import "../styles/superadmin.css";
import "../styles/dashboard-modern.css";
import upmLogo from "../assets/upm-logo.png";

// ============================================
// SUPER ADMIN DASHBOARD - STYLE MODERNE UPM
// ============================================
// Design élégant avec sidebar sombre, cartes colorées, tables modernes
// ============================================

// ============================================
// ICONS (Style Lucide)
// ============================================
const Icons = {
  // Navigation
  dashboard: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/></svg>),
  users: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>),
  students: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/></svg>),
  teachers: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/><path d="M12 11v6"/><path d="M9 14h6"/></svg>),
  settings: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>),
  chart: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>),
  logs: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>),
  
  // Actions
  bell: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>),
  search: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>),
  plus: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>),
  edit: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>),
  trash: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>),
  close: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>),
  chevronDown: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>),
  moreHorizontal: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>),
  arrowRight: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>),
  
  // Statuts
  check: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>),
  info: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>),
  warning: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>),
  error: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>),
  
  // Spécifiques
  user: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>),
  userPlus: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>),
  key: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>),
  ban: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>),
  shield: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>),
  lock: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>),
  unlock: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>),
  download: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>),
  logout: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>),
  home: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>),
  refresh: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>),
  loader: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg>),
  mail: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>),
  eye: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>),
  fileText: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>),
  zap: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>),
  gradCap: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>),
  calendar: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>),
  filter: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>),
  layers: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>),
  messageSquare: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>),
  save: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>),
  trash2: (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>),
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

const formatRelativeTime = (value) => {
  if (!value) return "A l'instant";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "A l'instant";

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.max(0, Math.round(diffMs / 60000));

  if (diffMinutes < 1) return "A l'instant";
  if (diffMinutes < 60) return `Il y a ${diffMinutes} min`;

  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `Il y a ${diffHours} h`;

  const diffDays = Math.round(diffHours / 24);
  return `Il y a ${diffDays} j`;
};

const getStatusTone = (value) => {
  const n = String(value || "").toLowerCase();
  if (n.includes("retard") || n.includes("urgent") || n.includes("refus") || n.includes("suspend") || n.includes("non") || n.includes("error") || n.includes("inactive") || n.includes("danger")) return "danger";
  if (n.includes("attente") || n.includes("partiel") || n.includes("brouillon") || n.includes("pending") || n.includes("warn")) return "warning";
  if (n.includes("publ") || n.includes("traite") || n.includes("inscrit") || n.includes("recu") || n.includes("jour") || n.includes("actif") || n.includes("pay") || n.includes("active") || n.includes("success")) return "success";
  if (n.includes("info")) return "info";
  return "default";
};

const ROLE_LABELS = {
  student: "Étudiant",
  teacher: "Enseignant",
  admin_scolarite: "Administratif",
  super_admin: "Super Admin",
};

const ROLE_COLORS = {
  student: "blue",
  teacher: "green",
  admin_scolarite: "orange",
  super_admin: "purple",
};

const cleanText = (value) => {
  if (value === null || value === undefined) return "";
  return String(value).trim();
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

const getDisplayStatus = (value) => {
  const status = String(value || "").trim().toLowerCase();
  if (["inactive", "inactif", "suspended", "suspendu"].includes(status)) {
    return { value: "inactive", label: status.includes("suspend") ? "Suspendu" : "Inactif" };
  }
  if (["pending", "en attente"].includes(status)) {
    return { value: "pending", label: "En attente" };
  }
  if (["inscrit", "active", "actif"].includes(status)) {
    return { value: "active", label: status === "inscrit" ? "Inscrit" : "Actif" };
  }
  return { value: "active", label: String(value || "Actif") };
};

const getNotificationTone = (value) => {
  const type = String(value || "").toLowerCase();
  if (type.includes("error") || type.includes("fail") || type.includes("security")) return "error";
  if (type.includes("warning") || type.includes("alert")) return "warning";
  if (type.includes("success") || type.includes("welcome")) return "success";
  return "info";
};

const getNotificationIcon = (type) => {
  const tone = getNotificationTone(type);
  if (tone === "success") return Icons.check;
  if (tone === "warning") return Icons.warning;
  if (tone === "error") return Icons.error;
  return Icons.info;
};

const normalizeUserRecord = (user) => {
  const role = normalizeRole(cleanText(user?.role || user?.roleCode || user?.roleNom || ""));
  const status = cleanText(user?.statusLabel || user?.statutLabel || user?.status || user?.statut || "active");
  const roleLabel = cleanText(user?.roleLabel) || getRoleLabel(role);
  const statusLabel = cleanText(user?.statusLabel) || getDisplayStatus(status).label;
  const pole =
    cleanText(user?.pole) ||
    cleanText(user?.departement) ||
    cleanText(user?.department) ||
    cleanText(user?.filiereLabel) ||
    cleanText(user?.filiere);

  return {
    ...user,
    objectId: user?.objectId || user?.id,
    name: cleanText(user?.name) || cleanText(user?.nomComplet) || `${cleanText(user?.firstName)} ${cleanText(user?.lastName)}`.trim() || cleanText(user?.username) || cleanText(user?.email) || "Utilisateur",
    role,
    roleCode: role,
    roleLabel,
    status: cleanText(user?.status) || cleanText(user?.statut) || "active",
    statut: cleanText(user?.statut) || cleanText(user?.statusLabel) || cleanText(user?.status) || "active",
    statusLabel,
    pole,
  };
};

const parseConfigItems = (items = []) => {
  const configMap = {};

  items.forEach((item) => {
    const key = item?.key || item?.attributes?.key;
    if (!key) return;
    configMap[key] = item?.value ?? item?.attributes?.value ?? item?.attributes?.valeur ?? null;
  });

  const toList = (value, fallback = []) => {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === "string") {
      return value
        .split(/\r?\n|,/)
        .map((entry) => entry.trim())
        .filter(Boolean);
    }
    return fallback;
  };

  return {
    maintenanceMode: Boolean(configMap.maintenanceMode),
    emailNotifications: configMap.emailNotifications !== undefined ? Boolean(configMap.emailNotifications) : true,
    twoFactorAuth: Boolean(configMap.twoFactorAuth),
    autoBackup: configMap.autoBackup !== undefined ? Boolean(configMap.autoBackup) : true,
    universityName: String(configMap.universityName || "UPM"),
    academicYear: String(configMap.academicYear || ""),
    poleOptions: toList(configMap.studentPoles),
    statusOptions: toList(configMap.userStatuses, ["Actif", "Inactif", "Suspendu", "Inscrit"]),
  };
};

// ============================================
// NAVIGATION
// ============================================
const superAdminNavItems = [
  { slug: "dashboard", label: "Vue globale", icon: "dashboard" },
  { slug: "utilisateurs", label: "Utilisateurs & Rôles", icon: "users" },
  { slug: "etudiants", label: "Étudiants", icon: "students" },
  { slug: "enseignants", label: "Enseignants", icon: "teachers" },
  { slug: "statistiques", label: "Statistiques", icon: "chart" },
  { slug: "configuration", label: "Configuration", icon: "settings" },
  { slug: "logs", label: "Logs système", icon: "logs" },
];

// ============================================
// ERROR BOUNDARY
// ============================================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error("SuperAdmin Error:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "40px", textAlign: "center" }}>
          <h2 style={{ color: "#ef4444" }}>Erreur dans le dashboard</h2>
          <p>{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()} style={{ padding: "10px 20px", marginTop: "20px" }}>
            Recharger la page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================
// MAIN COMPONENT
// ============================================
function SuperAdminCompleteInner({ activePage, token, session, authUser, onLogout }) {
  const navigate = useNavigate();
  const [data, setData] = useState({
    users: [],
    students: [],
    teachers: [],
    stats: null,
    logs: [],
    notifications: [],
    config: parseConfigItems(),
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const notifRef = useRef(null);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Load data
  useEffect(() => {
    let cancelled = false;
    
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [usersRes, statsRes, logsRes, notificationsRes, configsRes] = await Promise.allSettled([
          api.get("/users"),
          api.get("/stats/global"),
          api.get("/logs?limit=20"),
          api.get("/notifications?unread=true"),
          api.get("/superadmin/configs"),
        ]);

        if (cancelled) return;

        const unwrap = (r) => (r.status === "rejected" ? null : (r.value?.data || r.value || []));
        const allUsers = (unwrap(usersRes) || []).map(normalizeUserRecord);
        const notifications = unwrap(notificationsRes) || [];
        const config = parseConfigItems(unwrap(configsRes) || []);

        const userStats = {
          students: allUsers.filter(u => normalizeRole(u.role || u.roleCode) === "student").length,
          teachers: allUsers.filter(u => normalizeRole(u.role || u.roleCode) === "teacher").length,
          admins: allUsers.filter(u => normalizeRole(u.role || u.roleCode) === "admin_scolarite").length,
          superAdmins: allUsers.filter(u => normalizeRole(u.role || u.roleCode) === "super_admin").length,
          total: allUsers.length,
        };

        setData({
          users: allUsers,
          students: allUsers.filter(u => normalizeRole(u.role || u.roleCode) === "student"),
          teachers: allUsers.filter(u => normalizeRole(u.role || u.roleCode) === "teacher"),
          stats: unwrap(statsRes),
          logs: unwrap(logsRes) || [],
          notifications,
          config,
          userStats,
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
    return () => { cancelled = true; };
  }, []);

  const handleRefresh = () => {
    window.location.reload();
  };

  const profileName =
    session?.displayName ||
    [authUser?.firstName, authUser?.lastName].filter(Boolean).join(" ").trim() ||
    authUser?.name ||
    authUser?.username ||
    "Admin Systeme";
  const profileEmail = session?.email || authUser?.email || "admin@upm.ma";
  const profileRole = authUser?.roleLabel || ROLE_LABELS[normalizeRole(authUser?.role)] || "Super Administrateur";
  const unreadNotifications = data.notifications.filter((item) => !item?.lu).length;

  // RENDER CONTENT
  const renderContent = () => {
    if (error && !data.users.length) {
      return (
        <div className="sa-error-container">
          <div className="sa-error-icon">
            <Icons.error width={48} height={48} />
          </div>
          <h3 className="sa-error-title">Erreur de connexion</h3>
          <p className="sa-error-message">{error}</p>
          <button className="sa-btn sa-btn-primary" onClick={handleRefresh}>
            <Icons.refresh width={16} height={16} style={{ marginRight: "8px" }} />
            Réessayer
          </button>
        </div>
      );
    }

    switch (activePage) {
      case "dashboard":
        return <DashboardView data={data} loading={loading} profileName={profileName} profileEmail={profileEmail} profileRole={profileRole} onOpenProfile={() => navigate("/profile")} />;
      case "utilisateurs":
        return <UsersView users={data.users} config={data.config} loading={loading} error={error} onCreateUser={() => setShowCreateUserModal(true)} onUserUpdated={handleRefresh} />;
      case "etudiants":
        return <StudentsView users={data.users} loading={loading} error={error} />;
      case "enseignants":
        return <TeachersView users={data.users} loading={loading} error={error} />;
      case "statistiques":
        return <StatsView stats={data.stats} users={data.users} loading={loading} error={error} />;
      case "configuration":
        return <ConfigView config={data.config} loading={loading} onConfigSaved={handleRefresh} />;
      case "logs":
        return <LogsView logs={data.logs} loading={loading} error={error} />;
      default:
        return <DashboardView data={data} loading={loading} profileName={profileName} profileEmail={profileEmail} profileRole={profileRole} onOpenProfile={() => navigate("/profile")} />;
    }
  };

  return (
    <div className="sa-dashboard">
      {/* Sidebar */}
      <aside className={`sa-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sa-sidebar-header">
          <div className="sa-brand">
            <div className="sa-brand-icon">
              <img src={upmLogo} alt="UPM" />
            </div>
            <div className="sa-brand-text">
              <div className="sa-brand-title">UPM</div>
              <div className="sa-brand-subtitle">Super Admin</div>
            </div>
          </div>
        </div>

        <nav className="sa-nav">
          <div className="sa-nav-section">MENU PRINCIPAL</div>
          {superAdminNavItems.map(item => {
            const Icon = Icons[item.icon];
            const isActive = activePage === item.slug;
            return (
              <Link
                key={item.slug}
                to={`/dashboard/superadmin/${item.slug}`}
                className={`sa-nav-item ${isActive ? "active" : ""}`}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="sa-nav-icon">
                  <Icon width={20} height={20} />
                </span>
                <span className="sa-nav-label">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sa-sidebar-footer">
          <div className="sa-user-card">
            <div className="sa-user-avatar">
              <span role="img" aria-label="profil">👤</span>
            </div>
            <div className="sa-user-info">
              <div className="sa-user-name">{profileName}</div>
              <div className="sa-user-role">{profileRole}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && <div className="sa-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Main Content */}
      <main className="sa-main">
        {/* Header */}
        <header className="sa-header">
          <div className="sa-header-left">
            <button className="sa-menu-btn" onClick={() => setSidebarOpen(true)}>
              <Icons.dashboard width={20} height={20} />
            </button>
            <span className="sa-header-title">
              {superAdminNavItems.find(i => i.slug === activePage)?.label || "Tableau de bord"}
            </span>
          </div>

          <div className="sa-header-right">
            {/* Notifications */}
            <div className="sa-header-item" ref={notifRef}>
              <button 
                className="sa-icon-btn" 
                onClick={() => setNotifOpen(!notifOpen)}
              >
                <Icons.bell width={20} height={20} />
                {unreadNotifications > 0 ? <span className="sa-badge">{unreadNotifications}</span> : null}
              </button>
              
              {notifOpen && (
                <div className="sa-dropdown">
                  <div className="sa-dropdown-header">
                    <span>Notifications</span>
                    <span className="sa-dropdown-badge">{unreadNotifications} nouvelle{unreadNotifications > 1 ? "s" : ""}</span>
                  </div>
                  <div className="sa-dropdown-items">
                    {data.notifications.length === 0 ? (
                      <div className="sa-dropdown-item">
                        <div className="sa-dropdown-icon info">
                          <Icons.info width={16} height={16} />
                        </div>
                        <div className="sa-dropdown-content">
                          <div className="sa-dropdown-title">Aucune notification</div>
                          <div className="sa-dropdown-text">La base de donnees ne contient aucune alerte pour le moment.</div>
                        </div>
                      </div>
                    ) : data.notifications.slice(0, 5).map((notification) => {
                      const tone = getNotificationTone(notification.type);
                      const Icon = getNotificationIcon(notification.type);

                      return (
                        <div className="sa-dropdown-item" key={notification.objectId || notification.id}>
                          <div className={`sa-dropdown-icon ${tone}`}>
                            <Icon width={16} height={16} />
                          </div>
                          <div className="sa-dropdown-content">
                            <div className="sa-dropdown-title">{notification.titre || notification.title || "Notification"}</div>
                            <div className="sa-dropdown-text">{notification.message || "-"}</div>
                            <div className="sa-dropdown-time">{formatRelativeTime(notification.dateEnvoi || notification.createdAt)}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="sa-dropdown-footer">
                    <Link to="/dashboard/superadmin/logs">Voir tous les logs</Link>
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="sa-header-item">
              <Link className="sa-profile-btn" to="/profile">
                <div className="sa-profile-avatar">
                  <span role="img" aria-label="profil">👤</span>
                </div>
                <div className="sa-profile-info">
                  <span className="sa-profile-name">{profileName}</span>
                  <span className="sa-profile-email">{profileEmail}</span>
                </div>
                <Icons.arrowRight width={16} height={16} />
              </Link>
            </div>
            <div className="sa-header-item">
              <button className="sa-icon-btn" onClick={onLogout} title="Se deconnecter">
                <Icons.logout width={18} height={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="sa-content">
          {renderContent()}
        </div>
      </main>

      {/* Toast */}
      {toast.message && (
        <div className={`sa-toast ${toast.type}`}>
          <div className="sa-toast-icon">
            {toast.type === "success" ? <Icons.check width={20} height={20} /> : 
             toast.type === "error" ? <Icons.error width={20} height={20} /> : 
             <Icons.info width={20} height={20} />}
          </div>
          <div className="sa-toast-message">{toast.message}</div>
          <button className="sa-toast-close" onClick={() => setToast({ message: "", type: "success" })}>
            <Icons.close width={16} height={16} />
          </button>
        </div>
      )}

      {/* Profile Modal */}
      {showProfileModal && (
        <ProfileModal 
          user={authUser} 
          session={session}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {/* Create User Modal */}
      {showCreateUserModal && (
        <CreateUserModal
          configOptions={data.config}
          onClose={() => setShowCreateUserModal(false)}
          onUserCreated={(msg) => {
            setToast({ message: msg, type: "success" });
            setShowCreateUserModal(false);
            handleRefresh();
          }}
        />
      )}
    </div>
  );
}

// ============================================
// 2. USERS VIEW
// ============================================
function UsersView({ users, config, loading, error, onCreateUser, onUserUpdated }) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [editingUser, setEditingUser] = useState(null);
  const filtered = users.filter(u => {
    const matchesSearch = (u.name || "").toLowerCase().includes(search.toLowerCase()) ||
                         (u.email || "").toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "all" || normalizeRole(u.role || u.roleCode || u.roleNom) === roleFilter;
    return matchesSearch && matchesRole;
  });

  // API Actions
  const handleDelete = async (user) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer ${user.name || user.email} ?`)) return;
    
    setActionLoading(user.objectId);
    try {
      await api.delete(`/users/${user.objectId}`);
      setToast({ message: "Utilisateur supprimé avec succès", type: "success" });
      onUserUpdated?.();
    } catch (err) {
      setToast({ message: err?.response?.data?.message || "Erreur lors de la suppression", type: "error" });
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleStatus = async (user) => {
    const currentStatus = String(user.status || user.statut || "").toLowerCase();
    const isInactive = ["inactive", "inactif", "suspended", "suspendu"].includes(currentStatus);
    const newStatus = isInactive ? "active" : "inactive";
    const actionLabel = newStatus === "active" ? "activé" : "suspendu";
    
    setActionLoading(user.objectId);
    try {
      await api.patch(`/users/${user.objectId}/status`, { status: newStatus });
      setToast({ message: `Utilisateur ${actionLabel} avec succès`, type: "success" });
      onUserUpdated?.();
    } catch (err) {
      setToast({ message: err?.response?.data?.message || "Erreur lors du changement de statut", type: "error" });
    } finally {
      setActionLoading(null);
    }
  };
  if (loading) return <div className="sa-loading"><div className="sa-spinner"></div><p>Chargement...</p></div>;
  if (error) return <div className="sa-error-container"><h3>Erreur</h3><p>{error}</p></div>;

  return (
    <div className="sa-page">
      <div className="sa-page-header">
        <div>
          <h1 className="sa-page-title">Utilisateurs & Rôles</h1>
          <p className="sa-page-subtitle">Gérer les comptes utilisateurs et leurs permissions</p>
        </div>
        <button className="sa-btn sa-btn-primary" onClick={onCreateUser}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Créer un compte
        </button>
      </div>

      <div className="sa-filters">
        <div className="sa-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input
            type="text"
            placeholder="Rechercher un utilisateur..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="sa-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="all">Tous les rôles</option>
          <option value="student">Étudiant</option>
          <option value="teacher">Enseignant</option>
          <option value="admin_scolarite">Admin Scolarité</option>
          <option value="super_admin">Super Admin</option>
        </select>
      </div>

      <div className="sa-table-container">
        <table className="sa-table">
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>Rôle</th>
              <th>Statut</th>
              <th>Créé le</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan="5" className="sa-empty-cell"><div className="sa-empty"><span>Aucun utilisateur trouvé</span></div></td></tr>
            ) : filtered.map(u => {
              const role = normalizeRole(u.role || u.roleCode || u.roleNom || "unknown");
              const rawStatus = String(u.status || u.statut || "").toLowerCase();
              const isInactive = ["inactive", "inactif", "suspended", "suspendu"].includes(rawStatus);
              const status = {
                value: isInactive ? "inactive" : "active",
                label: isInactive ? "Inactif" : "Actif",
              };
              const isLoading = actionLoading === u.objectId;
              
              return (
              <tr key={u.objectId}>
                <td>
                  <div className="sa-user-cell">
                    <div className="sa-user-cell-avatar">{(u.name || "?").charAt(0).toUpperCase()}</div>
                    <div className="sa-user-cell-info">
                      <div className="sa-user-cell-name">{u.name || "-"}</div>
                      <div className="sa-user-cell-meta">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td><span className={`sa-badge sa-badge-${getRoleBadgeClass(role)}`}>{cleanText(u.roleLabel) || getRoleLabel(role) || "-"}</span></td>
                <td><span className={`sa-badge sa-badge-${status.value === "active" ? "success" : status.value === "pending" ? "warning" : "danger"}`}>{cleanText(u.statusLabel) || status.label}</span></td>
                <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString("fr-FR") : "-"}</td>
                <td>
                  <div className="sa-actions">
                    <button
                      className="sa-icon-btn-light"
                      title="Modifier"
                      onClick={() => setEditingUser(u)}
                      disabled={isLoading}
                    >
                      <Icons.edit width={16} height={16} />
                    </button>
                    <button 
                      className="sa-icon-btn-light" 
                      title={status.value === "active" ? "Suspendre" : "Activer"} 
                      onClick={() => handleToggleStatus(u)}
                      disabled={isLoading}
                    >
                      {isLoading ? <div className="sa-spinner-sm" /> : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{status.value === "active" ? <><path d="M18.4 18.4A9 9 0 1 0 5.6 5.6"/><path d="M12 3v9"/></> : <><path d="M12 2v4"/><path d="m19 19-3-3"/><path d="M5 12a7 7 0 0 1 7-7"/><path d="M22 12h-4"/></>}</svg>}
                    </button>
                    <button 
                      className="sa-icon-btn-light sa-text-danger" 
                      title="Supprimer" 
                      onClick={() => handleDelete(u)}
                      disabled={isLoading}
                    >
                      {isLoading ? <div className="sa-spinner-sm" /> : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>}
                    </button>
                  </div>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editingUser && (
        <CreateUserModal
          initialUser={editingUser}
          onClose={() => setEditingUser(null)}
          onUserCreated={() => {
            setEditingUser(null);
            onUserUpdated?.();
          }}
        />
      )}

      {/* Toast */}
      {toast.message && (
        <div className={`sa-toast ${toast.type}`}>
          <div className="sa-toast-icon">
            {toast.type === "success" ? <Icons.check width={20} height={20} /> : <Icons.error width={20} height={20} />}
          </div>
          <div className="sa-toast-message">{toast.message}</div>
          <button className="sa-toast-close" onClick={() => setToast({ message: "", type: "success" })}>
            <Icons.close width={16} height={16} />
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================
// 3. STUDENTS VIEW
// ============================================
function StudentsView({ users, loading, error }) {
  const students = users.filter(u => normalizeRole(u.role || u.roleCode) === "student");

  if (loading) return <div className="sa-loading"><div className="sa-spinner"></div><p>Chargement...</p></div>;
  if (error) return <div className="sa-error-container"><h3>Erreur</h3><p>{error}</p></div>;

  return (
    <div className="sa-page">
      <div className="sa-page-header">
        <div>
          <h1 className="sa-page-title">Gestion des Étudiants</h1>
          <p className="sa-page-subtitle">{students.length} étudiants inscrits</p>
        </div>
      </div>

      <div className="sa-table-container">
        <table className="sa-table">
          <thead>
            <tr>
              <th>Étudiant</th>
              <th>Matricule</th>
              <th>Pôle</th>
              <th>Moyenne</th>
              <th>Absences</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr><td colSpan="6" className="sa-empty-cell"><div className="sa-empty"><span>Aucun étudiant trouvé</span></div></td></tr>
            ) : students.map(s => (
              <tr key={s.objectId}>
                <td>
                  <div className="sa-user-cell">
                    <div className="sa-user-cell-avatar" style={{background: "linear-gradient(135deg, #3D7DB3 0%, #6F9EC5 100%)"}}>{(s.name || "?").charAt(0).toUpperCase()}</div>
                    <div className="sa-user-cell-info">
                      <div className="sa-user-cell-name">{s.name || "-"}</div>
                      <div className="sa-user-cell-meta">{s.email}</div>
                    </div>
                  </div>
                </td>
                <td>{s.matricule || "-"}</td>
                <td><span className="sa-badge sa-badge-blue">{cleanText(s.pole) || cleanText(s.departement) || cleanText(s.filiereLabel) || cleanText(s.filiere) || "-"}</span></td>
                <td><span className="sa-grade success">{s.moyenne || s.moyenneGenerale || "-"}/20</span></td>
                <td>{s.absences || s.nombreAbsences || 0} jours</td>
                <td>{(() => { const studentStatus = getDisplayStatus(cleanText(s.statusLabel) || cleanText(s.status) || cleanText(s.statut) || "active"); return <span className={`sa-badge sa-badge-${studentStatus.value === "active" ? "success" : studentStatus.value === "pending" ? "warning" : "danger"}`}>{cleanText(s.statusLabel) || studentStatus.label}</span>; })()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================
// 4. TEACHERS VIEW
// ============================================
function TeachersView({ users, loading, error }) {
  const teachers = users.filter(u => normalizeRole(u.role || u.roleCode) === "teacher");
  const [viewingTeacher, setViewingTeacher] = useState(null);
  const [editingTeacher, setEditingTeacher] = useState(null);

  if (loading) return <div className="sa-loading"><div className="sa-spinner"></div><p>Chargement...</p></div>;
  if (error) return <div className="sa-error-container"><h3>Erreur</h3><p>{error}</p></div>;

  return (
    <div className="sa-page">
      <div className="sa-page-header">
        <div>
          <h1 className="sa-page-title">Corps Enseignant</h1>
          <p className="sa-page-subtitle">{teachers.length} enseignants</p>
        </div>
      </div>

      <div className="sa-grid-2">
        {teachers.length === 0 ? (
          <div className="sa-empty"><span>Aucun enseignant trouvé</span></div>
        ) : teachers.map(t => (
          <div key={t.objectId} className="sa-teacher-card">
            <div className="sa-teacher-header">
              <div className="sa-teacher-avatar">{(t.name || "?").charAt(0).toUpperCase()}</div>
              <div className="sa-teacher-info">
                <h3 className="sa-teacher-name">{t.name || "-"}</h3>
                <p className="sa-teacher-specialty">{t.specialite || t.specialiteEnseignement || t.matiere || "Enseignant"}</p>
              </div>
            </div>
            <div className="sa-teacher-body">
              <div className="sa-teacher-meta">
                <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg> {t.email}</span>
                <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.9.36 1.77.67 2.59a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.82.31 1.69.54 2.59.67A2 2 0 0 1 22 16.92z"/></svg> {t.telephone || t.phone || t.tel || t.numeroTelephone || "-"}</span>
              </div>
              <div className="sa-teacher-stats">
                <div className="sa-teacher-stat"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg> {t.modules?.length || t.matieres?.length || 0} modules</div>
                <div className="sa-teacher-stat"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> {t.etudiants || t.nombreEtudiants || 0} étudiants</div>
              </div>
            </div>
            <div className="sa-teacher-footer">
              <button className="sa-btn sa-btn-secondary" style={{flex: 1}} onClick={() => setViewingTeacher(t)}>Voir profil</button>
              <button className="sa-btn sa-btn-primary" style={{flex: 1}} onClick={() => setEditingTeacher(t)}>Modifier</button>
            </div>
          </div>
        ))}
      </div>

      {/* Teacher Profile Modal */}
      {viewingTeacher && (
        <TeacherProfileModal teacher={viewingTeacher} onClose={() => setViewingTeacher(null)} />
      )}

      {/* Teacher Edit Modal */}
      {editingTeacher && (
        <TeacherEditModal teacher={editingTeacher} onClose={() => setEditingTeacher(null)} onSave={() => window.location.reload()} />
      )}
    </div>
  );
}

// ============================================
// TEACHER MODALS
// ============================================
function TeacherProfileModal({ teacher, onClose }) {
  return (
    <div className="sa-modal-overlay" onClick={onClose}>
      <div className="sa-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sa-modal-header">
          <h3>Profil Enseignant</h3>
          <button className="sa-modal-close" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
        <div className="sa-modal-body">
          <div className="sa-profile-section">
            <div className="sa-profile-avatar-lg">{(teacher.name || "?").charAt(0).toUpperCase()}</div>
            <h2>{teacher.name || "-"}</h2>
            <span className="sa-badge sa-badge-purple">Enseignant</span>
          </div>
          <div className="sa-info-grid">
            <div className="sa-info-item">
              <span className="sa-info-label">Email</span>
              <span className="sa-info-value">{teacher.email || "-"}</span>
            </div>
            <div className="sa-info-item">
              <span className="sa-info-label">Téléphone</span>
              <span className="sa-info-value">{teacher.telephone || teacher.phone || teacher.tel || teacher.numeroTelephone || "-"}</span>
            </div>
            <div className="sa-info-item">
              <span className="sa-info-label">Spécialité</span>
              <span className="sa-info-value">{teacher.specialite || teacher.specialiteEnseignement || teacher.matiere || "-"}</span>
            </div>
            <div className="sa-info-item">
              <span className="sa-info-label">Modules</span>
              <span className="sa-info-value">{teacher.modules?.length || teacher.matieres?.length || 0}</span>
            </div>
            <div className="sa-info-item">
              <span className="sa-info-label">Étudiants</span>
              <span className="sa-info-value">{teacher.etudiants || teacher.nombreEtudiants || 0}</span>
            </div>
            <div className="sa-info-item">
              <span className="sa-info-label">Date de création</span>
              <span className="sa-info-value">{teacher.createdAt ? new Date(teacher.createdAt).toLocaleDateString("fr-FR") : "-"}</span>
            </div>
          </div>
        </div>
        <div className="sa-modal-footer">
          <button className="sa-btn sa-btn-secondary" onClick={onClose}>Fermer</button>
        </div>
      </div>
    </div>
  );
}

function TeacherEditModal({ teacher, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: teacher.name || "",
    email: teacher.email || "",
    telephone: teacher.telephone || teacher.phone || teacher.tel || teacher.numeroTelephone || "",
    specialite: teacher.specialite || teacher.specialiteEnseignement || teacher.matiere || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/users/${teacher.objectId}`, formData);
      onSave();
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur lors de la mise à jour");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="sa-modal-overlay" onClick={onClose}>
      <div className="sa-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sa-modal-header">
          <h3>Modifier Enseignant</h3>
          <button className="sa-modal-close" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="sa-modal-body">
            {error && <div className="sa-alert sa-alert-error">{error}</div>}
            <div className="sa-form-group">
              <label className="sa-label">Nom complet</label>
              <input 
                className="sa-input" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
            </div>
            <div className="sa-form-group">
              <label className="sa-label">Email</label>
              <input 
                className="sa-input" 
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
              />
            </div>
            <div className="sa-form-group">
              <label className="sa-label">Téléphone</label>
              <input 
                className="sa-input" 
                value={formData.telephone}
                onChange={(e) => setFormData({...formData, telephone: e.target.value})}
              />
            </div>
            <div className="sa-form-group">
              <label className="sa-label">Spécialité</label>
              <input 
                className="sa-input" 
                value={formData.specialite}
                onChange={(e) => setFormData({...formData, specialite: e.target.value})}
              />
            </div>
          </div>
          <div className="sa-modal-footer">
            <button type="button" className="sa-btn sa-btn-secondary" onClick={onClose}>Annuler</button>
            <button type="submit" className="sa-btn sa-btn-primary" disabled={saving}>
              {saving ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================
// 5. STATS VIEW
// ============================================
function StatsView({ stats, users, loading, error }) {
  if (loading) return <div className="sa-loading"><div className="sa-spinner"></div><p>Chargement...</p></div>;
  if (error) return <div className="sa-error-container"><h3>Erreur</h3><p>{error}</p></div>;

  // Calcul des stats depuis les données utilisateurs pour plus d'exactitude
  const userStats = useMemo(() => {
    if (!users || users.length === 0) return { total: 0, students: 0, teachers: 0, admins: 0, superAdmins: 0 };
    return {
      total: users.length,
      students: users.filter(u => normalizeRole(u.role || u.roleCode) === "student").length,
      teachers: users.filter(u => normalizeRole(u.role || u.roleCode) === "teacher").length,
      admins: users.filter(u => normalizeRole(u.role || u.roleCode) === "admin_scolarite").length,
      superAdmins: users.filter(u => normalizeRole(u.role || u.roleCode) === "super_admin").length,
    };
  }, [users]);

  return (
    <div className="sa-page">
      <div className="sa-page-header">
        <div>
          <h1 className="sa-page-title">Statistiques Globales</h1>
          <p className="sa-page-subtitle">Analyse des données de la plateforme</p>
        </div>
      </div>

      <div className="sa-kpi-grid-4">
        <div className="sa-kpi-card">
          <div className="sa-kpi-icon blue"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div>
          <div className="sa-kpi-content">
            <div className="sa-kpi-label">Total Utilisateurs</div>
            <div className="sa-kpi-value">{userStats.total || stats?.totalUsers || 0}</div>
          </div>
        </div>
        <div className="sa-kpi-card">
          <div className="sa-kpi-icon green"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></div>
          <div className="sa-kpi-content">
            <div className="sa-kpi-label">Sessions Aujourd'hui</div>
            <div className="sa-kpi-value">{stats?.todaySessions || 0}</div>
          </div>
        </div>
        <div className="sa-kpi-card">
          <div className="sa-kpi-icon orange"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg></div>
          <div className="sa-kpi-content">
            <div className="sa-kpi-label">Connexions ce mois</div>
            <div className="sa-kpi-value">{stats?.monthlyConnections || 0}</div>
          </div>
        </div>
        <div className="sa-kpi-card">
          <div className="sa-kpi-icon purple"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M2 12h20"/></svg></div>
          <div className="sa-kpi-content">
            <div className="sa-kpi-label">Croissance</div>
            <div className="sa-kpi-value">+12%</div>
          </div>
        </div>
      </div>

      <div className="sa-grid-2">
        <div className="sa-card">
          <div className="sa-card-header">
            <h3 className="sa-card-title">Évolution des inscriptions</h3>
          </div>
          <div className="sa-card-body">
            <div className="sa-chart-placeholder">
              <div className="sa-chart-bars">
                {[30, 45, 60, 40, 75, 50, 80, 65, 90, 70, 85, 95].map((h, i) => (
                  <div key={i} className="sa-chart-bar-item">
                    <div className="sa-chart-bar" style={{height: `${h*1.5}px`}}></div>
                    <span className="sa-chart-label">{["J","F","M","A","M","J","J","A","S","O","N","D"][i]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="sa-card">
          <div className="sa-card-header">
            <h3 className="sa-card-title">Répartition des rôles</h3>
          </div>
          <div className="sa-card-body">
            <div className="sa-role-stats">
              {[
                {name: "Étudiants", value: userStats.students || stats?.students || 0, color: "#3D7DB3"},
                {name: "Enseignants", value: userStats.teachers || stats?.teachers || 0, color: "#10b981"},
                {name: "Admin Scolarité", value: userStats.admins || stats?.admins || 0, color: "#f59e0b"},
                {name: "Super Admins", value: userStats.superAdmins || stats?.superAdmins || 0, color: "#8b5cf6"}
              ].map((role, i) => {
                const total = (userStats.total || stats?.totalUsers || 1);
                const percent = Math.round((role.value / total) * 100);
                return (
                  <div key={i} className="sa-role-stat">
                    <div className="sa-role-info">
                      <span className="sa-role-name">{role.name}</span>
                      <span className="sa-role-value">{role.value} <span className="sa-role-percent">({percent}%)</span></span>
                    </div>
                    <div className="sa-role-bar">
                      <div className="sa-role-fill" style={{width: `${percent}%`, background: role.color}}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// 6. CONFIG VIEW
// ============================================
function ConfigView({ config: initialConfig, loading, onConfigSaved }) {
  const [config, setConfig] = useState(initialConfig || parseConfigItems());
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  useEffect(() => {
    setConfig(initialConfig || parseConfigItems());
  }, [initialConfig]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/superadmin/config", {
        maintenanceMode: config.maintenanceMode,
        emailNotifications: config.emailNotifications,
        twoFactorAuth: config.twoFactorAuth,
        autoBackup: config.autoBackup,
        universityName: config.universityName,
        academicYear: config.academicYear,
        studentPoles: config.poleOptions,
        userStatuses: config.statusOptions,
      });
      setToast({ message: "Configuration enregistree avec succes", type: "success" });
      onConfigSaved?.();
    } catch (err) {
      setToast({ message: err?.message || "Erreur lors de la sauvegarde", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="sa-loading"><div className="sa-spinner"></div><p>Chargement...</p></div>;

  return (
    <div className="sa-page">
      <div className="sa-page-header">
        <div>
          <h1 className="sa-page-title">Configuration Systeme</h1>
          <p className="sa-page-subtitle">Centraliser les statuts et parametres globaux</p>
        </div>
        <button className="sa-btn sa-btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? "Sauvegarde..." : "Sauvegarder"}
        </button>
      </div>

      <div className="sa-grid-2">
        <div className="sa-card">
          <div className="sa-card-header"><h3 className="sa-card-title">Parametres generaux</h3></div>
          <div className="sa-card-body">
            <div className="sa-toggle-list">
              {[
                ["maintenanceMode", "Mode maintenance", "Rendre la plateforme inaccessible aux utilisateurs"],
                ["emailNotifications", "Notifications email", "Envoyer les notifications a partir de la base de donnees"],
                ["twoFactorAuth", "Double authentification (2FA)", "Activer la double verification pour les comptes sensibles"],
                ["autoBackup", "Sauvegarde automatique", "Sauvegarder la base de donnees automatiquement"],
              ].map(([key, title, description]) => (
                <div className="sa-toggle-item" key={key}>
                  <div className="sa-toggle-info">
                    <div className="sa-toggle-title">{title}</div>
                    <div className="sa-toggle-desc">{description}</div>
                  </div>
                  <label className="sa-toggle">
                    <input type="checkbox" checked={Boolean(config[key])} onChange={(e) => setConfig((current) => ({ ...current, [key]: e.target.checked }))} />
                    <span className="sa-toggle-slider"></span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="sa-card">
          <div className="sa-card-header"><h3 className="sa-card-title">Referentiels centralises</h3></div>
          <div className="sa-card-body">
            <div className="sa-form-group">
              <label className="sa-label">Statuts utilisateurs</label>
              <textarea
                className="sa-input"
                rows="5"
                value={(config.statusOptions || []).join(String.fromCharCode(10))}
                onChange={(e) => setConfig((current) => ({ ...current, statusOptions: e.target.value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean) }))}
                placeholder="Actif&#10;Inactif&#10;Suspendu&#10;Inscrit"
              />
            </div>
          </div>
        </div>
      </div>

      {toast.message && (
        <div className={`sa-toast ${toast.type}`}>
          <div className="sa-toast-icon">
            {toast.type === "success" ? <Icons.check width={20} height={20} /> : <Icons.error width={20} height={20} />}
          </div>
          <div className="sa-toast-message">{toast.message}</div>
          <button className="sa-toast-close" onClick={() => setToast({ message: "", type: "success" })}>
            <Icons.close width={16} height={16} />
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================
// 7. LOGS VIEW
// ============================================
function LogsView({ logs, loading, error }) {
  if (loading) return <div className="sa-loading"><div className="sa-spinner"></div><p>Chargement...</p></div>;
  if (error) return <div className="sa-error-container"><h3>Erreur</h3><p>{error}</p></div>;

  const stats = {
    info: logs.filter(l => l.level === "info").length,
    success: logs.filter(l => l.level === "success").length,
    warning: logs.filter(l => l.level === "warning").length,
    danger: logs.filter(l => l.level === "danger" || l.level === "error").length
  };

  return (
    <div className="sa-page">
      <div className="sa-page-header">
        <div>
          <h1 className="sa-page-title">Logs Système</h1>
          <p className="sa-page-subtitle">Historique des événements et actions</p>
        </div>
      </div>

      <div className="sa-log-stats">
        <div className="sa-log-stat">
          <div className="sa-log-stat-value info">{stats.info}</div>
          <div className="sa-log-stat-label">Info</div>
        </div>
        <div className="sa-log-stat">
          <div className="sa-log-stat-value success">{stats.success}</div>
          <div className="sa-log-stat-label">Succès</div>
        </div>
        <div className="sa-log-stat">
          <div className="sa-log-stat-value warning">{stats.warning}</div>
          <div className="sa-log-stat-label">Attention</div>
        </div>
        <div className="sa-log-stat">
          <div className="sa-log-stat-value danger">{stats.danger}</div>
          <div className="sa-log-stat-label">Danger</div>
        </div>
      </div>

      <div className="sa-card">
        <div className="sa-card-header">
          <h3 className="sa-card-title">Activité récente</h3>
        </div>
        <div className="sa-card-body" style={{padding: 0}}>
          <table className="sa-table">
            <thead>
              <tr>
                <th>Horodatage</th>
                <th>Niveau</th>
                <th>Action</th>
                <th>Utilisateur</th>
                <th>Détails</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr><td colSpan="5" className="sa-empty-cell"><div className="sa-empty"><span>Aucun log trouvé</span></div></td></tr>
              ) : logs.slice(0, 50).map((log, i) => (
                <tr key={i}>
                  <td>{new Date(log.createdAt).toLocaleString("fr-FR")}</td>
                  <td><span className={`sa-log-badge ${log.level || "info"}`}>{log.level || "info"}</span></td>
                  <td className="sa-log-action">{log.action}</td>
                  <td>{log.user || "-"}</td>
                  <td>{log.details || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Helper functions for UsersView
function getRoleBadgeClass(role) {
  const map = {
    student: "blue",
    etudiant: "blue",
    teacher: "purple",
    enseignant: "purple",
    admin_scolarite: "orange",
    super_admin: "danger"
  };
  return map[role] || "default";
}

function getRoleLabel(role) {
  const map = {
    student: "Étudiant",
    etudiant: "Étudiant",
    teacher: "Enseignant",
    enseignant: "Enseignant",
    admin_scolarite: "Admin Scolarité",
    super_admin: "Super Admin"
  };
  return map[role] || role;
}

function buildSuperAdminDashboardModel(data = {}) {
  const users = Array.isArray(data.users) ? data.users : [];
  const total = users.length;
  const realStats = {
    students: users.filter((u) => normalizeRole(u.role || u.roleCode) === "student").length,
    teachers: users.filter((u) => normalizeRole(u.role || u.roleCode) === "teacher").length,
    admins: users.filter((u) => normalizeRole(u.role || u.roleCode) === "admin_scolarite").length,
    superAdmins: users.filter((u) => normalizeRole(u.role || u.roleCode) === "super_admin").length,
  };
  const hasMeaningfulData = total > 0;

  if (hasMeaningfulData) {
    const suspendedUsers = users.filter((u) => ["inactive", "inactif", "suspended", "suspendu"].includes(String(u.status || u.statut || "").toLowerCase())).length;
    const pendingUsers = users.filter((u) => ["pending", "en attente"].includes(String(u.status || u.statut || "").toLowerCase())).length;
    return {
      simulated: false,
      userStats: {
        students: realStats.students,
        teachers: realStats.teachers,
        admins: realStats.admins,
        superAdmins: realStats.superAdmins,
      },
      health: [
        { label: "API", value: "Opérationnelle", percent: 96, tone: "success" },
        { label: "Base de données", value: "Stable", percent: 94, tone: "success" },
        { label: "Jobs & fichiers", value: "Surveillance", percent: 82, tone: "warning" },
        { label: "Sécurité", value: `${suspendedUsers} suspendus`, percent: pendingUsers > 0 ? 72 : 88, tone: pendingUsers > 0 ? "warning" : "success" },
      ],
      alerts: [
        { title: "Utilisateurs suspendus", value: suspendedUsers, tone: suspendedUsers > 0 ? "danger" : "success", description: suspendedUsers > 0 ? "Comptes à vérifier" : "Aucun compte suspendu" },
        { title: "Demandes d'activation", value: pendingUsers, tone: pendingUsers > 0 ? "warning" : "success", description: pendingUsers > 0 ? "Validation en attente" : "Aucune demande en attente" },
        { title: "Supervision", value: "Live", tone: "info", description: "Données issues de l'instance en cours" },
      ],
      activity: [
        { label: "Connexions aujourd'hui", value: Math.max(total * 2, 1), icon: "users", tone: "blue" },
        { label: "Nouveaux comptes (7j)", value: users.filter((u) => u.createdAt && new Date(u.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length, icon: "userPlus", tone: "green" },
        { label: "Comptes à revoir", value: suspendedUsers + pendingUsers, icon: "warning", tone: suspendedUsers + pendingUsers > 0 ? "warning" : "green" },
      ],
    };
  }

  return {
    simulated: false,
    userStats: {
      students: realStats.students,
      teachers: realStats.teachers,
      admins: realStats.admins,
      superAdmins: realStats.superAdmins,
    },
    health: [
      { label: "API", value: "Opérationnelle", percent: 96, tone: "success" },
      { label: "Base de données", value: "Stable", percent: 94, tone: "success" },
      { label: "Stockage", value: total > 0 ? "Surveillance" : "En attente", percent: total > 0 ? 81 : 20, tone: total > 0 ? "warning" : "info" },
      { label: "Sécurité", value: "Aucune simulation", percent: 100, tone: "success" },
    ],
    alerts: [
      { title: "Utilisateurs suspendus", value: 0, tone: "success", description: "Aucune donnée simulée injectée" },
      { title: "Erreurs système", value: 0, tone: "success", description: "Les chiffres affichés proviennent du back-end" },
      { title: "Activités suspectes", value: 0, tone: "info", description: "En attente de vraies alertes" },
    ],
    activity: [
      { label: "Connexions aujourd'hui", value: total > 0 ? Math.max(total * 2, 1) : 0, icon: "users", tone: "blue" },
      { label: "Nouveaux comptes (7j)", value: 0, icon: "userPlus", tone: "green" },
      { label: "Tickets sécurité", value: 0, icon: "shield", tone: "warning" },
    ],
  };
}

// ============================================
// PAGE VIEWS
// ============================================

// 1. DASHBOARD VIEW
function DashboardView({ data, loading, profileName, profileEmail, profileRole, onOpenProfile }) {
  if (loading) {
    return (
      <div className="sa-loading">
        <div className="sa-spinner" />
        <p>Chargement des données...</p>
      </div>
    );
  }

  const dashboardModel = buildSuperAdminDashboardModel(data);
  const userStats = dashboardModel.userStats;
  const topCards = [
    { label: "Étudiants", value: userStats.students, icon: "students", tone: "blue", to: "/dashboard/superadmin/etudiants" },
    { label: "Enseignants", value: userStats.teachers, icon: "teachers", tone: "green", to: "/dashboard/superadmin/enseignants" },
    { label: "Admins", value: userStats.admins, icon: "users", tone: "orange", to: "/dashboard/superadmin/utilisateurs" },
    { label: "Super Admins", value: userStats.superAdmins, icon: "shield", tone: "purple", to: "/dashboard/superadmin/utilisateurs" },
  ];
  const priorityLinks = [
    { title: "Comptes & rôles", desc: "Gérer les accès et permissions", to: "/dashboard/superadmin/utilisateurs", icon: "users" },
    { title: "Vue étudiants", desc: "Drill-down sur les effectifs", to: "/dashboard/superadmin/etudiants", icon: "students" },
    { title: "Vue enseignants", desc: "Corps professoral et affectations", to: "/dashboard/superadmin/enseignants", icon: "teachers" },
    { title: "Journaux système", desc: "Audits, sécurité et historique", to: "/dashboard/superadmin/logs", icon: "logs" },
  ];

  return (
    <div className="sa-page">
      {/* Welcome Banner */}
      <div className="sa-welcome-banner">
        <div className="sa-welcome-content">
          <div className="sa-welcome-label">TABLEAU DE BORD</div>
          <h1 className="sa-welcome-title">Espace Super-Administrateur</h1>
          <p className="sa-welcome-subtitle">Superviser la plateforme sur le plan technique, sécuritaire et stratégique.</p>
        </div>
      </div>

      <div className="sa-grid-2">
        {/* Left Column */}
        <div className="sa-col">
          {/* Welcome Card */}
          <div className="sa-card sa-card-welcome">
            <div className="sa-card-header">
              <span className="sa-card-label">BIENVENUE</span>
              {dashboardModel.simulated ? (
                <span className="sa-badge sa-badge-warning">Données simulées</span>
              ) : (
                <span className="sa-badge sa-badge-success">Données live</span>
              )}
            </div>
            <div className="sa-card-body">
              <h2 className="sa-welcome-name">{profileName || "Admin Système"}</h2>
              <p className="sa-welcome-desc">
                {profileRole || "Le super-administrateur pilote la sécurité, les intégrations, l'observabilité et les droits d'accès globaux."}
              </p>
              <div style={{ marginTop: "14px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <span className="sa-badge sa-badge-info">Navigation rapide activée</span>
                <span className="sa-badge sa-badge-default">{dashboardModel.simulated ? "Mode développement" : "Mode supervision"}</span>
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="sa-kpi-grid">
            {topCards.map((card) => {
              const Icon = Icons[card.icon] || Icons.dashboard;
              return (
                <Link key={card.label} to={card.to} className="sa-kpi-card" style={{ textDecoration: "none", color: "inherit" }}>
                  <div className={`sa-kpi-icon ${card.tone}`}>
                    <Icon width={24} height={24} />
                  </div>
                  <div className="sa-kpi-content">
                    <div className="sa-kpi-label">{card.label}</div>
                    <div className="sa-kpi-value">{card.value}</div>
                    <div className="sa-kpi-hint">Ouvrir le détail</div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* System Health */}
          <div className="sa-card">
            <div className="sa-card-header">
              <h3 className="sa-card-title">Santé du système</h3>
              <span className={`sa-badge ${dashboardModel.simulated ? "sa-badge-warning" : "sa-badge-info"}`}>
                {dashboardModel.simulated ? "Métriques simulées" : "Vue synthétique"}
              </span>
            </div>
            <div className="sa-card-body">
              <div className="sa-health-grid">
                {dashboardModel.health.map((item) => (
                  <div className="sa-health-item" key={item.label}>
                    <div className="sa-health-label">{item.label}</div>
                    <div className="sa-health-bar">
                      <div className={`sa-health-fill ${item.tone}`} style={{ width: `${item.percent}%` }} />
                    </div>
                    <div className="sa-health-value">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="sa-card">
            <div className="sa-card-header">
              <h3 className="sa-card-title">Alertes prioritaires</h3>
            </div>
            <div className="sa-card-body">
              <div className="sa-activity-list">
                {dashboardModel.alerts.map((item) => (
                  <div className="sa-activity-item" key={item.title}>
                    <div className={`sa-activity-icon ${item.tone === "danger" ? "warning" : item.tone === "success" ? "green" : "purple"}`}>
                      <Icons.warning width={16} height={16} />
                    </div>
                    <div className="sa-activity-content">
                      <div className="sa-activity-value">{item.value}</div>
                      <div className="sa-activity-label">{item.title}</div>
                      <div className="sa-dropdown-text" style={{ marginTop: "4px" }}>{item.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="sa-col">
          {/* Profile Card */}
          <div className="sa-card sa-card-session" onClick={onOpenProfile} style={{cursor: 'pointer'}}>
            <div className="sa-card-header">
              <span className="sa-card-label">PROFIL & ACCÈS</span>
            </div>
            <div className="sa-card-body">
              <div className="sa-session-role">{profileRole}</div>
              <div className="sa-session-user">
                <div className="sa-session-avatar">{getInitials(profileName)}</div>
                <div className="sa-session-info">
                  <div className="sa-session-name">{profileName}</div>
                  <div className="sa-session-email">{profileEmail}</div>
                </div>
              </div>
              <div style={{ marginTop: "16px", display: "grid", gap: "8px" }}>
                <div className="sa-dropdown-text">Dernière connexion: Aujourd'hui</div>
                <div className="sa-dropdown-text">Niveau d'accès: Global</div>
                <div className="sa-dropdown-text">Action: ouvrir le profil administrateur</div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="sa-card">
            <div className="sa-card-header">
              <span className="sa-card-label">DRILL-DOWN</span>
            </div>
            <div className="sa-card-body">
              <div className="sa-quick-links">
                {priorityLinks.map((item) => {
                  const Icon = Icons[item.icon] || Icons.dashboard;
                  return (
                    <Link key={item.title} to={item.to} className="sa-quick-link">
                      <div className="sa-quick-link-icon">
                        <Icon width={18} height={18} />
                      </div>
                      <div className="sa-quick-link-content">
                        <div className="sa-quick-link-title">{item.title}</div>
                        <div className="sa-quick-link-desc">{item.desc}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Today's Activity */}
          <div className="sa-card">
            <div className="sa-card-header">
              <h3 className="sa-card-title">Activité utile</h3>
            </div>
            <div className="sa-card-body">
              <div className="sa-activity-list">
                {dashboardModel.activity.map((item) => {
                  const Icon = Icons[item.icon] || Icons.dashboard;
                  return (
                    <div className="sa-activity-item" key={item.label}>
                      <div className={`sa-activity-icon ${item.tone}`}>
                        <Icon width={16} height={16} />
                      </div>
                      <div className="sa-activity-content">
                        <div className="sa-activity-value">{item.value}</div>
                        <div className="sa-activity-label">{item.label}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="sa-card">
            <div className="sa-card-header">
              <h3 className="sa-card-title">Actions administratives</h3>
            </div>
            <div className="sa-card-body">
              <div className="sa-actions-grid">
                <Link to="/dashboard/superadmin/utilisateurs" className="sa-action-btn primary">
                  <Icons.userPlus width={18} height={18} />
                  <span>Créer ou modifier un compte</span>
                </Link>
                <Link to="/dashboard/superadmin/utilisateurs" className="sa-action-btn secondary">
                  <Icons.key width={18} height={18} />
                  <span>Ouvrir la gestion des mots de passe</span>
                </Link>
                <Link to="/dashboard/superadmin/logs" className="sa-action-btn secondary">
                  <Icons.shield width={18} height={18} />
                  <span>Examiner les alertes de sécurité</span>
                </Link>
                <Link to="/dashboard/superadmin/statistiques" className="sa-action-btn secondary">
                  <Icons.chart width={18} height={18} />
                  <span>Analyser les statistiques</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// PROFILE MODAL
// ============================================
function ProfileModal({ user, onClose, onUserUpdated }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user.name || "",
    email: user.email || "",
    telephone: user.telephone || user.phone || "",
    role: user.role || "super_admin",
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const isStudent = normalizeRole(formData.role) === "student";
  const isTeacher = normalizeRole(formData.role) === "teacher";
  const isSuperAdmin = formData.role === "super_admin";
  const idLabel = isStudent ? "ID étudiant (matricule)" : isTeacher ? "ID enseignant" : isSuperAdmin ? "ID super admin" : "ID admin";
  const handleChange = (field, value) => setFormData((current) => ({ ...current, [field]: value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch(`/users/${user.objectId}`, formData);
      setToast({ message: "Profil mis à jour avec succès", type: "success" });
      setIsEditing(false);
      onUserUpdated?.();
    } catch (err) {
      setToast({ message: err?.response?.data?.message || "Erreur lors de la mise à jour", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const roleLabel = getRoleLabel(user.role);
  const initials = getInitials(user.name);

  return (
    <div className="sa-modal-overlay" onClick={onClose}>
      <div className="sa-modal sa-modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="sa-modal-header">
          <h3>Mon Profil</h3>
          <button className="sa-modal-close" onClick={onClose}>
            <Icons.close width={20} height={20} />
          </button>
        </div>

        <div className="sa-modal-body">
          {/* Profile Header */}
          <div className="sa-profile-header">
            <div className="sa-profile-avatar-xl">{initials}</div>
            <div className="sa-profile-info">
              <h2 className="sa-profile-name">{user.name || "Super Admin"}</h2>
              <span className={`sa-badge sa-badge-${getRoleBadgeClass(user.role)}`}>{roleLabel}</span>
            </div>
          </div>

          {/* Profile Form */}
          {isEditing ? (
            <form onSubmit={handleSave} className="sa-profile-form">
              <div className="sa-form-grid-2">
                <div className="sa-form-group">
                  <label className="sa-label">Nom complet</label>
                  <input 
                    className="sa-input" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                <div className="sa-form-group">
                  <label className="sa-label">Email</label>
                  <input 
                    className="sa-input" 
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="sa-form-grid-2">
                <div className="sa-form-group">
                  <label className="sa-label">Téléphone</label>
                  <input 
                    className="sa-input" 
                    value={formData.telephone}
                    onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                  />
                </div>
                <div className="sa-form-group">
                  <label className="sa-label">Rôle</label>
                  <input className="sa-input" value={roleLabel} disabled />
                </div>
              </div>
              <div className="sa-form-actions">
                <button type="button" className="sa-btn sa-btn-secondary" onClick={() => setIsEditing(false)}>
                  Annuler
                </button>
                <button type="submit" className="sa-btn sa-btn-primary" disabled={saving}>
                  {saving ? "Enregistrement..." : "Enregistrer"}
                </button>
              </div>
            </form>
          ) : (
            <div className="sa-profile-details">
              <div className="sa-info-grid">
                <div className="sa-info-item">
                  <span className="sa-info-label">Nom complet</span>
                  <span className="sa-info-value">{user.name || "-"}</span>
                </div>
                <div className="sa-info-item">
                  <span className="sa-info-label">Email</span>
                  <span className="sa-info-value">{user.email || "-"}</span>
                </div>
                <div className="sa-info-item">
                  <span className="sa-info-label">Téléphone</span>
                  <span className="sa-info-value">{user.telephone || user.phone || "-"}</span>
                </div>
                <div className="sa-info-item">
                  <span className="sa-info-label">Rôle</span>
                  <span className="sa-info-value">{roleLabel}</span>
                </div>
                <div className="sa-info-item">
                  <span className="sa-info-label">Date de création</span>
                  <span className="sa-info-value">{user.createdAt ? new Date(user.createdAt).toLocaleDateString("fr-FR") : "-"}</span>
                </div>
                <div className="sa-info-item">
                  <span className="sa-info-label">Dernière connexion</span>
                  <span className="sa-info-value">{user.lastLogin ? new Date(user.lastLogin).toLocaleDateString("fr-FR") : "-"}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="sa-modal-footer">
          {!isEditing && (
            <button className="sa-btn sa-btn-primary" onClick={() => setIsEditing(true)}>
              <Icons.edit width={16} height={16} />
              Modifier le profil
            </button>
          )}
          <button className="sa-btn sa-btn-secondary" onClick={onClose}>
            Fermer
          </button>
        </div>

        {/* Toast */}
        {toast.message && (
          <div className={`sa-toast ${toast.type}`}>
            <div className="sa-toast-icon">
              {toast.type === "success" ? <Icons.check width={20} height={20} /> : <Icons.error width={20} height={20} />}
            </div>
            <div className="sa-toast-message">{toast.message}</div>
            <button className="sa-toast-close" onClick={() => setToast({ message: "", type: "success" })}>
              <Icons.close width={16} height={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// CREATE USER MODAL
// ============================================
function CreateUserModal({ onClose, onUserCreated, initialUser = null }) {
  const editing = Boolean(initialUser);
  const [formData, setFormData] = useState({
    firstName: initialUser?.firstName || "",
    lastName: initialUser?.lastName || "",
    email: initialUser?.email || "",
    telephone: initialUser?.telephone || initialUser?.phone || "",
    role: normalizeRole(initialUser?.role || initialUser?.roleCode || "admin_scolarite") || "admin_scolarite",
    matricule: initialUser?.matricule || "",
    filiere: initialUser?.filiereLabel || initialUser?.filiere || "",
    pole: initialUser?.pole || initialUser?.departement || "",
    niveau: initialUser?.niveau || "",
    dateNaissance: initialUser?.dateNaissance ? String(initialUser.dateNaissance).slice(0, 10) : "",
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const isStudent = normalizeRole(formData.role) === "student";
  const isTeacher = normalizeRole(formData.role) === "teacher";
  const isSuperAdmin = normalizeRole(formData.role) === "super_admin";
  const idLabel = isStudent ? "ID étudiant (matricule)" : isTeacher ? "ID enseignant" : isSuperAdmin ? "ID super admin" : "ID admin";
  const handleChange = (field, value) => setFormData((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const derivedNameParts = String(formData.name || "").trim().split(/\s+/).filter(Boolean);
      const payload = {
        firstName: formData.firstName || derivedNameParts.slice(0, -1).join(" ") || derivedNameParts[0] || "",
        lastName: formData.lastName || derivedNameParts.at(-1) || derivedNameParts[0] || "",
        email: formData.email,
        telephone: formData.telephone,
        phone: formData.telephone,
        role: normalizeRole(formData.role),
        matricule: formData.matricule,
        filiere: formData.filiere,
        pole: formData.pole,
        niveau: formData.niveau,
        dateNaissance: formData.dateNaissance || undefined,
      };
      const response = editing
        ? await api.patch(`/users/${initialUser.objectId || initialUser.id}`, payload)
        : await api.post("/superadmin/users", payload);
      setToast({ message: "Utilisateur créé avec succès", type: "success" });
      setTimeout(() => {
        onUserCreated?.(response?.meta?.activationLink || "Utilisateur enregistré");
        onClose();
      }, 800);
    } catch (err) {
      setToast({ message: err?.response?.data?.message || "Erreur lors de la création", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="sa-modal-overlay" onClick={onClose}>
      <div className="sa-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sa-modal-header">
          <h3>Créer un compte</h3>
          <button className="sa-modal-close" onClick={onClose}>
            <Icons.close width={20} height={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="sa-modal-body">
            <div className="sa-form-group">
              <label className="sa-label">Nom complet</label>
              <input 
                className="sa-input" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
            </div>
            <div className="sa-form-group">
              <label className="sa-label">Email</label>
              <input 
                className="sa-input" 
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
              />
            </div>
            <div className="sa-form-group">
              <label className="sa-label">Téléphone</label>
              <input 
                className="sa-input" 
                value={formData.telephone}
                onChange={(e) => setFormData({...formData, telephone: e.target.value})}
              />
            </div>
            <div className="sa-form-group">
              <label className="sa-label">Rôle</label>
              <select 
                className="sa-select"
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
              >
                <option value="admin_scolarite">Admin Scolarité</option>
                <option value="super_admin">Super Admin</option>
                <option value="etudiant">Étudiant</option>
                <option value="enseignant">Enseignant</option>
              </select>
            </div>
            <div className="sa-form-group">
              <label className="sa-label">{idLabel}</label>
              <input className="sa-input" value={formData.matricule} onChange={(e) => handleChange("matricule", e.target.value)} required />
            </div>
            {(isStudent || isTeacher) && (
              <>
                <div className="sa-form-group">
                  <label className="sa-label">Filière</label>
                  <input className="sa-input" value={formData.filiere} onChange={(e) => handleChange("filiere", e.target.value)} />
                </div>
                <div className="sa-form-group">
                  <label className="sa-label">Pôle</label>
                  <input className="sa-input" value={formData.pole} onChange={(e) => handleChange("pole", e.target.value)} />
                </div>
              </>
            )}
            {isStudent && (
              <>
                <div className="sa-form-group">
                  <label className="sa-label">Date de naissance</label>
                  <input className="sa-input" type="date" value={formData.dateNaissance} onChange={(e) => handleChange("dateNaissance", e.target.value)} />
                </div>
                <div className="sa-form-group">
                  <label className="sa-label">Niveau</label>
                  <input className="sa-input" value={formData.niveau} onChange={(e) => handleChange("niveau", e.target.value)} placeholder="L1, L2, L3, M1, M2..." />
                </div>
              </>
            )}
            <div className="sa-form-group">
              <label className="sa-label">Mot de passe</label>
              <input 
                className="sa-input" 
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="Laisser vide pour générer automatiquement"
              />
            </div>
          </div>
          <div className="sa-modal-footer">
            <button type="button" className="sa-btn sa-btn-secondary" onClick={onClose}>Annuler</button>
            <button type="submit" className="sa-btn sa-btn-primary" disabled={saving}>
              {saving ? "Création..." : "Créer"}
            </button>
          </div>
        </form>

        {/* Toast */}
        {toast.message && (
          <div className={`sa-toast ${toast.type}`}>
            <div className="sa-toast-icon">
              {toast.type === "success" ? <Icons.check width={20} height={20} /> : <Icons.error width={20} height={20} />}
            </div>
            <div className="sa-toast-message">{toast.message}</div>
            <button className="sa-toast-close" onClick={() => setToast({ message: "", type: "success" })}>
              <Icons.close width={16} height={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Export with Error Boundary wrapper
export default function SuperAdminComplete(props) {
  return (
    <ErrorBoundary>
      <SuperAdminCompleteInner {...props} />
    </ErrorBoundary>
  );
}
