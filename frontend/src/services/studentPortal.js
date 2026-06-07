import { api } from "./api";
import { getSharedStudentNotifications, getSharedStudentRequests } from "./sharedRequestNotifications";
import {
  getSharedStudentAbsences,
  getSharedStudentGrades,
  getSharedStudentResources,
} from "./sharedAcademicData";

function unwrapResponse(response) {
  return response?.data ?? null;
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function getField(record, fieldName) {
  if (!record || typeof record !== "object") {
    return null;
  }

  if (fieldName in record) {
    return record[fieldName];
  }

  if (record.attributes && fieldName in record.attributes) {
    return record.attributes[fieldName];
  }

  return null;
}

function getName(record, fallback = "Non renseigne") {
  if (!record) {
    return fallback;
  }

  return (
    getField(record, "intitule") ||
    getField(record, "nom") ||
    getField(record, "titre") ||
    getField(record, "label") ||
    getField(record, "username") ||
    fallback
  );
}

function getUserFullName(record, fallback = "Utilisateur") {
  if (!record) {
    return fallback;
  }

  const firstName = getField(record, "firstName") || "";
  const lastName = getField(record, "lastName") || "";
  const fullName = `${firstName} ${lastName}`.trim();

  return fullName || getField(record, "username") || fallback;
}

function formatDate(value, options = {}) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("fr-FR", options).format(date);
}

function formatDateTimeRange(startValue, endValue) {
  if (!startValue || !endValue) {
    return "-";
  }

  const start = new Date(startValue);
  const end = new Date(endValue);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return "-";
  }

  const timeFormatter = new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${timeFormatter.format(start)} - ${timeFormatter.format(end)}`;
}

function getMention(value) {
  const numeric = Number(value);

  if (Number.isNaN(numeric)) {
    return "Sans mention";
  }

  if (numeric >= 16) {
    return "Tres Bien";
  }

  if (numeric >= 14) {
    return "Bien";
  }

  if (numeric >= 12) {
    return "Assez Bien";
  }

  if (numeric >= 10) {
    return "Passable";
  }

  return "Insuffisant";
}

function getToneFromGrade(value) {
  const numeric = Number(value);

  if (Number.isNaN(numeric)) {
    return "blue";
  }

  return numeric >= 14 ? "green" : numeric >= 10 ? "blue" : "red";
}

function getToneFromStatus(status) {
  const normalized = String(status || "").toLowerCase();

  if (normalized.includes("just")) {
    return "green";
  }

  if (normalized.includes("attente")) {
    return "gold";
  }

  if (normalized.includes("paid") || normalized.includes("pay")) {
    return "green";
  }

  if (normalized.includes("non")) {
    return "red";
  }

  return "blue";
}

function createIsoDateWithTime(baseDate, hours, minutes) {
  const date = new Date(baseDate);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

function createSampleTimetable() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const distanceToMonday = dayOfWeek === 0 ? 1 : 1 - dayOfWeek;
  const monday = new Date(today);
  monday.setHours(8, 0, 0, 0);
  monday.setDate(today.getDate() + distanceToMonday);

  const tuesday = new Date(monday);
  tuesday.setDate(monday.getDate() + 1);

  const wednesday = new Date(monday);
  wednesday.setDate(monday.getDate() + 2);

  return [
    {
      titre: "Analyse mathematique",
      description: "Cours magistral",
      statut: "Cours",
      dateDebut: createIsoDateWithTime(monday, 8, 30),
      dateFin: createIsoDateWithTime(monday, 10, 0),
      enseignant: { firstName: "Nadia", lastName: "Benali" },
      salle: { intitule: "Salle B12" },
    },
    {
      titre: "Algorithmique",
      description: "TD structures de donnees",
      statut: "TD",
      dateDebut: createIsoDateWithTime(monday, 10, 15),
      dateFin: createIsoDateWithTime(monday, 11, 45),
      enseignant: { firstName: "Mehdi", lastName: "Alaoui" },
      salle: { intitule: "Laboratoire Info 2" },
    },
    {
      titre: "Bases de donnees",
      description: "TP modelisation et requetes",
      statut: "TP",
      dateDebut: createIsoDateWithTime(tuesday, 9, 0),
      dateFin: createIsoDateWithTime(tuesday, 11, 0),
      enseignant: { firstName: "Salma", lastName: "El Idrissi" },
      salle: { intitule: "Salle Multimedia 1" },
    },
    {
      titre: "Communication professionnelle",
      description: "Cours expression orale",
      statut: "Cours",
      dateDebut: createIsoDateWithTime(wednesday, 13, 30),
      dateFin: createIsoDateWithTime(wednesday, 15, 0),
      enseignant: { firstName: "Youssef", lastName: "Karimi" },
      salle: { intitule: "Amphi A" },
    },
  ];
}

function groupTimetableByDay(timetable) {
  const formatter = new Intl.DateTimeFormat("fr-FR", { weekday: "long" });
  const grouped = new Map();

  timetable.forEach((session) => {
    const dateDebut = getField(session, "dateDebut");
    const dayKey = dateDebut ? formatter.format(new Date(dateDebut)) : "Autres";
    const current = grouped.get(dayKey) || [];
    current.push(session);
    grouped.set(dayKey, current);
  });

  return Array.from(grouped.entries()).map(([day, sessions]) => ({
    day: day.charAt(0).toUpperCase() + day.slice(1),
    sessions: sessions.map((item) => {
      const module = getField(item, "module");
      const teacher = getField(item, "enseignant");
      const room = getField(item, "salle");
      const title = getField(item, "titre") || getName(module, "Seance");
      const description = (getField(item, "description") || "").toLowerCase();
      const sessionType =
        description.includes("tp") ? "TP" : description.includes("td") ? "TD" : getField(item, "statut") || "Cours";
      const tone = sessionType.toLowerCase().includes("tp")
        ? "orange"
        : sessionType.toLowerCase().includes("td")
          ? "green"
          : "blue";

      return {
        title,
        teacher: getUserFullName(teacher, "Enseignant"),
        time: formatDateTimeRange(getField(item, "dateDebut"), getField(item, "dateFin")),
        room: getName(room, "Salle non renseignee"),
        type: sessionType,
        tone,
      };
    }),
  }));
}

function normalizeGrades(items) {
  return asArray(items).map((item) => {
    const module = getField(item, "module");
    const gradeValue = Number(getField(item, "valeur") || 0);
    const coefficient = Number(getField(item, "coefficient") || getField(module, "coefficient") || 0);

    return {
      id: item.objectId || getField(item, "objectId") || `${getName(module)}-${gradeValue}`,
      subject: getName(module, "Module"),
      teacher: getField(item, "commentaire") || getName(getField(item, "session"), "Session"),
      coef: coefficient || "-",
      td: "-",
      tp: "-",
      exam: gradeValue || "-",
      average: gradeValue || 0,
      mention: getMention(gradeValue),
      tone: getToneFromGrade(gradeValue),
    };
  });
}

function normalizeAbsences(items) {
  return asArray(items).map((item) => {
    const session = getField(item, "seance");
    const status = getField(item, "statut") || (getField(item, "justifiee") ? "Justifiee" : "Non justifiee");

    return {
      id: item.objectId || getField(item, "objectId") || `${getName(session)}-${getField(item, "createdAt")}`,
      date: formatDate(getField(session, "dateDebut") || getField(item, "createdAt")),
      subject: getField(session, "titre") || "Seance",
      type: getField(session, "statut") || "Cours",
      status,
      reason: getField(item, "motif") || getField(item, "commentaire") || "-",
      tone: getToneFromStatus(status),
      createdAt: getField(item, "createdAt"),
    };
  });
}

function normalizePayments(items) {
  return asArray(items).map((item) => {
    const due = getField(item, "echeance");
    const amount = Number(getField(item, "montant") || 0);

    return {
      reference: getField(item, "reference") || item.objectId || "-",
      label: getField(due, "libelle") || "Paiement universitaire",
      method: getField(item, "mode") || "-",
      date: formatDate(getField(item, "datePaiement")),
      amount: `${amount || 0} DA`,
      status: getField(item, "statut") || "En attente",
      receiptUrl: getField(getField(item, "recu"), "url") || "",
    };
  });
}

function normalizeMessages(items) {
  return asArray(items).map((item) => {
    const author = getField(item, "auteur");
    const conversation = getField(item, "conversation");
    const readBy = getField(item, "luPar");

    return {
      id: item.id || item.objectId || getField(item, "objectId"),
      conversationId: item.conversationId || getField(conversation, "objectId") || item.objectId,
      conversationTitle: item.conversationTitle || getName(conversation, "Conversation"),
      authorId: item.authorId || getField(author, "objectId") || item.objectId,
      authorName: item.authorName || getUserFullName(author, "Moi"),
      text: item.text || getField(item, "contenu") || "",
      type: item.type || getField(item, "type") || "text",
      readBy: item.readBy || (Array.isArray(readBy) ? readBy.map((user) => getField(user, "objectId")).filter(Boolean) : []),
      time: formatDate(item.createdAt || getField(item, "createdAt"), { hour: "2-digit", minute: "2-digit" }),
      createdAt: item.createdAt || getField(item, "createdAt"),
    };
  });
}

function normalizeNotifications(items) {
  return asArray(items).map((item) => ({
    id: item.objectId || getField(item, "objectId"),
    title: getField(item, "titre") || "Notification",
    message: getField(item, "message") || "",
    unread: !getField(item, "lu"),
    createdAt: getField(item, "dateEnvoi") || getField(item, "createdAt"),
  }));
}

function normalizeProfile(profile, authUser) {
  const firstName = getField(profile, "firstName") || authUser?.firstName || "";
  const lastName = getField(profile, "lastName") || authUser?.lastName || "";
  const classe = getField(profile, "classeNom") || getField(profile, "className") || getName(getField(profile, "classe"), "");

  return {
    firstName,
    lastName,
    email: getField(profile, "email") || authUser?.email || "",
    phone: getField(profile, "phone") || "",
    dateNaissance: formatDate(getField(profile, "dateNaissance")),
    filiere: getName(getField(profile, "filiere"), "Non renseignee"),
    niveau: getField(profile, "niveau") || "Non renseigne",
    classe: classe || "Non renseignee",
    matricule: getField(profile, "matricule") || "Non renseigne",
    address:
      getField(getField(profile, "adresse"), "ligne1") ||
      getField(getField(profile, "adresse"), "adresse1") ||
      "Non renseignee",
    promotion: getName(getField(profile, "promotion"), "Semestre 2 - 2025/2026"),
  };
}

export async function fetchStudentPortalSnapshot(token, authUser) {
  const studentIdentity = {
    id: authUser?.id || authUser?.objectId || authUser?.username,
    objectId: authUser?.objectId || authUser?.id,
    username: authUser?.username,
    email: authUser?.email,
  };
  const requests = await Promise.allSettled([
    api.get("/students/dashboard", token),
      api.get("/grades/student", token),
      api.get("/timetable/student", token),
      api.get("/absences/student", token),
    api.get("/payments", token),
    api.get("/requests/student", token),
    api.get("/messages", token),
    api.get("/notifications", token),
    api.get("/students/me", token),
  ]);

  const [dashboardRes, gradesRes, timetableRes, absencesRes, paymentsRes, requestsRes, messagesRes, notificationsRes, profileRes] =
    requests.map((result) => (result.status === "fulfilled" ? result.value : null));

  const dashboard = unwrapResponse(dashboardRes) || {};
  const grades = normalizeGrades(unwrapResponse(gradesRes));
  const timetable = asArray(unwrapResponse(timetableRes));
  const resolvedTimetable = timetable.length ? timetable : createSampleTimetable();
  const absences = normalizeAbsences(unwrapResponse(absencesRes));
  const payments = normalizePayments(unwrapResponse(paymentsRes));
  const apiRequests = asArray(unwrapResponse(requestsRes)).map((item) => ({
    id: item.id || getField(item, "objectId"),
    title: getField(item, "titre") || getField(item, "type") || "Demande",
    type: getField(item, "type") || "Demande",
    description: getField(item, "description") || "",
    status: getField(item, "statut") || "En attente",
    priority: getField(item, "priorite") || "Normale",
    date: formatDate(getField(item, "createdAt") || item.createdAt),
    createdAt: getField(item, "createdAt") || item.createdAt,
  }));
  const currentStudentId = authUser?.id || authUser?.objectId || authUser?.username;
  const localRequests = getSharedStudentRequests()
    .filter((item) => !currentStudentId || item.studentId === currentStudentId)
    .map((item) => ({
      id: item.id,
      title: item.title,
      type: item.type,
      description: item.description || "",
      status: item.status || "En attente",
      priority: item.priority || "Normale",
      documentUrl: item.documentUrl || "",
      documentName: item.documentName || "",
      refusalReason: item.refusalReason || "",
      date: formatDate(item.createdAt),
      createdAt: item.createdAt,
    }));
  const requestsList = [...localRequests, ...apiRequests].sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );
  const messages = normalizeMessages(unwrapResponse(messagesRes));
  const notifications = normalizeNotifications(unwrapResponse(notificationsRes));
  const localNotifications = getSharedStudentNotifications(currentStudentId).map((item) => ({
    id: item.id,
    title: item.title || "Notification",
    message: item.message || "",
    unread: item.unread !== false,
    createdAt: item.createdAt,
  }));
  const sharedGrades = getSharedStudentGrades(studentIdentity).map((item) => ({
    id: item.id,
    subject: item.moduleName || "Module",
    teacher: item.teacherName || "Enseignant",
    coef: "-",
    td: "-",
    tp: "-",
    exam: item.value || "-",
    average: item.value || 0,
    mention: getMention(item.value),
    tone: getToneFromGrade(item.value),
  }));
  const sharedAbsences = getSharedStudentAbsences(studentIdentity).map((item) => ({
    id: item.id,
    date: formatDate(item.createdAt),
    subject: item.subject || "Seance",
    type: item.type || "Cours",
    status: item.status || "Non justifiee",
    reason: item.reason || "-",
    tone: getToneFromStatus(item.status),
    createdAt: item.createdAt,
  }));
  const sharedResources = getSharedStudentResources(studentIdentity).map((item) => ({
    id: item.id,
    moduleId: item.moduleId,
    moduleName: item.moduleName || "Module",
    title: item.title || item.fileName || "Support de cours",
    fileName: item.fileName || "document",
    fileType: item.fileType || item.kind || "Fichier",
    kind: item.kind || "Support de cours",
    fileUrl: item.fileUrl || "",
    uploadedAt: item.uploadedAt || item.createdAt,
  }));
  const profile = normalizeProfile(unwrapResponse(profileRes), authUser);

  const mergedGrades = [...sharedGrades, ...grades].sort((a, b) => Number(b.average || 0) - Number(a.average || 0));
  const mergedAbsences = [...sharedAbsences, ...absences].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const numericGrades = mergedGrades.map((item) => Number(item.average)).filter((value) => !Number.isNaN(value));
  const average = numericGrades.length
    ? numericGrades.reduce((sum, current) => sum + current, 0) / numericGrades.length
    : 0;

  const groupedMessages = Object.values(
    messages.reduce((accumulator, item) => {
      const key = item.conversationId || item.id;
      if (!accumulator[key]) {
        accumulator[key] = {
          id: key,
          name: item.conversationTitle,
          preview: item.text,
          time: item.time,
          count: 0,
          online: false,
          messages: [],
        };
      }

      accumulator[key].messages.push({
        id: item.id,
        authorId: item.authorId,
        authorName: item.authorName,
        type: item.authorId === authUser?.objectId ? "sent" : "received",
        text: item.text,
        time: item.time,
        createdAt: item.createdAt,
        readBy: item.readBy,
      });

      if (item.authorId !== authUser?.objectId && !item.readBy.includes(authUser?.objectId)) {
        accumulator[key].count += 1;
      }

      accumulator[key].preview = item.text;
      accumulator[key].time = item.time;

      return accumulator;
    }, {})
  ).sort((a, b) => new Date(b.messages.at(-1)?.createdAt || 0) - new Date(a.messages.at(-1)?.createdAt || 0));

  return {
    dashboard,
    notifications: [...localNotifications, ...notifications].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
    grades: mergedGrades,
    average,
    timetableDays: groupTimetableByDay(resolvedTimetable),
    absences: mergedAbsences,
    resources: sharedResources.sort((a, b) => new Date(b.uploadedAt || 0) - new Date(a.uploadedAt || 0)),
    payments,
    requests: requestsList,
    conversations: groupedMessages,
    profile,
    unavailableSections: ["objets-perdus", "transport"],
  };
}
