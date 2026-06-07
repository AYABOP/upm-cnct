import { Link, Navigate, useParams } from "react-router-dom";
import UpmLogo from "../components/UpmLogo";
import { findRolePortal } from "../data/rolePortal";

export default function RolePortalPage() {
  const { roleSlug } = useParams();
  const role = findRolePortal(roleSlug);

  if (!role) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="role-page">
      <div className="site-shell">
        <header className="site-header role-header">
          <div className="site-brand">
            <UpmLogo />
            <div>
              <p className="site-kicker">UPM Connect</p>
              <h1>{role.title}</h1>
              <p className="site-subtitle">{role.roleSummary}</p>
            </div>
          </div>

          <div className="site-actions">
            {role.quickLinks.map((link) =>
              link.href.startsWith("http") ? (
                <a key={link.label} className="secondary-button" href={link.href} target="_blank" rel="noreferrer">
                  {link.label}
                </a>
              ) : (
                <Link key={link.label} className="secondary-button" to={link.href}>
                  {link.label}
                </Link>
              )
            )}
          </div>
        </header>

        <section className="portal-hero">
          <div className="portal-intro">
            <p className="eyebrow">Role</p>
            <h2>{role.audience}</h2>
            <p>{role.intro}</p>
          </div>
          <div className={`portal-badge portal-badge-${role.accent}`}>
            <span>{role.title.charAt(0)}</span>
          </div>
        </section>

        <section className="portal-section">
          <div className="section-heading web-heading">
            <span className="section-bar" />
            <div>
              <p className="eyebrow">Fonctionnalites</p>
              <h2>Chaque partie ouvre sa page speciale</h2>
            </div>
          </div>

          <div className="portal-grid">
            {role.features.map((feature) => (
              <Link
                key={feature.slug}
                to={`/roles/${role.slug}/features/${feature.slug}`}
                className="portal-card"
              >
                <div className={`portal-card-letter portal-card-letter-${role.accent}`}>
                  {feature.title.charAt(0)}
                </div>
                <div className="portal-card-copy">
                  <h3>{feature.title}</h3>
                  <p>{feature.summary}</p>
                </div>
                <span className={`portal-card-arrow portal-card-arrow-${role.accent}`}>{">"}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
