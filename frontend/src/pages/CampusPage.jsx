import { useEffect, useMemo, useRef, useState } from "react";
import upmLogoHorizontal from "../assets/upm-logo-horizontal.svg";
import "./CampusPage.css";

const navItems = ["Accueil", "À propos", "Programmes", "Admissions", "Contact"];

const highlights = [
  { value: "Km 13", label: "Localisation", icon: "⌖" },
  { value: "30+", label: "Bâtiments", icon: "⌂" },
  { value: "500", label: "Résidence", icon: "◫" },
  { value: "60", label: "Fauteuils dentaires", icon: "⚕" },
  { value: "4", label: "Terrains sportifs", icon: "⚽" },
  { value: "24h/7", label: "Sécurité", icon: "◉" },
];

const campusZones = [
  { title: "Zone Académique", text: "Amphithéâtres, salles de cours, salles TD et centre des langues au cœur du campus.", icon: "⌂" },
  { title: "Zone Médicale & Labos", text: "Facultés de médecine, pharmacie, dentaire, simulation clinique et laboratoires spécialisés.", icon: "⚗" },
  { title: "Zone Sportive", text: "Complexe sportif complet : foot, gym, piscine, tennis et salle indoor multi-sports.", icon: "⚑" },
  { title: "Zone de Vie", text: "Résidence étudiante, restaurant universitaire, mosquée, espaces verts et détente.", icon: "⌂" },
];

const infrastructures = {
  Enseignement: {
    items: [
      {
        title: "Amphithéâtres",
        badge: "8 amphis",
        image: "https://images.unsplash.com/photo-1607013251379-e6eecfffe234?auto=format&fit=crop&w=1800&q=80",
        description: "Huit amphithéâtres modernes climatisés, équipés de systèmes de sonorisation professionnels, écrans de projection HD et connexions Wi‑Fi haut débit.",
        bullets: ["4 amphis de 300 places", "2 amphis de 500 places", "2 petits amphis de 100 places", "Équipement audiovisuel dernière génération"],
      },
      {
        title: "Salles de Cours & TD",
        badge: "40+ salles",
        image: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=1800&q=80",
        description: "Plus de 40 salles de cours et de travaux dirigés entièrement équipées, tables modulables pour travail en groupe, tableaux interactifs et vidéoprojecteurs.",
        bullets: ["Tableaux interactifs numériques", "Mobilier modulable & ergonomique", "Climatisation individuelle", "Connexion Wi‑Fi dans chaque salle"],
      },
      {
        title: "Centre des Langues",
        badge: "Multilingue",
        image: "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&w=1800&q=80",
        description: "Centre dédié à l'enseignement des langues étrangères avec cabines de traduction simultanée, laboratoires audio-linguistiques et espaces d'immersion culturelle.",
        bullets: ["Arabe, Français, Anglais, Espagnol", "Cabines de traduction simultanée", "40 postes audio-linguistiques", "Préparation IELTS, TOEFL, DELF"],
      },
    ],
  },
  "Laboratoires": {
    items: [
      {
        title: "Centre de Simulation Médicale",
        badge: "Haute technologie",
        image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=1800&q=80",
        description: "Centre de simulation clinique de 1 200 m² avec mannequins anatomiques haute-fidélité, salles d'opération simulées et équipements médicaux réels.",
        bullets: ["Mannequins de simulation haute-fidélité", "Bloc opératoire simulé complet", "Salle de réanimation & urgences", "Partenariat CHU Marrakech"],
      },
      {
        title: "Laboratoires de Chimie & Pharmacie",
        badge: "6 labos",
        image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1800&q=80",
        description: "Laboratoires analytiques conformes aux normes internationales pour travaux pratiques, contrôle qualité et recherche en sciences pharmaceutiques.",
        bullets: ["Spectrométrie & chromatographie", "Salle de formulation pharmaceutique", "Zone de sécurité biologique", "Postes individuels supervisés"],
      },
      {
        title: "Laboratoires Informatiques",
        badge: "300 postes",
        image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1800&q=80",
        description: "Espaces numériques équipés pour programmation, IA, data science et cybersécurité avec infrastructures cloud et réseaux dédiés.",
        bullets: ["Salles Linux / Windows", "Cluster GPU pour IA", "Réseau pratique cybersécurité", "Support technique permanent"],
      },
      {
        title: "Clinique Dentaire Universitaire",
        badge: "60 unités",
        image: "https://images.unsplash.com/photo-1588776814546-bc2f4f9a9bd7?auto=format&fit=crop&w=1800&q=80",
        description: "Clinique pédagogique dotée de fauteuils dentaires de dernière génération pour la formation clinique en odontologie et chirurgie buccale.",
        bullets: ["Fauteuils connectés", "Imagerie panoramique numérique", "Stérilisation centralisée", "Encadrement par spécialistes"],
      },
    ],
  },
  "Sport & Bien-être": {
    items: [
      {
        title: "Complexe Sportif",
        badge: "4 terrains",
        image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1800&q=80",
        description: "Installations sportives complètes dédiées à la performance, au bien-être et à la vie associative étudiante.",
        bullets: ["Terrain football homologué", "Salle de fitness & musculation", "Piscine semi-olympique", "Courts tennis & multisports"],
      },
      {
        title: "Centre Fitness & Récupération",
        badge: "Bien-être",
        image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1800&q=80",
        description: "Espace bien-être avec programmes personnalisés, coaching sportif et suivi de récupération.",
        bullets: ["Programmes coachés", "Zone cardio premium", "Suivi biométrique", "Espace stretching & relaxation"],
      },
    ],
  },
  "Vie Étudiante": {
    items: [
      {
        title: "Résidence Universitaire",
        badge: "500 lits",
        image: "https://images.unsplash.com/photo-1464146072230-91cabc968266?auto=format&fit=crop&w=1800&q=80",
        description: "Résidence moderne et sécurisée offrant des espaces confortables, connectés et proches des pôles académiques.",
        bullets: ["Chambres meublées", "Sécurité 24h/7", "Espaces coworking", "Accès internet haut débit"],
      },
      {
        title: "Restaurant & Espaces de Vie",
        badge: "Convivialité",
        image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1800&q=80",
        description: "Espaces de restauration, détente et activités culturelles favorisant l'équilibre de la vie étudiante.",
        bullets: ["Menus variés", "Espaces lounge", "Clubs étudiants", "Événements campus"],
      },
    ],
  },
};

function getNavHref(item) {
  if (item === "Accueil") return "/welcome";
  if (item === "À propos") return "/about";
  if (item === "Programmes") return "/welcome#programmes";
  if (item === "Admissions") return "/admissions";
  if (item === "Campus") return "/campus";
  return "/welcome";
}

function useReveal(threshold = 0.2) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible];
}

export default function CampusPage() {
  const [navOpen, setNavOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("Enseignement");
  const [activeItemIdx, setActiveItemIdx] = useState(0);

  const tabContent = infrastructures[activeTab];
  const activeItem = useMemo(() => tabContent.items[activeItemIdx] ?? tabContent.items[0], [tabContent, activeItemIdx]);

  useEffect(() => {
    setActiveItemIdx(0);
  }, [activeTab]);

  const [heroRef, heroVisible] = useReveal();
  const [statsRef, statsVisible] = useReveal();
  const [zonesRef, zonesVisible] = useReveal();
  const [infraRef, infraVisible] = useReveal();

  return (
    <div className="campus-page">
      <header className="campus-navbar">
        <a href="/welcome" className="campus-brand">
          <img src={upmLogoHorizontal} alt="Universite Privee de Marrakech" />
        </a>

        <button type="button" className="campus-nav-toggle" onClick={() => setNavOpen((v) => !v)} aria-label="Ouvrir le menu">
          ☰
        </button>

        <nav className={`campus-nav ${navOpen ? "open" : ""}`}>
          {navItems.filter((item) => item !== "Programmes").map((item) => (
            <a key={item} href={getNavHref(item)} className={item === "Campus" ? "active" : ""}>
              {item}
            </a>
          ))}
        </nav>

        <div className="campus-actions">
          <a href="/login/etudiant" className="login-link public-action-btn public-action-btn--dashboard public-action-btn--dashboard-animated">Dashboard</a>
        </div>
      </header>

      <section ref={heroRef} className="campus-hero">
        <img
          src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=2200&q=80"
          alt="Campus Marrakech"
          className="campus-hero-bg"
        />
        <div className="campus-hero-overlay" />
        <div className={`campus-hero-content ${heroVisible ? "in" : ""}`}>
          <span className="campus-badge">NOTRE CAMPUS</span>
          <h1>
            Un Écrin d'Excellence
            <span>au Cœur de Marrakech</span>
          </h1>
          <p>Situé au Km 13 de la Route d'Amizmiz, le campus UPM offre un environnement de vie et d'études exceptionnel — architecture marocaine authentique, nature préservée et équipements de classe mondiale.</p>
          <span className="campus-location">📍 Km 13, Route d'Amizmiz — Marrakech 40000, Maroc</span>
        </div>
      </section>

      <section ref={statsRef} className="campus-highlights">
        <div className="campus-container">
          <div className="highlights-grid">
            {highlights.map((item, index) => (
              <article key={item.label} className={`highlight-card ${statsVisible ? "in" : ""}`} style={{ transitionDelay: `${index * 80}ms` }}>
                <span className="highlight-icon">{item.icon}</span>
                <strong>{item.value}</strong>
                <p>{item.label}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section ref={zonesRef} className="campus-zones">
        <div className="campus-container">
          <header className="section-head">
            <span>ORGANISATION DU CAMPUS</span>
            <h2>4 Grandes Zones de Vie</h2>
          </header>
          <div className="zones-grid">
            {campusZones.map((zone, index) => (
              <article key={zone.title} className={`zone-card ${zonesVisible ? "in" : ""}`} style={{ transitionDelay: `${index * 90}ms` }}>
                <span className="zone-icon">{zone.icon}</span>
                <h3>{zone.title}</h3>
                <p>{zone.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section ref={infraRef} className="campus-infra">
        <div className="campus-container">
          <header className="section-head">
            <span>INFRASTRUCTURES</span>
            <h2>Un Campus Équipé pour l'Excellence</h2>
            <p>Des infrastructures modernes pensées pour accompagner chaque étudiant dans sa réussite académique, sportive et personnelle.</p>
          </header>

          <div className="infra-tabs">
            {Object.keys(infrastructures).map((tab) => (
              <button key={tab} type="button" className={tab === activeTab ? "active" : ""} onClick={() => setActiveTab(tab)}>
                {tab}
              </button>
            ))}
          </div>

          <div className={`infra-layout ${infraVisible ? "in" : ""}`}>
            <aside className="infra-sidebar">
              <label className="infra-mobile-label" htmlFor="infra-select">Choisir une infrastructure</label>
              <select
                id="infra-select"
                className="infra-mobile-select"
                value={activeItem.title}
                onChange={(event) => setActiveItemIdx(tabContent.items.findIndex((item) => item.title === event.target.value))}
              >
                {tabContent.items.map((item) => (
                  <option key={item.title} value={item.title}>{item.title}</option>
                ))}
              </select>

              <div className="infra-list">
                {tabContent.items.map((item, index) => (
                  <button
                    key={item.title}
                    type="button"
                    className={index === activeItemIdx ? "active" : ""}
                    onClick={() => setActiveItemIdx(index)}
                  >
                    <span className="title">{item.title}</span>
                    <span className="badge">{item.badge}</span>
                  </button>
                ))}
              </div>
            </aside>

            <article className="infra-detail">
              <div className="detail-hero">
                <img src={activeItem.image} alt={activeItem.title} />
                <div className="detail-overlay">
                  <h3>{activeItem.title}</h3>
                  <span>{activeItem.badge}</span>
                </div>
              </div>
              <div className="detail-body">
                <p>{activeItem.description}</p>
                <ul>
                  {activeItem.bullets.map((bullet) => (
                    <li key={bullet}>✔ {bullet}</li>
                  ))}
                </ul>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
