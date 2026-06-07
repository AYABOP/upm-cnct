import { Navigate, useNavigate, useParams } from "react-router-dom";
import NetworkPortalLayout from "../components/NetworkPortalLayout";
import StudentComplete from "../components/StudentComplete";
import StudentPortalLayout from "../components/StudentPortalLayout";
import TeacherPortalLayout from "../components/TeacherPortalLayout";
import { useAuth } from "../context/AuthContext";

const networkSectionMap = {
  dashboard: "dashboard",
  actualites: "actualites",
  evenements: "evenements",
  annonces: "annonces",
  "objets-perdus": "objets-perdus",
  sondages: "sondages",
  covoiturage: "covoiturage",
  messages: "messages",
  groupes: "groupes",
  profil: "profil",
  profile: "profil",
};

const studentSectionMap = {
  dashboard: "dashboard",
  "emploi-du-temps": "emploi-du-temps",
  notes: "notes",
  absences: "absences",
  cours: "cours",
  messages: "messages",
  paiements: "paiements",
  demandes: "demandes",
  profil: "profil",
  profile: "profil",
  annonces: "annonces",
  "objets-perdus": "objets-perdus",
  sondages: "sondages",
  "stages-emplois": "stages-emplois",
  covoiturage: "covoiturage",
  actualites: "actualites",
  evenements: "evenements",
  groupes: "groupes",
};

const teacherSectionMap = {
  dashboard: "dashboard",
  "emploi-du-temps": "emploi-du-temps",
  modules: "modules",
  "notes-evaluations": "notes-evaluations",
  "feuille-appel": "feuille-appel",
  "depot-cours": "depot-cours",
  actualites: "actualites",
  evenements: "evenements",
  annonces: "annonces",
  "objets-perdus": "objets-perdus",
  sondages: "sondages",
  covoiturage: "covoiturage",
  messages: "messages",
  profil: "profil",
  profile: "profil",
};

function buildSession(user) {
  return {
    objectId: user.id,
    displayName: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
  };
}

export default function DashboardRouterPage() {
  const { audience, section, subsection } = useParams();
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();

  if (!token || !user) {
    return <Navigate to="/welcome" replace />;
  }

  const sharedProps = {
    section,
    subsection,
    token,
    session: buildSession(user),
    authUser: user,
    onLogout: () => {
      if (logout()) {
        navigate("/welcome", { replace: true });
      }
    },
  };

  if (audience === "staff-administratif" || audience === "superadmin") {
    if (user.role !== "super_admin") {
      return <Navigate to="/welcome" replace />;
    }

    if (section === "publications" || section === "groupes") {
      return <Navigate to={`/dashboard/${audience}`} replace />;
    }

    return (
      <NetworkPortalLayout
        {...sharedProps}
        audience="staff-administratif"
        roleTitle="Staff administratif"
        activePage={networkSectionMap[section || "dashboard"] || "dashboard"}
      />
    );
  }

  if (audience === "laureat" || audience === "admin") {
    if (user.role !== "admin_scolarite") {
      return <Navigate to="/welcome" replace />;
    }

    if (section === "publications" || section === "groupes") {
      return <Navigate to={`/dashboard/${audience}`} replace />;
    }

    if (subsection === "nouveau" && section) {
      return <Navigate to={`/dashboard/${audience}/${section}`} replace />;
    }

    return (
      <NetworkPortalLayout
        {...sharedProps}
        audience="laureat"
        roleTitle="Laureat"
        activePage={networkSectionMap[section || "dashboard"] || "dashboard"}
      />
    );
  }

  if (audience === "etudiant") {
    if (user.role !== "student") {
      return <Navigate to="/welcome" replace />;
    }

    if (section === "publications") {
      return <Navigate to="/dashboard/etudiant" replace />;
    }

    const activePage = studentSectionMap[section || "dashboard"] || "dashboard";
    const apiDrivenStudentPages = new Set([
      "dashboard",
      "emploi-du-temps",
      "notes",
      "absences",
      "cours",
      "messages",
      "paiements",
      "demandes",
      "profil",
      "annonces",
      "objets-perdus",
      "sondages",
      "stages-emplois",
      "covoiturage",
      "actualites",
      "evenements",
      "groupes",
    ]);

    if (apiDrivenStudentPages.has(activePage)) {
      return <StudentPortalLayout {...sharedProps} activePage={activePage} />;
    }

    return <StudentComplete {...sharedProps} activePage={activePage} />;
  }

  if (audience === "enseignant") {
    if (user.role !== "teacher") {
      return <Navigate to="/welcome" replace />;
    }

    if (section === "publications" || section === "groupes") {
      return <Navigate to="/dashboard/enseignant" replace />;
    }

    const activePage = teacherSectionMap[section || "dashboard"] || "dashboard";
    const teacherPages = new Set([
      "dashboard",
      "emploi-du-temps",
      "modules",
      "notes-evaluations",
      "feuille-appel",
      "depot-cours",
      "actualites",
      "evenements",
      "annonces",
      "objets-perdus",
      "sondages",
      "covoiturage",
      "messages",
      "profil",
    ]);

    if (teacherPages.has(activePage)) {
      return <TeacherPortalLayout {...sharedProps} activePage={activePage} />;
    }

    return <Navigate to="/dashboard/enseignant" replace />;
  }

  return <Navigate to="/welcome" replace />;
}
