import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchSuperAdminSnapshot } from "../services/superAdminPortal";

const navItems = [
  { slug: "dashboard", label: "Tableau de bord" },
  { slug: "utilisateurs", label: "Utilisateurs" },
  { slug: "etudiants", label: "Etudiants" },
  { slug: "enseignants", label: "Enseignants" },
  { slug: "statistiques", label: "Statistiques" },
  { slug: "logs", label: "Logs" },
  { slug: "configuration", label: "Configuration" },
  { slug: "database", label: "Base de donnees" },
];

function getRoute(slug) {
  return slug === "dashboard" ? "/dashboard/superadmin" : `/dashboard/superadmin/${slug}`;
}

function getInitials(value) {
  return String(value || "SA")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((item) => item[0])
    .join("")
    .toUpperCase();
}

function tone(value) {
  const text = String(value || "").toLowerCase();
  if (text.includes("suspend") || text.includes("inact") || text.includes("error")) return "danger";
  if (text.includes("attente") || text.includes("pending") || text.includes("warn")) return "warning";
  if (text.includes("actif") || text.includes("inscrit") || text.includes("success")) return "success";
  return "info";
}

function EmptyState({ title, message }) {
  return (
    <div className="admin-empty-state">
      <strong>{title}</strong>
      <p>{message}</p>
    </div>
  );
}

function KpiCard({ label, value, hint }) {
  return (
    <article className="admin-kpi-card tone-info">
      <div className="admin-kpi-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        {hint ? <small>{hint}</small> : null}
      </div>
    </article>
  );
}

function UserTable({ title, users }) {
  return (
    <div className="admin-page-content">
      <div className="admin-page-banner">
        <div>
          <h2>{title}</h2>
          <p>{users.length} enregistrements trouves</p>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Utilisateur</th>
                <th>Matricule</th>
                <th>Role</th>
                <th>Niveau / Pole</th>
                <th>Statut</th>
                <th>Derniere connexion</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="admin-person-cell">
                      <div className="admin-avatar">{getInitials(user.name)}</div>
                      <div>
                        <strong>{user.name}</strong>
                        <span>{user.email || "-"}</span>
                      </div>
                    </div>
                  </td>
                  <td>{user.matricule || "-"}</td>
                  <td>{user.roleLabel || user.role || "-"}</td>
                  <td>{user.niveau || user.pole || "-"}</td>
                  <td>
                    <span className={`admin-badge ${tone(user.status)}`}>{user.status}</span>
                  </td>
                  <td>{user.lastLoginLabel || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function DashboardView({ data }) {
  const recentUsers = [...data.allUsers].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 8);

  return (
    <div className="admin-page-content">
      <section className="admin-kpi-grid">
        <KpiCard label="Etudiants" value={data.counts.students} hint="Vraies donnees base" />
        <KpiCard label="Enseignants" value={data.counts.teachers} hint="Vraies donnees base" />
        <KpiCard label="Admins" value={data.counts.admins} hint="Vraies donnees base" />
        <KpiCard label="Super Admins" value={data.counts.superAdmins} hint="Vraies donnees base" />
      </section>

      <section className="admin-dashboard-grid">
        <article className="admin-panel">
          <div className="admin-section-head">
            <div>
              <h3>Utilisateurs recents</h3>
              <p>Extrait des comptes reels</p>
            </div>
          </div>

          {recentUsers.length ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Role</th>
                    <th>Statut</th>
                    <th>Creation</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="admin-person-cell">
                          <div className="admin-avatar soft">{getInitials(user.name)}</div>
                          <div>
                            <strong>{user.name}</strong>
                            <span>{user.email || "-"}</span>
                          </div>
                        </div>
                      </td>
                      <td>{user.roleLabel || user.role}</td>
                      <td>
                        <span className={`admin-badge ${tone(user.status)}`}>{user.status}</span>
                      </td>
                      <td>{user.createdAtLabel || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="Aucun utilisateur" message="Aucun compte n'a ete trouve en base." />
          )}
        </article>

        <div className="admin-side-stack">
          <article className="admin-panel">
            <div className="admin-section-head">
              <div>
                <h3>Base de donnees</h3>
                <p>Resume technique</p>
              </div>
            </div>
            <div className="admin-compact-list">
              <div className="admin-compact-row">
                <div>
                  <strong>Total users</strong>
                  <span>{data.database.totalUsers ?? data.counts.totalUsers}</span>
                </div>
              </div>
              <div className="admin-compact-row">
                <div>
                  <strong>Total logs</strong>
                  <span>{data.database.totalLogs ?? data.logs.length}</span>
                </div>
              </div>
              <div className="admin-compact-row">
                <div>
                  <strong>Total configs</strong>
                  <span>{data.database.totalConfigs ?? data.configs.length}</span>
                </div>
              </div>
            </div>
          </article>

          <article className="admin-panel">
            <div className="admin-section-head">
              <div>
                <h3>Navigation rapide</h3>
                <p>Acces aux listes reelles</p>
              </div>
            </div>
            <div className="admin-compact-list">
              <Link to="/dashboard/superadmin/etudiants" className="admin-compact-row">
                <div>
                  <strong>Voir les etudiants</strong>
                  <span>{data.counts.students} comptes</span>
                </div>
              </Link>
              <Link to="/dashboard/superadmin/enseignants" className="admin-compact-row">
                <div>
                  <strong>Voir les enseignants</strong>
                  <span>{data.counts.teachers} comptes</span>
                </div>
              </Link>
              <Link to="/dashboard/superadmin/utilisateurs" className="admin-compact-row">
                <div>
                  <strong>Voir tous les utilisateurs</strong>
                  <span>{data.counts.totalUsers} comptes</span>
                </div>
              </Link>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}

function StatisticsView({ data }) {
  const total = Math.max(data.counts.totalUsers, 1);
  const rows = [
    { label: "Etudiants", value: data.counts.students },
    { label: "Enseignants", value: data.counts.teachers },
    { label: "Admins", value: data.counts.admins },
    { label: "Super Admins", value: data.counts.superAdmins },
  ];

  return (
    <div className="admin-page-content">
      <div className="admin-page-banner">
        <div>
          <h2>Statistiques</h2>
          <p>Repartition reelle des comptes par role</p>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-compact-list">
          {rows.map((row) => (
            <div key={row.label} className="admin-compact-row">
              <div style={{ width: "100%" }}>
                <strong>{row.label}</strong>
                <span>{row.value} comptes</span>
                <div style={{ marginTop: "8px", height: "8px", borderRadius: "999px", background: "#e5e7eb" }}>
                  <div
                    style={{
                      width: `${Math.max(4, (row.value / total) * 100)}%`,
                      height: "100%",
                      borderRadius: "999px",
                      background: "#1B5C8E",
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function LogsView({ logs }) {
  return (
    <div className="admin-page-content">
      <div className="admin-page-banner">
        <div>
          <h2>Logs</h2>
          <p>{logs.length} logs recuperes</p>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Action</th>
                <th>Description</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>
                    <span className={`admin-badge ${tone(log.type)}`}>{log.type}</span>
                  </td>
                  <td>{log.action}</td>
                  <td>{log.description || "-"}</td>
                  <td>{log.timestampLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function ConfigView({ configs }) {
  return (
    <div className="admin-page-content">
      <div className="admin-page-banner">
        <div>
          <h2>Configuration</h2>
          <p>{configs.length} parametres trouves</p>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Cle</th>
                <th>Valeur</th>
              </tr>
            </thead>
            <tbody>
              {configs.map((config) => (
                <tr key={config.id}>
                  <td>{config.key}</td>
                  <td>{typeof config.value === "object" ? JSON.stringify(config.value) : String(config.value ?? "-")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function DatabaseView({ data }) {
  const rows = [
    ["Total users", data.totalUsers],
    ["Total logs", data.totalLogs],
    ["Total configs", data.totalConfigs],
    ["Derniere mise a jour", data.lastUpdated || "-"],
  ];

  return (
    <div className="admin-page-content">
      <div className="admin-page-banner">
        <div>
          <h2>Base de donnees</h2>
          <p>Etat retourne par l'API</p>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-compact-list">
          {rows.map(([label, value]) => (
            <div key={label} className="admin-compact-row">
              <div>
                <strong>{label}</strong>
                <span>{String(value ?? "-")}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function SuperAdminPortalLayout({ activePage, token, session, authUser, onLogout }) {
  const [data, setData] = useState({
    dashboard: {},
    database: {},
    students: [],
    teachers: [],
    admins: [],
    superAdmins: [],
    allUsers: [],
    logs: [],
    configs: [],
    counts: { students: 0, teachers: 0, admins: 0, superAdmins: 0, totalUsers: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const snapshot = await fetchSuperAdminSnapshot(token);
        if (!cancelled) setData(snapshot);
      } catch (err) {
        if (!cancelled) setError(err.message || "Impossible de charger les donnees super admin.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [activePage]);

  const profileName = useMemo(
    () => session?.displayName || authUser?.username || "Super Admin",
    [authUser?.username, session?.displayName]
  );

  function renderPage() {
    switch (activePage) {
      case "utilisateurs":
      case "creer-compte":
        return <UserTable title="Tous les utilisateurs" users={data.allUsers} />;
      case "etudiants":
        return <UserTable title="Liste des etudiants" users={data.students} />;
      case "enseignants":
        return <UserTable title="Liste des enseignants" users={data.teachers} />;
      case "statistiques":
        return <StatisticsView data={data} />;
      case "logs":
        return <LogsView logs={data.logs} />;
      case "configuration":
        return <ConfigView configs={data.configs} />;
      case "database":
        return <DatabaseView data={data.database} />;
      default:
        return <DashboardView data={data} />;
    }
  }

  return (
    <div className="admin-shell">
      <div className={`admin-sidebar-backdrop${sidebarOpen ? " visible" : ""}`} onClick={() => setSidebarOpen(false)} />

      <aside className={`admin-sidebar${sidebarOpen ? " open" : ""}`}>
        <div className="admin-sidebar-top">
          <div className="admin-brand admin-brand-minimal">
            <div className="admin-brand-copy">
              <strong>Super Admin</strong>
              <span>UPM Marrakech</span>
            </div>
          </div>
        </div>

        <nav className="admin-nav">
          {navItems.map((item) => (
            <Link key={item.slug} to={getRoute(item.slug)} className={`admin-nav-item${activePage === item.slug ? " active" : ""}`}>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-user">
          <button type="button" className="admin-sidebar-user-trigger">
            <div className="admin-avatar large">{getInitials(profileName)}</div>
            <div className="admin-sidebar-user-copy">
              <strong>{profileName}</strong>
              <span>{authUser?.email}</span>
            </div>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div className="admin-header-left">
            <button type="button" className="admin-menu-btn" onClick={() => setSidebarOpen(true)}>
              <span style={{ fontSize: "18px", lineHeight: 1 }}>≡</span>
            </button>
            <div className="admin-header-copy">
              <span>Bienvenue, {profileName}</span>
            </div>
          </div>

          <div className="admin-header-right">
            <button type="button" className="admin-user-dropdown-link danger" onClick={onLogout}>
              Deconnexion
            </button>
          </div>
        </header>

        <section className="admin-page-surface">
          <div className="admin-page-frame">
            {loading ? <EmptyState title="Chargement" message="Chargement des donnees super admin..." /> : null}
            {!loading && error ? <EmptyState title="Erreur" message={error} /> : null}
            {!loading && !error ? renderPage() : null}
          </div>
        </section>
      </main>
    </div>
  );
}
