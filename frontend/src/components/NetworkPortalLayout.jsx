import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useStudentCommunity } from "../services/studentCommunity";
import "../styles/student-campus-content.css";
import {
  AnnouncementsView,
  AnnouncementComposerView,
  CovoiturageComposerView,
  CovoiturageView,
  GroupsView,
  LostFoundComposerView,
  LostFoundView,
  MessagesHubView,
  NewGroupView,
  NewsDetailView,
  NewsComposerView,
  NewsFeedView,
  PollsView,
  PollComposerView,
  ProfileEnhancedView,
} from "./student/StudentCampusContentViews";

const sidebarSections = [
  {
    title: "Reseau",
    items: [
      { slug: "dashboard", label: "Dashboard", icon: "dashboard" },
      { slug: "actualites", label: "Actualites", icon: "news" },
      { slug: "evenements", label: "Evenements", icon: "sparkles" },
      { slug: "annonces", label: "Annonces", icon: "announcement" },
      { slug: "objets-perdus", label: "Objets perdus", icon: "search" },
      { slug: "sondages", label: "Sondages", icon: "poll" },
      { slug: "covoiturage", label: "Covoiturage", icon: "mapPin" },
      { slug: "messages", label: "Messages", icon: "messages" },
      { slug: "groupes", label: "Groupes", icon: "users" },
      { slug: "profil", label: "Profil", icon: "profile" },
      { slug: "logout", label: "Deconnexion", icon: "logout" },
    ],
  },
];

function getSidebarSections(audience) {
  if (audience !== "laureat" && audience !== "staff-administratif") return sidebarSections;

  return sidebarSections.map((section) => ({
    ...section,
    items: section.items.filter((item) => item.slug !== "groupes"),
  }));
}

function getMobileNavItems(audience) {
  return getSidebarSections(audience)
    .flatMap((section) => section.items)
    .filter((item) => item.slug !== "logout");
}

function getRoute(audience, slug, subsection) {
  if (!slug || slug === "dashboard") return `/dashboard/${audience}`;
  return subsection ? `/dashboard/${audience}/${slug}/${subsection}` : `/dashboard/${audience}/${slug}`;
}

function getInitials(value) {
  return String(value || "UP")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((item) => item[0])
    .join("")
    .toUpperCase();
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

function EmptyState({ title, message }) {
  return (
    <div className="studentv2-empty-state">
      <strong>{title}</strong>
      <p>{message}</p>
    </div>
  );
}

function NetworkIcon({ name }) {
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
    case "requests":
      return <svg {...common}><path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" /></svg>;
    case "news":
      return <svg {...common}><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2" /><path d="M9 7h6" /><path d="M9 11h6" /><path d="M9 15h4" /></svg>;
    case "sparkles":
      return <svg {...common}><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8Z" /><path d="M5 3v4" /><path d="M3 5h4" /><path d="M19 16v5" /><path d="M16.5 18.5h5" /></svg>;
    case "announcement":
      return <svg {...common}><path d="M3 11l18-5v12L3 14v-3z" /><path d="M11.8 10.9c-.2.2-.3.5-.3.8 0 .8.8 1.5 1.5 1.5h.5v.5c0 .6.4 1 1 1h.3" /></svg>;
    case "search":
      return <svg {...common}><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>;
    case "poll":
      return <svg {...common}><path d="M4 19h16" /><path d="M7 16V9" /><path d="M12 16V5" /><path d="M17 16v-7" /></svg>;
    case "mapPin":
      return <svg {...common}><path d="M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11z" /><circle cx="12" cy="10" r="2.5" /></svg>;
    case "messages":
      return <svg {...common}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
    case "users":
      return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><path d="M20 8v6" /><path d="M23 11h-6" /></svg>;
    case "profile":
      return <svg {...common}><circle cx="12" cy="8" r="4" /><path d="M4 20a8 8 0 0 1 16 0" /></svg>;
    case "bell":
      return <svg {...common}><path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.17V11a6 6 0 1 0-12 0v3.17c0 .53-.21 1.04-.59 1.43L4 17h5" /><path d="M10 21a2 2 0 0 0 4 0" /></svg>;
    case "menu":
      return <svg {...common}><path d="M3 6h18" /><path d="M3 12h18" /><path d="M3 18h18" /></svg>;
    case "close":
      return <svg {...common}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>;
    case "arrowLeft":
      return <svg {...common}><polyline points="15 18 9 12 15 6" /><line x1="9" y1="12" x2="21" y2="12" /></svg>;
    case "chevronRight":
      return <svg {...common}><polyline points="9 18 15 12 9 6" /></svg>;
    case "graduation":
      return <svg {...common}><path d="m2 9 10-5 10 5-10 5Z" /><path d="M6 11v4c0 1.7 2.7 3 6 3s6-1.3 6-3v-4" /><path d="M22 9v6" /></svg>;
    case "image":
      return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8.5" cy="10" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>;
    case "heart":
      return <svg {...common}><path d="m12 20-1.4-1.2C5.4 14.2 2 11.1 2 7.3 2 4.4 4.4 2 7.3 2c1.7 0 3.4.8 4.7 2.1C13.3 2.8 15 2 16.7 2 19.6 2 22 4.4 22 7.3c0 3.8-3.4 6.9-8.6 11.5z" /></svg>;
    case "comment":
      return <svg {...common}><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-4-.9L3 21l1.9-4.8a8.4 8.4 0 0 1-.9-3.7A8.5 8.5 0 1 1 21 11.5z" /></svg>;
    case "share":
      return <svg {...common}><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4" /><path d="m15.4 6.5-6.8 4" /></svg>;
    case "send":
      return <svg {...common}><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>;
    case "edit":
      return <svg {...common}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>;
    case "plus":
      return <svg {...common}><path d="M12 5v14" /><path d="M5 12h14" /></svg>;
    case "bookOpen":
      return <svg {...common}><path d="M2 6.5A2.5 2.5 0 0 1 4.5 4H10v16H4.5A2.5 2.5 0 0 0 2 22z" /><path d="M22 6.5A2.5 2.5 0 0 0 19.5 4H14v16h5.5A2.5 2.5 0 0 1 22 22z" /></svg>;
    case "logout":
      return <svg {...common}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></svg>;
    default:
      return <svg {...common}><circle cx="12" cy="12" r="9" /></svg>;
  }
}

function DashboardView({ audience, roleTitle, community, actions }) {
  const [activeFilter, setActiveFilter] = useState("all");
  const campusButtons = [
    { slug: "actualites", label: "Actualites", icon: "news", description: "Publications et informations campus" },
    { slug: "annonces", label: "Annonces", icon: "announcement", description: "Petites annonces et besoins utiles" },
    { slug: "covoiturage", label: "Covoiturage", icon: "mapPin", description: "Trajets et mobilite campus" },
    { slug: "objets-perdus", label: "Objets perdus", icon: "search", description: "Signalements et suivi d'objets" },
    { slug: "sondages", label: "Sondages", icon: "poll", description: "Votes et consultations rapides" },
    { slug: "messages", label: "Messages", icon: "messages", description: "Echanges avec la communaute" },
  ];

  const filterTabs = [
    { key: "all", label: "Tous" },
    { key: "actualites", label: "Actualites" },
    { key: "annonces", label: "Annonces" },
    { key: "objets-perdus", label: "Objets perdus" },
    { key: "sondages", label: "Sondages" },
    { key: "covoiturage", label: "Covoiturage" },
  ];

  const sections = [
    {
      key: "actualites",
      title: "Actualites",
      description: "Informations recentes et actualites de l'universite.",
      route: getRoute(audience, "actualites"),
      items: (community.contents || []).filter((item) => item.kind === "actualites").slice(0, 1).map((item) => ({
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
      icon: "news",
    },
    {
      key: "annonces",
      title: "Annonces",
      description: "Petites annonces, besoins et informations utiles.",
      route: getRoute(audience, "annonces"),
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
      icon: "announcement",
    },
    {
      key: "covoiturage",
      title: "Covoiturage",
      description: "Trajets proposes par la communaute du campus.",
      route: getRoute(audience, "covoiturage"),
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
      icon: "mapPin",
    },
    {
      key: "objets-perdus",
      title: "Objets perdus",
      description: "Objets retrouves ou recherches sur le campus.",
      route: getRoute(audience, "objets-perdus"),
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
      icon: "search",
    },
    {
      key: "sondages",
      title: "Sondages",
      description: "Consultations et votes de la communaute.",
      route: getRoute(audience, "sondages"),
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
      icon: "poll",
    },
  ];

  const visibleSections = activeFilter === "all"
    ? sections
    : sections.filter((section) => section.key === activeFilter);

  return (
    <div className="studentv2-page-content">
      <div className="studentv2-page-banner">
        <div className="studentv2-hero-copy">
          <div className="studentv2-hero-badge">UPM Connect - Dashboard reseau</div>
          <h1 className="hero-title network-hero-title">
            <span>Un espace reseau</span>
            <span>plus clair, plus rapide,</span>
            <span>plus moderne.</span>
          </h1>
          <p className="hero-description network-hero-description">{roleTitle} gere les actualites, annonces et interactions communautaires dans une interface premium alignee sur l'experience du dashboard etudiant.</p>
          <div className="studentv2-hero-actions">
            <Link to={getRoute(audience, "actualites")} className="studentv2-hero-btn primary">
              <NetworkIcon name="calendar" />
              <span>Voir les actualites</span>
            </Link>
            <Link to={getRoute(audience, "annonces")} className="studentv2-hero-btn secondary">
              <NetworkIcon name="requests" />
              <span>Mes annonces</span>
            </Link>
            <Link to={getRoute(audience, "messages")} className="studentv2-hero-btn tertiary">
              <NetworkIcon name="messages" />
              <span>Ouvrir la messagerie</span>
            </Link>
          </div>
        </div>
        <StudentHeroArtwork />
      </div>

      <section className="studentv2-quick-grid">
        {campusButtons.map((item) => (
          <Link key={item.slug} to={getRoute(audience, item.slug)} className="studentv2-quick-card">
            <span className="studentv2-quick-icon"><NetworkIcon name={item.icon} /></span>
            <div>
              <strong>{item.label}</strong>
              <p>{item.description}</p>
            </div>
            <span className="studentv2-quick-arrow"><NetworkIcon name="chevronRight" /></span>
          </Link>
        ))}
      </section>

      <section className="studentv2-content-heading">
        <div>
          <h2>Contenu reseau</h2>
          <p>Actualites, annonces, messagerie et services communautaires dans votre espace {roleTitle.toLowerCase()}.</p>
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
                <span className="studentv2-campus-icon"><NetworkIcon name={section.icon} /></span>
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
                      <span className="studentv2-campus-thumb-icon"><NetworkIcon name={section.icon} /></span>
                      <span className="studentv2-campus-thumb-label">{section.title}</span>
                    </div>
                  )}
                  <div className="studentv2-campus-item-copy">
                    <div className="studentv2-campus-item-top">
                      <strong>{item.title}</strong>
                      <span className="studentv2-campus-date">{item.meta}</span>
                    </div>
                    <small className="studentv2-campus-subtitle">{item.subtitle}</small>
                    <p>{item.description || "Contenu disponible dans cette section."}</p>
                  </div>
                </article>
              )) : (
                <EmptyState title="Aucun contenu" message="Cette section sera alimentee des qu'un nouveau contenu sera disponible." />
              )}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

export default function NetworkPortalLayout({ audience, roleTitle, activePage, section, subsection, session, authUser, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toast, setToast] = useState("");
  const notificationRef = useRef(null);
  const community = useStudentCommunity(authUser || session);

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

  const currentUserId = authUser?.id || authUser?.objectId || authUser?.username || audience;
  const composeEnabled = audience === "staff-administratif";
  const mergedNotifications = useMemo(() => {
    const communityNotifications = (community.data?.notifications || []).map((item) => ({
      ...item,
      message: item.message || "Nouvelle interaction sur votre publication.",
      createdAt: item.createdAt || new Date().toISOString(),
      unread: item.unread,
    }));

    const conversationNotifications = (community.data?.conversations || []).map((item) => ({
      id: `conversation-${item.id}`,
      title: item.name,
      message: item.messages?.[item.messages.length - 1]?.text || "Nouvelle interaction.",
      createdAt: item.messages?.[item.messages.length - 1]?.createdAt || "",
      unread: item.unreadBy?.includes(currentUserId),
    }));

    return [...communityNotifications, ...conversationNotifications].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [audience, community.data?.conversations, community.data?.notifications, currentUserId]);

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
  const dashboardRoute = getRoute(audience, "dashboard");
  const messagesRoute = getRoute(audience, "messages");
  const visibleSidebarSections = useMemo(() => getSidebarSections(audience), [audience]);
  const mobileNavItems = useMemo(() => getMobileNavItems(audience), [audience]);

  function handleSidebarAction(item) {
    if (item.slug === "logout") {
      onLogout();
      return;
    }
    setSidebarOpen(false);
  }

  function renderPage() {
    if (activePage === "annonces") {
      return subsection === "nouveau" && composeEnabled
        ? <AnnouncementComposerView Icon={NetworkIcon} actions={community.actions} setToast={setToast} baseRoute={getRoute(audience, "annonces")} />
        : <AnnouncementsView Icon={NetworkIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} baseRoute={dashboardRoute} createRoute={composeEnabled ? getRoute(audience, "annonces", "nouveau") : ""} />;
    }
    if (activePage === "objets-perdus") {
      return subsection === "nouveau" && composeEnabled
        ? <LostFoundComposerView Icon={NetworkIcon} actions={community.actions} setToast={setToast} baseRoute={getRoute(audience, "objets-perdus")} />
        : <LostFoundView Icon={NetworkIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} baseRoute={dashboardRoute} createRoute={composeEnabled ? getRoute(audience, "objets-perdus", "nouveau") : ""} messagesRoute={messagesRoute} />;
    }
    if (activePage === "sondages") {
      return subsection === "nouveau" && composeEnabled
        ? <PollComposerView Icon={NetworkIcon} community={community.data} actions={community.actions} setToast={setToast} baseRoute={getRoute(audience, "sondages")} />
        : <PollsView Icon={NetworkIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} baseRoute={dashboardRoute} createRoute={composeEnabled ? getRoute(audience, "sondages", "nouveau") : ""} />;
    }
    if (activePage === "covoiturage") {
      return subsection === "nouveau" && composeEnabled
        ? <CovoiturageComposerView Icon={NetworkIcon} actions={community.actions} setToast={setToast} baseRoute={getRoute(audience, "covoiturage")} />
        : <CovoiturageView Icon={NetworkIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} baseRoute={dashboardRoute} createRoute={composeEnabled ? getRoute(audience, "covoiturage", "nouveau") : ""} />;
    }
    if (activePage === "evenements") {
      return subsection === "nouveau" && composeEnabled
        ? <NewsComposerView Icon={NetworkIcon} actions={community.actions} setToast={setToast} kind="evenements" title="Nouvel evenement" subtitle="Publiez un evenement campus avec image de couverture" baseRoute={getRoute(audience, "evenements")} />
        : <NewsFeedView Icon={NetworkIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} kind="evenements" title="Evenements" subtitle="Agenda campus, visibilite et interactions communautaires" baseRoute={dashboardRoute} createRoute={composeEnabled ? getRoute(audience, "evenements", "nouveau") : ""} openRouteBase={getRoute(audience, "evenements")} />;
    }
    if (activePage === "actualites") {
      return subsection === "nouveau" && composeEnabled
        ? <NewsComposerView Icon={NetworkIcon} actions={community.actions} setToast={setToast} kind="actualites" title="Nouvelle actualite" subtitle="Creez une actualite campus avec image de couverture" baseRoute={getRoute(audience, "actualites")} />
        : subsection && subsection !== "nouveau"
        ? <NewsDetailView Icon={NetworkIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} slug={subsection} baseRoute={getRoute(audience, "actualites")} />
        : <NewsFeedView Icon={NetworkIcon} community={community.data} actions={community.actions} currentUserId={currentUserId} setToast={setToast} kind="actualites" title="Actualites" subtitle="Publication, likes, commentaires, partage et affichage dynamique" baseRoute={dashboardRoute} createRoute={composeEnabled ? getRoute(audience, "actualites", "nouveau") : ""} openRouteBase={getRoute(audience, "actualites")} />;
    }
    if (activePage === "messages") return <MessagesHubView Icon={NetworkIcon} community={community.data} actions={community.actions} baseRoute={dashboardRoute} />;
    if (activePage === "groupes") {
      return subsection === "nouveau"
        ? <NewGroupView Icon={NetworkIcon} actions={community.actions} setToast={setToast} baseRoute={getRoute(audience, "groupes")} />
        : <GroupsView Icon={NetworkIcon} community={community.data} actions={community.actions} setToast={setToast} baseRoute={dashboardRoute} createRoute={getRoute(audience, "groupes", "nouveau")} />;
    }
    if (activePage === "profil") return <ProfileEnhancedView Icon={NetworkIcon} session={session} data={{ profile: authUser || session || {} }} onLogout={onLogout} hideAboutSection />;
    return <DashboardView audience={audience} roleTitle={roleTitle} community={community.data} actions={community.actions} />;
  }

  return (
    <div className="studentv2-shell">
      <div className={`studentv2-sidebar-backdrop${sidebarOpen ? " visible" : ""}`} onClick={() => setSidebarOpen(false)} />

      <aside className={`studentv2-sidebar${sidebarOpen ? " open" : ""}`}>
        <div className="studentv2-sidebar-header">
          <div className="studentv2-sidebar-brand">
            <div className="studentv2-sidebar-brand-icon">
              <NetworkIcon name="graduation" />
            </div>
            <div className="studentv2-sidebar-brand-copy">
              <strong>UPM Connect</strong>
              <span>{roleTitle}</span>
            </div>
          </div>
          <button type="button" className="studentv2-sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Fermer le tiroir">
            <NetworkIcon name="close" />
          </button>
        </div>

        <nav className="studentv2-nav">
          {visibleSidebarSections.map((sectionBlock) => (
            <div key={sectionBlock.title} className="studentv2-nav-section">
              <div className="studentv2-nav-section-title">{sectionBlock.title}</div>
              <div className="studentv2-nav-section-links">
                {sectionBlock.items.map((item) => (
                  item.slug === "logout" ? (
                    <button key={item.slug} type="button" className="studentv2-nav-item studentv2-nav-item-button" onClick={() => handleSidebarAction(item)}>
                      <span className="studentv2-nav-icon"><NetworkIcon name={item.icon} /></span>
                      <span>{item.label}</span>
                    </button>
                  ) : (
                    <Link
                      key={item.slug}
                      to={getRoute(audience, item.slug)}
                      className={`studentv2-nav-item${activeSlug === item.slug ? " active" : ""}`}
                      onClick={() => handleSidebarAction(item)}
                    >
                      <span className="studentv2-nav-icon"><NetworkIcon name={item.icon} /></span>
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
              onClick={() => setSidebarOpen((value) => !value)}
              aria-label={sidebarOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={sidebarOpen}
            >
              <NetworkIcon name={sidebarOpen ? "close" : "menu"} />
            </button>
            <div className="studentv2-topbar-copy">
              <strong>Bienvenue, {session.displayName || roleTitle}</strong>
              <span>{roleTitle} - Hub reseau</span>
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
                <NetworkIcon name="bell" />
                {unreadCount ? <span>{unreadCount}</span> : null}
              </button>

              {notificationsOpen ? (
                <div className="studentv2-notification-dropdown">
                  <div className="studentv2-notification-head">
                    <strong>Notifications reseau</strong>
                    <small>{unreadCount} non lu(s)</small>
                  </div>
                  <div className="studentv2-notification-list">
                    {mergedNotifications.length ? mergedNotifications.slice(0, 6).map((item) => (
                      <div key={item.id} className={`studentv2-notification-item${item.unread ? " unread" : ""}`}>
                        <div className="studentv2-notification-dot" />
                        <div>
                          <strong>{item.title || "Notification reseau"}</strong>
                          <p>{item.message || "Nouvelle interaction."}</p>
                          <span>{item.createdAt || "Recemment"}</span>
                        </div>
                      </div>
                    )) : <div className="studentv2-notification-empty">Aucune notification reseau pour le moment.</div>}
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
                  <Link to={getRoute(audience, "profil")} className="studentv2-user-link">Mon profil</Link>
                  <button type="button" className="studentv2-user-link danger" onClick={onLogout}>Deconnexion</button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <nav className="studentv2-mobile-nav" aria-label={`Navigation mobile ${audience}`}>
          {mobileNavItems.map((item) => (
            <Link
              key={item.slug}
              to={getRoute(audience, item.slug)}
              className={`studentv2-mobile-nav-item${activeSlug === item.slug ? " active" : ""}`}
              onClick={() => {
                setSidebarOpen(false);
                setMenuOpen(false);
                setNotificationsOpen(false);
              }}
            >
              <span className="studentv2-mobile-nav-icon"><NetworkIcon name={item.icon} /></span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <section className="studentv2-content">
          {renderPage()}
        </section>
      </main>
      {toast ? <div className="studenthub-toast">{toast}</div> : null}
    </div>
  );
}
