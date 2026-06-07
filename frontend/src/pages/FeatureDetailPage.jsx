import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import UpmLogo from "../components/UpmLogo";
import { useAuth } from "../context/AuthContext";
import { findFeature } from "../data/rolePortal";

export default function FeatureDetailPage() {
  const { roleSlug, featureSlug } = useParams();
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();
  const result = findFeature(roleSlug, featureSlug);

  if (!result) {
    return <Navigate to="/welcome" replace />;
  }

  const { role, feature } = result;

  if (role.slug === "etudiant") {
    if (!token || !role.authRoles?.includes(user?.role)) {
      return <Navigate to={`/login/${role.slug}`} replace />;
    }

    const studentSectionMap = {
      paiements: "paiements",
      profil: "profil",
      dashboard: "dashboard",
      demandes: "demandes",
    };

    return <Navigate to={`/dashboard/etudiant/${studentSectionMap[feature.slug] || "dashboard"}`} replace />;
  }

  if (role.slug === "laureat") {
    if (!token || !role.authRoles?.includes(user?.role)) {
      return <Navigate to={`/login/${role.slug}`} replace />;
    }

    const adminSectionMap = {
      actualites: "actualites",
      evenements: "evenements",
      annonces: "annonces",
      messages: "messages",
      dashboard: "dashboard",
    };

    return <Navigate to={`/dashboard/laureat/${adminSectionMap[feature.slug] || "dashboard"}`} replace />;
  }

  if (role.slug === "staff-administratif") {
    if (!token || !role.authRoles?.includes(user?.role)) {
      return <Navigate to={`/login/${role.slug}`} replace />;
    }

    const staffSectionMap = {
      actualites: "actualites",
      evenements: "evenements",
      annonces: "annonces",
      messages: "messages",
      dashboard: "dashboard",
    };

    return <Navigate to={`/dashboard/staff-administratif/${staffSectionMap[feature.slug] || "dashboard"}`} replace />;
  }

  if (!token || !role.authRoles?.includes(user?.role)) {
    return <Navigate to={`/login/${role.slug}`} replace />;
  }

  function handleLogout() {
    if (logout()) {
      navigate("/welcome", { replace: true });
    }
  }

  return (
    <div className="role-page">
      <div className="site-shell">
        <header className="site-header feature-header">
          <div className="site-brand">
            <UpmLogo />
            <div>
              <p className="site-kicker">{role.title}</p>
              <h1>{feature.pageTitle}</h1>
              <p className="site-subtitle">{feature.summary}</p>
            </div>
          </div>

          <div className="site-actions">
            <Link className="secondary-button" to={`/espace/${role.slug}`}>
              Retour a l'espace
            </Link>
            <button className="primary-button" type="button" onClick={handleLogout}>
              Se deconnecter
            </button>
          </div>
        </header>

        <section className="feature-layout">
          <article className="feature-main-card">
            <p className="eyebrow">Description</p>
            <h2>{feature.title}</h2>
            <p>{feature.description}</p>

            <div className="feature-block">
              <h3>Modules de la page</h3>
              <div className="feature-chip-list">
                {feature.modules.map((item) => (
                  <span key={item} className="feature-chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="feature-block">
              <h3>Actions disponibles</h3>
              <div className="feature-link-list">
                {feature.modules.map((item) => (
                  <div key={item} className="feature-api-link">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </article>

          <aside className="feature-side-card">
            <p className="eyebrow">Navigation</p>
            <h3>Autres pages du role</h3>
            <div className="feature-side-links">
              {role.features.map((item) => (
                <Link key={item.slug} to={`/roles/${role.slug}/features/${item.slug}`} className="feature-side-link">
                  <strong>{item.title}</strong>
                  <span>{item.summary}</span>
                </Link>
              ))}
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}
