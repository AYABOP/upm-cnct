import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import heroCampus from "../assets/hero-campus.png";
import { useStudentCommunity } from "../services/studentCommunity";
import {
  fetchTeacherPortalSnapshot,
  saveTeacherAttendance,
  saveTeacherGradebook,
  sendTeacherGradebook,
  updateTeacherPassword,
  updateTeacherProfile,
  uploadTeacherResource,
} from "../services/teacherPortal";
import "../styles/student-campus-content.css";
import {
  AnnouncementComposerView,
  AnnouncementsView,
  CovoiturageComposerView,
  CovoiturageView,
  LostFoundComposerView,
  LostFoundView,
  MessagesHubView,
  NewsComposerView,
  NewsDetailView,
  NewsFeedView,
  PollComposerView,
  PollsView,
} from "./student/StudentCampusContentViews";

const sidebarSections = [
  {
    title: "Campus",
    items: [
      { slug: "dashboard", label: "Dashboard", icon: "dashboard" },
      { slug: "emploi-du-temps", label: "Emploi du temps", icon: "calendar" },
      { slug: "modules", label: "Modules", icon: "layers" },
      { slug: "notes-evaluations", label: "Notes & Evaluations", icon: "grades" },
      { slug: "feuille-appel", label: "Feuille d'appel", icon: "attendance" },
      { slug: "depot-cours", label: "Depot des cours", icon: "bookOpen" },
    ],
  },
  {
    title: "Contenus",
    items: [
      { slug: "actualites", label: "Actualites", icon: "news" },
      { slug: "evenements", label: "Evenements", icon: "sparkles" },
      { slug: "annonces", label: "Annonces", icon: "announcement" },
      { slug: "objets-perdus", label: "Objets perdus", icon: "search" },
      { slug: "sondages", label: "Sondages", icon: "poll" },
      { slug: "messages", label: "Messagerie", icon: "messages" },
      { slug: "covoiturage", label: "Covoiturage", icon: "mapPin" },
      { slug: "logout", label: "Deconnexion", icon: "logout" },
    ],
  },
];

const mobileNavItems = sidebarSections
  .flatMap((section) => section.items)
  .filter((item) => item.slug !== "logout");

function getTeacherRoute(slug, subsection) {
  if (!slug || slug === "dashboard") return "/dashboard/enseignant";
  return subsection ? `/dashboard/enseignant/${slug}/${subsection}` : `/dashboard/enseignant/${slug}`;
}

function getInitials(value) {
  return String(value || "EN")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((item) => item[0])
    .join("")
    .toUpperCase();
}

function formatNotificationDate(value) {
  if (!value) return "Recemment";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recemment";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function statusTone(value) {
  const normalized = String(value || "").toLowerCase();
  if (normalized.includes("non") || normalized.includes("absent") || normalized.includes("retard")) return "danger";
  if (normalized.includes("attente") || normalized.includes("td") || normalized.includes("partiel")) return "warning";
  if (normalized.includes("cours") || normalized.includes("publie") || normalized.includes("present") || normalized.includes("envoye")) return "success";
  return "info";
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Impossible de lire le fichier."));
    reader.readAsDataURL(file);
  });
}

function EmptyState({ title, message }) {
  return (
    <div className="studentv2-empty-state">
      <strong>{title}</strong>
      <p>{message}</p>
    </div>
  );
}

function TeacherKpi({ label, value, hint, tone = "info" }) {
  return (
    <article className={`studentv2-kpi tone-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      {hint ? <small>{hint}</small> : null}
    </article>
  );
}

function TeacherIcon({ name }) {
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
    case "news":
      return <svg {...common}><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2" /><path d="M9 7h6" /><path d="M9 11h6" /><path d="M9 15h4" /></svg>;
    case "layers":
      return <svg {...common}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 16 9 5 9-5" /></svg>;
    case "search":
      return <svg {...common}><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>;
    case "announcement":
      return <svg {...common}><path d="M3 11l18-5v12L3 14v-3z" /><path d="M11.8 10.9c-.2.2-.3.5-.3.8 0 .8.8 1.5 1.5 1.5h.5v.5c0 .6.4 1 1 1h.3" /></svg>;
    case "poll":
      return <svg {...common}><path d="M4 19h16" /><path d="M7 16V9" /><path d="M12 16V5" /><path d="M17 16v-7" /></svg>;
    case "users":
      return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><path d="M20 8v6" /><path d="M23 11h-6" /></svg>;
    case "heart":
      return <svg {...common}><path d="m12 20-1.4-1.2C5.4 14.2 2 11.1 2 7.3 2 4.4 4.4 2 7.3 2c1.7 0 3.4.8 4.7 2.1C13.3 2.8 15 2 16.7 2 19.6 2 22 4.4 22 7.3c0 3.8-3.4 6.9-8.6 11.5z" /></svg>;
    case "comment":
      return <svg {...common}><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-4-.9L3 21l1.9-4.8a8.4 8.4 0 0 1-.9-3.7A8.5 8.5 0 1 1 21 11.5z" /></svg>;
    case "share":
      return <svg {...common}><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4" /><path d="m15.4 6.5-6.8 4" /></svg>;
    case "send":
      return <svg {...common}><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>;
    case "image":
      return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8.5" cy="10" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>;
    case "plus":
      return <svg {...common}><path d="M12 5v14" /><path d="M5 12h14" /></svg>;
    case "bookOpen":
      return <svg {...common}><path d="M2 6.5A2.5 2.5 0 0 1 4.5 4H10v16H4.5A2.5 2.5 0 0 0 2 22z" /><path d="M22 6.5A2.5 2.5 0 0 0 19.5 4H14v16h5.5A2.5 2.5 0 0 1 22 22z" /></svg>;
    case "mapPin":
      return <svg {...common}><path d="M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11z" /><circle cx="12" cy="10" r="2.5" /></svg>;
    case "sparkles":
      return <svg {...common}><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8Z" /><path d="M5 3v4" /><path d="M3 5h4" /><path d="M19 16v5" /><path d="M16.5 18.5h5" /></svg>;
    case "logout":
      return <svg {...common}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></svg>;
    default:
      return <svg {...common}><circle cx="12" cy="12" r="9" /></svg>;
  }
}

function TeacherHeroArtwork() {
  return (
    <div className="studentv2-hero-visual" aria-hidden="true">
      <div className="studentv2-hero-orb orb-a" />
      <div className="studentv2-hero-orb orb-b" />
      <div className="studentv2-hero-orb orb-c" />
      <div className="studentv2-hero-figure">
        <div className="studentv2-hero-halo" />
        <div className="studentv2-hero-desk" />
        <div className="studentv2-hero-plant"><span /><span /><span /></div>
        <div className="studentv2-hero-books"><span /><span /></div>
        <div className="studentv2-hero-laptop"><span /></div>
        <div className="studentv2-hero-chair" />
        <div className="studentv2-hero-student">
          <div className="studentv2-student-head"><span className="studentv2-student-hair" /><span className="studentv2-student-face" /></div>
          <div className="studentv2-student-body"><span className="studentv2-student-hoodie" /><span className="studentv2-student-arm left" /><span className="studentv2-student-arm right" /></div>
        </div>
      </div>
    </div>
  );
}

function DashboardView({ data, community }) {
  const [activeFilter, setActiveFilter] = useState("all");
  const campusPreview = heroCampus;
  const eventItemsFromCommunity = (community.contents || [])
    .filter((item) => item.kind === "evenements")
    .slice(0, 3)
    .map((item) => ({
      id: item.id,
      title: item.title,
      subtitle: item.author,
      meta: item.dateLabel,
      description: item.description,
      image: item.cover,
      likes: item.likes?.length || 0,
      comments: item.comments?.length || 0,
      onLike: () => {},
    }));
  const eventItemsFromTimetable = (data.timetableDays || [])
    .flatMap((day) =>
      (day.sessions || []).map((session, index) => ({
        id: `${day.day}-${session.title}-${index}`,
        title: session.title,
        subtitle: session.className || day.day,
        meta: session.time,
        description: `${session.type} - ${session.room}`,
        image: "",
        likes: 0,
        comments: 0,
        onLike: () => {},
      }))
    )
    .slice(0, 3);
  const eventItemsFallback = [
    {
      id: "teacher-event-rentree",
      title: "Reunion pedagogique de rentree",
      subtitle: "Direction academique",
      meta: "Lundi 09:00",
      description: "Point d'organisation avec les responsables de filiere et les enseignants.",
      image: "",
      likes: 0,
      comments: 0,
      onLike: () => {},
    },
    {
      id: "teacher-event-jury",
      title: "Preparation du jury semestriel",
      subtitle: "Service scolarite",
      meta: "Mercredi 14:30",
      description: "Verification des notes, absences et documents avant cloture.",
      image: "",
      likes: 0,
      comments: 0,
      onLike: () => {},
    },
    {
      id: "teacher-event-workshop",
      title: "Atelier innovation pedagogique",
      subtitle: "Campus UPM",
      meta: "Vendredi 11:00",
      description: "Session d'echange sur les pratiques numeriques et les supports de cours.",
      image: "",
      likes: 0,
      comments: 0,
      onLike: () => {},
    },
  ];
  const eventItems = eventItemsFromCommunity.length
    ? eventItemsFromCommunity
    : eventItemsFromTimetable.length
      ? eventItemsFromTimetable
      : eventItemsFallback;
  const quickLinks = [
    { slug: "emploi-du-temps", label: "Voir mon planning", icon: "calendar", description: "Consulter mes seances et mes salles" },
    { slug: "modules", label: "Gerer mes modules", icon: "layers", description: "Piloter mes classes, ressources et groupes" },
    { slug: "depot-cours", label: "Deposer un cours", icon: "bookOpen", description: "Partager rapidement PDF, Word, PPT, TD et TP" },
  ];

  const filterTabs = [
    { key: "all", label: "Tous" },
    { key: "actualites", label: "Actualites" },
    { key: "evenements", label: "Evenements" },
    { key: "annonces", label: "Annonces" },
    { key: "objets-perdus", label: "Objets perdus" },
    { key: "sondages", label: "Sondages" },
    { key: "messages", label: "Messagerie" },
    { key: "covoiturage", label: "Covoiturage" },
  ];

  const contentSections = [
    {
      key: "actualites",
      title: "Actualites",
      description: "Informations recentes et communications du campus.",
      icon: "news",
      route: "/dashboard/enseignant/actualites",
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
          onLike: () => {},
        })),
    },
    {
      key: "evenements",
      title: "Evenements",
      description: "Planning de cours et rendez-vous campus a venir.",
      icon: "sparkles",
      route: "/dashboard/enseignant/evenements",
      items: eventItems.slice(0, 1),
    },
    {
      key: "annonces",
      title: "Annonces",
      description: "Petites annonces, besoins et informations utiles.",
      icon: "announcement",
      route: "/dashboard/enseignant/annonces",
      items: (community.announcements || []).slice(0, 1).map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.city,
        meta: item.category,
        description: item.price,
        image: item.image,
        likes: item.likes?.length || 0,
        comments: item.comments?.length || 0,
        onLike: () => {},
      })),
    },
    {
      key: "objets-perdus",
      title: "Objets perdus",
      description: "Objets retrouves ou recherches sur le campus.",
      icon: "search",
      route: "/dashboard/enseignant/objets-perdus",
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
      description: "Consultations et votes de la communaute.",
      icon: "poll",
      route: "/dashboard/enseignant/sondages",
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
    {
      key: "messages",
      title: "Messagerie",
      description: "Conversations et echanges de la vie enseignant.",
      icon: "messages",
      route: "/dashboard/enseignant/messages",
      items: (community.conversations || []).slice(0, 1).map((item) => ({
        id: item.id,
        title: item.name,
        subtitle: item.type === "group" ? "Groupe" : "Conversation",
        meta: item.messages?.[item.messages.length - 1]?.createdAt
          ? new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit" }).format(new Date(item.messages[item.messages.length - 1].createdAt))
          : "",
        description: item.messages?.[item.messages.length - 1]?.text || "Nouvelle interaction enseignant.",
        image: "",
        likes: 0,
        comments: item.unreadBy?.length || 0,
        onLike: () => {},
      })),
    },
    {
      key: "covoiturage",
      title: "Covoiturage",
      description: "Trajets proposes pour rejoindre le campus ou rentrer apres les cours.",
      icon: "mapPin",
      route: "/dashboard/enseignant/covoiturage",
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
  ];

  const visibleSections = activeFilter === "all"
    ? contentSections
    : contentSections.filter((section) => section.key === activeFilter);

  return (
    <div className="studentv2-page-content">
      <div className="studentv2-page-banner">
        <div className="studentv2-hero-copy">
          <div className="studentv2-hero-badge">UPM Connect - Dashboard enseignant</div>
          <h1>
            <span>Pilotez vos cours</span>
            <span>vos classes et vos</span>
            <span>echanges sans friction.</span>
          </h1>
          <p>Accedez rapidement a votre planning, a vos modules, a vos cours et a votre messagerie dans un espace enseignant plus clair et plus agreable a utiliser.</p>
          <div className="studentv2-hero-actions">
            <Link to={getTeacherRoute("emploi-du-temps")} className="studentv2-hero-btn primary">
              <TeacherIcon name="calendar" />
              <span>Voir mon planning</span>
            </Link>
            <Link to={getTeacherRoute("depot-cours")} className="studentv2-hero-btn secondary">
              <TeacherIcon name="bookOpen" />
              <span>Deposer un cours</span>
            </Link>
            <Link to={getTeacherRoute("messages")} className="studentv2-hero-btn tertiary">
              <TeacherIcon name="messages" />
              <span>Ouvrir la messagerie</span>
            </Link>
          </div>
        </div>
        <TeacherHeroArtwork />
      </div>

      <section className="studentv2-quick-grid">
        {quickLinks.map((item) => (
          <Link key={item.slug} to={getTeacherRoute(item.slug)} className="studentv2-quick-card">
            <span className="studentv2-quick-icon"><TeacherIcon name={item.icon} /></span>
            <div>
              <strong>{item.label}</strong>
              <p>{item.description}</p>
            </div>
            <span className="studentv2-quick-arrow"><TeacherIcon name="chevronRight" /></span>
          </Link>
        ))}
      </section>

      <section className="studentv2-content-heading">
        <div>
          <h2>Contenus</h2>
          <p>Actualites, evenements, annonces, objets perdus, sondages, messagerie et covoiturage dans votre espace enseignant.</p>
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
                <span className="studentv2-campus-icon"><TeacherIcon name={section.icon} /></span>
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
                    <img src={campusPreview} alt={section.title} className="studentv2-campus-thumb placeholder-photo" />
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
                  <p>Cette section sera alimentee des qu'un nouveau contenu sera disponible.</p>
                </div>
              )}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function TimetableView({ data }) {
  return (
    <div className="studentv2-page-content">
      <div className="studentv2-page-banner compact"><div><h1>Emploi du temps</h1><p>Vue hebdomadaire de vos cours, TD et TP</p></div></div>
      <section className="studentv2-stack">
        {(data.timetableDays || []).map((day) => (
          <article key={day.day} className="studentv2-panel">
            <div className="studentv2-section-head">
              <div><h2>{day.day}</h2><p>Seances programmees</p></div>
            </div>
            <div className="studentv2-stack">
              {day.sessions.map((session) => (
                <article key={session.id} className="studentv2-request-row">
                  <div>
                    <div className="studentv2-request-top">
                      <strong>{session.title}</strong>
                      <span className={`studentv2-badge ${statusTone(session.type)}`}>{session.type}</span>
                    </div>
                    <span>{session.className}</span>
                    <p>{session.time} - {session.room}</p>
                  </div>
                </article>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function ModulesView({ data }) {
  const modules = (data.modules || []).filter((module) => module?.name?.trim());

  return (
    <div className="studentv2-page-content">
      <div className="studentv2-page-banner compact"><div><h1>Modules</h1><p>Tous les modules enseignes par le professeur</p></div></div>
      <section className="studentv2-stack">
        {modules.length ? modules.map((module) => (
          <article key={module.id} className="studentv2-panel studentv2-request-row">
            <div>
              <div className="studentv2-request-top">
                <strong>{module.name}</strong>
                {module.code ? <span className="studentv2-badge info">{module.code}</span> : null}
              </div>
              {module.classes?.length ? <span>{module.classes.join(" - ")}</span> : null}
              {module.description ? <p>{module.description}</p> : <p>Aucune information module disponible pour le moment.</p>}
            </div>
            <div>
              <span className="studentv2-badge success">{module.resourcesCount} ressources</span>
            </div>
          </article>
        )) : <EmptyState title="Aucun module" message="Aucun module n'est encore disponible dans cet espace." />}
      </section>
    </div>
  );
}

function GradebookView({ data, draft, setDraft, onSave, onSendStudents, saving }) {
  const classes = data.classes || [];
  const modules = data.modules || [];
  const hasAcademicData = classes.length > 0 && modules.length > 0;
  const selectedModule = modules.find((item) => item.id === draft.moduleId) || modules[0];
  const availableClasses = selectedModule?.classes || classes.map((item) => item.name);
  const selectedClassName = draft.className && availableClasses.includes(draft.className) ? draft.className : availableClasses[0];
  const selectedClass = classes.find((item) => item.name === selectedClassName) || classes[0];

  useEffect(() => {
    if (!selectedModule || !selectedClassName) {
      return;
    }
    const saved = (data.gradebooks || []).find((item) => item.moduleId === selectedModule.id && item.className === selectedClassName);
    setDraft((current) => {
      const nextStudents = saved?.students?.length
        ? saved.students
        : (selectedClass?.students || []).map((student) => ({
            id: student.id,
            name: student.name,
            controle: "",
            examen: "",
            tp: "",
            projet: "",
          }));
      if (current.moduleId === selectedModule.id && current.className === selectedClassName && current.students?.length) {
        return current;
      }
      return { moduleId: selectedModule.id, className: selectedClassName, students: nextStudents };
    });
  }, [data.gradebooks, selectedClass, selectedClassName, selectedModule, setDraft]);

  function updateScore(studentId, field, value) {
    setDraft((current) => ({
      ...current,
      students: current.students.map((student) => (student.id === studentId ? { ...student, [field]: value } : student)),
    }));
  }

  return (
    <div className="studentv2-page-content teacher-gradebook-page">
      <div className="studentv2-page-banner compact"><div><h1>Notes & Evaluations</h1><p>Saisie des notes par classe et par module</p></div></div>
      <section className="studentv2-panel teacher-gradebook-panel teacher-gradebook-panel--filters">
        <div className="studentv2-section-head">
          <div><h2>Parametres de saisie</h2><p>Choisissez d'abord une classe et un module avant de remplir les notes.</p></div>
        </div>
        <div className="studentv2-profile-grid teacher-gradebook-filters">
          <label className="studenthub-field">
            <span>Classe</span>
            <select className="studenthub-input" value={selectedClassName || ""} onChange={(event) => setDraft((current) => ({ ...current, className: event.target.value, students: [] }))} disabled={!classes.length}>
              {!classes.length ? <option value="">Aucune classe disponible</option> : null}
              {availableClasses.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="studenthub-field">
            <span>Module</span>
            <select className="studenthub-input" value={selectedModule?.id || ""} onChange={(event) => setDraft((current) => ({ ...current, moduleId: event.target.value, students: [] }))} disabled={!modules.length}>
              {!modules.length ? <option value="">Aucun module disponible</option> : null}
              {modules.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
        </div>
      </section>

      <section className="studentv2-panel teacher-gradebook-panel">
        <div className="studentv2-section-head">
          <div><h2>Liste des etudiants</h2><p>Controle, examen, TP et projet</p></div>
        </div>
        {!hasAcademicData ? (
          <div className="teacher-gradebook-empty-wrap">
            <EmptyState title="Aucune donnee academique" message="Les classes et les modules apparaitront ici des que l'API ou la base sera disponible." />
          </div>
        ) : (draft.students || []).length ? (
          <div className="studentv2-table-wrap teacher-gradebook-table-wrap">
            <table className="studentv2-table">
              <thead>
                <tr>
                  <th>Etudiant</th>
                  <th>Controle</th>
                  <th>Examen</th>
                  <th>TP</th>
                  <th>Projet</th>
                </tr>
              </thead>
              <tbody>
                {draft.students.map((student) => (
                  <tr key={student.id}>
                    <td>{student.name}</td>
                    {["controle", "examen", "tp", "projet"].map((field) => (
                      <td key={field}>
                        <input className="studenthub-input" type="number" min="0" max="20" step="0.25" value={student[field] ?? ""} onChange={(event) => updateScore(student.id, field, event.target.value)} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="teacher-gradebook-empty-wrap"><EmptyState title="Aucune classe selectionnee" message="Choisissez une classe et un module pour saisir les notes." /></div>}

        <div className="studenthub-form-actions teacher-gradebook-actions">
          <button type="button" className="studenthub-secondary-button teacher-gradebook-action-button" onClick={onSave} disabled={saving || !draft.students?.length}>Enregistrer</button>
          <button type="button" className="studenthub-primary-button teacher-gradebook-action-button" onClick={onSendStudents} disabled={saving || !draft.students?.length}>Envoyer aux etudiants</button>
        </div>
      </section>
    </div>
  );
}

function AttendanceView({ data, draft, setDraft, onSave, saving }) {
  const classes = data.classes || [];
  const modules = data.modules || [];
  const sessions = data.timetableSessions || [];
  const hasAcademicData = classes.length > 0 && modules.length > 0;
  const selectedModule = modules.find((item) => item.id === draft.moduleId) || modules[0];
  const availableClasses = selectedModule?.classes || classes.map((item) => item.name);
  const selectedClassName = draft.className && availableClasses.includes(draft.className) ? draft.className : availableClasses[0];
  const classStudents = classes.find((item) => item.name === selectedClassName)?.students || [];
  const filteredSessions = sessions.filter((session) => session.moduleId === selectedModule?.id && session.className === selectedClassName);
  const selectedSession = filteredSessions.find((item) => item.id === draft.sessionId) || filteredSessions[0];

  useEffect(() => {
    if (!selectedModule || !selectedClassName || !selectedSession) {
      return;
    }
    const saved = (data.attendance || []).find((item) => item.moduleId === selectedModule.id && item.className === selectedClassName && item.sessionId === selectedSession.id);
    setDraft((current) => {
      const students = saved?.students?.length
        ? saved.students
        : classStudents.map((student) => ({ id: student.id, name: student.name, status: "present", absenceType: "" }));
      if (current.moduleId === selectedModule.id && current.className === selectedClassName && current.sessionId === selectedSession.id && current.students?.length) {
        return current;
      }
      return { moduleId: selectedModule.id, className: selectedClassName, sessionId: selectedSession.id, students };
    });
  }, [classStudents, data.attendance, selectedClassName, selectedModule, selectedSession, setDraft]);

  function updateAttendance(studentId, field, value) {
    setDraft((current) => ({
      ...current,
      students: current.students.map((student) => {
        if (student.id !== studentId) return student;
        if (field === "status" && value === "present") {
          return { ...student, status: value, absenceType: "" };
        }
        return { ...student, [field]: value };
      }),
    }));
  }

  return (
    <div className="studentv2-page-content teacher-attendance-page">
      <div className="studentv2-page-banner compact"><div><h1>Feuille d'appel</h1><p>Presence, absence justifiee ou non justifiee</p></div></div>
      <section className="studentv2-panel teacher-gradebook-panel teacher-gradebook-panel--filters">
        <div className="studentv2-section-head">
          <div><h2>Parametres de la seance</h2><p>Selectionnez la classe, le module et la seance a traiter.</p></div>
        </div>
        <div className="studentv2-profile-grid teacher-attendance-filters">
          <label className="studenthub-field">
            <span>Classe</span>
            <select className="studenthub-input" value={selectedClassName || ""} onChange={(event) => setDraft((current) => ({ ...current, className: event.target.value, sessionId: "", students: [] }))} disabled={!classes.length}>
              {!classes.length ? <option value="">Aucune classe disponible</option> : null}
              {availableClasses.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="studenthub-field">
            <span>Module</span>
            <select className="studenthub-input" value={selectedModule?.id || ""} onChange={(event) => setDraft((current) => ({ ...current, moduleId: event.target.value, sessionId: "", students: [] }))} disabled={!modules.length}>
              {!modules.length ? <option value="">Aucun module disponible</option> : null}
              {modules.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="studenthub-field">
            <span>Seance</span>
            <select className="studenthub-input" value={selectedSession?.id || ""} onChange={(event) => setDraft((current) => ({ ...current, sessionId: event.target.value, students: [] }))} disabled={!filteredSessions.length}>
              {!filteredSessions.length ? <option value="">Aucune seance disponible</option> : null}
              {filteredSessions.map((item) => (
                <option key={item.id} value={item.id}>{item.type} - {new Intl.DateTimeFormat("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(item.startAt))}</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="studentv2-panel teacher-gradebook-panel">
        <div className="studentv2-section-head">
          <div><h2>Presence et assiduite</h2><p>Marquage par etudiant</p></div>
        </div>
        {!hasAcademicData ? (
          <div className="teacher-gradebook-empty-wrap">
            <EmptyState title="Aucune donnee academique" message="Les classes, modules et seances apparaitront ici des que l'API ou la base sera disponible." />
          </div>
        ) : (draft.students || []).length ? (
          <div className="studentv2-stack teacher-attendance-stack">
            {draft.students.map((student) => (
              <article key={student.id} className="studentv2-request-row teacher-attendance-card">
                <div className="teacher-attendance-student">
                  <strong>{student.name}</strong>
                  <p>{selectedClassName} - {selectedModule?.name}</p>
                </div>
                <div className="studentv2-profile-grid teacher-attendance-grid">
                  <label className="studenthub-field">
                    <span>Statut</span>
                    <select className="studenthub-input" value={student.status} onChange={(event) => updateAttendance(student.id, "status", event.target.value)}>
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                    </select>
                  </label>
                  <label className="studenthub-field">
                    <span>Type d'absence</span>
                    <select className="studenthub-input" value={student.absenceType || ""} disabled={student.status !== "absent"} onChange={(event) => updateAttendance(student.id, "absenceType", event.target.value)}>
                      <option value="">-</option>
                      <option value="justifiee">Justifiee</option>
                      <option value="non-justifiee">Non justifiee</option>
                    </select>
                  </label>
                </div>
              </article>
            ))}
          </div>
        ) : <div className="teacher-gradebook-empty-wrap"><EmptyState title="Aucune seance" message="Choisissez une classe, un module et une seance." /></div>}
        <div className="studenthub-form-actions teacher-attendance-actions">
          <button type="button" className="studenthub-primary-button teacher-gradebook-action-button" onClick={onSave} disabled={saving || !draft.students?.length}>Enregistrer la feuille d'appel</button>
        </div>
      </section>
    </div>
  );
}

function CourseDepositView({ data, draft, setDraft, searchTerm, setSearchTerm, onUpload, saving }) {
  const modules = data.modules || [];
  const resources = (data.resources || []).filter((item) => item.moduleName.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="studentv2-page-content">
      <div className="studentv2-page-banner compact"><div><h1>Depot des cours</h1><p>Upload de PDF, Word, PPT, TD, TP et supports de cours</p></div></div>
      <section className="studentv2-panel">
        <div className="studentv2-profile-grid">
          <label className="studenthub-field">
            <span>Module</span>
            <select className="studenthub-input" value={draft.moduleId} onChange={(event) => setDraft((current) => ({ ...current, moduleId: event.target.value }))}>
              {modules.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="studenthub-field">
            <span>Type de ressource</span>
            <select className="studenthub-input" value={draft.kind} onChange={(event) => setDraft((current) => ({ ...current, kind: event.target.value }))}>
              <option value="Support de cours">Support de cours</option>
              <option value="TD">TD</option>
              <option value="TP">TP</option>
              <option value="PDF">PDF</option>
              <option value="Word">Word</option>
              <option value="PPT">PPT</option>
            </select>
          </label>
          <label className="studenthub-field">
            <span>Titre</span>
            <input className="studenthub-input" value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} placeholder="Ex: TD 03 - Requetes complexes" />
          </label>
        </div>

        <label className="studenthub-field">
          <span>Choisir un fichier</span>
          <input className="studenthub-input" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx" onChange={onUpload} disabled={saving} />
        </label>
      </section>

      <section className="studentv2-panel">
        <div className="studentv2-section-head">
          <div><h2>Recherche par module</h2><p>Retrouvez rapidement les cours deja deposes</p></div>
        </div>
        <label className="studenthub-field">
          <span>Nom du module</span>
          <input className="studenthub-input" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Rechercher un module..." />
        </label>
      </section>

      <section className="studentv2-stack">
        {resources.length ? resources.map((resource) => (
          <article key={resource.id} className="studentv2-panel studentv2-request-row">
            <div>
              <div className="studentv2-request-top">
                <strong>{resource.title}</strong>
                <span className={`studentv2-badge ${statusTone(resource.kind)}`}>{resource.kind}</span>
              </div>
              <span>{resource.moduleName}</span>
              <p>{resource.fileName} - {new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(resource.uploadedAt))}</p>
            </div>
            {resource.fileUrl ? (
              <a className="studenthub-secondary-button inline" href={resource.fileUrl} download={resource.fileName}>Telecharger</a>
            ) : (
              <span className="studentv2-badge info">{resource.fileType}</span>
            )}
          </article>
        )) : <EmptyState title="Aucune ressource" message="Aucun cours ne correspond a ce module pour le moment." />}
      </section>
    </div>
  );
}

function TeacherProfileView({ session, data, onLogout, onSaveProfile, onUpdatePassword, saving }) {
  const info = data.profile || {};
  const fullName = session?.displayName || "Enseignant";
  const gradebooks = data.gradebooks || [];
  const timetableSessions = data.timetableSessions || [];
  const resources = data.resources || [];
  const recentActivities = [
    resources[0]
      ? {
          id: `resource-${resources[0].id}`,
          title: "Nouveau cours depose",
          subtitle: resources[0].title,
          meta: resources[0].uploadedAt || resources[0].createdAt || "Recemment",
          icon: "bookOpen",
          tone: "green",
        }
      : null,
    gradebooks[0]
      ? {
          id: `gradebook-${gradebooks[0].moduleId}-${gradebooks[0].className}`,
          title: "Evaluation creee",
          subtitle: `${gradebooks[0].moduleName || "Evaluation"} - ${gradebooks[0].className || ""}`.trim(),
          meta: gradebooks[0].updatedAt || "Recemment",
          icon: "grades",
          tone: "purple",
        }
      : null,
    timetableSessions[0]
      ? {
          id: `session-${timetableSessions[0].id || timetableSessions[0].title}`,
          title: "Seance planifiee",
          subtitle: `${timetableSessions[0].title || "Cours"} - ${timetableSessions[0].room || "Salle a confirmer"}`,
          meta: timetableSessions[0].time || "A venir",
          icon: "calendar",
          tone: "orange",
        }
      : null,
  ].filter(Boolean);
  const registeredAt = info.createdAt || session?.createdAt;
  const registeredLabel = registeredAt
    ? new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(registeredAt))
    : "Non renseignee";
  const [profileForm, setProfileForm] = useState({
    firstName: info.firstName || session?.firstName || "",
    lastName: info.lastName || session?.lastName || "",
    email: info.email || session?.email || "",
    phone: info.phone || "",
    department: info.department || "",
    grade: info.grade || "",
    office: info.office || "",
    avatar: info.avatar || "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  useEffect(() => {
    setProfileForm({
      firstName: info.firstName || session?.firstName || "",
      lastName: info.lastName || session?.lastName || "",
      email: info.email || session?.email || "",
      phone: info.phone || "",
      department: info.department || "",
      grade: info.grade || "",
      office: info.office || "",
      avatar: info.avatar || "",
    });
  }, [info.avatar, info.department, info.email, info.firstName, info.grade, info.lastName, info.office, info.phone, session?.email, session?.firstName, session?.lastName]);

  return (
    <div className="studentv2-page-content">
      <div className="studenthub-profile-hero studenthub-teacher-profile-dashboard-hero">
        <div className="studenthub-teacher-profile-hero-main">
          <div className="studenthub-profile-avatar studenthub-teacher-profile-dashboard-avatar">
            {profileForm.avatar ? <img src={profileForm.avatar} alt={fullName} className="studenthub-profile-avatar-image" /> : getInitials(fullName)}
            <button
              type="button"
              className="studenthub-teacher-profile-avatar-action"
              onClick={() => setShowEditProfile(true)}
              aria-label="Modifier la photo de profil"
            >
              <TeacherIcon name="announcement" />
            </button>
          </div>
          <div className="studenthub-teacher-profile-dashboard-copy">
            <h1>{fullName}</h1>
            <p>{info.department || "Departement non renseigne"}</p>
          </div>
        </div>
        <div className="studenthub-teacher-profile-hero-actions">
        </div>
      </div>

      <section className="studenthub-teacher-profile-grid">
        <article className="studenthub-card studenthub-teacher-profile-panel">
          <div className="studenthub-teacher-profile-panel-head">
            <div className="studenthub-section-title">Informations personnelles</div>
          </div>
          <div className="studenthub-teacher-profile-table">
            <div><span>Prenom</span><strong>{info.firstName || session?.firstName || "Non renseigne"}</strong></div>
            <div><span>Nom</span><strong>{info.lastName || session?.lastName || "Non renseigne"}</strong></div>
            <div><span>Departement</span><strong>{info.department || "Non renseigne"}</strong></div>
            <div><span>Email</span><strong>{info.email || session?.email || "Non renseigne"}</strong></div>
            <div><span>Telephone</span><strong>{info.phone || "Non renseigne"}</strong></div>
            <div><span>Date d'inscription</span><strong>{registeredLabel}</strong></div>
          </div>
          <div className="studenthub-form-actions align-left">
            <button
              type="button"
              className="studenthub-secondary-button inline"
              onClick={() => setShowEditProfile((current) => !current)}
            >
              Modifier telephone et photo
            </button>
          </div>
        </article>

        <article className="studenthub-card studenthub-teacher-profile-panel">
          <div className="studenthub-teacher-profile-about-head">
            <div>
              <div className="studenthub-section-title">A propos</div>
              <p className="studenthub-teacher-profile-about-kicker">{`${info.grade || "Enseignant"} - ${info.department || "Departement"}`}</p>
            </div>
            <img src="https://static.vecteezy.com/system/resources/previews/047/661/649/large_2x/realistic-office-moments-illustration-concepts-vector.jpg" alt="Illustration bureau" className="studenthub-teacher-profile-about-art" />
          </div>
          <p className="studenthub-teacher-profile-about-text">
            Passionne par l'enseignement et les nouvelles technologies. Mon objectif est d'accompagner les etudiants dans leur apprentissage et leur reussite.
          </p>
        </article>
      </section>

      {showEditProfile ? (
        <article className="studenthub-card studenthub-teacher-profile-edit-card">
          <div className="studenthub-teacher-profile-action-head">
            <div className="studenthub-section-title">Modifier telephone et photo</div>
            <button type="button" className="studenthub-secondary-button inline" onClick={() => setShowEditProfile(false)}>Fermer</button>
          </div>
          {profileMessage ? <div className="studenthub-empty-inline">{profileMessage}</div> : null}
          <form
            className="studenthub-form-stack"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                setProfileMessage("");
                await onSaveProfile(profileForm);
                setProfileMessage("Profil mis a jour avec succes.");
              } catch (error) {
                setProfileMessage(error.message || "Impossible de mettre a jour le profil.");
              }
            }}
          >
            <div className="studenthub-avatar-editor studenthub-avatar-editor-simple">
              <div className="studenthub-avatar-editor-preview studenthub-avatar-editor-preview-simple">
                {profileForm.avatar ? <img src={profileForm.avatar} alt={fullName} className="studenthub-profile-avatar-image" /> : getInitials(fullName)}
              </div>
              <div className="studenthub-avatar-editor-fields">
                <input
                  className="studenthub-input"
                  value={profileForm.avatar}
                  onChange={(event) => setProfileForm((current) => ({ ...current, avatar: event.target.value }))}
                  placeholder="Lien photo de profil"
                />
                <label className="studenthub-secondary-button inline studenthub-upload-button">
                  <span>Choisir une photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="studenthub-hidden-input"
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      try {
                        const dataUrl = await readFileAsDataUrl(file);
                        setProfileForm((current) => ({ ...current, avatar: dataUrl }));
                      } catch (error) {
                        setProfileMessage(error.message || "Impossible de charger l'image.");
                      }
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="studenthub-info-grid">
              <div><span>Telephone</span><input className="studenthub-input" value={profileForm.phone} onChange={(event) => setProfileForm((current) => ({ ...current, phone: event.target.value }))} /></div>
            </div>
            <div className="studenthub-form-actions align-left">
              <button type="submit" className="studenthub-primary-button" disabled={saving}>
                {saving ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </form>
        </article>
      ) : null}

      {showPasswordForm ? (
        <article className="studenthub-card studenthub-teacher-profile-edit-card">
          <div className="studenthub-teacher-profile-action-head">
            <div className="studenthub-section-title">Mot de passe</div>
            <button type="button" className="studenthub-secondary-button inline" onClick={() => setShowPasswordForm(false)}>Fermer</button>
          </div>
          {passwordMessage ? <div className="studenthub-empty-inline">{passwordMessage}</div> : null}
          <form
            className="studenthub-form-stack"
            onSubmit={async (event) => {
              event.preventDefault();
              if (passwordForm.newPassword !== passwordForm.confirmPassword) {
                setPasswordMessage("La confirmation du nouveau mot de passe ne correspond pas.");
                return;
              }
              try {
                setPasswordMessage("");
                await onUpdatePassword({
                  currentPassword: passwordForm.currentPassword,
                  newPassword: passwordForm.newPassword,
                });
                setPasswordMessage("Mot de passe mis a jour avec succes.");
                setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
              } catch (error) {
                setPasswordMessage(error.message || "Impossible de modifier le mot de passe.");
              }
            }}
          >
            <div className="studenthub-info-grid">
              <div><span>Mot de passe actuel</span><input type="password" className="studenthub-input" value={passwordForm.currentPassword} onChange={(event) => setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))} /></div>
              <div><span>Nouveau mot de passe</span><input type="password" className="studenthub-input" value={passwordForm.newPassword} onChange={(event) => setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))} /></div>
              <div><span>Confirmation</span><input type="password" className="studenthub-input" value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm((current) => ({ ...current, confirmPassword: event.target.value }))} /></div>
            </div>
            <div className="studenthub-form-actions align-left">
              <button type="submit" className="studenthub-primary-button" disabled={saving}>
                {saving ? "Enregistrement..." : "Mettre a jour"}
              </button>
            </div>
          </form>
        </article>
      ) : null}

      <article className="studenthub-card studenthub-teacher-profile-activity-card">
        <div className="studenthub-teacher-profile-activity-head">
          <div className="studenthub-section-title">Activites recentes</div>
          <Link to="/dashboard/enseignant" className="studenthub-teacher-profile-activity-link">Voir toutes les activites</Link>
        </div>
        <div className="studenthub-teacher-profile-activity-list">
          {recentActivities.length ? recentActivities.map((item) => (
            <div key={item.id} className="studenthub-teacher-profile-activity-row">
              <span className={`studenthub-teacher-profile-activity-icon tone-${item.tone}`}>
                <TeacherIcon name={item.icon} />
              </span>
              <div className="studenthub-teacher-profile-activity-copy">
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
              </div>
              <span className="studenthub-teacher-profile-activity-meta">{item.meta}</span>
            </div>
          )) : <div className="studenthub-empty-inline">Aucune activite recente pour le moment.</div>}
        </div>
      </article>

      <div className="studenthub-form-actions align-left">
        <button type="button" className="studenthub-danger-button" onClick={onLogout}>Se deconnecter</button>
      </div>
    </div>
  );
}

export default function TeacherPortalLayout({ activePage, section, subsection, token, session, authUser, onLogout }) {
  const [data, setData] = useState({
    dashboard: { summary: {} },
    notifications: [],
    modules: [],
    classes: [],
    timetableDays: [],
    timetableSessions: [],
    gradebooks: [],
    attendance: [],
    resources: [],
    profile: {},
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [saving, setSaving] = useState(false);
  const [gradebookDraft, setGradebookDraft] = useState({ moduleId: "", className: "", students: [] });
  const [attendanceDraft, setAttendanceDraft] = useState({ moduleId: "", className: "", sessionId: "", students: [] });
  const [resourceDraft, setResourceDraft] = useState({ moduleId: "", kind: "Support de cours", title: "" });
  const [resourceSearch, setResourceSearch] = useState("");
  const notificationRef = useRef(null);
  const community = useStudentCommunity(authUser || session, token);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const snapshot = await fetchTeacherPortalSnapshot(token, authUser || session);
        if (!cancelled) {
          setData(snapshot);
          setResourceDraft((current) => ({
            ...current,
            moduleId: current.moduleId || snapshot.modules?.[0]?.id || "",
          }));
        }
      } catch (err) {
        if (!cancelled) setError(err.message || "Impossible de charger les donnees enseignant.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [authUser, session, token]);

  useEffect(() => {
    setSidebarOpen(false);
    setMenuOpen(false);
    setNotificationsOpen(false);
  }, [activePage, subsection]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const mergedNotifications = useMemo(
    () => [...(community.data.notifications || []), ...(data.notifications || [])].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
    [community.data.notifications, data.notifications]
  );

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

  const unreadCount = useMemo(() => mergedNotifications.filter((item) => item.unread).length, [mergedNotifications]);
  const activeSlug = section || "dashboard";
  const teacherName = session.displayName || "Enseignant";
  const teacherClassLabel = data.profile?.className || "";
  const currentUserId = authUser?.id || authUser?.objectId || authUser?.username || "teacher";
  const dashboardRoute = "/dashboard/enseignant";
  const messagesRoute = "/dashboard/enseignant/messages";

  async function refreshSnapshot(message) {
    const snapshot = await fetchTeacherPortalSnapshot(token, authUser || session);
    setData(snapshot);
    if (message) setToast(message);
  }

  function handleSidebarAction(item) {
    if (item.slug === "logout") {
      onLogout();
      return;
    }
    setSidebarOpen(false);
  }

  async function handleSaveProfile(payload) {
    setSaving(true);
    try {
      await updateTeacherProfile(token, payload);
      await refreshSnapshot("Profil enseignant mis a jour.");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdatePassword(payload) {
    setSaving(true);
    try {
      await updateTeacherPassword(token, payload);
      setToast("Mot de passe mis a jour.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveGradebook() {
    const selectedModule = data.modules.find((item) => item.id === gradebookDraft.moduleId);
    if (!selectedModule || !gradebookDraft.className) {
      setToast("Choisissez une classe et un module.");
      return;
    }
    setSaving(true);
    try {
      await saveTeacherGradebook(token, authUser || session, { ...gradebookDraft, moduleName: selectedModule.name });
      await refreshSnapshot("Notes enregistrees.");
    } catch (err) {
      setToast(err.message || "Impossible d'enregistrer les notes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSendGradebook(target) {
    const selectedModule = data.modules.find((item) => item.id === gradebookDraft.moduleId);
    if (!selectedModule || !gradebookDraft.className) {
      setToast("Choisissez une classe et un module.");
      return;
    }
    setSaving(true);
    try {
      await sendTeacherGradebook(token, authUser || session, {
        ...gradebookDraft,
        moduleName: selectedModule.name,
        target,
        teacherName,
      });
      await refreshSnapshot(target === "admin" ? "Notes envoyees a l'administration." : "Notes envoyees aux etudiants.");
    } catch (err) {
      setToast(err.message || "Impossible d'envoyer les notes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAttendance() {
    const selectedModule = data.modules.find((item) => item.id === attendanceDraft.moduleId);
    const selectedSession = data.timetableSessions.find((item) => item.id === attendanceDraft.sessionId);
    if (!selectedModule || !attendanceDraft.className || !selectedSession) {
      setToast("Choisissez la classe, le module et la seance.");
      return;
    }
    setSaving(true);
    try {
      await saveTeacherAttendance(token, authUser || session, {
        ...attendanceDraft,
        moduleName: selectedModule.name,
        sessionLabel: `${selectedSession.type} ${selectedSession.className}`,
      });
      await refreshSnapshot("Feuille d'appel enregistree.");
    } catch (err) {
      setToast(err.message || "Impossible d'enregistrer la feuille d'appel.");
    } finally {
      setSaving(false);
    }
  }

  async function handleUploadResource(event) {
    const file = event.target.files?.[0];
    const selectedModule = data.modules.find((item) => item.id === resourceDraft.moduleId);
    if (!file || !selectedModule) {
      return;
    }
    setSaving(true);
    try {
      const fileUrl = await readFileAsDataUrl(file);
      await uploadTeacherResource(token, authUser || session, {
        moduleId: selectedModule.id,
        moduleName: selectedModule.name,
        className: selectedModule.classes?.[0] || "",
        classNames: selectedModule.classes || [],
        title: resourceDraft.title.trim() || file.name,
        kind: resourceDraft.kind,
        fileName: file.name,
        fileType: file.name.split(".").pop()?.toUpperCase() || resourceDraft.kind,
        fileUrl,
      });
      setResourceDraft((current) => ({ ...current, title: "" }));
      await refreshSnapshot("Support de cours depose.");
    } catch (err) {
      setToast(err.message || "Impossible de deposer le support.");
    } finally {
      setSaving(false);
      event.target.value = "";
    }
  }

  function renderPage() {
    if (activePage === "emploi-du-temps") return <TimetableView data={data} />;
    if (activePage === "modules") return <ModulesView data={data} />;
    if (activePage === "notes-evaluations") {
      return (
        <GradebookView
          data={data}
          draft={gradebookDraft}
          setDraft={setGradebookDraft}
          onSave={handleSaveGradebook}
          onSendStudents={() => handleSendGradebook("students")}
          saving={saving}
        />
      );
    }
    if (activePage === "feuille-appel") {
      return <AttendanceView data={data} draft={attendanceDraft} setDraft={setAttendanceDraft} onSave={handleSaveAttendance} saving={saving} />;
    }
    if (activePage === "depot-cours") {
      return <CourseDepositView data={data} draft={resourceDraft} setDraft={setResourceDraft} searchTerm={resourceSearch} setSearchTerm={setResourceSearch} onUpload={handleUploadResource} saving={saving} />;
    }
    if (activePage === "annonces") {
      return subsection === "nouveau"
        ? <AnnouncementComposerView Icon={TeacherIcon} actions={community.actions} setToast={setToast} baseRoute="/dashboard/enseignant/annonces" />
        : <AnnouncementsView Icon={TeacherIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} baseRoute={dashboardRoute} createRoute="/dashboard/enseignant/annonces/nouveau" />;
    }
    if (activePage === "objets-perdus") {
      return subsection === "nouveau"
        ? <LostFoundComposerView Icon={TeacherIcon} actions={community.actions} setToast={setToast} baseRoute="/dashboard/enseignant/objets-perdus" />
        : <LostFoundView Icon={TeacherIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} baseRoute={dashboardRoute} createRoute="/dashboard/enseignant/objets-perdus/nouveau" messagesRoute={messagesRoute} />;
    }
    if (activePage === "sondages") {
      return subsection === "nouveau"
        ? <PollComposerView Icon={TeacherIcon} community={community.data} actions={community.actions} setToast={setToast} baseRoute="/dashboard/enseignant/sondages" />
        : <PollsView Icon={TeacherIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} baseRoute={dashboardRoute} createRoute="/dashboard/enseignant/sondages/nouveau" />;
    }
    if (activePage === "covoiturage") return subsection === "nouveau"
      ? <CovoiturageComposerView Icon={TeacherIcon} actions={community.actions} setToast={setToast} baseRoute="/dashboard/enseignant/covoiturage" />
      : <CovoiturageView Icon={TeacherIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} baseRoute={dashboardRoute} createRoute="/dashboard/enseignant/covoiturage/nouveau" />;
    if (activePage === "messages") return <MessagesHubView Icon={TeacherIcon} community={community.data} actions={community.actions} baseRoute={dashboardRoute} subtitle="Discutez entre enseignants et avec les etudiants, avec envoi d'images." />;
    if (activePage === "evenements") return subsection === "nouveau"
      ? <NewsComposerView Icon={TeacherIcon} actions={community.actions} setToast={setToast} kind="evenements" title="Nouvel evenement" subtitle="Creez un evenement campus pour l'espace enseignant" baseRoute="/dashboard/enseignant/evenements" />
      : <NewsFeedView Icon={TeacherIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} kind="evenements" title="Evenements" subtitle="Evenements campus, partages et interactions" baseRoute={dashboardRoute} createRoute="/dashboard/enseignant/evenements/nouveau" openRouteBase="/dashboard/enseignant/evenements" />;
    if (activePage === "actualites") return subsection
      ? subsection === "nouveau"
        ? <NewsComposerView Icon={TeacherIcon} actions={community.actions} setToast={setToast} kind="actualites" title="Nouvelle actualite" subtitle="Creez une actualite campus pour l'espace enseignant" baseRoute="/dashboard/enseignant/actualites" />
        : <NewsDetailView Icon={TeacherIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} slug={subsection} baseRoute="/dashboard/enseignant/actualites" />
      : <NewsFeedView Icon={TeacherIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} kind="actualites" title="Actualites" subtitle="Publication, likes, commentaires et partage" baseRoute={dashboardRoute} createRoute="/dashboard/enseignant/actualites/nouveau" openRouteBase="/dashboard/enseignant/actualites" />;
    if (activePage === "profil") {
      return (
        <TeacherProfileView
          session={session}
          data={data}
          onLogout={onLogout}
          onSaveProfile={handleSaveProfile}
          onUpdatePassword={handleUpdatePassword}
          saving={saving}
        />
      );
    }
    return <DashboardView data={data} community={community.data} />;
  }

  return (
    <div className="studentv2-shell">
      <div className={`studentv2-sidebar-backdrop${sidebarOpen ? " visible" : ""}`} onClick={() => setSidebarOpen(false)} />

      <aside className={`studentv2-sidebar${sidebarOpen ? " open" : ""}`}>
        <div className="studentv2-sidebar-header">
          <div className="studentv2-sidebar-brand">
            <div className="studentv2-sidebar-brand-icon"><TeacherIcon name="graduation" /></div>
            <div className="studentv2-sidebar-brand-copy">
              <strong>UPM Connect</strong>
              <span>Teacher dashboard</span>
            </div>
          </div>
          <button type="button" className="studentv2-sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Fermer le tiroir">
            <TeacherIcon name="close" />
          </button>
        </div>

        <nav className="studentv2-nav">
          {sidebarSections.map((sectionBlock) => (
            <div key={sectionBlock.title} className="studentv2-nav-section">
              <div className="studentv2-nav-section-title">{sectionBlock.title}</div>
              <div className="studentv2-nav-section-links">
                {sectionBlock.items.map((item) => (
                  item.slug === "logout" ? (
                    <button key={item.slug} type="button" className="studentv2-nav-item studentv2-nav-item-button" onClick={() => handleSidebarAction(item)}>
                      <span className="studentv2-nav-icon"><TeacherIcon name={item.icon} /></span>
                      <span>{item.label}</span>
                    </button>
                  ) : (
                    <Link key={item.slug} to={getTeacherRoute(item.slug)} className={`studentv2-nav-item${activeSlug === item.slug ? " active" : ""}`} onClick={() => handleSidebarAction(item)}>
                      <span className="studentv2-nav-icon"><TeacherIcon name={item.icon} /></span>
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
            <button type="button" className={`studentv2-menu-btn${sidebarOpen ? " active" : ""}`} onClick={() => setSidebarOpen((value) => !value)} aria-label={sidebarOpen ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={sidebarOpen}>
              <TeacherIcon name={sidebarOpen ? "close" : "menu"} />
            </button>
            <div className="studentv2-topbar-copy">
              <strong>Bienvenue, {teacherName}</strong>
              <span>{teacherClassLabel ? `Classe principale : ${teacherClassLabel}` : "UPM Connect Teacher Hub"}</span>
            </div>
          </div>

          <div className="studentv2-topbar-right">
            <div className="studentv2-notification-wrap" ref={notificationRef}>
              <button type="button" className={`studentv2-bell-btn${notificationsOpen ? " active" : ""}`} onClick={() => setNotificationsOpen((value) => !value)} aria-label="Afficher les notifications">
                <TeacherIcon name="bell" />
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
                      <div key={item.id || item.createdAt} className={`studentv2-notification-item${item.unread ? " unread" : ""}`}>
                        <div className="studentv2-notification-dot" />
                        <div>
                          <strong>{item.title || "Notification"}</strong>
                          <p>{item.message || "Nouvelle mise a jour disponible."}</p>
                          <span>{formatNotificationDate(item.createdAt)}</span>
                        </div>
                      </div>
                    )) : <div className="studentv2-notification-empty">Aucune notification pour le moment.</div>}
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
                  <Link to="/dashboard/enseignant/profil" className="studentv2-user-link" onClick={() => setMenuOpen(false)}>Mon profil</Link>
                  <button type="button" className="studentv2-user-link danger" onClick={onLogout}>Deconnexion</button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <nav className="studentv2-mobile-nav" aria-label="Navigation mobile enseignant">
          {mobileNavItems.map((item) => (
            <Link
              key={item.slug}
              to={getTeacherRoute(item.slug)}
              className={`studentv2-mobile-nav-item${activeSlug === item.slug ? " active" : ""}`}
              onClick={() => {
                setSidebarOpen(false);
                setMenuOpen(false);
                setNotificationsOpen(false);
              }}
            >
              <span className="studentv2-mobile-nav-icon"><TeacherIcon name={item.icon} /></span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <section className="studentv2-content">
          {loading ? <EmptyState title="Chargement" message="Chargement de votre espace enseignant..." /> : null}
          {!loading && error ? <EmptyState title="Erreur" message={error} /> : null}
          {!loading && !error ? renderPage() : null}
        </section>
      </main>
      {toast ? <div className="studenthub-toast">{toast}</div> : null}
    </div>
  );
}
