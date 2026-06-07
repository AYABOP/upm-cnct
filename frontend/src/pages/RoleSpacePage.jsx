import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import UpmLogo from "../components/UpmLogo";
import { useAuth } from "../context/AuthContext";
import { findRolePortal } from "../data/rolePortal";

export default function RoleSpacePage() {
  const { roleSlug } = useParams();
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();
  const role = findRolePortal(roleSlug);

  if (!role) {
    return <Navigate to="/welcome" replace />;
  }

  if (!token || !role.authRoles?.includes(user?.role)) {
    return <Navigate to={`/login/${role.slug}`} replace />;
  }

  if (role.slug === "etudiant") {
    return <Navigate to="/dashboard/etudiant" replace />;
  }

  if (role.slug === "enseignant") {
    return <Navigate to="/dashboard/enseignant" replace />;
  }

  if (role.slug === "laureat") {
    return <Navigate to="/dashboard/laureat" replace />;
  }

  if (role.slug === "staff-administratif") {
    return <Navigate to="/dashboard/staff-administratif" replace />;
  }

  function handleLogout() {
    if (logout()) {
      navigate("/welcome", { replace: true });
    }
  }

  return (
    <div className="role-page">
      <div className="site-shell">
        <header className="site-header role-header">
          <div className="site-brand">
            <UpmLogo />
            <div>
              <p className="site-kicker">Tableau de bord</p>
              <h1>Espace {role.title}</h1>
              <p className="site-subtitle">{role.roleSummary}</p>
            </div>
          </div>
        </header>

        <section className="role-dashboard-layout">
          <article className="role-dashboard-main">
            <div className="portal-intro">
              <p className="eyebrow">Bienvenue</p>
              <h2>{`${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.username}</h2>
              <p>{role.intro}</p>
            </div>

            <div className="section-heading web-heading">
              <span className="section-bar" />
              <div>
                <p className="eyebrow">Fonctionnalites</p>
                <h2>Modules disponibles dans votre espace</h2>
              </div>
            </div>

            <div className="portal-grid">
              {role.features.map((feature) => (
                <Link key={feature.slug} to={`/roles/${role.slug}/features/${feature.slug}`} className="portal-card">
                  <div className={`portal-card-letter portal-card-letter-${role.accent}`}>{feature.title.charAt(0)}</div>
                  <div className="portal-card-copy">
                    <h3>{feature.title}</h3>
                    <p>{feature.summary}</p>
                  </div>
                  <span className={`portal-card-arrow portal-card-arrow-${role.accent}`}>{">"}</span>
                </Link>
              ))}
            </div>
          </article>

          <aside className="role-dashboard-side">
            <div className="feature-side-card">
              <p className="eyebrow">Session</p>
              <h3>{role.title}</h3>
              <div className="session-card">
                <strong>{`${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.username}</strong>
                <span>{user?.email || user?.username}</span>
              </div>
            </div>

            <div className="feature-side-card">
              <p className="eyebrow">Acces rapide</p>
              <div className="feature-side-links">
                {role.features.map((feature) => (
                  <Link key={feature.slug} to={`/roles/${role.slug}/features/${feature.slug}`} className="feature-side-link">
                    <strong>{feature.title}</strong>
                    <span>{feature.modules.slice(0, 2).join(" • ")}</span>
                  </Link>
                ))}
              </div>
            </div>

            <button className="logout-button" type="button" onClick={handleLogout}>
              Se deconnecter
            </button>
          </aside>
        </section>
      </div>
    </div>
  );
}
