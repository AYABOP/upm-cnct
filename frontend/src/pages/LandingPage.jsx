import { useEffect, useRef, useState } from "react";
import heroCampus from "../assets/hero-campus.png";
import pharmacieUpm from "../assets/pharmacie-upm.webp";
import PublicHeader from "../components/PublicHeader";
import "./LandingPage.css";
import "./LandingContactPage.css";

const heroFeatures = [
  { title: "Acces aux cours en ligne", description: "Plateforme pedagogique moderne", icon: "book" },
  { title: "Messagerie interne securisee", description: "Communication fiable et rapide", icon: "message" },
  { title: "Emploi du temps personnalise", description: "Planning dynamique et centralise", icon: "calendar" },
  { title: "Gestion des resultats", description: "Notes et releves accessibles instantanement", icon: "file" },
];

const keyFigures = [
  { value: 2005, suffix: "", label: "Fondation de l'universite", icon: "award" },
  { value: 3000, suffix: "+", label: "Etudiants sur le campus", icon: "message" },
  { value: 32, suffix: " ha", label: "Campus de Marrakech", icon: "book" },
  { value: 7, suffix: "", label: "Domaines de formation", icon: "file" },
  { value: 2017, suffix: "", label: "Reconnaissance Etat marocain", icon: "calendar" },
  { value: 2, suffix: "+", label: "Pays d'implantation", icon: "bell" },
];

const programPoles = [
  { title: "Hotellerie", subtitle: "Tourisme, hotellerie et art de vivre", icon: "award", image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80" },
  { title: "Management", subtitle: "Business, gouvernance et entrepreneuriat", icon: "file", image: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80" },
  { title: "Ingenierie", subtitle: "Innovation technologique et genie des systemes", icon: "book", image: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=1200&q=80" },
  { title: "Sante", subtitle: "Sciences de la sante, soins et bien-etre", icon: "bell", image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80" },
  { title: "Sport", subtitle: "Performance, coaching et sciences du sport", icon: "calendar", image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=80" },
  { title: "Arts, Media et Audiovisuel", subtitle: "Communication creative et culture numerique", icon: "message", image: "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=1200&q=80" },
  { title: "Medecine", subtitle: "Faculte privee avec diplome equivalent Etat", icon: "award", image: "https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?auto=format&fit=crop&w=1200&q=80" },
  { title: "Pharmacie", subtitle: "Sciences pharmaceutiques et industrie du medicament", icon: "file", image: pharmacieUpm },
  { title: "Dentaire", subtitle: "Odontologie et chirurgie dentaire", icon: "book", image: "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=1200&q=80" },
];

function formatNumber(value) {
  return new Intl.NumberFormat("fr-FR").format(value);
}

function CountUpValue({ target, suffix, isVisible }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!isVisible) return;
    const duration = 1200;
    const start = performance.now();

    const loop = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setCurrent(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(loop);
    };

    const id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [isVisible, target]);

  return <>{formatNumber(current)}{suffix}</>;
}

function useInViewOnce(threshold = 0.2) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || isVisible) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { threshold });

    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible, threshold]);

  return [ref, isVisible];
}

function HeroIcon({ name }) {
  const commonProps = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" };

  switch (name) {
    case "award":
      return <svg {...commonProps}><circle cx="12" cy="8" r="4.5" /><path d="M9.5 12.5 7 21l5-2.5L17 21l-2.5-8.5" /></svg>;
    case "book":
      return <svg {...commonProps}><path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h11v15H7a2.5 2.5 0 0 0-2.5 2.5" /><path d="M7 3v17.5" /></svg>;
    case "message":
      return <svg {...commonProps}><path d="M5 6.5h14v9H9l-4 3v-12Z" /></svg>;
    case "calendar":
      return <svg {...commonProps}><rect x="4" y="5.5" width="16" height="14" rx="2.5" /><path d="M8 3.5v4M16 3.5v4M4 9.5h16" /></svg>;
    case "file":
      return <svg {...commonProps}><path d="M8 3.5h6l4 4v13H8a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" /><path d="M14 3.5v4h4M9.5 12h5M9.5 15.5h5" /></svg>;
    case "bell":
      return <svg {...commonProps}><path d="M7 10a5 5 0 1 1 10 0c0 5 2 6 2 6H5s2-1 2-6" /><path d="M10 19a2 2 0 0 0 4 0" /></svg>;
    default:
      return null;
  }
}

function KeyFiguresSection() {
  const [sectionRef, isVisible] = useInViewOnce(0.25);

  return (
    <section id="chiffres" ref={sectionRef} className={`upm-key-figures ${isVisible ? "is-visible" : ""}`}>
      <div className="upm-key-figures-inner">
        <div className="upm-key-figures-badge">UPM EN CHIFFRES</div>
        <h2>Une universite de reference, connectee et ambitieuse</h2>
        <div className="upm-figures-grid">
          {keyFigures.map((figure, index) => (
            <article key={figure.label} className="upm-figure-card" style={{ "--stagger-delay": `${index * 70}ms` }}>
              <span className="upm-figure-icon"><HeroIcon name={figure.icon} /></span>
              <strong><CountUpValue target={figure.value} suffix={figure.suffix} isVisible={isVisible} /></strong>
              <p>{figure.label}</p>
            </article>
          ))}
        </div>
        <p className="upm-scroll-hint">Explorez l'experience UPM Connect <span aria-hidden="true">v</span></p>
      </div>
    </section>
  );
}

function ProgramsSection() {
  const [sectionRef, isVisible] = useInViewOnce(0.2);

  return (
    <section id="programmes" ref={sectionRef} className="bg-[#f8f9fb] py-24 px-4 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className={`mx-auto max-w-3xl text-center transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          <span className="inline-flex min-h-9 items-center rounded-full border border-[#d4af37]/70 bg-[#d4af37]/10 px-4 text-[0.72rem] font-semibold tracking-[0.18em] text-[#b38f1e]">9 POLES DE FORMATION</span>
          <h2 className="mt-6 text-4xl sm:text-5xl text-[#0f2747] [font-family:'Playfair_Display',Georgia,serif]">Une offre academique complete</h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-600">De la medecine a l'hotellerie, de l'ingenierie aux arts, UPM construit des parcours d'excellence reconnus et professionnalisants.</p>
        </div>
        <div className="mt-14 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {programPoles.map((program, index) => (
            <article key={program.title} className={`group relative overflow-hidden rounded-3xl shadow-[0_20px_45px_rgba(15,39,71,0.14)] transition-all duration-500 hover:-translate-y-1 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`} style={{ transitionDelay: `${index * 70}ms` }}>
              <div className="h-[320px] w-full bg-cover bg-center transition duration-700 group-hover:scale-110 group-hover:brightness-110" style={{ backgroundImage: `url(${program.image})` }} aria-hidden="true" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#051733] via-[#0f2747]/55 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#d4af37] backdrop-blur-sm transition-transform duration-300 group-hover:scale-110"><HeroIcon name={program.icon} /></span>
                <h3 className="text-2xl font-semibold text-white">{program.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">{program.subtitle}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactFooterSection() {
  return (
    <section id="hero-contact" className="upm-contact-hero">
      <img src={heroCampus} alt="Campus universitaire marocain" className="upm-contact-hero-bg" />
      <div className="upm-contact-hero-overlay" aria-hidden="true" />
      <div className="upm-contact-hero-content">
        <span className="upm-contact-badge">CONTACTEZ-NOUS</span>
        <h1>Une question ? Ecrivez-nous</h1>
        <p>Notre equipe repond rapidement a vos questions sur les programmes, l'admission, le campus et la vie etudiante.</p>
        <a href="/contact" className="upm-contact-cta">Nous contacter</a>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="upm-hero-page">
      <PublicHeader activeItem="Accueil" />
      <section id="hero" className="upm-hero">
        <img className="upm-hero-bg" src={heroCampus} alt="Campus UPM Marrakech" />
        <div className="upm-hero-overlay" aria-hidden="true" />
        <div className="upm-hero-cinematic" aria-hidden="true" />
        <div className="upm-hero-grid" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="upm-hero-orb upm-hero-orb-left" aria-hidden="true" />
        <div className="upm-hero-orb upm-hero-orb-right" aria-hidden="true" />

        <div className="upm-hero-content">
          <div className="upm-hero-left">
            <div className="upm-info-badge">Diplomes reconnus equivalents a l'Etat marocain depuis 2017</div>
            <h1>Bienvenue sur</h1>
            <h2>UPM Connect</h2>
            <div className="upm-hero-eyebrow">Excellence academique et experience numerique premium</div>
            <p>Une plateforme universitaire haut de gamme pour acceder a vos parcours, vos services et votre vie sur campus avec une experience fluide, moderne et immersive.</p>
            <div className="upm-cta-row">
              <a href="/welcome#programmes" className="upm-cta-primary">Decouvrir nos programmes</a>
              <a href="/about" className="upm-cta-secondary">En savoir plus</a>
            </div>
          </div>

          <aside className="upm-glass-card" id="assistant" aria-label="UPM Connect card">
            <div className="upm-glass-head">
              <div>
                <strong>UPM Connect</strong>
                <span>Portail universitaire intelligent</span>
              </div>
            </div>

            <div className="upm-glass-intro">
              <span className="upm-glass-pill">Experience campus unifiee</span>
              <p>Un environnement digital concu pour les etudiants, les enseignants et les services administratifs.</p>
            </div>

            <ul className="upm-feature-list">
              {heroFeatures.map((feature) => (
                <li key={feature.title}>
                  <span className="upm-feature-icon"><HeroIcon name={feature.icon} /></span>
                  <div className="upm-feature-copy">
                    <strong>{feature.title}</strong>
                    <span>{feature.description}</span>
                  </div>
                </li>
              ))}
            </ul>

          </aside>
        </div>
      </section>
      <KeyFiguresSection />
      <ProgramsSection />
      <ContactFooterSection />
    </div>
  );
}
