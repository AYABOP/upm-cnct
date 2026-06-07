import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../services/api";
import { appendSharedAdminNotification, appendSharedStudentRequest } from "../services/sharedRequestNotifications";
import { fetchStudentPortalSnapshot } from "../services/studentPortal";
import { useStudentCommunity } from "../services/studentCommunity";
import "../styles/student-campus-content.css";
import {
  AnnouncementComposerView,
  AnnouncementsView,
  CovoiturageView,
  CovoiturageComposerView,
  GroupsView,
  JobsView,
  JobsComposerView,
  LostFoundComposerView,
  LostFoundView,
  MessagesHubView,
  NewGroupView,
  NewsComposerView,
  NewsDetailView,
  NewsFeedView,
  PollsView,
  PollComposerView,
  ProfileEnhancedView,
} from "./student/StudentCampusContentViews";

const sidebarSections = [
  {
    title: "Campus",
    items: [
      { slug: "dashboard", label: "Dashboard", icon: "dashboard" },
      { slug: "notes", label: "Modules", icon: "layers" },
      { slug: "cours", label: "Cours", icon: "bookOpen" },
      { slug: "absences", label: "Absences", icon: "attendance" },
      { slug: "demandes", label: "Demande de documents", icon: "requests" },
      { slug: "emploi-du-temps", label: "Emploi du temps", icon: "calendar" },
    ],
  },
  {
    title: "Contenus",
    items: [
      { slug: "actualites", label: "Actualites", icon: "news" },
      { slug: "messages", label: "Messagerie", icon: "messages" },
      { slug: "covoiturage", label: "Covoiturage", icon: "mapPin" },
      { slug: "stages-emplois", label: "Stages et emplois", icon: "briefcase" },
      { slug: "annonces", label: "Annonces", icon: "announcement" },
      { slug: "objets-perdus", label: "Objets perdus", icon: "search" },
      { slug: "sondages", label: "Sondages", icon: "poll" },
      { slug: "logout", label: "Deconnexion", icon: "logout" },
    ],
  },
];

const mobileNavItems = sidebarSections
  .flatMap((section) => section.items)
  .filter((item) => item.slug !== "logout");

function getStudentRoute(slug, subsection) {
  if (!slug || slug === "dashboard") return "/dashboard/etudiant";
  return subsection ? `/dashboard/etudiant/${slug}/${subsection}` : `/dashboard/etudiant/${slug}`;
}

function getInitials(value) {
  return String(value || "ET")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((item) => item[0])
    .join("")
    .toUpperCase();
}

function statusTone(value) {
  const normalized = String(value || "").toLowerCase();
  if (normalized.includes("retard") || normalized.includes("urgent") || normalized.includes("refus")) return "danger";
  if (normalized.includes("attente") || normalized.includes("partiel") || normalized.includes("normal")) return "warning";
  if (normalized.includes("pay") || normalized.includes("jour") || normalized.includes("traite") || normalized.includes("valide") || normalized.includes("termine") || normalized.includes("cours")) return "success";
  return "info";
}

function formatCurrency(value) {
  const numeric = Number(String(value || 0).replace(/[^\d.-]/g, ""));
  return `${Number.isNaN(numeric) ? 0 : numeric.toLocaleString("fr-FR")} DA`;
}

function formatNotificationDate(value) {
  if (!value) return "Recemment";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recemment";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

const DOCUMENT_REQUEST_OPTIONS = [
  { value: "releve-notes", label: "Releve de notes" },
  { value: "attestation-scolarite", label: "Attestation de scolarite" },
  { value: "attestation-reussite", label: "Attestation de reussite" },
  { value: "attestation-bourse", label: "Attestation de bourse" },
];

const ACADEMIC_YEAR_OPTIONS = [
  "2025/2026",
  "2024/2025",
  "2023/2024",
  "2022/2023",
];

function buildRequestDescription(form) {
  switch (form.type) {
    case "releve-notes":
      return `Annee academique: ${form.academicYear || "-"} | Motif: ${form.reason || "-"}`;
    case "attestation-scolarite":
      return `Motif: ${form.reason || "-"}`;
    case "attestation-reussite":
      return `Motif: ${form.reason || "-"} | Observation: ${form.observation || "-"}`;
    case "attestation-bourse":
      return `Motif: ${form.reason || "-"}`;
    default:
      return form.reason || "Demande etudiante";
  }
}

function getRequestTitle(type) {
  return DOCUMENT_REQUEST_OPTIONS.find((item) => item.value === type)?.label || "Demande de document";
}

function EmptyState({ title, message }) {
  return (
    <div className="studentv2-empty-state">
      <strong>{title}</strong>
      <p>{message}</p>
    </div>
  );
}

function StudentKpi({ label, value, hint, tone = "info" }) {
  return (
    <article className={`studentv2-kpi tone-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      {hint ? <small>{hint}</small> : null}
    </article>
  );
}

function StudentIcon({ name }) {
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
      return <svg {...common}><path d="M3 13h8V3H3zM13 21h8v-6h-8zM13 11h8V3h-8zM3 21h8v-4H3z" /></svg>;
    case "payments":
      return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18" /><path d="M8 15h3" /></svg>;
    case "calendar":
      return <svg {...common}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" /></svg>;
    case "grades":
      return <svg {...common}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>;
    case "attendance":
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 8v5" /><path d="M12 16h.01" /></svg>;
    case "graduation":
      return <svg {...common}><path d="m2 9 10-5 10 5-10 5Z" /><path d="M6 11v4c0 1.7 2.7 3 6 3s6-1.3 6-3v-4" /><path d="M22 9v6" /></svg>;
    case "messages":
      return <svg {...common}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
    case "requests":
      return <svg {...common}><path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" /></svg>;
    case "profile":
      return <svg {...common}><circle cx="12" cy="8" r="4" /><path d="M4 20a8 8 0 0 1 16 0" /></svg>;
    case "bell":
      return <svg {...common}><path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.17V11a6 6 0 1 0-12 0v3.17c0 .53-.21 1.04-.59 1.43L4 17h5" /><path d="M10 21a2 2 0 0 0 4 0" /></svg>;
    case "menu":
      return <svg {...common}><path d="M3 6h18" /><path d="M3 12h18" /><path d="M3 18h18" /></svg>;
    case "close":
      return <svg {...common}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>;
    case "chevronRight":
      return <svg {...common}><polyline points="9 18 15 12 9 6" /></svg>;
    case "arrowLeft":
      return <svg {...common}><polyline points="15 18 9 12 15 6" /><line x1="9" y1="12" x2="21" y2="12" /></svg>;
    case "announcement":
      return <svg {...common}><path d="M3 11l18-5v12L3 14v-3z" /><path d="M11.8 10.9c-.2.2-.3.5-.3.8 0 .8.8 1.5 1.5 1.5h.5v.5c0 .6.4 1 1 1h.3" /></svg>;
    case "news":
      return <svg {...common}><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2" /><path d="M9 7h6" /><path d="M9 11h6" /><path d="M9 15h4" /></svg>;
    case "search":
      return <svg {...common}><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>;
    case "poll":
      return <svg {...common}><path d="M4 19h16" /><path d="M7 16V9" /><path d="M12 16V5" /><path d="M17 16v-7" /></svg>;
    case "briefcase":
      return <svg {...common}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M3 12h18" /></svg>;
    case "bookOpen":
      return <svg {...common}><path d="M2 6.5A2.5 2.5 0 0 1 4.5 4H10v16H4.5A2.5 2.5 0 0 0 2 22z" /><path d="M22 6.5A2.5 2.5 0 0 0 19.5 4H14v16h5.5A2.5 2.5 0 0 1 22 22z" /></svg>;
    case "layers":
      return <svg {...common}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 16 9 5 9-5" /></svg>;
    case "users":
      return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><path d="M20 8v6" /><path d="M23 11h-6" /></svg>;
    case "plus":
      return <svg {...common}><path d="M12 5v14" /><path d="M5 12h14" /></svg>;
    case "heart":
      return <svg {...common}><path d="m12 20-1.4-1.2C5.4 14.2 2 11.1 2 7.3 2 4.4 4.4 2 7.3 2c1.7 0 3.4.8 4.7 2.1C13.3 2.8 15 2 16.7 2 19.6 2 22 4.4 22 7.3c0 3.8-3.4 6.9-8.6 11.5z" /></svg>;
    case "comment":
      return <svg {...common}><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-4-.9L3 21l1.9-4.8a8.4 8.4 0 0 1-.9-3.7A8.5 8.5 0 1 1 21 11.5z" /></svg>;
    case "share":
      return <svg {...common}><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 13.5 15.4 17" /><path d="M15.4 7 8.6 10.5" /></svg>;
    case "send":
      return <svg {...common}><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>;
    case "image":
      return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8.5" cy="10" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>;
    case "mapPin":
      return <svg {...common}><path d="M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11z" /><circle cx="12" cy="10" r="2.5" /></svg>;
    case "sparkles":
      return <svg {...common}><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8Z" /><path d="M5 3v4" /><path d="M3 5h4" /><path d="M19 16v5" /><path d="M16.5 18.5h5" /></svg>;
    case "edit":
      return <svg {...common}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>;
    case "logout":
      return <svg {...common}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></svg>;
    default:
      return <svg {...common}><circle cx="12" cy="12" r="9" /></svg>;
  }
}

function StudentHeroArtwork() {
  return (
    <div className="studentv2-hero-visual" aria-hidden="true">
      <div className="studentv2-hero-orb orb-a" />
      <div className="studentv2-hero-orb orb-b" />
      <div className="studentv2-hero-orb orb-c" />

      <div className="studentv2-hero-figure">
        <div className="studentv2-hero-halo" />
        <div className="studentv2-hero-desk" />
        <div className="studentv2-hero-plant">
          <span />
          <span />
          <span />
        </div>
        <div className="studentv2-hero-books">
          <span />
          <span />
        </div>
        <div className="studentv2-hero-laptop">
          <span />
        </div>
        <div className="studentv2-hero-chair" />
        <div className="studentv2-hero-student">
          <div className="studentv2-student-head">
            <span className="studentv2-student-hair" />
            <span className="studentv2-student-face" />
          </div>
          <div className="studentv2-student-body">
            <span className="studentv2-student-hoodie" />
            <span className="studentv2-student-arm left" />
            <span className="studentv2-student-arm right" />
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardView({ data, community, actions }) {
  const [activeFilter, setActiveFilter] = useState("all");

  const campusButtons = [
    { slug: "dashboard", label: "Dashboard", icon: "dashboard", description: "Vue generale de votre espace" },
    { slug: "notes", label: "Modules", icon: "layers", description: "Modules et evaluations" },
    { slug: "cours", label: "Cours", icon: "bookOpen", description: "Supports disponibles" },
    { slug: "absences", label: "Absences", icon: "attendance", description: "Absences et suivi" },
    { slug: "demandes", label: "Demande de documents", icon: "requests", description: "Demandes administratives" },
    { slug: "emploi-du-temps", label: "Emploi du temps", icon: "calendar", description: "Planning des seances" },
  ];

  const filterTabs = [
    { key: "all", label: "Tous" },
    { key: "stages-emplois", label: "Stages et emplois" },
    { key: "annonces", label: "Annonces" },
    { key: "objets-perdus", label: "Objets perdus" },
    { key: "sondages", label: "Sondages" },
    { key: "covoiturage", label: "Covoiturage" },
  ];

  const contentSections = [
    {
      key: "actualites",
      title: "Actualites",
      description: "Informations recentes et communications du campus.",
      icon: "news",
      route: "/dashboard/etudiant/actualites",
      items: (community.contents || [])
        .filter((item) => item.kind === "actualites")
        .slice(0, 1)
        .map((item) => ({
          id: item.id,
          title: item.title,
          subtitle: item.author,
          meta: item.dateLabel,
          description: item.description,
          image: item.cover,
          likes: item.likes?.length || 0,
          comments: item.comments?.length || 0,
          onLike: () => actions.toggleContentLike(item.id),
        })),
    },
    {
      key: "covoiturage",
      title: "Covoiturage",
      description: "Trajets proposes par les etudiants pour rejoindre le campus.",
      icon: "mapPin",
      route: "/dashboard/etudiant/covoiturage",
      items: (community.rides || []).slice(0, 1).map((item) => ({
        id: item.id,
        title: `${item.from} vers ${item.to}`,
        subtitle: item.contact,
        meta: `${item.date} - ${item.time}`,
        description: `${item.price} - ${item.seats} place(s) disponibles`,
        image: item.image,
        likes: 0,
        comments: 0,
        onLike: () => {},
      })),
    },
    {
      key: "stages-emplois",
      title: "Stages et emplois",
      description: "Dernieres opportunites academiques et professionnelles.",
      icon: "briefcase",
      route: "/dashboard/etudiant/stages-emplois",
      items: (community.jobs || []).slice(0, 1).map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.company,
        meta: item.location,
        description: item.salary,
        image: "",
        likes: item.likes?.length || 0,
        comments: item.comments?.length || 0,
        onLike: () => {},
      })),
    },
    {
      key: "annonces",
      title: "Annonces",
      description: "Petites annonces et besoins pratiques de la communaute.",
      icon: "announcement",
      route: "/dashboard/etudiant/annonces",
      items: (community.announcements || []).slice(0, 1).map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.city,
        meta: item.category,
        description: item.price,
        image: item.image,
        likes: item.likes?.length || 0,
        comments: item.comments?.length || 0,
        onLike: () => actions.toggleAnnouncementLike(item.id),
      })),
    },
    {
      key: "objets-perdus",
      title: "Objets perdus",
      description: "Objets signales retrouves ou recherches sur le campus.",
      icon: "search",
      route: "/dashboard/etudiant/objets-perdus",
      items: (community.lostFound || []).slice(0, 1).map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.status,
        meta: item.location,
        description: item.description,
        image: item.image,
        likes: 0,
        comments: item.comments?.length || 0,
        onLike: () => {},
      })),
    },
    {
      key: "sondages",
      title: "Sondages",
      description: "Consultations actives et votes rapides de la vie etudiante.",
      icon: "poll",
      route: "/dashboard/etudiant/sondages",
      items: (community.polls || []).slice(0, 1).map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.expired ? "Expire" : "Actif",
        meta: `${item.totalVotes || 0} vote(s)`,
        description: item.description || "Participez a la consultation du campus.",
        image: "",
        likes: 0,
        comments: item.options?.length || 0,
        onLike: () => {},
      })),
    },
  ];

  const visibleSections = activeFilter === "all"
    ? contentSections
    : contentSections.filter((section) => section.key === activeFilter);

  return (
    <div className="studentv2-page-content">
      <div className="studentv2-page-banner">
        <div className="studentv2-hero-copy">
          <div className="studentv2-hero-badge">UPM Connect • Dashboard etudiant</div>
          <h1>
            <span>Un espace campus</span>
            <span>plus clair, plus rapide,</span>
            <span>plus moderne.</span>
          </h1>
          <p className="hero-description">Retrouvez vos cours, vos documents, vos actualites et vos indicateurs dans une interface premium, plus fluide et mieux equilibree.</p>
          <div className="studentv2-hero-actions">
            <Link to={getStudentRoute("emploi-du-temps")} className="studentv2-hero-btn primary">
              <StudentIcon name="calendar" />
              <span>Voir mon planning</span>
            </Link>
            <Link to={getStudentRoute("demandes")} className="studentv2-hero-btn secondary">
              <StudentIcon name="requests" />
              <span>Mes documents</span>
            </Link>
            <Link to={getStudentRoute("messages")} className="studentv2-hero-btn tertiary">
              <StudentIcon name="messages" />
              <span>Ouvrir la messagerie</span>
            </Link>
          </div>
        </div>
        <StudentHeroArtwork />
      </div>

      <section className="studentv2-quick-grid">
        {campusButtons.map((item) => (
          <Link key={item.slug} to={getStudentRoute(item.slug)} className="studentv2-quick-card">
            <span className="studentv2-quick-icon"><StudentIcon name={item.icon} /></span>
            <div>
              <strong>{item.label}</strong>
              <p>{item.description}</p>
            </div>
            <span className="studentv2-quick-arrow"><StudentIcon name="chevronRight" /></span>
          </Link>
        ))}
      </section>

      <section className="studentv2-content-heading">
        <div>
          <h2>Contenu campus</h2>
          <p>Actualites, stages, annonces, messagerie et services pratiques dans votre espace etudiant.</p>
        </div>
      </section>

      <section className="studentv2-filter-row">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`studentv2-filter-pill${activeFilter === tab.key ? " active" : ""}`}
            onClick={() => setActiveFilter(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </section>

      <section className="studentv2-campus-grid">
        {visibleSections.map((section) => (
          <article key={section.key} className="studentv2-campus-card">
            <div className="studentv2-campus-card-head">
              <div className="studentv2-campus-card-title">
                <span className="studentv2-campus-icon"><StudentIcon name={section.icon} /></span>
                <div>
                  <h2>{section.title}</h2>
                  <p>{section.description}</p>
                </div>
              </div>
              <Link to={section.route} className="studentv2-campus-link">Voir tous</Link>
            </div>

            <div className="studentv2-campus-list">
              {section.items.length ? section.items.map((item) => (
                <article key={item.id} className="studentv2-campus-item">
                  {item.image ? (
                    <img src={item.image} alt={item.title} className="studentv2-campus-thumb" />
                  ) : (
                    <div className={`studentv2-campus-thumb placeholder-photo placeholder-${section.key}`} aria-hidden="true">
                      <span className="studentv2-campus-thumb-icon"><StudentIcon name={section.icon} /></span>
                      <span className="studentv2-campus-thumb-label">{section.title}</span>
                    </div>
                  )}
                  <div className="studentv2-campus-item-copy">
                    <div className="studentv2-campus-item-top">
                      <strong>{item.title}</strong>
                      <span className="studentv2-campus-date">{item.meta}</span>
                    </div>
                    <small className="studentv2-campus-subtitle">{item.subtitle}</small>
                    <p>{item.description}</p>
                  </div>
                </article>
              )) : (
                <div className="studentv2-empty-state">
                  <strong>Aucun contenu</strong>
                  <p>Cette section sera alimentee des qu'un nouveau contenu sera publie.</p>
                </div>
              )}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function PaymentsView({ data }) {
  const payments = data.payments || [];
  const totalPaid = payments
    .filter((item) => statusTone(item.status) === "success")
    .reduce((sum, item) => sum + Number(String(item.amount || 0).replace(/[^\d.-]/g, "")), 0);
  const totalDue = payments.reduce((sum, item) => sum + Number(String(item.amount || 0).replace(/[^\d.-]/g, "")), 0);
  const recoveryRate = totalDue ? Math.round((totalPaid / totalDue) * 100) : 0;

  return (
    <div className="studentv2-page-content">
      <div className="studentv2-page-banner compact"><div><h1>Paiements</h1><p>Historique financier personnel</p></div></div>
      <section className="studentv2-kpi-grid">
        <StudentKpi label="Total regle" value={formatCurrency(totalPaid)} hint="montants payes" tone="success" />
        <StudentKpi label="Reste estime" value={formatCurrency(totalDue - totalPaid)} hint="a regulariser" tone="warning" />
        <StudentKpi label="Taux" value={`${recoveryRate}%`} hint="progression des paiements" tone="info" />
        <StudentKpi label="Transactions" value={payments.length} hint="operations enregistrees" tone="neutral" />
      </section>
      <section className="studentv2-panel">
        <div className="studentv2-table-wrap">
          <table className="studentv2-table">
            <thead><tr><th>Reference</th><th>Libelle</th><th>Date</th><th>Montant</th><th>Statut</th></tr></thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.reference}>
                  <td>{payment.reference}</td>
                  <td>{payment.label}</td>
                  <td>{payment.date}</td>
                  <td>{payment.amount}</td>
                  <td><span className={`studentv2-badge ${statusTone(payment.status)}`}>{payment.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function TimetableView({ data }) {
  const timetableDays = data.timetableDays || [];
  return (
    <div className="studentv2-page-content">
      <div className="studentv2-page-banner compact"><div><h1>Emploi du temps</h1><p>Planning hebdomadaire de vos seances</p></div></div>
      <section className="studentv2-stack">
        {timetableDays.length ? timetableDays.map((day) => (
          <article key={day.day} className="studentv2-panel">
            <div className="studentv2-section-head"><div><h2>{day.day}</h2><p>{day.sessions.length} seance(s)</p></div></div>
            <div className="studentv2-stack">
              {day.sessions.map((session, index) => (
                <div key={`${day.day}-${session.title}-${index}`} className="studentv2-request-card">
                  <div><strong>{session.title}</strong><span>{session.time}</span><p>{session.teacher} - {session.room}</p></div>
                  <span className={`studentv2-badge ${statusTone(session.type)}`}>{session.type}</span>
                </div>
              ))}
            </div>
          </article>
        )) : <EmptyState title="Aucun cours" message="Aucune seance n'est disponible pour le moment." />}
      </section>
    </div>
  );
}

function GradesView({ data }) {
  const grades = data.grades || [];
  return (
    <div className="studentv2-page-content">
      <div className="studentv2-page-banner compact"><div><h1>Notes</h1><p>Resultats academiques et moyenne generale</p></div></div>
      <section className="studentv2-kpi-grid">
        <StudentKpi label="Moyenne" value={Number(data.average || 0).toFixed(2)} hint="sur 20" tone="info" />
        <StudentKpi label="Matieres" value={grades.length} hint="evaluees" tone="neutral" />
        <StudentKpi label="Validees" value={grades.filter((item) => Number(item.average) >= 10).length} hint=">= 10/20" tone="success" />
        <StudentKpi label="A surveiller" value={grades.filter((item) => Number(item.average) < 10).length} hint="< 10/20" tone="warning" />
      </section>
      <section className="studentv2-panel">
        <div className="studentv2-table-wrap">
          <table className="studentv2-table">
            <thead><tr><th>Matiere</th><th>Coefficient</th><th>Note</th><th>Mention</th></tr></thead>
            <tbody>
              {grades.map((grade) => (
                <tr key={grade.id}>
                  <td>{grade.subject}</td>
                  <td>{grade.coef}</td>
                  <td>{grade.average}</td>
                  <td><span className={`studentv2-badge ${statusTone(grade.mention)}`}>{grade.mention}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function AbsencesView({ data }) {
  const absences = data.absences || [];
  return (
    <div className="studentv2-page-content">
      <div className="studentv2-page-banner compact"><div><h1>Absences</h1><p>Suivi des absences et des justificatifs</p></div></div>
      <section className="studentv2-kpi-grid">
        <StudentKpi label="Total" value={absences.length} hint="absences enregistrees" tone="info" />
        <StudentKpi label="Justifiees" value={absences.filter((item) => String(item.status).toLowerCase().includes("just")).length} hint="regularisees" tone="success" />
        <StudentKpi label="Non justifiees" value={absences.filter((item) => !String(item.status).toLowerCase().includes("just")).length} hint="a traiter" tone="warning" />
        <StudentKpi label="Alertes" value={absences.filter((item) => statusTone(item.status) === "danger").length} hint="prioritaires" tone="danger" />
      </section>
      <section className="studentv2-panel">
        <div className="studentv2-table-wrap">
          <table className="studentv2-table">
            <thead><tr><th>Date</th><th>Matiere</th><th>Type</th><th>Motif</th><th>Statut</th></tr></thead>
            <tbody>
              {absences.map((absence) => (
                <tr key={absence.id}>
                  <td>{absence.date}</td>
                  <td>{absence.subject}</td>
                  <td>{absence.type}</td>
                  <td>{absence.reason}</td>
                  <td><span className={`studentv2-badge ${statusTone(absence.status)}`}>{absence.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function RequestsView({ data, onCreateRequest, isSubmittingRequest }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    type: "releve-notes",
    academicYear: ACADEMIC_YEAR_OPTIONS[0],
    reason: "",
    observation: "",
  });

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleTypeChange(type) {
    setForm((current) => ({
      ...current,
      type,
      reason: "",
      observation: "",
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await onCreateRequest(form);
    setForm({
      type: "releve-notes",
      academicYear: ACADEMIC_YEAR_OPTIONS[0],
      reason: "",
      observation: "",
    });
    setShowForm(false);
  }

  const needsAcademicYear = form.type === "releve-notes";
  const needsObservation = form.type === "attestation-reussite";

  return (
    <div className="studentv2-page-content">
      <div className="studentv2-page-banner compact">
        <div>
          <h1>Demandes</h1>
          <p>Historique des demandes administratives</p>
        </div>
        <button
          type="button"
          className="studenthub-primary-button compact"
          onClick={() => setShowForm((value) => !value)}
          aria-expanded={showForm}
        >
          {showForm ? "Fermer le formulaire" : "Demander une attestation"}
        </button>
      </div>

      {showForm ? (
        <section className="studenthub-form-card studentv2-request-form-card">
          <div className="studenthub-form-section">
            <div className="studentv2-request-step">
              <span className="studentv2-request-step-index">1</span>
              <div>
                <strong>Type de document</strong>
                <p>Choisissez le document a demander</p>
              </div>
            </div>
            <form className="studenthub-form-grid" onSubmit={handleSubmit}>
              <div className="studentv2-doc-list">
                <div className="studentv2-doc-grid">
                  {DOCUMENT_REQUEST_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`studentv2-doc-option${form.type === option.value ? " active" : ""}`}
                      onClick={() => handleTypeChange(option.value)}
                    >
                      <span className="studentv2-doc-option-icon"><StudentIcon name="requests" /></span>
                      <strong>{option.label}</strong>
                      <span className="studentv2-doc-option-check" aria-hidden="true">
                        {form.type === option.value ? "✓" : ""}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="studentv2-request-step studentv2-request-step-second">
                <span className="studentv2-request-step-index">2</span>
                <div>
                  <strong>Informations</strong>
                  <p>Remplissez les champs ci-dessous</p>
                </div>
              </div>

              {needsAcademicYear ? (
                <label className="studenthub-field">
                  <span>Selectionner l'annee academique *</span>
                  <select className="studenthub-input" value={form.academicYear} onChange={(event) => updateField("academicYear", event.target.value)}>
                    {ACADEMIC_YEAR_OPTIONS.map((year) => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </label>
              ) : null}

              <label className="studenthub-field">
                <span>Motif *</span>
                <textarea
                  className="studenthub-input studenthub-textarea"
                  rows="4"
                  value={form.reason}
                  onChange={(event) => updateField("reason", event.target.value)}
                  placeholder="Precisez la raison de votre demande..."
                  required
                />
              </label>

              {needsObservation ? (
                <label className="studenthub-field">
                  <span>Observation *</span>
                  <textarea
                    className="studenthub-input studenthub-textarea"
                    rows="3"
                    value={form.observation}
                    onChange={(event) => updateField("observation", event.target.value)}
                    placeholder="Ajoutez une observation..."
                    required
                  />
                </label>
              ) : null}

              <div className="studenthub-form-actions">
                <button type="submit" className="studenthub-primary-button" disabled={isSubmittingRequest}>
                  {isSubmittingRequest ? "Envoi..." : "Envoyer la demande"}
                </button>
              </div>
            </form>
          </div>
        </section>
      ) : null}

      <section className="studentv2-stack">
        {(data.requests || []).length ? (data.requests || []).map((request) => (
          <article key={request.id} className="studentv2-panel studentv2-request-row">
            <div>
              <div className="studentv2-request-top"><strong>{request.title}</strong><span className={`studentv2-badge ${statusTone(request.priority)}`}>{request.priority}</span></div>
              <span>{request.date}</span>
              <p>{request.description || "Aucune description fournie."}</p>
              {request.refusalReason ? <p><strong>Motif du refus :</strong> {request.refusalReason}</p> : null}
              {request.documentUrl ? (
                <a className="studenthub-secondary-button inline" href={request.documentUrl} download={request.documentName || "document-upm.pdf"}>
                  Telecharger PDF
                </a>
              ) : null}
            </div>
            <span className={`studentv2-badge ${statusTone(request.status)}`}>{request.status}</span>
          </article>
        )) : <EmptyState title="Aucune demande" message="Aucune demande administrative n'a encore ete envoyee." />}
      </section>
    </div>
  );
}

function CoursesView({ data }) {
  const resources = data.resources || [];
  return (
    <div className="studentv2-page-content">
      <div className="studentv2-page-banner compact"><div><h1>Cours</h1><p>Ressources et modules actifs de votre parcours</p></div></div>
      <section className="studentv2-stack">
        {resources.length ? resources.map((resource) => (
          <article key={resource.id} className="studentv2-panel studentv2-request-row">
            <div>
              <div className="studentv2-request-top"><strong>{resource.title}</strong><span className={`studentv2-badge ${statusTone(resource.kind)}`}>{resource.kind}</span></div>
              <span>{resource.moduleName}</span>
              <p>{resource.fileName}</p>
            </div>
            {resource.fileUrl ? (
              <a className="studenthub-secondary-button inline" href={resource.fileUrl} download={resource.fileName}>Telecharger</a>
            ) : (
              <span className="studentv2-badge info">{resource.fileType}</span>
            )}
          </article>
        )) : <EmptyState title="Aucun cours" message="Aucun support de cours n'est disponible pour le moment." />}
      </section>
    </div>
  );
}

export default function StudentPortalLayout({ activePage, section, subsection, token, session, authUser, onLogout }) {
  const [data, setData] = useState({ dashboard: { summary: {} }, notifications: [], payments: [], requests: [], resources: [], profile: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const notificationRef = useRef(null);
  const community = useStudentCommunity(authUser || session, token);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const snapshot = await fetchStudentPortalSnapshot(token, authUser || session);
        if (!cancelled) setData(snapshot);
      } catch (err) {
        if (!cancelled) setError(err.message || "Impossible de charger les donnees etudiant.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [authUser, session, token]);

  useEffect(() => {
    async function handleStorage(event) {
      if (!event.key) return;
      if (!["upm-shared-student-requests", "upm-student-request-notifications"].includes(event.key)) return;
      try {
        const snapshot = await fetchStudentPortalSnapshot(token, authUser || session);
        setData(snapshot);
      } catch {}
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [authUser, session, token]);

  useEffect(() => {
    setSidebarOpen(false);
    setMenuOpen(false);
    setNotificationsOpen(false);
  }, [activePage, subsection]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    function handleEscape(event) {
      if (event.key === "Escape") setSidebarOpen(false);
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [sidebarOpen]);

  const mergedNotifications = useMemo(
    () =>
      [...(community.data.notifications || []), ...(data.notifications || [])]
        .filter((item) => item && typeof item === "object")
        .map((item, index) => ({
          id: item.id || item.objectId || item.conversationId || `student-notification-${index}`,
          title: item.title || "Notification",
          message: item.message || item.description || "Nouvelle mise a jour disponible.",
          unread: item.unread === true,
          createdAt: item.createdAt || item.date || "",
        }))
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
    [community.data.notifications, data.notifications]
  );
  const unreadCount = useMemo(() => mergedNotifications.filter((item) => item.unread).length, [mergedNotifications]);
  const activeSlug = section || "dashboard";
  const currentUserId = authUser?.id || authUser?.objectId || authUser?.username || "student";
  const studentName = session.displayName || "Etudiant";
  const studentClassLabel = data.profile?.classe || "";

  useEffect(() => {
    function handleClickOutside(event) {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    }

    if (notificationsOpen) {
      window.addEventListener("mousedown", handleClickOutside);
    }

    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, [notificationsOpen]);

  useEffect(() => {
    if (!notificationsOpen) return;
    community.actions.markNotificationsRead?.();
  }, [community.actions, notificationsOpen]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function handleSidebarToggle() {
    setSidebarOpen((value) => !value);
  }

  function handleSidebarAction(item) {
    if (item.slug === "logout") {
      onLogout();
      return;
    }
    setSidebarOpen(false);
  }

  async function handleCreateRequest(form) {
    const createdAt = new Date().toISOString();
    const payload = {
      titre: getRequestTitle(form.type),
      type: form.type,
      description: buildRequestDescription(form),
      motif: form.reason,
      observation: form.observation || "",
      anneeAcademique: form.academicYear || "",
      statut: "En attente",
      priorite: "Normale",
    };
    const sharedRequest = {
      id: `local-request-${Date.now()}`,
      title: payload.titre,
      type: payload.type,
      description: payload.description,
      reason: form.reason,
      observation: form.observation || "",
      status: payload.statut,
      priority: payload.priorite,
      createdAt,
      studentId: authUser?.id || authUser?.objectId || authUser?.username || "student",
      studentName: session.displayName || "Etudiant",
      studentEmail: data.profile?.email || authUser?.email || "",
      filiere: data.profile?.filiere || "Non renseignee",
      niveau: data.profile?.niveau || "Non renseigne",
      matricule: data.profile?.matricule || authUser?.matricule || "Non renseigne",
      attachments: [],
      documentUrl: "",
      documentName: "",
      refusalReason: "",
      processedBy: "",
      processedAt: "",
      finalStatus: "",
      history: [
        {
          label: "Demande creee",
          at: createdAt,
          by: session.displayName || "Etudiant",
          status: "En attente",
        },
      ],
    };
    const adminNotification = {
      id: `local-admin-notification-${Date.now()}`,
      title: "Nouvelle demande etudiante",
      message: `${sharedRequest.studentName} a envoye une demande: ${sharedRequest.title}.`,
      type: "requests",
      read: false,
      createdAt,
    };

    setIsSubmittingRequest(true);
    try {
      await api.post("/requests", payload, token);
      setToast("Demande envoyee avec succes.");
    } catch (err) {
      setToast("Demande ajoutee localement. Verifiez l'API pour l'enregistrement distant.");
    } finally {
      appendSharedStudentRequest(sharedRequest);
      appendSharedAdminNotification(adminNotification);
      setData((current) => ({
        ...current,
        requests: [
          {
            id: sharedRequest.id,
            title: sharedRequest.title,
            type: sharedRequest.type,
            description: sharedRequest.description,
            status: sharedRequest.status,
            priority: sharedRequest.priority,
            date: new Intl.DateTimeFormat("fr-FR").format(new Date(sharedRequest.createdAt)),
            createdAt: sharedRequest.createdAt,
          },
          ...(current.requests || []),
        ],
      }));
      setIsSubmittingRequest(false);
    }
  }

  function renderPage() {
    if (activePage === "emploi-du-temps") return <TimetableView data={data} />;
    if (activePage === "notes") return <GradesView data={data} />;
    if (activePage === "absences") return <AbsencesView data={data} />;
    if (activePage === "cours") return <CoursesView data={data} />;
    if (activePage === "paiements") return <PaymentsView data={data} />;
    if (activePage === "demandes") return <RequestsView data={data} onCreateRequest={handleCreateRequest} isSubmittingRequest={isSubmittingRequest} />;
    if (activePage === "annonces") return subsection === "nouveau"
      ? <AnnouncementComposerView Icon={StudentIcon} actions={community.actions} setToast={setToast} />
      : <AnnouncementsView Icon={StudentIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} />;
    if (activePage === "objets-perdus") return subsection === "nouveau"
      ? <LostFoundComposerView Icon={StudentIcon} actions={community.actions} setToast={setToast} />
      : <LostFoundView Icon={StudentIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} />;
    if (activePage === "sondages") return subsection === "nouveau"
      ? <PollComposerView Icon={StudentIcon} community={community.data} actions={community.actions} setToast={setToast} />
      : <PollsView Icon={StudentIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} />;
    if (activePage === "stages-emplois") return subsection === "nouveau"
      ? <JobsComposerView Icon={StudentIcon} actions={community.actions} setToast={setToast} />
      : <JobsView Icon={StudentIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} />;
    if (activePage === "covoiturage") return subsection === "nouveau"
      ? <CovoiturageComposerView Icon={StudentIcon} actions={community.actions} setToast={setToast} />
      : <CovoiturageView Icon={StudentIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} />;
    if (activePage === "evenements") return <Navigate to="/dashboard/etudiant/actualites" replace />;
    if (activePage === "actualites") return subsection === "nouveau"
      ? <NewsComposerView Icon={StudentIcon} actions={community.actions} setToast={setToast} />
      : subsection
      ? <NewsDetailView Icon={StudentIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} slug={subsection} />
      : <NewsFeedView Icon={StudentIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} />;
    if (activePage === "messages") return <MessagesHubView Icon={StudentIcon} community={community.data} actions={community.actions} />;
    if (activePage === "groupes") return subsection === "nouveau"
      ? <NewGroupView Icon={StudentIcon} actions={community.actions} setToast={setToast} />
      : <GroupsView Icon={StudentIcon} community={community.data} actions={community.actions} setToast={setToast} />;
    if (activePage === "profil") return <ProfileEnhancedView Icon={StudentIcon} session={session} data={data} onLogout={onLogout} />;
    return <DashboardView data={data} community={community.data} actions={community.actions} />;
  }

  return (
    <div className="studentv2-shell">
      <div className={`studentv2-sidebar-backdrop${sidebarOpen ? " visible" : ""}`} onClick={() => setSidebarOpen(false)} />

      <aside className={`studentv2-sidebar${sidebarOpen ? " open" : ""}`}>
        <div className="studentv2-sidebar-header">
          <div className="studentv2-sidebar-brand">
            <div className="studentv2-sidebar-brand-icon">
              <StudentIcon name="graduation" />
            </div>
            <div className="studentv2-sidebar-brand-copy">
              <strong>UPM Connect</strong>
              <span>Student dashboard</span>
            </div>
          </div>
          <button
            type="button"
            className="studentv2-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fermer le tiroir"
          >
            <StudentIcon name="close" />
          </button>
        </div>

        <nav className="studentv2-nav">
          {sidebarSections.map((sectionBlock) => (
            <div key={sectionBlock.title} className="studentv2-nav-section">
              <div className="studentv2-nav-section-title">{sectionBlock.title}</div>
              <div className="studentv2-nav-section-links">
                {sectionBlock.items.map((item) => (
                  item.slug === "logout" ? (
                    <button
                      key={item.slug}
                      type="button"
                      className="studentv2-nav-item studentv2-nav-item-button"
                      onClick={() => handleSidebarAction(item)}
                    >
                      <span className="studentv2-nav-icon"><StudentIcon name={item.icon} /></span>
                      <span>{item.label}</span>
                    </button>
                  ) : (
                    <Link
                      key={item.slug}
                      to={getStudentRoute(item.slug)}
                      className={`studentv2-nav-item${activeSlug === item.slug ? " active" : ""}`}
                      onClick={() => handleSidebarAction(item)}
                    >
                      <span className="studentv2-nav-icon"><StudentIcon name={item.icon} /></span>
                      <span>{item.label}</span>
                    </Link>
                  )
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <main className="studentv2-main">
        <header className="studentv2-topbar">
          <div className="studentv2-topbar-left">
            <button
              type="button"
              className={`studentv2-menu-btn${sidebarOpen ? " active" : ""}`}
              onClick={handleSidebarToggle}
              aria-label={sidebarOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={sidebarOpen}
            >
              <StudentIcon name={sidebarOpen ? "close" : "menu"} />
            </button>
            <div className="studentv2-topbar-copy">
              <strong>Bienvenue, {studentName}</strong>
              <span>{studentClassLabel ? `Classe : ${studentClassLabel}` : "UPM Connect Student Hub"}</span>
            </div>
          </div>

          <div className="studentv2-topbar-right">
            <div className="studentv2-notification-wrap" ref={notificationRef}>
              <button
                type="button"
                className={`studentv2-bell-btn${notificationsOpen ? " active" : ""}`}
                onClick={() => setNotificationsOpen((value) => !value)}
                aria-label="Afficher les notifications"
              >
                <StudentIcon name="bell" />
                {unreadCount ? <span>{unreadCount}</span> : null}
              </button>

              {notificationsOpen ? (
                <div className="studentv2-notification-dropdown">
                  <div className="studentv2-notification-head">
                    <strong>Notifications</strong>
                    <small>{unreadCount} non lue(s)</small>
                  </div>
                  <div className="studentv2-notification-list">
                    {mergedNotifications.length ? mergedNotifications.slice(0, 6).map((item) => (
                      <div key={item.id} className={`studentv2-notification-item${item.unread ? " unread" : ""}`}>
                        <div className="studentv2-notification-dot" />
                        <div>
                          <strong>{item.title}</strong>
                          <p>{item.message}</p>
                          <span>{formatNotificationDate(item.createdAt)}</span>
                        </div>
                      </div>
                    )) : (
                      <div className="studentv2-notification-empty">Aucune notification pour le moment.</div>
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="studentv2-user-menu-wrap">
              <button type="button" className="studentv2-user-trigger" onClick={() => setMenuOpen((value) => !value)}>
                <div className="studentv2-avatar">{getInitials(session.displayName)}</div>
              </button>

              {menuOpen ? (
                <div className="studentv2-user-dropdown">
                  <div className="studentv2-user-dropdown-head">
                    <strong>{session.displayName}</strong>
                    <span>{session.email}</span>
                  </div>
                  <Link to="/dashboard/etudiant/profil" className="studentv2-user-link">Mon profil</Link>
                  <button type="button" className="studentv2-user-link danger" onClick={onLogout}>Deconnexion</button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <nav className="studentv2-mobile-nav" aria-label="Navigation mobile etudiant">
          {mobileNavItems.map((item) => (
            <Link
              key={item.slug}
              to={getStudentRoute(item.slug)}
              className={`studentv2-mobile-nav-item${activeSlug === item.slug ? " active" : ""}`}
              onClick={() => {
                setSidebarOpen(false);
                setMenuOpen(false);
                setNotificationsOpen(false);
              }}
            >
              <span className="studentv2-mobile-nav-icon"><StudentIcon name={item.icon} /></span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <section className="studentv2-content">
          {loading ? <EmptyState title="Chargement" message="Chargement de votre espace etudiant..." /> : null}
          {!loading && error ? <EmptyState title="Erreur" message={error} /> : null}
          {!loading && !error ? renderPage() : null}
        </section>
      </main>
      {toast ? <div className="studenthub-toast">{toast}</div> : null}
    </div>
  );
}
