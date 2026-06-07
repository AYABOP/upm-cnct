import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import UpmLogo from "./UpmLogo";

export default function AppShell({ title, subtitle, children }) {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell mobile-app-shell">
      <main className="content mobile-app-content">
        <header className="dashboard-hero">
          <div className="dashboard-topbar">
            <button className="menu-chip" type="button">
              M
            </button>
            <div className="topbar-copy">
              <strong>Bonjour, {user?.firstName || user?.username}</strong>
              <span>{subtitle}</span>
            </div>
            <div className="topbar-actions">
              <UpmLogo compact />
              <a href="http://localhost:4040" target="_blank" rel="noreferrer" className="icon-chip">
                A
              </a>
            </div>
          </div>

          <div className="dashboard-title-row">
            <div>
              <p className="eyebrow">UPM Connect</p>
              <h2>{title}</h2>
            </div>
            <span className="pill">{user?.role}</span>
          </div>

          <nav className="quick-tabs">
            <Link to="/dashboard" className="quick-tab active">
              Accueil
            </Link>
            <a href="http://localhost:1337/parse/health" target="_blank" rel="noreferrer" className="quick-tab">
              Parse
            </a>
            <a href="http://localhost:4040" target="_blank" rel="noreferrer" className="quick-tab">
              Dashboard
            </a>
          </nav>
        </header>

        {children}

        <section className="profile-drawer">
          <div className="profile-summary">
            <UpmLogo compact />
            <div>
              <strong>
                {user?.firstName} {user?.lastName}
              </strong>
              <p>{user?.email}</p>
            </div>
          </div>

          <button className="logout-button" onClick={logout}>
            Se deconnecter
          </button>
        </section>

        <footer className="mobile-nav">
          <Link to="/dashboard" className="mobile-nav-item active">
            Accueil
          </Link>
          <span className="mobile-nav-item">Etudes</span>
          <span className="mobile-nav-plus">+</span>
          <span className="mobile-nav-item">Communaute</span>
          <span className="mobile-nav-item">Profil</span>
        </footer>
      </main>
    </div>
  );
}
