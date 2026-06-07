export const rolePortals = [
  {
    slug: "etudiant",
    key: "student",
    authRoles: ["student"],
    title: "Etudiant",
    audience: "Utilisateur principal des interfaces web et mobile.",
    roleSummary: "Gerer son cursus academique et sa vie universitaire au quotidien.",
    accent: "green",
    intro:
      "L'etudiant accede a un espace personnel pour suivre son parcours, ses cours, ses documents et toutes ses interactions avec l'universite.",
    quickLinks: [
      { label: "Connexion", href: "/login/etudiant" },
      { label: "Inscription", href: "/register" },
      { label: "Mon espace", href: "/espace/etudiant" },
    ],
    features: [
      {
        slug: "notes",
        title: "Notes & resultats",
        summary: "Consulter les notes, moyennes, credits et mentions du semestre.",
        pageTitle: "Notes & resultats",
        description:
          "Cette page regroupe les notes par matiere, la moyenne generale, les credits obtenus et le suivi academique detaille.",
        modules: ["Moyenne generale", "Tableau des matieres", "Mentions", "Credits obtenus"],
        api: ["/api/v1/grades", "/api/v1/students/dashboard"],
      },
      {
        slug: "emploi-du-temps",
        title: "Emploi du temps",
        summary: "Voir les cours, TD et TP de la semaine avec salles et horaires.",
        pageTitle: "Emploi du temps",
        description:
          "Cette page affiche l'emploi du temps hebdomadaire avec le detail des seances, des types de cours et des salles.",
        modules: ["Vue semaine", "Cours", "TD", "TP"],
        api: ["/api/v1/timetable", "/api/v1/students/dashboard"],
      },
      {
        slug: "absences",
        title: "Absences",
        summary: "Suivre les absences, les justificatifs et les alertes du semestre.",
        pageTitle: "Suivi des absences",
        description:
          "Cette page centralise l'historique des absences, le statut des justificatifs et les alertes pedagogiques.",
        modules: ["Historique", "Justificatifs", "Statuts", "Alertes"],
        api: ["/api/v1/absences", "/api/v1/requests"],
      },
      {
        slug: "objets-perdus",
        title: "Objets perdus",
        summary: "Signaler un objet perdu ou retrouver un objet trouve sur le campus.",
        pageTitle: "Objets perdus & trouves",
        description:
          "Cette page affiche les annonces d'objets perdus et trouves avec contact, lieu et date de signalement.",
        modules: ["Liste des objets", "Filtres", "Signalement", "Contact"],
        api: ["/api/v1/lost-found"],
      },
      {
        slug: "paiements",
        title: "Paiements",
        summary: "Consulter l'historique des paiements, les echeances et les recus.",
        pageTitle: "Paiements & recus",
        description:
          "Cette page affiche l'etat financier de l'etudiant, les paiements effectues, ceux en attente et les recus.",
        modules: ["Historique", "Montants", "Statuts", "Recus"],
        api: ["/api/v1/payments"],
      },
      {
        slug: "messagerie",
        title: "Messagerie",
        summary: "Communiquer avec l'universite et les autres etudiants depuis un chat integre.",
        pageTitle: "Messagerie",
        description:
          "Cette page propose une liste de conversations, un fil de discussion et une zone de composition directe.",
        modules: ["Conversations", "Messages", "Recherche", "Chat"],
        api: ["/api/v1/messages", "/api/v1/notifications"],
      },
      {
        slug: "transport",
        title: "Transport",
        summary: "Trouver un trajet de covoiturage vers le campus et contacter le conducteur.",
        pageTitle: "Transport - covoiturage",
        description:
          "Cette page affiche les trajets proposes par les etudiants avec prix, horaire, vehicule et places disponibles.",
        modules: ["Trajets", "Conducteurs", "Prix", "Contact"],
        api: ["/api/v1/transport"],
      },
      {
        slug: "profil",
        title: "Mon profil",
        summary: "Mettre a jour les informations personnelles et consulter le dossier etudiant.",
        pageTitle: "Mon profil",
        description:
          "Cette page regroupe les informations personnelles, la filiere, le niveau et les reglages de securite du compte.",
        modules: ["Infos personnelles", "Coordonnees", "Filiere", "Securite"],
        api: ["/api/v1/students/profile"],
      },
    ],
  },
  {
    slug: "enseignant",
    key: "teacher",
    authRoles: ["teacher"],
    title: "Enseignant",
    audience: "Profil dedie au suivi pedagogique des groupes et des cours.",
    roleSummary: "Assurer la gestion administrative de ses cours et la communication avec ses groupes.",
    accent: "gold",
    intro:
      "L'enseignant utilise la plateforme pour preparer ses cours, faire l'appel, diffuser les supports et saisir les evaluations.",
    quickLinks: [
      { label: "Connexion", href: "/login/enseignant" },
      { label: "Mon espace", href: "/espace/enseignant" },
    ],
    features: [
      {
        slug: "appel",
        title: "Appel en classe",
        summary: "Faire l'appel depuis le web ou la PWA pendant la seance.",
        pageTitle: "Page Appel enseignant",
        description:
          "Cette page donne acces a la liste des etudiants, a la saisie presence/absence et a la synchronisation immediate des donnees.",
        modules: ["Liste de classe", "Saisie rapide", "Justificatifs", "Historique des seances"],
        api: ["/api/v1/absences", "/api/v1/teachers/dashboard"],
      },
      {
        slug: "saisie-notes",
        title: "Saisie et import des notes",
        summary: "Entrer les notes manuellement ou les importer par lot.",
        pageTitle: "Page Saisie des notes",
        description:
          "Cette page permet de saisir les notes des controles, des examens et d'importer les resultats depuis un fichier.",
        modules: ["Formulaire de notes", "Import CSV/Excel", "Validation", "Publication"],
        api: ["/api/v1/grades", "/api/v1/teachers/dashboard"],
      },
      {
        slug: "supports-cours",
        title: "Depot des supports de cours",
        summary: "Partager les documents pedagogiques avec les etudiants.",
        pageTitle: "Page Depot de supports",
        description:
          "Cette page gere l'upload de fichiers, la classification par module et la diffusion aux promotions concernees.",
        modules: ["Depot fichiers", "Affectation module", "Versionning", "Visibilite etudiants"],
        api: ["/api/v1/resources"],
      },
      {
        slug: "planning-personnel",
        title: "Emploi du temps personnel",
        summary: "Consulter son planning d'enseignement et ses prochaines seances.",
        pageTitle: "Page Planning enseignant",
        description:
          "Cette page affiche les cours de l'enseignant, les salles, les groupes et les changements d'affectation.",
        modules: ["Semaine en cours", "Groupes", "Salles", "Notifications planning"],
        api: ["/api/v1/timetable", "/api/v1/teachers/dashboard"],
      },
    ],
  },
  {
    slug: "laureat",
    key: "admin_scolarite",
    authRoles: ["admin_scolarite"],
    title: "Laureat",
    audience: "Profil reseau dedie a la publication et a l'animation des contenus campus.",
    roleSummary: "Gerer uniquement la partie reseau, communication et contenu du campus.",
    accent: "green",
    intro:
      "Le laureat dispose d'un espace centre sur les actualites, evenements, annonces et interactions communautaires.",
    quickLinks: [
      { label: "Connexion", href: "/login/laureat" },
      { label: "Mon espace", href: "/espace/laureat" },
    ],
    features: [
      {
        slug: "actualites",
        title: "Actualites",
        summary: "Publier et suivre les informations campus.",
        pageTitle: "Actualites campus",
        description:
          "Cette page regroupe les contenus d'information, les visuels et les publications du reseau campus.",
        modules: ["Feed", "Publication", "Commentaires", "Reactions"],
        api: ["/api/v1/content"],
      },
      {
        slug: "evenements",
        title: "Evenements",
        summary: "Animer les evenements et temps forts du campus.",
        pageTitle: "Evenements campus",
        description:
          "Cette page centralise les evenements, leurs details, leur mise en avant et les interactions associees.",
        modules: ["Calendrier", "Cards", "Details", "Interactions"],
        api: ["/api/v1/events"],
      },
      {
        slug: "annonces",
        title: "Annonces",
        summary: "Gerer les annonces pratiques de la communaute.",
        pageTitle: "Annonces communautaires",
        description:
          "Cette page permet de publier des annonces, moderer les contenus et suivre les reactions du reseau.",
        modules: ["Publication", "Edition", "Commentaires", "Likes"],
        api: ["/api/v1/announcements"],
      },
      {
        slug: "messages",
        title: "Messages et groupes",
        summary: "Communiquer avec la communaute du campus.",
        pageTitle: "Messagerie reseau",
        description:
          "Cette page donne acces aux conversations, groupes et echanges lies a la vie reseau de l'universite.",
        modules: ["Conversations", "Groupes", "Echanges", "Notifications"],
        api: ["/api/v1/messages"],
      },
    ],
  },
  {
    slug: "staff-administratif",
    key: "super_admin",
    authRoles: ["super_admin"],
    title: "Staff Administratif",
    audience: "Profil reseau oriente contenu, actualites et animation de la communaute.",
    roleSummary: "Gerer uniquement la partie reseau, communication et contenu du campus.",
    accent: "gold",
    intro:
      "Le staff administratif utilise une interface concentree sur les contenus reseau, les actualites campus et les interactions communautaires.",
    quickLinks: [
      { label: "Connexion", href: "/login/staff-administratif" },
      { label: "Mon espace", href: "/espace/staff-administratif" },
    ],
    features: [
      {
        slug: "actualites",
        title: "Actualites",
        summary: "Superviser les publications et contenus d'information.",
        pageTitle: "Actualites campus",
        description:
          "Cette page regroupe les actualites, publications et mises en avant visibles par la communaute du campus.",
        modules: ["Feed", "Publication", "Commentaires", "Reactions"],
        api: ["/api/v1/content"],
      },
      {
        slug: "evenements",
        title: "Evenements",
        summary: "Piloter les evenements et activites du campus.",
        pageTitle: "Evenements campus",
        description:
          "Cette page centralise les evenements, leur visibilite et les interactions communautaires associees.",
        modules: ["Calendrier", "Cards", "Details", "Interactions"],
        api: ["/api/v1/events"],
      },
      {
        slug: "annonces",
        title: "Annonces",
        summary: "Gerer les annonces et informations utiles du reseau.",
        pageTitle: "Annonces communautaires",
        description:
          "Cette page permet de publier, moderer et suivre les annonces dans l'espace reseau.",
        modules: ["Publication", "Edition", "Commentaires", "Likes"],
        api: ["/api/v1/announcements"],
      },
      {
        slug: "messages",
        title: "Messages et groupes",
        summary: "Coordonner la communication reseau du campus.",
        pageTitle: "Messagerie reseau",
        description:
          "Cette page donne acces aux conversations, groupes et echanges lies a la communication campus.",
        modules: ["Conversations", "Groupes", "Echanges", "Notifications"],
        api: ["/api/v1/messages"],
      },
    ],
  },
];

export function findRolePortal(slug) {
  return rolePortals.find((role) => role.slug === slug) || null;
}

export function findRolePortalByAuthRole(roleCode) {
  return rolePortals.find((role) => role.authRoles?.includes(roleCode)) || null;
}

export function findFeature(roleSlug, featureSlug) {
  const role = findRolePortal(roleSlug);
  if (!role) {
    return null;
  }

  const feature = role.features.find((item) => item.slug === featureSlug);
  return feature ? { role, feature } : null;
}
