import { Link } from "react-router-dom";
import MobileCommunityLayout from "../components/MobileCommunityLayout";
import { featuredNow, homeCards } from "../data/mobileMockData";

export default function DashboardPage() {
  return (
    <MobileCommunityLayout
      title="Accueil"
      subtitle="Tableau de bord"
      activeNav="home"
      rightAction={
        <Link className="round-action" to="/notifications">
          ◌
        </Link>
      }
    >
      <section className="home-grid">
        {homeCards.map((card) => (
          <Link to={card.href} className={`home-nav-card ${card.color}`} key={card.title}>
            <div className="home-nav-icon">{card.icon}</div>
            <strong>{card.title}</strong>
            <span>{card.subtitle}</span>
          </Link>
        ))}
      </section>

      <section className="now-section">
        <div className="section-heading compact-heading section-no-margin">
          <span className="section-bar" />
          <div>
            <p className="eyebrow">En ce moment</p>
            <h2>A la une</h2>
          </div>
        </div>

        <article className="featured-banner">
          <span className="featured-date">{featuredNow.date}</span>
          <div className="featured-copy">
            <strong>{featuredNow.title}</strong>
            <p>{featuredNow.caption}</p>
          </div>
        </article>
      </section>

      <section className="quick-shortcuts">
        <Link to="/community/annonces" className="quick-shortcut-pill">
          Annonces
        </Link>
        <Link to="/community/offres" className="quick-shortcut-pill">
          Offres
        </Link>
      </section>

      <section className="home-secondary-links">
        <Link to="/news" className="secondary-list-card">
          <strong>Actualites</strong>
          <span>Voir toutes les publications du campus</span>
        </Link>
        <Link to="/events" className="secondary-list-card">
          <strong>Evenements</strong>
          <span>Calendrier des activites et inscriptions</span>
        </Link>
        <Link to="/calendar" className="secondary-list-card">
          <strong>Calendrier</strong>
          <span>Agenda mensuel avec points de reperes</span>
        </Link>
        <Link to="/settings" className="secondary-list-card">
          <strong>Parametres</strong>
          <span>Preferences, langue, notifications et confidentialite</span>
        </Link>
      </section>
    </MobileCommunityLayout>
  );
}
