// ============================================
// UTILS - Admin Dashboard
// ============================================

// Format date
export const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

// Format date short
export const formatDateShort = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
};

// Format money
export const formatMoney = (value) => {
  const amount = Number(value || 0);
  return `${amount.toLocaleString("fr-FR")} MAD`;
};

// Get initials
export const getInitials = (name) => {
  return String(name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
};

// Get status tone/color
export const getStatusTone = (value) => {
  const n = String(value || "").toLowerCase();
  if (n.includes("retard") || n.includes("urgent") || n.includes("refus") || n.includes("suspend") || n.includes("non") || n.includes("error") || n.includes("erreur") || n.includes("inactive") || n.includes("inactif")) return "red";
  if (n.includes("attente") || n.includes("partiel") || n.includes("brouillon") || n.includes("pending") || n.includes("en_attente")) return "orange";
  if (n.includes("publ") || n.includes("traite") || n.includes("inscrit") || n.includes("recu") || n.includes("jour") || n.includes("actif") || n.includes("pay") || n.includes("justif") || n.includes("active") || n.includes("success") || n.includes("completed")) return "green";
  return "gray";
};

// Get status label
export const getStatusLabel = (status) => {
  const labels = {
    active: "Actif",
    inactive: "Inactif",
    pending: "En attente",
    suspended: "Suspendu",
    student: "Étudiant",
    teacher: "Enseignant",
    admin_scolarite: "Admin Scolarité",
    super_admin: "Super Admin",
  };
  return labels[status] || status;
};

// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:1337/api/v1";

// API Helper
export const api = {
  async request(endpoint, options = {}) {
    const auth = JSON.parse(localStorage.getItem("upm-auth") || "{}");
    const token = auth?.token;
    const url = `${API_BASE_URL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
          ...options.headers,
        },
      });
      
      const data = await response.json().catch(() => ({}));
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  },
  
  get: (endpoint) => api.request(endpoint, { method: "GET" }),
  post: (endpoint, body) => api.request(endpoint, { method: "POST", body: JSON.stringify(body) }),
  put: (endpoint, body) => api.request(endpoint, { method: "PUT", body: JSON.stringify(body) }),
  delete: (endpoint) => api.request(endpoint, { method: "DELETE" }),
};

// Toast Component
export const Toast = ({ message, type = "success", onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  
  return (
    <div className={`dm-toast ${type}`}>
      {message}
    </div>
  );
};

// Badge Component
export const Badge = ({ children, tone }) => (
  <span className={`dm-badge ${tone}`}>
    {children}
  </span>
);

// Kpi Card Component
export const KpiCard = ({ icon, tone, label, value, hint, trend }) => {
  return (
    <div className="dm-kpi-card" style={{ animation: "fadeInUp 0.5s ease" }}>
      <div className={`dm-kpi-icon ${tone}`}>
        {icon}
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

// Loading Component
export const Loading = ({ message = "Chargement..." }) => (
  <div className="dm-loading-container">
    <div className="dm-loading-spinner"></div>
    <p className="dm-loading-text">{message}</p>
  </div>
);

// Error Component
export const ErrorDisplay = ({ message, onRetry }) => (
  <div className="dm-error-container">
    <div className="dm-error-icon">⚠️</div>
    <h3 className="dm-error-title">Erreur</h3>
    <p className="dm-error-message">{message}</p>
    {onRetry && (
      <button className="dm-btn dm-btn-primary" onClick={onRetry}>
        Réessayer
      </button>
    )}
  </div>
);

// Empty State Component
export const EmptyState = ({ icon, title, message, action }) => (
  <div className="dm-empty">
    {icon && <div className="dm-empty-icon">{icon}</div>}
    <h3 className="dm-empty-title">{title}</h3>
    <p className="dm-empty-text">{message}</p>
    {action && <div className="dm-empty-action">{action}</div>}
  </div>
);

// Modal Component
export const Modal = ({ title, children, onClose, onConfirm, confirmText = "Confirmer", cancelText = "Annuler", loading = false }) => (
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

import { useEffect } from "react";
