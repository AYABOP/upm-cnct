import { Link } from "react-router-dom";
import UpmLogo from "./UpmLogo";

export default function MobileCommunityLayout({
  title,
  subtitle,
  activeNav = "community",
  activePlus = "/community/groups/new",
  children,
  rightAction,
}) {
  return (
    <div className="community-page">
      <div className="community-shell">
        <aside className="desktop-sidebar">
          <div className="desktop-sidebar-brand">
            <UpmLogo />
            <div>
              <strong>UPM Connect</strong>
              <p>Plateforme universitaire</p>
            </div>
          </div>

          <nav className="desktop-sidebar-nav">
            <Link to="/dashboard" className={`desktop-nav-link${activeNav === "home" ? " active" : ""}`}>
              Accueil
            </Link>
            <Link to="/studies/directory" className={`desktop-nav-link${activeNav === "studies" ? " active" : ""}`}>
              Etudes
            </Link>
            <Link to="/community/messages" className={`desktop-nav-link${activeNav === "community" ? " active" : ""}`}>
              Communaute
            </Link>
            <Link to="/profile" className={`desktop-nav-link${activeNav === "profile" ? " active" : ""}`}>
              Profil
            </Link>
            <Link to="/settings" className="desktop-nav-link">
              Parametres
            </Link>
          </nav>

          <Link to={activePlus} className="desktop-fab">
            +
          </Link>
        </aside>

        <div className="community-main">
          <header className="community-header">
            <div className="community-header-row">
              <Link className="community-back" to="/">
                {"<"}
              </Link>
              <div className="community-title-wrap">
                <UpmLogo compact />
                <div>
                  <h1>{title}</h1>
                  {subtitle ? <p>{subtitle}</p> : null}
                </div>
              </div>
              {rightAction ? <div className="community-right-action">{rightAction}</div> : null}
            </div>
          </header>

          <main className="community-content">{children}</main>

          <footer className="mobile-nav community-mobile-nav">
            <Link to="/dashboard" className={`mobile-nav-item${activeNav === "home" ? " active" : ""}`}>
              Accueil
            </Link>
            <Link to="/studies/directory" className={`mobile-nav-item${activeNav === "studies" ? " active" : ""}`}>
              Etudes
            </Link>
            <Link to={activePlus} className="mobile-nav-plus">
              +
            </Link>
            <Link to="/community/messages" className={`mobile-nav-item${activeNav === "community" ? " active" : ""}`}>
              Communaute
            </Link>
            <Link to="/profile" className={`mobile-nav-item${activeNav === "profile" ? " active" : ""}`}>
              Profil
            </Link>
          </footer>
        </div>
      </div>
    </div>
  );
}
