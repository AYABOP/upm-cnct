import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  createAnnouncement,
  createStudent,
  createTeacher,
  deleteTeacher,
  fetchAdminPortalSnapshot,
  fetchFilteredPayments,
  fetchFilteredStudents,
  fetchTeachers,
  markAllNotificationsRead,
  updateAnnouncement,
  updateTeacher,
  updateRequestStatus,
} from "../services/adminPortal";
import { appendSharedStudentNotification, updateSharedStudentRequest } from "../services/sharedRequestNotifications";

const adminNav = [
  { slug: "dashboard", label: "Tableau de bord", icon: "dashboard" },
  { slug: "gestion-etudiants", label: "Gestion etudiants", icon: "students" },
  { slug: "classes", label: "Classes", icon: "stats" },
  { slug: "gestion-enseignants", label: "Gestion enseignants", icon: "students" },
  { slug: "annonces", label: "Annonces", icon: "announcements" },
  { slug: "paiements", label: "Paiements", icon: "payments" },
  { slug: "demandes", label: "Demandes", icon: "requests" },
  { slug: "statistiques", label: "Statistiques", icon: "stats" },
];

const pageMeta = {
  dashboard: {
    title: "Tableau de bord",
    subtitle: "Vue d'ensemble des operations administratives",
  },
  "gestion-etudiants": {
    title: "Gestion des Etudiants",
    subtitle: "Suivi des inscriptions, statuts et paiements",
  },
  classes: {
    title: "Classes",
    subtitle: "Classes generees automatiquement depuis les inscriptions",
  },
  "ajout-etudiant": {
    title: "Ajouter un Etudiant",
    subtitle: "Creation d'un dossier etudiant avec classe automatique",
  },
  "gestion-enseignants": {
    title: "Gestion des Enseignants",
    subtitle: "Liste des enseignants enregistres",
  },
  "ajout-enseignant": {
    title: "Ajouter un Enseignant",
    subtitle: "Creation d'un compte enseignant",
  },
  annonces: {
    title: "Annonces",
    subtitle: "Publications institutionnelles et brouillons",
  },
  paiements: {
    title: "Gestion des Paiements",
    subtitle: "Suivi financier - Annee 2025-2026",
  },
  demandes: {
    title: "Demandes Etudiantes",
    subtitle: "Traitement et priorisation des dossiers",
  },
  statistiques: {
    title: "Statistiques",
    subtitle: "Vue d'ensemble - Annee 2025-2026",
  },
};

function getAdminRoute(slug) {
  const sectionMap = {
    dashboard: "/dashboard/admin",
    "gestion-etudiants": "/dashboard/admin/etudiants",
    classes: "/dashboard/admin/classes",
    "gestion-enseignants": "/dashboard/admin/enseignants",
    annonces: "/dashboard/admin/annonces",
    paiements: "/dashboard/admin/paiements",
    demandes: "/dashboard/admin/demandes",
    statistiques: "/dashboard/admin/statistiques",
  };

  return sectionMap[slug] || "/dashboard/admin";
}

function getFieldValue(record, keys, fallback = "") {
  const list = Array.isArray(keys) ? keys : [keys];
  for (const key of list) {
    if (record && record[key] !== undefined && record[key] !== null && record[key] !== "") {
      return record[key];
    }
  }
  return fallback;
}

function getInitials(value) {
  return String(value || "UPM")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Impossible de lire le fichier."));
    reader.readAsDataURL(file);
  });
}

function statusTone(value) {
  const normalized = normalizeText(value);
  if (
    normalized.includes("retard") ||
    normalized.includes("urgent") ||
    normalized.includes("refus") ||
    normalized.includes("suspend")
  ) {
    return "danger";
  }
  if (
    normalized.includes("attente") ||
    normalized.includes("partiel") ||
    normalized.includes("brouillon") ||
    normalized.includes("normal")
  ) {
    return "warning";
  }
  if (
    normalized.includes("publ") ||
    normalized.includes("traite") ||
    normalized.includes("termine") ||
    normalized.includes("valide") ||
    normalized.includes("cours") ||
    normalized.includes("inscrit") ||
    normalized.includes("recu") ||
    normalized.includes("jour") ||
    normalized.includes("actif")
  ) {
    return "success";
  }
  return "info";
}

function requestTypeTone(value) {
  const normalized = normalizeText(value);
  if (normalized.includes("releve")) return "violet";
  if (normalized.includes("paiement")) return "warning";
  if (normalized.includes("filiere")) return "danger";
  return "info";
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function formatMoney(value) {
  const amount = Number(value || 0);
  return `${amount.toLocaleString("fr-FR")} MAD`;
}

function formatRelativeTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.max(1, Math.round(diffMs / (1000 * 60 * 60)));
  if (diffHours < 24) return `Il y a ${diffHours} h`;
  const diffDays = Math.round(diffHours / 24);
  return `Il y a ${diffDays} j`;
}

function daysLateLabel(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const diff = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? `(${diff} jours de retard)` : "";
}

function buildLinePoints(values) {
  if (!values.length) {
    return "0,120 100,120 200,120 300,120";
  }
  const max = Math.max(...values, 1);
  return values
    .map((value, index) => {
      const x = (index / Math.max(values.length - 1, 1)) * 100;
      const y = 100 - (value / max) * 78;
      return `${x},${y}`;
    })
    .join(" ");
}

function getNotificationLabel(tab, unreadCount) {
  return tab === "Non lues" ? `Non lues (${unreadCount})` : "Toutes";
}

function Icon({ name }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };

  switch (name) {
    case "dashboard":
      return (
        <svg {...common}>
          <path d="M3 13h8V3H3zM13 21h8v-6h-8zM13 11h8V3h-8zM3 21h8v-4H3z" />
        </svg>
      );
    case "students":
      return (
        <svg {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
          <circle cx="9.5" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "announcements":
      return (
        <svg {...common}>
          <path d="M3 11v2a2 2 0 0 0 2 2h2l5 4V5L7 9H5a2 2 0 0 0-2 2Z" />
          <path d="M16.5 8.5a5 5 0 0 1 0 7" />
          <path d="M19 6a8.5 8.5 0 0 1 0 12" />
        </svg>
      );
    case "payments":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 10h18" />
          <path d="M7 15h3" />
        </svg>
      );
    case "requests":
      return (
        <svg {...common}>
          <path d="M8 6h13" />
          <path d="M8 12h13" />
          <path d="M8 18h13" />
          <path d="M3 6h.01" />
          <path d="M3 12h.01" />
          <path d="M3 18h.01" />
        </svg>
      );
    case "stats":
      return (
        <svg {...common}>
          <path d="M4 20V10" />
          <path d="M10 20V4" />
          <path d="M16 20v-7" />
          <path d="M22 20v-11" />
        </svg>
      );
    case "bell":
      return (
        <svg {...common}>
          <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.17V11a6 6 0 1 0-12 0v3.17c0 .53-.21 1.04-.59 1.43L4 17h5" />
          <path d="M10 21a2 2 0 0 0 4 0" />
        </svg>
      );
    case "menu":
      return (
        <svg {...common}>
          <path d="M3 6h18" />
          <path d="M3 12h18" />
          <path d="M3 18h18" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.35-4.35" />
        </svg>
      );
    case "edit":
      return (
        <svg {...common}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      );
    case "download":
      return (
        <svg {...common}>
          <path d="M12 3v12" />
          <path d="m7 10 5 5 5-5" />
          <path d="M5 21h14" />
        </svg>
      );
    case "user":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20a8 8 0 0 1 16 0" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
}

function EmptyState({ title, message }) {
  return (
    <div className="admin-empty-state">
      <strong>{title}</strong>
      <p>{message}</p>
    </div>
  );
}

function KpiCard({ label, value, tone = "info", hint, icon }) {
  return (
    <article className={`admin-kpi-card tone-${tone}`}>
      <div className="admin-kpi-icon">
        <Icon name={icon} />
      </div>
      <div className="admin-kpi-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        {hint ? <small>{hint}</small> : null}
      </div>
    </article>
  );
}

function SearchInput({ value, onChange, placeholder }) {
  return (
    <label className="admin-search-field">
      <Icon name="search" />
      <input value={value} onChange={onChange} placeholder={placeholder} />
    </label>
  );
}

function DashboardView({ data, onOpenAnnouncementModal }) {
  const summary = data.dashboard?.summary || {};
  const pendingRequests = data.requests.filter((item) => normalizeText(item.status).includes("attente"));
  const recentStudents = [...data.students]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 6);
  const recentAnnouncements = [...data.announcements]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 3);

  return (
    <div className="admin-page-content">
      <section className="admin-kpi-grid">
        <KpiCard
          label="Etudiants inscrits"
          value={summary.totalStudents ?? data.students.length}
          tone="info"
          hint="Base etudiante active"
          icon="students"
        />
        <KpiCard
          label="Classes actives"
          value={data.classes?.length || 0}
          tone="accent"
          hint="Generees automatiquement"
          icon="stats"
        />
        <KpiCard
          label="Demandes en attente"
          value={summary.openRequests ?? pendingRequests.length}
          tone="warning"
          hint="A traiter aujourd'hui"
          icon="requests"
        />
        <KpiCard
          label="Annonces publiees"
          value={summary.publishedAnnouncements ?? data.announcements.filter((item) => normalizeText(item.status).includes("publ")).length}
          tone="accent"
          hint="Communication institutionnelle"
          icon="announcements"
        />
        <KpiCard
          label="Paiements recus"
          value={summary.paymentRecords ?? data.payments.filter((item) => statusTone(item.status) === "success").length}
          tone="success"
          hint="Encaissements confirmes"
          icon="payments"
        />
      </section>

      <section className="admin-dashboard-grid">
        <article className="admin-panel">
          <div className="admin-section-head">
            <div>
              <h3>Etudiants recents</h3>
            </div>
          </div>

          {recentStudents.length ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Etudiant</th>
                    <th>Niveau</th>
                    <th>Statut</th>
                    <th>Paiement</th>
                  </tr>
                </thead>
                <tbody>
                  {recentStudents.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="admin-person-cell">
                          <div className="admin-avatar">{getInitials(student.name)}</div>
                          <div>
                            <strong>{student.name}</strong>
                            <span>{student.email || student.matricule}</span>
                          </div>
                        </div>
                      </td>
                      <td>{student.niveau}</td>
                      <td>
                        <span className={`admin-badge ${statusTone(student.statut)}`}>{student.statut}</span>
                      </td>
                      <td>
                        <span className={`admin-badge ${statusTone(student.paymentStatus)}`}>
                          {student.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="Aucun etudiant" message="La table des inscriptions est vide pour le moment." />
          )}
        </article>

        <div className="admin-side-stack">
          <article className="admin-panel">
            <div className="admin-section-head">
              <div>
                <h3>Demandes en attente</h3>
                <p>Carte de traitement rapide</p>
              </div>
            </div>

            <div className="admin-inline-list">
              {pendingRequests.slice(0, 4).map((request) => (
                <div key={request.id} className="admin-inline-card">
                  <div className="admin-inline-icon">
                    <Icon name="requests" />
                  </div>
                  <div className="admin-inline-copy">
                    <strong>{request.title}</strong>
                    <span>
                      {request.studentName} - {request.date}
                    </span>
                  </div>
                  <span className={`admin-badge ${statusTone(request.priority)}`}>{request.priority}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="admin-panel">
            <div className="admin-section-head">
              <div>
                <h3>Annonces recentes</h3>
                <p>Dernieres publications institutionnelles</p>
              </div>
              <button type="button" className="btn-primary" onClick={() => onOpenAnnouncementModal(null)}>
                <Icon name="plus" />
                Nouvelle annonce
              </button>
            </div>

            <div className="admin-compact-list">
              {recentAnnouncements.map((announcement) => (
                <div key={announcement.id} className="admin-compact-row">
                  <div className="admin-inline-icon accent">
                    <Icon name="announcements" />
                  </div>
                  <div>
                    <strong>{announcement.title}</strong>
                    <span>
                      {announcement.date} - {announcement.target}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}

function StudentsView({ students, filters, setFilters, onOpenCreatePage }) {
  const levels = Array.from(new Set(students.map((item) => item.niveau).filter(Boolean)));
  const statuses = Array.from(new Set(students.map((item) => item.statut).filter(Boolean)));
  const poles = Array.from(new Set(students.map((item) => item.pole).filter(Boolean)));

  return (
    <div className="admin-page-content">
      <div className="admin-page-banner">
        <div>
          <h2>Gestion des Etudiants</h2>
          <p>{students.length} etudiants - Annee 2025-2026</p>
        </div>
        <button type="button" className="btn-primary" onClick={onOpenCreatePage}>
          <Icon name="plus" />
          Inscrire un etudiant
        </button>
      </div>

      <section className="admin-panel admin-filter-panel">
        <SearchInput
          value={filters.search}
          onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
          placeholder="Rechercher par nom ou matricule..."
        />

        <select value={filters.niveau} onChange={(event) => setFilters((current) => ({ ...current, niveau: event.target.value }))}>
          <option value="">Tous</option>
          {levels.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select value={filters.statut} onChange={(event) => setFilters((current) => ({ ...current, statut: event.target.value }))}>
          <option value="">Tous</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select value={filters.pole} onChange={(event) => setFilters((current) => ({ ...current, pole: event.target.value }))}>
          <option value="">Tous poles</option>
          {poles.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </section>

      <section className="admin-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Etudiant</th>
                <th>Matricule</th>
                <th>Classe</th>
                <th>Niveau</th>
                <th>Pole</th>
                <th>Statut</th>
                <th>Paiement</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td>
                    <div className="admin-person-cell">
                      <div className="admin-avatar soft">{getInitials(student.name)}</div>
                      <div>
                        <strong>{student.name}</strong>
                        <span>{student.email || "etu.upm.ac.ma"}</span>
                      </div>
                    </div>
                  </td>
                  <td>{student.matricule}</td>
                  <td>
                    <div>
                      <strong>{student.className}</strong>
                      <span>{student.groupe ? `Groupe ${student.groupe}` : student.filiere}</span>
                    </div>
                  </td>
                  <td>{student.niveau}</td>
                  <td>
                    <span className="admin-pill">{student.pole}</span>
                  </td>
                  <td>
                    <span className={`admin-badge ${statusTone(student.statut)}`}>{student.statut}</span>
                  </td>
                  <td>
                    <span className={`admin-badge ${statusTone(student.paymentStatus)}`}>{student.paymentStatus}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function ClassesView({ classes }) {
  return (
    <div className="admin-page-content">
      <div className="admin-page-banner">
        <div>
          <h2>Classes generees</h2>
          <p>{classes.length} classes disponibles depuis les inscriptions admin</p>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Classe</th>
                <th>Annee</th>
                <th>Filiere</th>
                <th>Groupe</th>
                <th>Etudiants</th>
                <th>Apercu</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.nom}</strong>
                  </td>
                  <td>{item.annee || item.niveau || "-"}</td>
                  <td>{item.filiere || "-"}</td>
                  <td>{item.groupe || "-"}</td>
                  <td>
                    <span className="admin-badge info">{item.studentCount}</span>
                  </td>
                  <td>
                    {item.studentsPreview?.length
                      ? item.studentsPreview.map((student) => student.fullName).join(", ")
                      : "Aucun etudiant"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function AddStudentView({ draft, setDraft, saving, onSubmit, onCancel }) {
  const annees = ["L1", "L2", "L3", "M1", "M2"];
  const filieres = ["Informatique", "Reseaux", "Management", "Architecture", "Medecine", "Hotellerie"];
  const groupes = ["A", "B", "C", "D"];
  const poles = ["Ingenierie", "Management", "Sante", "Architecture", "Hospitality"];
  const classePreview = [draft.annee || draft.niveau, draft.filiere, draft.groupe || "A"].filter(Boolean).join(" ");

  return (
    <div className="admin-page-content">
      <div className="admin-page-banner">
        <div>
          <h2>Ajouter un Etudiant</h2>
          <p>L'admin choisit l'annee, la filiere et le groupe. La classe se cree automatiquement.</p>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-student-form-grid">
          <label className="admin-form-field">
            <span>Nom complet</span>
            <input value={draft.nom} onChange={(event) => setDraft((current) => ({ ...current, nom: event.target.value }))} placeholder="Nom et prenom" />
          </label>
          <label className="admin-form-field">
            <span>Email</span>
            <input type="email" value={draft.email} onChange={(event) => setDraft((current) => ({ ...current, email: event.target.value }))} placeholder="email@upm.ac.ma" />
          </label>
          <label className="admin-form-field">
            <span>Matricule</span>
            <input value={draft.matricule} onChange={(event) => setDraft((current) => ({ ...current, matricule: event.target.value }))} placeholder="L1I-2026-0001" />
          </label>
          <label className="admin-form-field">
            <span>Annee</span>
            <select value={draft.annee} onChange={(event) => setDraft((current) => ({ ...current, annee: event.target.value, niveau: event.target.value }))}>
              <option value="">Selectionner</option>
              {annees.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-form-field">
            <span>Filiere</span>
            <select value={draft.filiere} onChange={(event) => setDraft((current) => ({ ...current, filiere: event.target.value }))}>
              <option value="">Selectionner</option>
              {filieres.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-form-field">
            <span>Groupe</span>
            <select value={draft.groupe} onChange={(event) => setDraft((current) => ({ ...current, groupe: event.target.value }))}>
              <option value="">Selectionner</option>
              {groupes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-form-field">
            <span>Pole</span>
            <select value={draft.pole} onChange={(event) => setDraft((current) => ({ ...current, pole: event.target.value }))}>
              <option value="">Selectionner</option>
              {poles.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-form-field">
            <span>Statut</span>
            <input value={draft.statut} onChange={(event) => setDraft((current) => ({ ...current, statut: event.target.value }))} placeholder="Inscrit" />
          </label>
          <label className="admin-form-field">
            <span>Paiement</span>
            <input value={draft.paiement} onChange={(event) => setDraft((current) => ({ ...current, paiement: event.target.value }))} placeholder="A jour" />
          </label>
        </div>

        <div className="admin-profile-box">
          <span>Classe qui sera creee automatiquement</span>
          <strong>{classePreview || "Selectionnez l'annee, la filiere et le groupe"}</strong>
        </div>

        <div className="admin-modal-actions align-start">
          <button type="button" className="admin-secondary-btn" onClick={onCancel}>
            Annuler
          </button>
          <button type="button" className="btn-primary" onClick={onSubmit} disabled={saving}>
            {saving ? "Ajout..." : "Ajouter etudiant"}
          </button>
        </div>
      </section>
    </div>
  );
}

function TeachersView({ teachers, filters, setFilters, onOpenCreatePage, onEditTeacher, onDeleteTeacher }) {
  const departments = Array.from(new Set(teachers.map((item) => item.departement).filter(Boolean)));
  const statuses = Array.from(new Set(teachers.map((item) => item.statut).filter(Boolean)));

  return (
    <div className="admin-page-content">
      <div className="admin-page-banner">
        <div>
          <h2>Gestion des enseignants</h2>
          <p>Liste des enseignants enregistres</p>
        </div>
        <button type="button" className="btn-primary" onClick={onOpenCreatePage}>
          <Icon name="plus" />
          Ajouter un enseignant
        </button>
      </div>

      <section className="admin-panel admin-filter-panel teachers">
        <SearchInput
          value={filters.search}
          onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
          placeholder="Rechercher par nom ou email..."
        />

        <select value={filters.departement} onChange={(event) => setFilters((current) => ({ ...current, departement: event.target.value }))}>
          <option value="">Departement</option>
          {departments.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select value={filters.statut} onChange={(event) => setFilters((current) => ({ ...current, statut: event.target.value }))}>
          <option value="">Statut</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </section>

      <section className="admin-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Telephone</th>
                <th>Departement</th>
                <th>Specialite</th>
                <th>Grade</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map((teacher) => (
                <tr key={teacher.id}>
                  <td>{teacher.name}</td>
                  <td>{teacher.email}</td>
                  <td>{teacher.telephone || "-"}</td>
                  <td>{teacher.departement || "-"}</td>
                  <td>{teacher.specialite || "-"}</td>
                  <td>{teacher.grade || "-"}</td>
                  <td>
                    <span className={`admin-badge ${statusTone(teacher.statut)}`}>{teacher.statut}</span>
                  </td>
                  <td>
                    <div className="admin-action-row">
                      <button type="button" className="admin-ghost-btn" onClick={() => onEditTeacher(teacher)}>
                        Modifier
                      </button>
                      <button type="button" className="admin-secondary-btn danger" onClick={() => onDeleteTeacher(teacher)}>
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function AddTeacherView({ draft, setDraft, saving, onSubmit, onCancel, isEditing = false }) {
  const departments = ["Informatique", "Management", "Medecine", "Architecture", "Hotellerie", "Pharmacie"];
  const grades = ["Prof", "Docteur", "Assistant", "Maitre de conferences"];

  return (
    <div className="admin-page-content">
      <div className="admin-page-banner">
        <div>
          <h2>{isEditing ? "Modifier un enseignant" : "Ajouter un enseignant"}</h2>
          <p>Formulaire enseignant separe du module etudiants</p>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-student-form-grid">
          <label className="admin-form-field">
            <span>Nom complet</span>
            <input value={draft.nom} onChange={(event) => setDraft((current) => ({ ...current, nom: event.target.value }))} />
          </label>
          <label className="admin-form-field">
            <span>Email</span>
            <input type="email" value={draft.email} onChange={(event) => setDraft((current) => ({ ...current, email: event.target.value }))} />
          </label>
          <label className="admin-form-field">
            <span>Telephone</span>
            <input value={draft.telephone} onChange={(event) => setDraft((current) => ({ ...current, telephone: event.target.value }))} />
          </label>
          <label className="admin-form-field">
            <span>Departement</span>
            <select value={draft.departement} onChange={(event) => setDraft((current) => ({ ...current, departement: event.target.value }))}>
              <option value="">Selectionner</option>
              {departments.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-form-field">
            <span>Specialite</span>
            <input value={draft.specialite} onChange={(event) => setDraft((current) => ({ ...current, specialite: event.target.value }))} />
          </label>
          <label className="admin-form-field">
            <span>Grade</span>
            <select value={draft.grade} onChange={(event) => setDraft((current) => ({ ...current, grade: event.target.value }))}>
              <option value="">Selectionner</option>
              {grades.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-form-field">
            <span>Statut</span>
            <select value={draft.statut} onChange={(event) => setDraft((current) => ({ ...current, statut: event.target.value }))}>
              <option value="Actif">Actif</option>
              <option value="Inactif">Inactif</option>
            </select>
          </label>
        </div>

        <div className="admin-modal-actions align-start">
          <button type="button" className="admin-secondary-btn" onClick={onCancel}>
            Annuler
          </button>
          <button type="button" className="btn-primary" onClick={onSubmit} disabled={saving}>
            {saving ? "Enregistrement..." : isEditing ? "Mettre a jour" : "Ajouter enseignant"}
          </button>
        </div>
      </section>
    </div>
  );
}

function AnnouncementsView({ announcements, onOpenAnnouncementModal, onToggleAnnouncementStatus }) {
  const publishedCount = announcements.filter((item) => normalizeText(item.status).includes("publ")).length;
  const pendingCount = announcements.length - publishedCount;

  return (
    <div className="admin-page-content">
      <div className="admin-page-banner">
        <div>
          <h2>Annonces</h2>
          <p>
            {publishedCount} publiees - {pendingCount} en attente
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => onOpenAnnouncementModal(null)}>
          <Icon name="plus" />
          Nouvelle annonce
        </button>
      </div>

      <section className="admin-stack-list">
        {announcements.map((announcement) => (
          <article
            key={announcement.id}
            className={`admin-panel admin-announcement-card${
              normalizeText(announcement.status).includes("brouillon") ? " draft" : ""
            }`}
          >
            <div className="admin-announcement-copy">
              <div className="admin-announcement-top">
                <h3>{announcement.title}</h3>
                <div className="admin-badge-row">
                  <span className={`admin-badge ${statusTone(announcement.priority)}`}>{announcement.priority}</span>
                  <span className={`admin-badge ${statusTone(announcement.status)}`}>{announcement.status}</span>
                </div>
              </div>
              <p>{announcement.content}</p>
              <div className="admin-meta-row">
                <span>{announcement.author}</span>
                <span>{announcement.date}</span>
                <span>Destinataires : {announcement.target}</span>
              </div>
            </div>

            <div className="admin-card-actions">
              <button type="button" className="admin-ghost-btn" onClick={() => onToggleAnnouncementStatus(announcement)}>
                {normalizeText(announcement.status).includes("publ") ? "Depublier" : "Publier"}
              </button>
              <button type="button" className="admin-icon-btn" onClick={() => onOpenAnnouncementModal(announcement)}>
                <Icon name="edit" />
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function PaymentsView({ payments, filters, setFilters }) {
  const totalReceived = payments
    .filter((item) => statusTone(item.status) === "success")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const totalLate = payments
    .filter((item) => statusTone(item.status) === "danger")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const receivedCount = payments.filter((item) => statusTone(item.status) === "success").length;
  const recoveryRate = payments.length ? Math.round((receivedCount / payments.length) * 100) : 0;
  const overdue = payments.filter((item) => statusTone(item.status) === "danger");
  const statuses = Array.from(new Set(payments.map((item) => item.status).filter(Boolean)));

  return (
    <div className="admin-page-content">
      <div className="admin-page-banner">
        <div>
          <h2>Gestion des Paiements</h2>
          <p>Suivi financier - Annee 2025-2026</p>
        </div>
        <button type="button" className="btn-primary">
          <Icon name="download" />
          Exporter le rapport
        </button>
      </div>

      <section className="admin-kpi-grid">
        <KpiCard label="Encaissements (Avr.)" value={formatMoney(totalReceived)} tone="success" hint="Versements encaisses" icon="payments" />
        <KpiCard label="Retards en cours" value={formatMoney(totalLate)} tone="danger" hint="Relances prioritaires" icon="requests" />
        <KpiCard label="Taux de recouvrement" value={`${recoveryRate}%`} tone="info" hint="Base calculee sur les paiements" icon="stats" />
        <KpiCard label="Etudiants en retard" value={overdue.length} tone="warning" hint="Actions a suivre" icon="students" />
      </section>

      <section className="admin-panel admin-danger-panel">
        <div className="admin-section-head">
          <div>
            <h3>Paiements en retard - Action requise</h3>
            <p>Bloc de relance prioritaire</p>
          </div>
        </div>

        <div className="admin-overdue-list">
          {overdue.slice(0, 3).map((item) => (
            <div key={item.id} className="admin-overdue-card">
              <div>
                <strong>{item.studentName}</strong>
                <span>
                  Echeance : {item.dueDate} {daysLateLabel(item.dueDateRaw)}
                </span>
              </div>
              <strong>{item.amountLabel}</strong>
              <button type="button" className="admin-danger-btn">
                Relancer
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-panel admin-filter-panel">
        <SearchInput
          value={filters.search}
          onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
          placeholder="Rechercher..."
        />

        <select value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}>
          <option value="">Tous</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </section>

      <section className="admin-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Etudiant</th>
                <th>Tranche</th>
                <th>Montant</th>
                <th>Date</th>
                <th>Methode</th>
                <th>Statut</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.reference}</td>
                  <td>{payment.studentName}</td>
                  <td>{payment.tranche}</td>
                  <td>
                    <strong>{payment.amountLabel}</strong>
                  </td>
                  <td>{payment.date}</td>
                  <td>{payment.method}</td>
                  <td>
                    <span className={`admin-badge ${statusTone(payment.status)}`}>{payment.status}</span>
                  </td>
                  <td>
                    <button type="button" className="admin-icon-btn subtle">
                      <Icon name="download" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function RequestsView({ requests, activeTab, setActiveTab, onTreatRequest }) {
  const tabs = ["Tous", "En attente", "En cours", "Terminee", "Refusee"];
  const filtered =
    activeTab === "Tous"
      ? requests
      : requests.filter((item) => normalizeText(item.status) === normalizeText(activeTab));

  return (
    <div className="admin-page-content">
      <div className="admin-page-banner">
        <div>
          <h2>Demandes Etudiantes</h2>
          <p>
            {requests.filter((item) => normalizeText(item.status).includes("attente")).length} en attente -{" "}
            {requests.filter((item) => normalizeText(item.priority).includes("urgent")).length} urgentes
          </p>
        </div>

        <div className="admin-tabs">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              className={activeTab === tab ? "active" : ""}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <section className="admin-stack-list">
        {filtered.length ? filtered.map((request) => (
          <article key={request.id} className="admin-panel admin-request-card">
            <div className="admin-request-icon">
              <Icon name="requests" />
            </div>

            <div className="admin-request-copy">
              <div className="admin-badge-row">
                <span className={`admin-badge ${requestTypeTone(request.type)}`}>{request.type}</span>
                <span className={`admin-badge ${statusTone(request.priority)}`}>{request.priority}</span>
              </div>
              <strong>{request.studentName}</strong>
              <span>
                {request.matricule} - {request.date}
              </span>
              <p>{request.description}</p>
            </div>

            <div className="admin-request-actions">
              <span className={`admin-badge ${statusTone(request.status)}`}>{request.status}</span>
              <button type="button" className="btn-primary" onClick={() => onTreatRequest(request)}>
                Ouvrir
              </button>
            </div>
          </article>
        )) : <EmptyState title="Aucune demande" message="Aucune demande ne correspond au filtre selectionne." />}
      </section>
    </div>
  );
}

function RequestWorkflowModal({
  request,
  draft,
  setDraft,
  saving,
  onClose,
  onAccept,
  onUpload,
  onSend,
  onRefuse,
}) {
  return (
    <div className="admin-modal-backdrop" role="presentation" onClick={onClose}>
      <section className="admin-modal admin-request-workflow-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="admin-modal-head">
          <h3>Traitement de la demande</h3>
          <button type="button" className="admin-icon-btn" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <div className="admin-request-detail-grid">
          <div className="admin-request-detail-card">
            <span>Nom etudiant</span>
            <strong>{request.studentName}</strong>
          </div>
          <div className="admin-request-detail-card">
            <span>Email</span>
            <strong>{request.studentEmail || "Non renseigne"}</strong>
          </div>
          <div className="admin-request-detail-card">
            <span>Filiere</span>
            <strong>{request.filiere || "Non renseignee"}</strong>
          </div>
          <div className="admin-request-detail-card">
            <span>Niveau</span>
            <strong>{request.niveau || "Non renseigne"}</strong>
          </div>
          <div className="admin-request-detail-card">
            <span>Type de document</span>
            <strong>{request.title}</strong>
          </div>
          <div className="admin-request-detail-card">
            <span>Date de demande</span>
            <strong>{request.date}</strong>
          </div>
          <div className="admin-request-detail-card">
            <span>Statut actuel</span>
            <strong>{request.status}</strong>
          </div>
          <div className="admin-request-detail-card">
            <span>Pieces jointes</span>
            <strong>{request.attachments?.length ? request.attachments.map((item) => item.name).join(", ") : "Aucune"}</strong>
          </div>
        </div>

        <label className="admin-form-field">
          <span>Motif</span>
          <textarea value={request.reason || request.description || ""} readOnly />
        </label>

        {request.observation ? (
          <label className="admin-form-field">
            <span>Observation</span>
            <textarea value={request.observation} readOnly />
          </label>
        ) : null}

        <div className="admin-modal-grid">
          <label className="admin-form-field">
            <span>Upload document (PDF)</span>
            <input type="file" accept="application/pdf" onChange={onUpload} />
          </label>

          <div className="admin-form-field">
            <span>Document charge</span>
            <div className="admin-request-upload-state">{draft.documentName || request.documentName || "Aucun document ajoute"}</div>
          </div>
        </div>

        <label className="admin-form-field">
          <span>Motif du refus</span>
          <textarea
            value={draft.refusalReason}
            onChange={(event) => setDraft((current) => ({ ...current, refusalReason: event.target.value }))}
            placeholder="Informations incompletes, frais non regles..."
          />
        </label>

        <div className="admin-request-history">
          <strong>Historique</strong>
          {(request.history || []).length ? (request.history || []).map((item, index) => (
            <div key={`${item.at}-${index}`} className="admin-request-history-item">
              <span>{item.label}</span>
              <small>{item.by} - {formatRelativeTime(item.at)}</small>
            </div>
          )) : <div className="admin-request-history-item"><span>Aucun historique</span></div>}
        </div>

        <div className="admin-modal-actions wrap">
          <button type="button" className="admin-secondary-btn" onClick={onClose}>
            Fermer
          </button>
          <button type="button" className="admin-secondary-btn" onClick={onAccept} disabled={saving}>
            Mettre en cours
          </button>
          <button type="button" className="admin-secondary-btn" onClick={onSend} disabled={saving}>
            Terminer et envoyer
          </button>
          <button type="button" className="admin-secondary-btn danger" onClick={onRefuse} disabled={saving}>
            Refuser
          </button>
        </div>
      </section>
    </div>
  );
}

function StatisticsView({ students, payments, requests }) {
  const studentsByYear = Object.entries(
    students.reduce((acc, item) => {
      const year = new Date(item.createdAt || Date.now()).getFullYear();
      acc[year] = (acc[year] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => Number(a[0]) - Number(b[0]));

  const poles = Object.entries(
    students.reduce((acc, item) => {
      acc[item.pole] = (acc[item.pole] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const chartValues = studentsByYear.map(([, value]) => value);
  const totalStudents = students.length || 1;
  const maxPole = Math.max(...poles.map(([, value]) => value), 1);

  const paymentBuckets = [
    { label: "A jour", value: payments.filter((item) => statusTone(item.status) === "success").length, color: "#10b981" },
    { label: "Partiel", value: payments.filter((item) => statusTone(item.status) === "warning").length, color: "#d1aa1f" },
    { label: "En retard", value: payments.filter((item) => statusTone(item.status) === "danger").length, color: "#e35d5d" },
  ];

  return (
    <div className="admin-page-content">
      <div className="admin-page-banner compact">
        <div>
          <h2>Statistiques</h2>
          <p>Vue d'ensemble - Annee 2025-2026</p>
        </div>
      </div>

      <section className="admin-kpi-grid">
        <KpiCard label="Etudiants inscrits" value={students.length} tone="warning" hint="+5,4% vs annee precedente" icon="students" />
        <KpiCard label="Taux de reussite" value="84%" tone="success" hint="+2 pts" icon="stats" />
        <KpiCard label="Demandes traitees" value={`${requests.length ? Math.round((requests.filter((item) => statusTone(item.status) === "success").length / requests.length) * 100) : 0}%`} tone="info" hint="Ce mois" icon="requests" />
        <KpiCard label="Paiements suivis" value={payments.length} tone="accent" hint="Transactions consolidees" icon="payments" />
      </section>

      <section className="admin-stats-grid">
        <article className="admin-panel">
          <h3>Evolution des Inscriptions</h3>
          <div className="admin-line-chart">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="adminLineFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="rgba(61,125,179,0.24)" />
                  <stop offset="100%" stopColor="rgba(61,125,179,0.02)" />
                </linearGradient>
              </defs>
              <polyline fill="none" stroke="#1B5C8E" strokeWidth="2.6" points={buildLinePoints(chartValues)} />
            </svg>
            <div className="admin-line-chart-labels">
              {studentsByYear.map(([year, value]) => (
                <div key={year}>
                  <strong>{value}</strong>
                  <span>{year}</span>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="admin-panel">
          <h3>Repartition par Pole</h3>
          <div className="admin-pole-list">
            {poles.map(([pole, value], index) => {
              const percent = Math.round((value / totalStudents) * 1000) / 10;
              const width = Math.max(10, Math.round((value / maxPole) * 100));
              const colors = ["#d1aa1f", "#10b981", "#e35d5d", "#0e7490", "#7c3aed", "#f97316", "#84cc16", "#ec4899"];
              return (
                <div key={pole} className="admin-pole-row">
                  <div className="admin-pole-row-top">
                    <span>{pole}</span>
                    <span>
                      {value} etudiants ({percent}%)
                    </span>
                  </div>
                  <div className="admin-pole-bar">
                    <span style={{ width: `${width}%`, background: colors[index % colors.length] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      <section className="admin-panel">
        <h3>Statut des Paiements</h3>
        <div className="admin-circle-grid">
          {paymentBuckets.map((bucket) => {
            const percent = payments.length ? Math.round((bucket.value / payments.length) * 100) : 0;
            return (
              <div key={bucket.label} className="admin-circle-card">
                <div className="admin-circle-ring" style={{ background: `conic-gradient(${bucket.color} ${percent}%, #edf0f7 0)` }}>
                  <div className="admin-circle-inner">{percent}%</div>
                </div>
                <strong>{bucket.label}</strong>
                <span>{bucket.value} etudiants</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function NotificationDropdown({
  notifications,
  activeTab,
  setActiveTab,
  unreadCount,
  onMarkAllRead,
}) {
  const visibleNotifications =
    activeTab === "Non lues" ? notifications.filter((item) => !item.read) : notifications;

  return (
    <div className="admin-notification-dropdown">
      <div className="admin-notification-head">
        <div className="admin-notification-title">
          <strong>Notifications</strong>
          {unreadCount ? <span className="admin-notification-count">{unreadCount}</span> : null}
        </div>
        <button type="button" className="admin-link-action" onClick={onMarkAllRead}>
          Tout marquer lu
        </button>
      </div>

      <div className="admin-tabs compact">
        {["Toutes", "Non lues"].map((tab) => (
          <button key={tab} type="button" className={activeTab === tab ? "active" : ""} onClick={() => setActiveTab(tab)}>
            {getNotificationLabel(tab, unreadCount)}
          </button>
        ))}
      </div>

      <div className="admin-notification-list">
        {visibleNotifications.map((item) => (
          <div key={item.id} className={`admin-notification-item ${item.read ? "" : "unread"} ${statusTone(item.type)}`}>
            <div className="admin-inline-icon">
              <Icon name="bell" />
            </div>
            <div>
              <strong>{item.title}</strong>
              <p>{item.message}</p>
              <span>{formatRelativeTime(item.createdAt || item.date)}</span>
            </div>
          </div>
        ))}
      </div>

      <button type="button" className="admin-footer-link">
        Voir toutes les notifications
      </button>
    </div>
  );
}

function AnnouncementModal({
  draft,
  setDraft,
  editingAnnouncement,
  saving,
  onClose,
  onSubmit,
}) {
  return (
    <div className="admin-modal-backdrop" role="presentation" onClick={onClose}>
      <section className="admin-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="admin-modal-head">
          <h3>{editingAnnouncement ? "Modifier l'annonce" : "Nouvelle annonce"}</h3>
          <button type="button" className="admin-icon-btn" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <label className="admin-form-field">
          <span>Titre de l'annonce *</span>
          <input
            value={draft.title}
            onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
            placeholder="Titre..."
          />
        </label>

        <label className="admin-form-field">
          <span>Contenu</span>
          <textarea
            value={draft.content}
            onChange={(event) => setDraft((current) => ({ ...current, content: event.target.value }))}
            placeholder="Contenu de l'annonce..."
          />
        </label>

        <div className="admin-modal-grid">
          <label className="admin-form-field">
            <span>Destinataires</span>
            <select value={draft.target} onChange={(event) => setDraft((current) => ({ ...current, target: event.target.value }))}>
              <option value="Tous">Tous</option>
              <option value="Etudiants">Etudiants</option>
              <option value="Enseignants">Enseignants</option>
              <option value="Administration">Administration</option>
            </select>
          </label>

          <label className="admin-form-field">
            <span>Priorite</span>
            <select value={draft.priority} onChange={(event) => setDraft((current) => ({ ...current, priority: event.target.value }))}>
              <option value="Normale">Normale</option>
              <option value="Haute">Haute</option>
              <option value="Urgent">Urgent</option>
            </select>
          </label>
        </div>

        <div className="admin-modal-actions">
          <button type="button" className="admin-secondary-btn" onClick={onClose}>
            Annuler
          </button>
          <button type="button" className="btn-primary" onClick={onSubmit} disabled={saving}>
            {saving ? "Enregistrement..." : editingAnnouncement ? "Mettre a jour" : "Creer (brouillon)"}
          </button>
        </div>
      </section>
    </div>
  );
}

function ProfileModal({ user, activeTab, setActiveTab, editableProfile, setEditableProfile, onClose }) {
  const tabs = ["Informations", "Modifier", "Securite"];
  const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.username;

  return (
    <div className="admin-modal-backdrop" role="presentation" onClick={onClose}>
      <section className="admin-profile-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="admin-profile-cover" />
        <button type="button" className="admin-profile-close" onClick={onClose}>
          <Icon name="close" />
        </button>

        <div className="admin-profile-body">
          <div className="admin-profile-top">
            <div className="admin-avatar large">{getInitials(fullName)}</div>
            <div>
              <h3>{fullName}</h3>
              <span className="admin-pill success">Administration</span>
            </div>
          </div>

          <div className="admin-profile-meta">
            <span>{user.email}</span>
            <span>{user.phone || "+212 6 12 34 56 78"}</span>
          </div>

          <div className="admin-tabs full-width">
            {tabs.map((tab) => (
              <button key={tab} type="button" className={activeTab === tab ? "active" : ""} onClick={() => setActiveTab(tab)}>
                {tab}
              </button>
            ))}
          </div>

          {activeTab === "Informations" ? (
            <>
              <div className="admin-profile-grid">
                <div className="admin-profile-box">
                  <span>Poste</span>
                  <strong>Responsable Scolarite</strong>
                </div>
                <div className="admin-profile-box">
                  <span>Service</span>
                  <strong>{user.department || "Direction des Etudes"}</strong>
                </div>
                <div className="admin-profile-box">
                  <span>Departement</span>
                  <strong>{user.department || "Administration Academique"}</strong>
                </div>
                <div className="admin-profile-box">
                  <span>Matricule</span>
                  <strong>{user.matricule || "ADM-2022-015"}</strong>
                </div>
                <div className="admin-profile-box">
                  <span>Prise de poste</span>
                  <strong>Septembre 2022</strong>
                </div>
                <div className="admin-profile-box">
                  <span>Statut</span>
                  <strong className="success-text">Actif</strong>
                </div>
              </div>

              <div className="admin-profile-quick">
                {["Gestion etudiants", "Annonces", "Paiements", "Statistiques"].map((item) => (
                  <div key={item} className="admin-profile-shortcut">
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </>
          ) : null}

          {activeTab === "Modifier" ? (
            <div className="admin-profile-form">
              <label className="admin-form-field">
                <span>Telephone</span>
                <input value={editableProfile.phone} onChange={(event) => setEditableProfile((current) => ({ ...current, phone: event.target.value }))} />
              </label>
              <label className="admin-form-field">
                <span>Departement</span>
                <input value={editableProfile.department} onChange={(event) => setEditableProfile((current) => ({ ...current, department: event.target.value }))} />
              </label>
              <label className="admin-form-field">
                <span>Email</span>
                <input value={editableProfile.email} onChange={(event) => setEditableProfile((current) => ({ ...current, email: event.target.value }))} />
              </label>
            </div>
          ) : null}

          {activeTab === "Securite" ? (
            <div className="admin-security-grid">
              <div className="admin-profile-box">
                <span>Mot de passe</span>
                <strong>Derniere mise a jour il y a 43 jours</strong>
              </div>
              <div className="admin-profile-box">
                <span>Session</span>
                <strong>Authentification active</strong>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function SidebarProfileModal({ user, onViewProfile, onLogout, onClose }) {
  const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.username;

  return (
    <div className="admin-modal-backdrop" role="presentation" onClick={onClose}>
      <section className="admin-sidebar-profile-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="admin-profile-close" onClick={onClose}>
          <Icon name="close" />
        </button>
        <div className="admin-sidebar-profile-modal-body">
          <div className="admin-avatar xl">{getInitials(fullName)}</div>
          <h3>{fullName}</h3>
          <p>{user.email}</p>
          <span className="admin-pill success">Administration</span>

          <div className="admin-sidebar-profile-modal-actions">
            <button type="button" className="btn-primary" onClick={onViewProfile}>
              Voir profil
            </button>
            <button type="button" className="admin-secondary-btn danger" onClick={onLogout}>
              Deconnexion
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function ConfirmModal({ title, message, confirmLabel, onConfirm, onClose }) {
  return (
    <div className="admin-modal-backdrop" role="presentation" onClick={onClose}>
      <section className="admin-modal confirm" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="admin-modal-head">
          <h3>{title}</h3>
          <button type="button" className="admin-icon-btn" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <p>{message}</p>
        <div className="admin-modal-actions">
          <button type="button" className="admin-secondary-btn" onClick={onClose}>
            Annuler
          </button>
          <button type="button" className="admin-secondary-btn danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}

export default function AdminPortalLayout({ activePage, token, session, authUser, onLogout }) {
  const navigate = useNavigate();
  const [portalData, setPortalData] = useState({
    dashboard: {},
    students: [],
    classes: [],
    payments: [],
    requests: [],
    announcements: [],
    notifications: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [studentFilters, setStudentFilters] = useState({ search: "", niveau: "", statut: "", pole: "" });
  const [teacherFilters, setTeacherFilters] = useState({ search: "", departement: "", statut: "" });
  const [paymentFilters, setPaymentFilters] = useState({ search: "", status: "" });
  const [studentRows, setStudentRows] = useState([]);
  const [teacherRows, setTeacherRows] = useState([]);
  const [paymentRows, setPaymentRows] = useState([]);
  const [requestTab, setRequestTab] = useState("Tous");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationTab, setNotificationTab] = useState("Toutes");
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [announcementDraft, setAnnouncementDraft] = useState({
    title: "",
    content: "",
    target: "Tous",
    priority: "Normale",
  });
  const [savingAnnouncement, setSavingAnnouncement] = useState(false);
  const [studentDraft, setStudentDraft] = useState({
    nom: "",
    email: "",
    matricule: "",
    annee: "",
    niveau: "",
    filiere: "",
    groupe: "A",
    pole: "",
    statut: "Inscrit",
    paiement: "A jour",
  });
  const [savingStudent, setSavingStudent] = useState(false);
  const [teacherDraft, setTeacherDraft] = useState({
    nom: "",
    email: "",
    telephone: "",
    departement: "",
    specialite: "",
    grade: "",
    statut: "Actif",
  });
  const [savingTeacher, setSavingTeacher] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [teacherDeleteTarget, setTeacherDeleteTarget] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [sidebarProfileOpen, setSidebarProfileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileTab, setProfileTab] = useState("Informations");
  const [editableProfile, setEditableProfile] = useState({
    email: authUser.email || "",
    phone: authUser.phone || "",
    department: authUser.department || "",
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [requestDetailOpen, setRequestDetailOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [requestWorkflowDraft, setRequestWorkflowDraft] = useState({ refusalReason: "", documentName: "", documentUrl: "" });
  const [savingRequestWorkflow, setSavingRequestWorkflow] = useState(false);

  async function loadPortalData() {
    setLoading(true);
    setError("");
    try {
      const snapshot = await fetchAdminPortalSnapshot(token);
      setPortalData(snapshot);
      setStudentRows(snapshot.students);
      setPaymentRows(snapshot.payments);
    } catch (err) {
      setError(err.message || "Impossible de charger les donnees administratives.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const snapshot = await fetchAdminPortalSnapshot(token);
        if (cancelled) return;
        setPortalData(snapshot);
        setStudentRows(snapshot.students);
        setPaymentRows(snapshot.payments);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Impossible de charger les donnees administratives.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    function handleStorage(event) {
      if (!event.key) return;
      if (event.key === "upm-shared-student-requests" || event.key === "upm-admin-request-notifications") {
        loadPortalData().catch(() => {});
      }
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [token]);

  useEffect(() => {
    if (activePage !== "gestion-etudiants") return undefined;

    const timeout = window.setTimeout(async () => {
      try {
        const students = await fetchFilteredStudents(token, studentFilters);
        setStudentRows(
          students.map((student) => ({
            ...student,
            paymentStatus:
              portalData.students.find((item) => item.id === student.id)?.paymentStatus || "A verifier",
          }))
        );
      } catch {}
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [activePage, portalData.students, studentFilters, token]);

  useEffect(() => {
    if (activePage !== "paiements") return undefined;

    const timeout = window.setTimeout(async () => {
      try {
        const payments = await fetchFilteredPayments(token, paymentFilters);
        setPaymentRows(payments);
      } catch {}
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [activePage, paymentFilters, token]);

  useEffect(() => {
    if (!["gestion-enseignants", "ajout-enseignant"].includes(activePage)) return undefined;

    const timeout = window.setTimeout(async () => {
      try {
        const teachers = await fetchTeachers(token, teacherFilters);
        setTeacherRows(teachers);
      } catch {}
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [activePage, teacherFilters, token]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    setSidebarOpen(false);
    setMenuOpen(false);
    setSidebarProfileOpen(false);
  }, [activePage]);

  const unreadNotifications = useMemo(
    () => portalData.notifications.filter((item) => !item.read).length,
    [portalData.notifications]
  );

  const currentMeta = pageMeta[activePage] || pageMeta.dashboard;
  const profileName = session.displayName || authUser.username || "Administration";
  function openAnnouncementModal(announcement) {
    setEditingAnnouncement(announcement);
    setAnnouncementDraft(
      announcement
        ? {
            title: announcement.title,
            content: announcement.content,
            target: announcement.target,
            priority: announcement.priority,
          }
        : {
            title: "",
            content: "",
            target: "Tous",
            priority: "Normale",
          }
    );
    setAnnouncementModalOpen(true);
  }

  async function handleSaveAnnouncement() {
    if (!announcementDraft.title.trim() || !announcementDraft.content.trim()) {
      setToast("Titre et contenu requis.");
      return;
    }

    setSavingAnnouncement(true);
    try {
      if (editingAnnouncement) {
        const updated = await updateAnnouncement(token, editingAnnouncement.id, announcementDraft);
        setPortalData((current) => ({
          ...current,
          announcements: current.announcements.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)),
        }));
        setToast("Annonce mise a jour.");
      } else {
        const created = await createAnnouncement(token, { ...announcementDraft, status: "brouillon" });
        setPortalData((current) => ({
          ...current,
          announcements: [created, ...current.announcements],
        }));
        setToast("Annonce creee.");
      }

      setAnnouncementModalOpen(false);
      setEditingAnnouncement(null);
    } catch (err) {
      setToast(err.message || "Impossible d'enregistrer l'annonce.");
    } finally {
      setSavingAnnouncement(false);
    }
  }

  async function handleToggleAnnouncementStatus(announcement) {
    try {
      const nextStatus = normalizeText(announcement.status).includes("publ") ? "brouillon" : "publiee";
      const updated = await updateAnnouncement(token, announcement.id, { status: nextStatus });
      setPortalData((current) => ({
        ...current,
        announcements: current.announcements.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)),
      }));
      setToast("Statut de l'annonce mis a jour.");
    } catch (err) {
      setToast(err.message || "Impossible de modifier le statut.");
    }
  }

  function handleTreatRequest(request) {
    setSelectedRequest(request);
    setRequestWorkflowDraft({
      refusalReason: request.refusalReason || "",
      documentName: request.documentName || "",
      documentUrl: request.documentUrl || "",
    });
    setRequestDetailOpen(true);
  }

  async function syncLocalRequest(nextRequest, studentMessage) {
    updateSharedStudentRequest(nextRequest.id, nextRequest);
    if (studentMessage) {
      appendSharedStudentNotification({
        id: `student-notification-${Date.now()}`,
        studentId: nextRequest.studentId,
        title: studentMessage.title,
        message: studentMessage.message,
        unread: true,
        createdAt: new Date().toISOString(),
      });
    }
    setPortalData((current) => ({
      ...current,
      requests: current.requests.map((item) => (item.id === nextRequest.id ? { ...item, ...nextRequest } : item)),
    }));
    setSelectedRequest(nextRequest);
  }

  async function handleAcceptRequest() {
    if (!selectedRequest) return;
    setSavingRequestWorkflow(true);
    try {
      const processedAt = new Date().toISOString();
      const nextRequest = {
        ...selectedRequest,
        status: "En cours",
        processedBy: session.displayName || authUser.username || "Admin scolarite",
        processedAt,
        history: [
          ...(selectedRequest.history || []),
          {
            label: "Demande acceptee",
            at: processedAt,
            by: session.displayName || authUser.username || "Admin scolarite",
            status: "En cours",
          },
        ],
      };
      try {
        await updateRequestStatus(token, selectedRequest.id, { status: "En cours" });
      } catch {}
      await syncLocalRequest(nextRequest);
      setToast("Demande acceptee et placee en cours.");
    } catch (err) {
      setToast(err.message || "Impossible d'accepter la demande.");
    } finally {
      setSavingRequestWorkflow(false);
    }
  }

  async function handleUploadRequestDocument(event) {
    if (!selectedRequest) return;
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const documentUrl = await readFileAsDataUrl(file);
      setRequestWorkflowDraft((current) => ({ ...current, documentName: file.name, documentUrl }));
      setToast("Document charge avec succes.");
    } catch (err) {
      setToast(err.message || "Impossible de charger le document.");
    }
  }

  async function handleSendRequestDocument() {
    if (!selectedRequest) return;
    if (!(requestWorkflowDraft.documentUrl || selectedRequest.documentUrl)) {
      setToast("Ajoutez d'abord un document PDF avant l'envoi.");
      return;
    }
    setSavingRequestWorkflow(true);
    try {
      const processedAt = new Date().toISOString();
      const nextRequest = {
        ...selectedRequest,
        status: "Terminee",
        documentName: requestWorkflowDraft.documentName || selectedRequest.documentName || "",
        documentUrl: requestWorkflowDraft.documentUrl || selectedRequest.documentUrl || "",
        processedBy: session.displayName || authUser.username || "Admin scolarite",
        processedAt,
        finalStatus: "Terminee",
        history: [
          ...(selectedRequest.history || []),
          {
            label: "Document envoye a l'etudiant",
            at: processedAt,
            by: session.displayName || authUser.username || "Admin scolarite",
            status: "Terminee",
          },
        ],
      };
      try {
        await updateRequestStatus(token, selectedRequest.id, { status: "Terminee" });
      } catch {}
      await syncLocalRequest(nextRequest, {
        title: "Document pret",
        message: "Votre document est pret. Vous pouvez maintenant le telecharger.",
      });
      setToast("Document envoye a l'etudiant.");
    } catch (err) {
      setToast(err.message || "Impossible d'envoyer le document.");
    } finally {
      setSavingRequestWorkflow(false);
    }
  }

  async function handleRefuseRequest() {
    if (!selectedRequest) return;
    if (!requestWorkflowDraft.refusalReason.trim()) {
      setToast("Le motif du refus est obligatoire.");
      return;
    }
    setSavingRequestWorkflow(true);
    try {
      const processedAt = new Date().toISOString();
      const nextRequest = {
        ...selectedRequest,
        status: "Refusee",
        refusalReason: requestWorkflowDraft.refusalReason.trim(),
        processedBy: session.displayName || authUser.username || "Admin scolarite",
        processedAt,
        finalStatus: "Refusee",
        history: [
          ...(selectedRequest.history || []),
          {
            label: "Demande refusee",
            at: processedAt,
            by: session.displayName || authUser.username || "Admin scolarite",
            status: "Refusee",
          },
        ],
      };
      try {
        await updateRequestStatus(token, selectedRequest.id, { status: "Refusee", reason: nextRequest.refusalReason });
      } catch {}
      await syncLocalRequest(nextRequest, {
        title: "Demande refusee",
        message: `Votre demande a ete refusee. Motif : ${nextRequest.refusalReason}`,
      });
      setToast("Demande refusee.");
    } catch (err) {
      setToast(err.message || "Impossible de refuser la demande.");
    } finally {
      setSavingRequestWorkflow(false);
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsRead(token);
      setPortalData((current) => ({
        ...current,
        notifications: current.notifications.map((item) => ({ ...item, read: true })),
      }));
      setToast("Notifications marquees comme lues.");
    } catch (err) {
      setToast(err.message || "Impossible de marquer les notifications.");
    }
  }

  async function handleCreateStudent() {
    if (!studentDraft.nom.trim() || !studentDraft.email.trim() || !studentDraft.matricule.trim()) {
      setToast("Nom, email et matricule sont requis.");
      return;
    }
    if (!studentDraft.annee.trim() || !studentDraft.filiere.trim() || !studentDraft.groupe.trim()) {
      setToast("Annee, filiere et groupe sont requis pour generer la classe.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(studentDraft.email.trim())) {
      setToast("Adresse email invalide.");
      return;
    }

    setSavingStudent(true);
    try {
      const created = await createStudent(token, studentDraft);
      setPortalData((current) => ({
        ...current,
        dashboard: {
          ...current.dashboard,
          summary: {
            ...(current.dashboard?.summary || {}),
            totalStudents: (current.dashboard?.summary?.totalStudents || current.students.length || 0) + 1,
          },
        },
        students: [created, ...current.students],
      }));
      setStudentRows((current) => [created, ...current]);
      setStudentDraft({
        nom: "",
        email: "",
        matricule: "",
        annee: "",
        niveau: "",
        filiere: "",
        groupe: "A",
        pole: "",
        statut: "Inscrit",
        paiement: "A jour",
      });
      setToast("Etudiant ajoute.");
      await loadPortalData();
      navigate("/dashboard/admin/classes");
    } catch (err) {
      setToast(err.message || "Impossible d'ajouter l'etudiant.");
    } finally {
      setSavingStudent(false);
    }
  }

  async function handleSaveTeacher() {
    if (!teacherDraft.nom.trim() || !teacherDraft.email.trim()) {
      setToast("Nom et email sont requis.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(teacherDraft.email.trim())) {
      setToast("Adresse email invalide.");
      return;
    }

    setSavingTeacher(true);
    try {
      if (editingTeacher) {
        const updated = await updateTeacher(token, editingTeacher.id, teacherDraft);
        setTeacherRows((current) => current.map((item) => (item.id === updated.id ? updated : item)));
        setToast("Enseignant mis a jour.");
      } else {
        const result = await createTeacher(token, teacherDraft);
        setTeacherRows((current) => [result.teacher, ...current]);
        setToast("Enseignant ajoute.");
      }

      setTeacherDraft({
        nom: "",
        email: "",
        telephone: "",
        departement: "",
        specialite: "",
        grade: "",
        statut: "Actif",
      });
      setEditingTeacher(null);
      navigate("/dashboard/admin/enseignants");
    } catch (err) {
      setToast(err.message || "Impossible d'enregistrer l'enseignant.");
    } finally {
      setSavingTeacher(false);
    }
  }

  function handleEditTeacher(teacher) {
    setEditingTeacher(teacher);
    setTeacherDraft({
      nom: teacher.name || "",
      email: teacher.email || "",
      telephone: teacher.telephone || "",
      departement: teacher.departement || "",
      specialite: teacher.specialite || "",
      grade: teacher.grade || "",
      statut: teacher.statut || "Actif",
    });
    navigate("/dashboard/admin/enseignants/ajouter");
  }

  async function handleConfirmDeleteTeacher() {
    if (!teacherDeleteTarget) return;

    try {
      await deleteTeacher(token, teacherDeleteTarget.id);
      setTeacherRows((current) => current.filter((item) => item.id !== teacherDeleteTarget.id));
      setTeacherDeleteTarget(null);
      setToast("Enseignant supprime.");
    } catch (err) {
      setToast(err.message || "Impossible de supprimer l'enseignant.");
    }
  }

  function renderPage() {
    switch (activePage) {
      case "dashboard":
        return <DashboardView data={portalData} onOpenAnnouncementModal={openAnnouncementModal} />;
      case "gestion-etudiants":
        return (
          <StudentsView
            students={studentRows}
            filters={studentFilters}
            setFilters={setStudentFilters}
            onOpenCreatePage={() => navigate("/dashboard/admin/etudiants/nouveau")}
          />
        );
      case "classes":
        return <ClassesView classes={portalData.classes} />;
      case "ajout-etudiant":
        return (
          <AddStudentView
            draft={studentDraft}
            setDraft={setStudentDraft}
            saving={savingStudent}
            onSubmit={handleCreateStudent}
            onCancel={() => navigate("/dashboard/admin/etudiants")}
          />
        );
      case "gestion-enseignants":
        return (
          <TeachersView
            teachers={teacherRows}
            filters={teacherFilters}
            setFilters={setTeacherFilters}
            onOpenCreatePage={() => {
              setEditingTeacher(null);
              setTeacherDraft({
                nom: "",
                email: "",
                telephone: "",
                departement: "",
                specialite: "",
                grade: "",
                statut: "Actif",
              });
              navigate("/dashboard/admin/enseignants/ajouter");
            }}
            onEditTeacher={handleEditTeacher}
            onDeleteTeacher={setTeacherDeleteTarget}
          />
        );
      case "ajout-enseignant":
        return (
          <AddTeacherView
            draft={teacherDraft}
            setDraft={setTeacherDraft}
            saving={savingTeacher}
            onSubmit={handleSaveTeacher}
            onCancel={() => navigate("/dashboard/admin/enseignants")}
            isEditing={Boolean(editingTeacher)}
          />
        );
      case "annonces":
        return (
          <AnnouncementsView
            announcements={portalData.announcements}
            onOpenAnnouncementModal={openAnnouncementModal}
            onToggleAnnouncementStatus={handleToggleAnnouncementStatus}
          />
        );
      case "paiements":
        return <PaymentsView payments={paymentRows} filters={paymentFilters} setFilters={setPaymentFilters} />;
      case "demandes":
        return (
          <RequestsView
            requests={portalData.requests}
            activeTab={requestTab}
            setActiveTab={setRequestTab}
            onTreatRequest={handleTreatRequest}
          />
        );
      case "statistiques":
        return (
          <StatisticsView
            students={portalData.students}
            payments={portalData.payments}
            requests={portalData.requests}
          />
        );
      default:
        return <EmptyState title="Page indisponible" message="Cette section administrative n'est pas encore disponible." />;
    }
  }

  return (
    <div className="admin-shell">
      <div
        className={`admin-sidebar-backdrop${sidebarOpen ? " visible" : ""}`}
        role="presentation"
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`admin-sidebar${sidebarOpen ? " open" : ""}`}>
        <div className="admin-sidebar-top">
          <div className="admin-brand admin-brand-minimal">
            <div className="admin-brand-copy">
              <strong>Dashboard Admin</strong>
              <span>UPM Marrakech</span>
            </div>
          </div>

          <button type="button" className="admin-mobile-close" onClick={() => setSidebarOpen(false)}>
            <Icon name="close" />
          </button>
        </div>

        <nav className="admin-nav">
          {adminNav.map((item) => (
            <Link
              key={item.slug}
              to={getAdminRoute(item.slug)}
              className={`admin-nav-item${activePage === item.slug ? " active" : ""}`}
            >
              <span className="admin-nav-icon">
                <Icon name={item.icon} />
              </span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-user">
          <button type="button" className="admin-sidebar-user-trigger" onClick={() => setSidebarProfileOpen(true)}>
            <div className="admin-avatar large">{getInitials(profileName)}</div>
            <div className="admin-sidebar-user-copy">
              <strong>{profileName}</strong>
              <span>{authUser.email}</span>
            </div>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div className="admin-header-left">
            <button type="button" className="admin-menu-btn" onClick={() => setSidebarOpen(true)}>
              <Icon name="menu" />
            </button>
            <div className="admin-header-copy">
              <span>Bienvenue, {profileName}</span>
            </div>
          </div>

          <div className="admin-header-right">
            <div className="admin-notification-wrap">
              <button type="button" className="admin-notification-btn" onClick={() => setNotificationsOpen((value) => !value)}>
                <Icon name="bell" />
                {unreadNotifications ? <span>{unreadNotifications}</span> : null}
              </button>

              {notificationsOpen ? (
                <NotificationDropdown
                  notifications={portalData.notifications}
                  activeTab={notificationTab}
                  setActiveTab={setNotificationTab}
                  unreadCount={unreadNotifications}
                  onMarkAllRead={handleMarkAllRead}
                />
              ) : null}
            </div>

            <button type="button" className="admin-profile-trigger compact" onClick={() => setMenuOpen((value) => !value)}>
              <div className="admin-avatar">{getInitials(profileName)}</div>
            </button>

            {menuOpen ? (
              <div className="admin-user-dropdown">
                <div className="admin-user-dropdown-head">
                  <strong>{profileName}</strong>
                  <span>{authUser.email}</span>
                </div>
                <button type="button" className="admin-user-dropdown-link" onClick={() => setProfileOpen(true)}>
                  Mon profil
                </button>
                <button
                  type="button"
                  className="admin-user-dropdown-link"
                  onClick={() => {
                    setNotificationsOpen(true);
                    setMenuOpen(false);
                  }}
                >
                  Notifications
                </button>
                <button type="button" className="admin-user-dropdown-link danger" onClick={onLogout}>
                  Deconnexion
                </button>
              </div>
            ) : null}
          </div>
        </header>

        <section className="admin-page-surface">
          <div className="admin-page-frame">
            {loading ? <EmptyState title="Chargement" message="Chargement des donnees administratives..." /> : null}
            {!loading && error ? <EmptyState title="Erreur" message={error} /> : null}
            {!loading && !error ? renderPage() : null}
          </div>
        </section>
      </main>

      {announcementModalOpen ? (
        <AnnouncementModal
          draft={announcementDraft}
          setDraft={setAnnouncementDraft}
          editingAnnouncement={editingAnnouncement}
          saving={savingAnnouncement}
          onClose={() => setAnnouncementModalOpen(false)}
          onSubmit={handleSaveAnnouncement}
        />
      ) : null}

      {profileOpen ? (
        <ProfileModal
          user={authUser}
          activeTab={profileTab}
          setActiveTab={setProfileTab}
          editableProfile={editableProfile}
          setEditableProfile={setEditableProfile}
          onClose={() => setProfileOpen(false)}
        />
      ) : null}

      {requestDetailOpen && selectedRequest ? (
        <RequestWorkflowModal
          request={selectedRequest}
          draft={requestWorkflowDraft}
          setDraft={setRequestWorkflowDraft}
          saving={savingRequestWorkflow}
          onClose={() => {
            setRequestDetailOpen(false);
            setSelectedRequest(null);
          }}
          onAccept={handleAcceptRequest}
          onUpload={handleUploadRequestDocument}
          onSend={handleSendRequestDocument}
          onRefuse={handleRefuseRequest}
        />
      ) : null}

      {sidebarProfileOpen ? (
        <SidebarProfileModal
          user={authUser}
          onViewProfile={() => {
            setSidebarProfileOpen(false);
            setProfileOpen(true);
          }}
          onLogout={onLogout}
          onClose={() => setSidebarProfileOpen(false)}
        />
      ) : null}

      {teacherDeleteTarget ? (
        <ConfirmModal
          title="Supprimer l'enseignant"
          message={`Confirmer la suppression de ${teacherDeleteTarget.name} ?`}
          confirmLabel="Supprimer"
          onConfirm={handleConfirmDeleteTeacher}
          onClose={() => setTeacherDeleteTarget(null)}
        />
      ) : null}

      {toast ? <div className="admin-toast">{toast}</div> : null}
    </div>
  );
}
