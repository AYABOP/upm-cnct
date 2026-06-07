export const studentPortalNav = [
  { slug: "dashboard", title: "Tableau de bord", short: "TB" },
  { slug: "notes", title: "Notes & Resultats", short: "NR" },
  { slug: "emploi-du-temps", title: "Emploi du temps", short: "ED" },
  { slug: "absences", title: "Absences", short: "AB" },
  { slug: "objets-perdus", title: "Objets perdus", short: "OP" },
  { slug: "messagerie", title: "Messagerie", short: "MS" },
  { slug: "paiements", title: "Paiements", short: "PA" },
  { slug: "transport", title: "Transport", short: "TR" },
  { slug: "profil", title: "Mon Profil", short: "PR" },
];

export const studentPortalPageMeta = {
  dashboard: {
    title: "Tableau de bord",
    subtitle: "Vue d'ensemble de votre semestre",
  },
  notes: {
    title: "Notes & Resultats",
    subtitle: "Semestre 2 - 2025/2026",
  },
  "emploi-du-temps": {
    title: "Emploi du temps",
    subtitle: "Semaine courante - Semestre 2 / 2025-2026",
  },
  absences: {
    title: "Suivi des Absences",
    subtitle: "Semestre 2 - 2025/2026",
  },
  "objets-perdus": {
    title: "Objets Perdus & Trouves",
    subtitle: "Signalez ou retrouvez un objet sur le campus",
  },
  messagerie: {
    title: "Messagerie",
    subtitle: "Echanges recents avec vos contacts",
  },
  paiements: {
    title: "Paiements & Recus",
    subtitle: "Historique de vos paiements universitaires",
  },
  transport: {
    title: "Transport - Covoiturage",
    subtitle: "Trouvez un trajet vers le campus ou proposez le votre",
  },
  profil: {
    title: "Mon Profil",
    subtitle: "Informations personnelles et securite",
  },
};

export const studentDashboardStats = [
  { label: "Moyenne Generale", value: "13.94/20", note: "", tone: "blue", icon: "MG" },
  { label: "Absences", value: "6", note: "seances", tone: "orange", icon: "AB" },
  { label: "Non justifiees", value: "2", note: "absences", tone: "rose", icon: "NJ" },
  { label: "Paiements en attente", value: "1", note: "facture(s)", tone: "green", icon: "PA" },
];

export const studentLatestGrades = [
  { subject: "Algorithmique Avancee", teacher: "Dr. Karim Meziane", grade: "14/20", mention: "Bien", tone: "green" },
  { subject: "Reseaux & Protocoles", teacher: "Pr. Fatima Oukaci", grade: "12/20", mention: "Assez Bien", tone: "blue" },
  { subject: "Base de Donnees Avancees", teacher: "Dr. Youcef Hamdi", grade: "15.8/20", mention: "Tres Bien", tone: "green" },
];

export const studentLatestAbsences = [
  { subject: "Algorithmique Avancee", date: "2026-03-10 - Cours", status: "Justifiee", tone: "green" },
  { subject: "Reseaux & Protocoles", date: "2026-03-15 - TP", status: "Non justifiee", tone: "red" },
  { subject: "Genie Logiciel", date: "2026-03-22 - TD", status: "Justifiee", tone: "green" },
];

export const studentGradeStats = [
  { label: "Moyenne Generale", value: "13.94", caption: "/20 - Bien", tone: "primary" },
  { label: "Matieres validees", value: "7", caption: "sur 7 matieres", tone: "success" },
  { label: "Credits obtenus", value: "20", caption: "sur 20 credits", tone: "blue" },
];

export const studentGradeRows = [
  { subject: "Algorithmique Avancee", teacher: "Dr. Karim Meziane", coef: 4, td: 14.5, tp: 15, exam: 13.5, average: 14, mention: "Bien", tone: "green" },
  { subject: "Reseaux & Protocoles", teacher: "Pr. Fatima Oukaci", coef: 3, td: 12, tp: 13.5, exam: 11, average: 12, mention: "Assez Bien", tone: "blue" },
  { subject: "Base de Donnees Avancees", teacher: "Dr. Youcef Hamdi", coef: 4, td: 16, tp: 17.5, exam: 15, average: 15.8, mention: "Tres Bien", tone: "green" },
  { subject: "Intelligence Artificielle", teacher: "Pr. Nadia Bensalem", coef: 3, td: 13, tp: 14, exam: 12.5, average: 13.1, mention: "Assez Bien", tone: "blue" },
];

export const studentTimetableLegend = [
  { label: "Cours", tone: "blue" },
  { label: "TD", tone: "green" },
  { label: "TP", tone: "orange" },
];

export const studentTimetableDays = [
  {
    day: "Dimanche",
    sessions: [
      { title: "Algorithmique Avancee", teacher: "Dr. Meziane", time: "08:00 - 09:30", room: "Amphi A", type: "Cours", tone: "blue" },
      { title: "Base de Donnees Avancees", teacher: "Dr. Hamdi", time: "10:00 - 11:30", room: "Salle 204", type: "TD", tone: "green" },
      { title: "Genie Logiciel", teacher: "Dr. Temcani", time: "14:00 - 15:30", room: "Labo Info 3", type: "TP", tone: "orange" },
    ],
  },
  {
    day: "Lundi",
    sessions: [
      { title: "Reseaux & Protocoles", teacher: "Pr. Oukaci", time: "08:00 - 09:30", room: "Amphi B", type: "Cours", tone: "blue" },
      { title: "Intelligence Artificielle", teacher: "Pr. Bensalem", time: "10:00 - 11:30", room: "Salle 310", type: "TD", tone: "green" },
      { title: "Securite Informatique", teacher: "Dr. Cherif", time: "13:00 - 14:30", room: "Labo Reseau", type: "TP", tone: "orange" },
    ],
  },
  {
    day: "Mardi",
    sessions: [
      { title: "Intelligence Artificielle", teacher: "Pr. Bensalem", time: "08:00 - 09:30", room: "Amphi A", type: "Cours", tone: "blue" },
      { title: "Algorithmique Avancee", teacher: "Dr. Meziane", time: "10:00 - 11:30", room: "Labo Info 1", type: "TP", tone: "orange" },
      { title: "Anglais Technique", teacher: "Mme. Boudiaf", time: "14:00 - 15:30", room: "Salle 105", type: "TD", tone: "green" },
    ],
  },
  {
    day: "Mercredi",
    sessions: [
      { title: "Genie Logiciel", teacher: "Dr. Temcani", time: "08:30 - 10:00", room: "Amphi C", type: "Cours", tone: "blue" },
      { title: "Projet Tutoré", teacher: "Pr. Naceri", time: "10:30 - 12:00", room: "Salle Projet", type: "TD", tone: "green" },
    ],
  },
  {
    day: "Jeudi",
    sessions: [
      { title: "Base de Donnees", teacher: "Dr. Hamdi", time: "09:00 - 10:30", room: "Salle 205", type: "Cours", tone: "blue" },
      { title: "Developpement Web", teacher: "Mme. Khellaf", time: "11:00 - 12:30", room: "Labo Web", type: "TP", tone: "orange" },
    ],
  },
];

export const studentAbsenceStats = [
  { label: "Total absences", value: "6", tone: "blue" },
  { label: "Justifiees", value: "3", tone: "green" },
  { label: "Non justifiees", value: "2", tone: "red" },
  { label: "En attente", value: "1", tone: "gold" },
];

export const studentAbsenceRows = [
  { date: "2026-03-10", subject: "Algorithmique Avancee", type: "Cours", status: "Justifiee", reason: "Certificat medical", tone: "green" },
  { date: "2026-03-15", subject: "Reseaux & Protocoles", type: "TP", status: "Non justifiee", reason: "-", tone: "red" },
  { date: "2026-03-22", subject: "Genie Logiciel", type: "TD", status: "Justifiee", reason: "Convocation administrative", tone: "green" },
  { date: "2026-04-04", subject: "Intelligence Artificielle", type: "Cours", status: "En attente", reason: "Document en verification", tone: "gold" },
];

export const studentLostItems = [
  {
    title: "Sac a dos noir Nike",
    status: "Perdu",
    description: "Sac a dos noir avec logo Nike, contient des livres et un chargeur.",
    location: "Bibliotheque centrale",
    date: "2026-04-20",
    email: "amira.benali@upm.dz",
    tone: "red",
    visual: "Sac",
  },
  {
    title: "Calculatrice scientifique Casio",
    status: "Trouve",
    description: "Casio FX-991ES Plus, gravee avec les initiales K.M.",
    location: "Amphi B - Bloc Sciences",
    date: "2026-04-18",
    email: "karim.m@upm.dz",
    tone: "green",
    visual: "Calc",
  },
  {
    title: "Cle USB Kingston 32GB",
    status: "Perdu",
    description: "Cle USB rouge Kingston 32GB, etiquette avec nom a moitie efface.",
    location: "Salle informatique 3",
    date: "2026-04-15",
    email: "sara.k@upm.dz",
    tone: "red",
    visual: "USB",
  },
  {
    title: "Lunettes de vue monture doree",
    status: "Trouve",
    description: "Lunettes de vue avec monture doree fine, verres ronds.",
    location: "Cafeteria principale",
    date: "2026-04-12",
    email: "admin.perdu@upm.dz",
    tone: "green",
    visual: "Vue",
  },
];

export const studentConversations = [
  { name: "Yacine Khelifi", preview: "T'as fini le TP de reseau ?", time: "10:32", count: 2, online: true },
  { name: "Lina Bouzid", preview: "Regarde ce que j'ai trouve", time: "09:15", count: 0, online: false },
  { name: "Groupe - Master Info", preview: "Reunion demain a 14h en salle 204", time: "Hier", count: 5, online: false },
  { name: "Omar Hadj", preview: "Merci pour les notes !", time: "Lundi", count: 0, online: false },
];

export const studentChatMessages = [
  { type: "received", text: "Salut Amira ! Tu vas bien ?", time: "10:20" },
  { type: "sent", text: "Oui ca va ! Et toi ?", time: "10:22" },
  { type: "received", text: "Bien merci. T'as fini le TP de reseau ?", time: "10:32" },
];

export const studentPaymentStats = [
  { label: "Total paye", value: "35 200 DA", tone: "primary" },
  { label: "En attente", value: "800 DA", tone: "gold" },
  { label: "Transactions", value: "6", tone: "blue" },
];

export const studentPaymentRows = [
  { reference: "PAY-2026-001", label: "Frais de scolarite - Semestre 1", method: "Virement bancaire", date: "2025-09-15", amount: "15 000 DA", status: "Paye" },
  { reference: "PAY-2026-002", label: "Frais de scolarite - Semestre 2", method: "CCP", date: "2026-02-10", amount: "15 000 DA", status: "Paye" },
  { reference: "PAY-2026-003", label: "Frais d'inscription annuelle", method: "Especes", date: "2025-09-01", amount: "3 500 DA", status: "Paye" },
  { reference: "PAY-2026-004", label: "Assurance etudiante", method: "Especes", date: "2025-09-01", amount: "1 200 DA", status: "Paye" },
  { reference: "PAY-2026-005", label: "Frais de bibliotheque", method: "Carte", date: "2026-04-20", amount: "500 DA", status: "En attente" },
];

export const studentRides = [
  {
    driver: "Mehdi Larbi",
    rating: "4.8 / 5",
    seats: "3 places",
    from: "Bab Ezzouar",
    to: "Universite UPM - Campus Principal",
    time: "07:30",
    date: "2026-04-25",
    car: "Renault Clio - Blanc",
    price: "150 DA",
  },
  {
    driver: "Sonia Ait Ahmed",
    rating: "4.6 / 5",
    seats: "2 places",
    from: "Kouba",
    to: "Universite UPM - Campus Principal",
    time: "07:45",
    date: "2026-04-25",
    car: "Peugeot 208 - Gris",
    price: "120 DA",
  },
  {
    driver: "Amine Bouazza",
    rating: "4.9 / 5",
    seats: "4 places",
    from: "El Harrach",
    to: "Universite UPM - Campus Principal",
    time: "08:00",
    date: "2026-04-25",
    car: "Hyundai i10 - Bleu",
    price: "100 DA",
  },
  {
    driver: "Rania Meziane",
    rating: "4.7 / 5",
    seats: "1 place",
    from: "Alger Centre",
    to: "Universite UPM - Campus Principal",
    time: "07:20",
    date: "2026-04-25",
    car: "Seat Ibiza - Noir",
    price: "160 DA",
  },
];

export const studentProfileFields = [
  { label: "Prenom", value: "Amira" },
  { label: "Nom", value: "Benali" },
  { label: "Adresse e-mail", value: "amira.benali@upm.dz" },
  { label: "Telephone", value: "0555 87 43 21" },
  { label: "Date de naissance", value: "14/06/2001" },
  { label: "Filiere", value: "Genie Informatique" },
  { label: "Niveau", value: "Master 1" },
  { label: "Adresse", value: "12 Rue des Jasmins, Alger" },
];
