export const annonces = [
  {
    id: "annonce-logement-1",
    category: "logement",
    city: "Fes",
    title: "Cherche colocation pres du campus",
    description:
      "Etudiant en 2eme annee cherche colocation a proximite de l'UPM pour le prochain semestre.",
    price: "950 MAD",
    likes: 0,
    comments: 0,
  },
  {
    id: "annonce-oeuvre-1",
    category: "oeuvre",
    city: "Fes",
    title: "Tableau de moucharabieh fait main",
    description:
      "Realisation personnelle en bois de cedre, dimensions 60x40 cm. Motifs geometriques traditionnels.",
    price: "800 MAD",
    likes: 0,
    comments: 0,
  },
  {
    id: "annonce-materiel-1",
    category: "materiel",
    city: "Fes",
    title: "Materiel de zellige - lot complet",
    description:
      "Vends lot de materiel de zellige : ciseaux, maillet, carreaux varies. Achete il y a 6 mois.",
    price: "300 MAD",
    likes: 0,
    comments: 0,
  },
];

export const offres = [
  {
    id: "offre-covoit-1",
    route: "Fes -> Ifrane apres-midi",
    description: "Je rentre a Ifrane chaque jeudi apres 16h. Place disponible regulierement.",
    price: "40 MAD",
    likes: 0,
    comments: 0,
  },
  {
    id: "offre-covoit-2",
    route: "Fes -> Casablanca dimanche",
    description: "Depart dimanche a 7h. Trajet via autoroute. Participation aux frais.",
    price: "100 MAD",
    likes: 0,
    comments: 0,
  },
  {
    id: "offre-covoit-3",
    route: "Fes -> Meknes samedi matin",
    description: "Je passe par Meknes le samedi matin vers 9h. 2 places disponibles.",
    price: "30 MAD",
    likes: 0,
    comments: 0,
  },
];

export const filieres = ["Informatique", "Gestion", "Architecture", "Design", "Ingenierie"];

export const cities = ["Fes", "Marrakech", "Rabat", "Casablanca", "Agadir"];

export const polls = [
  {
    title: "Format prefere pour les cours magistraux",
    description: "Donnez votre avis sur l'organisation des cours theoriques.",
    votes: 45,
    options: ["Presentiel uniquement", "Hybride (presentiel + en ligne)", "Enregistrements disponibles en replay"],
  },
  {
    title: "Sortie culturelle - destination ?",
    description: "La prochaine sortie pedagogique est prevue pour mai. Ou souhaitez-vous aller ?",
    votes: 31,
    options: ["Musee des Arts et Metiers - Rabat", "Medina de Marrakech", "Poteries de Safi"],
  },
];

export const conversations = [
  { id: "ihab", name: "IHAB OULDOUADDA", preview: "Message vocal", date: "14/4", type: "audio" },
  { id: "mokhtar", name: "MOKHTAR CHOUGRANI", preview: "Rentree academique 2024-2025", date: "11/4", type: "file" },
  { id: "labal-1", name: "LABAL SALMA", preview: "Rentree academique 2024-2025", date: "11/4", type: "file" },
  { id: "labal-2", name: "LABAL SALMA", preview: "No", date: "11/4", type: "text" },
];

export const chatMessages = [
  { type: "sent", contentType: "audio", time: "00:18", duration: "00:10" },
  { type: "received", contentType: "audio", time: "00:19", duration: "00:05" },
  { type: "sent", contentType: "deleted", text: "Message supprime", time: "01:29" },
  { type: "sent", contentType: "location", text: "Localisation partagee", time: "01:30" },
  { type: "received", contentType: "video", text: "Video non disponible", time: "01:31" },
];

export const directoryStudents = [
  { name: "Yasmine Benali", code: "AAT-2024-001", level: "L3", status: "En attente", type: "pending" },
  { name: "IHAB OULDOUADDA", code: "AAT-2024-014", level: "L3", status: "En attente", type: "pending" },
  { name: "LABAL SALMA", code: "AAT-2024-021", level: "L3", status: "Ami", type: "friend" },
];

export const profileSections = [
  { title: "Bio", rows: [{ label: "Bio", value: "Passionnee par l'innovation, le design et la vie etudiante." }] },
  {
    title: "Informations",
    rows: [
      { label: "Prenom", value: "AYA" },
      { label: "Nom", value: "LAMTAIB" },
      { label: "Filiere", value: "Informatique" },
      { label: "Matricule", value: "UPM-2026-041" },
    ],
  },
  {
    title: "Contact",
    rows: [
      { label: "Telephone", value: "+212 6 00 00 00 00" },
      { label: "Ville", value: "Marrakech" },
      { label: "Email", value: "lamtaibaya60@gmail.com" },
    ],
  },
];

export const homeCards = [
  { title: "Actualites", subtitle: "Infos campus", color: "gold", href: "/news", icon: "N" },
  { title: "Evenements", subtitle: "Calendrier", color: "rose", href: "/events", icon: "C" },
  { title: "Sondages", subtitle: "Votes en cours", color: "green", href: "/community/sondages", icon: "S" },
  { title: "Communaute", subtitle: "Messages & groupes", color: "blue", href: "/community/messages", icon: "G" },
];

export const featuredNow = {
  title: "Journee Portes Ouvertes UPM 2026",
  caption: "Visites du campus, rencontres et ateliers",
  date: "26 AVR",
};

export const newsItems = [
  {
    title: "Rentree academique 2026-2027",
    date: "Publie le 12/04/2026",
    excerpt: "L'Universite Privee de Marrakech accueille les nouveaux etudiants avec un programme d'integration renforce.",
  },
  {
    title: "Nouveau laboratoire innovation & data",
    date: "Publie le 09/04/2026",
    excerpt: "UPM ouvre un espace dedie a l'intelligence artificielle appliquee, au prototypage et a l'analyse de donnees.",
  },
  {
    title: "Bourses d'excellence ouvertes",
    date: "Publie le 04/04/2026",
    excerpt: "Les candidatures pour les bourses d'excellence sont ouvertes pour les futurs etudiants et les reinscriptions.",
  },
];

export const eventItems = [
  {
    title: "Forum Entreprises & Carriere",
    dateBadge: "28 AVR",
    timeBadge: "10:00",
    excerpt: "Rencontres recruteurs, stages et opportunites d'insertion professionnelle sur le campus.",
    cta: "S'inscrire",
  },
  {
    title: "Masterclass Design & Architecture",
    dateBadge: "02 MAI",
    timeBadge: "14:30",
    excerpt: "Session animee par des professionnels autour du design d'espaces et de l'innovation visuelle.",
    cta: "Voir details",
  },
  {
    title: "Hackathon UPM Connect",
    dateBadge: "10 MAI",
    timeBadge: "09:00",
    excerpt: "48 heures pour imaginer des services numeriques au service de la vie etudiante.",
    cta: "S'inscrire",
  },
];

export const notificationItems = [
  { type: "Alerte", text: "Changement de salle pour le cours de Developpement Web", unread: true, time: "Aujourd'hui" },
  { type: "Message", text: "Nouveau message recu dans la conversation de votre groupe", unread: true, time: "Il y a 1 h" },
  { type: "Sondage", text: "Un nouveau sondage sur le format des cours est disponible", unread: false, time: "Hier" },
  { type: "Paiement", text: "Votre recu de paiement du semestre 2 est pret", unread: false, time: "12/04/2026" },
];

export const calendarDays = [
  ["", "", "", "", 1, 2, 3],
  [4, 5, 6, 7, 8, 9, 10],
  [11, 12, 13, 14, 15, 16, 17],
  [18, 19, 20, 21, 22, 23, 24],
  [25, 26, 27, 28, 29, 30, 31],
];

export const dayEvents = [
  { title: "Cours UI/UX", time: "09:00 - 10:30", tone: "green" },
  { title: "Reunion projet tutoré", time: "14:00 - 15:00", tone: "gold" },
  { title: "Atelier vie associative", time: "16:00 - 17:30", tone: "green" },
];

export const settingsGroups = [
  {
    title: "Preferences",
    items: [
      { label: "Notifications", type: "toggle", value: true },
      { label: "Mode sombre", type: "toggle", value: false },
      { label: "Langue", type: "chevron" },
    ],
  },
  {
    title: "Confidentialite",
    items: [
      { label: "Confidentialite", type: "chevron" },
      { label: "Securite du compte", type: "chevron" },
      { label: "Appareils connectes", type: "chevron" },
    ],
  },
];
