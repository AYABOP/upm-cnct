import { api } from "./api";
import { getSharedAdminNotifications, getSharedStudentRequests } from "./sharedRequestNotifications";

function unwrap(response) {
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

function normalizeUser(record) {
  const firstName = getField(record, "firstName") || getField(record, "prenom") || "";
  const lastName = getField(record, "lastName") || getField(record, "nom") || "";
  const fullName = `${firstName} ${lastName}`.trim();
  const poleRecord = getField(record, "filiere");
  const classeRecord = getField(record, "classe");
  const filiereLabel =
    typeof poleRecord === "string"
      ? poleRecord
      : getField(poleRecord, "nom") || getField(poleRecord, "intitule") || getField(record, "filiereLabel");
  const className =
    getField(record, "className") ||
    getField(record, "classeNom") ||
    (typeof classeRecord === "string" ? classeRecord : getField(classeRecord, "nom")) ||
    "";

  return {
    id: record.id || getField(record, "objectId"),
    name:
      getField(record, "name") ||
      getField(record, "nomComplet") ||
      fullName ||
      getField(record, "username") ||
      "Utilisateur",
    email: getField(record, "email") || "",
    matricule: getField(record, "matricule") || "Non renseigne",
    annee: getField(record, "annee") || getField(record, "niveau") || "Non renseignee",
    niveau: getField(record, "niveau") || "Non renseigne",
    filiere: filiereLabel || "Non renseignee",
    groupe: getField(record, "groupe") || "A",
    className: className || "Non affectee",
    pole:
      getField(record, "pole") ||
      getField(record, "departement") ||
      getField(record, "department") ||
      filiereLabel ||
      "Non renseigne",
    statut:
      getField(record, "statusLabel") ||
      getField(record, "statutLabel") ||
      getField(record, "status") ||
      getField(record, "statut") ||
      "active",
    paymentStatus:
      getField(record, "paymentStatusLabel") ||
      getField(record, "paymentStatus") ||
      getField(record, "paiement") ||
      "",
    phone: getField(record, "phone") || "",
    department: getField(record, "department") || getField(record, "departement") || "",
    createdAt: record.createdAt || getField(record, "createdAt"),
  };
}

function normalizeClassrooms(items) {
  return asArray(items).map((item) => ({
    id: item.id || getField(item, "objectId"),
    nom: getField(item, "nom") || getField(item, "className") || "Classe",
    annee: getField(item, "annee") || getField(item, "niveau") || "",
    niveau: getField(item, "niveau") || getField(item, "annee") || "",
    filiere: getField(item, "filiere") || getField(item, "filiereLabel") || "",
    groupe: getField(item, "groupe") || "",
    slug: getField(item, "slug") || "",
    studentCount: Number(getField(item, "studentCount") || 0),
    studentsPreview: asArray(getField(item, "studentsPreview")),
    createdAt: item.createdAt || getField(item, "createdAt"),
  }));
}

function normalizeStudents(items) {
  return asArray(items).map(normalizeUser);
}

function normalizeTeachers(items) {
  return asArray(items).map((record) => {
    const base = normalizeUser(record);
    return {
      ...base,
      telephone: getField(record, "phone") || "",
      departement: getField(record, "department") || "",
      specialite: getField(record, "specialite") || "",
      grade: getField(record, "grade") || "",
      statut: getField(record, "status") || "Actif",
    };
  });
}

function normalizeRequests(items) {
  return asArray(items).map((item) => {
    const student = getField(item, "demandeur");
    const user = student ? normalizeUser(student) : null;
    const status = getField(item, "statut") || "En attente";
    const priority = getField(item, "priorite") || "Normale";

    return {
      id: item.id || getField(item, "objectId"),
      title: getField(item, "titre") || getField(item, "type") || "Demande",
      type: getField(item, "type") || "Demande",
      description: getField(item, "description") || "",
      status,
      priority,
      studentId: user?.id || "",
      studentName: user?.name || "Etudiant",
      matricule: user?.matricule || "Non renseigne",
      createdAt: item.createdAt || getField(item, "createdAt"),
      date: formatDate(item.createdAt || getField(item, "createdAt")),
      tone:
        String(priority).toLowerCase().includes("urgent")
          ? "danger"
          : String(status).toLowerCase().includes("attente")
            ? "warning"
            : "success",
    };
  });
}

function normalizePayments(items) {
  return asArray(items).map((item) => {
    const student = getField(item, "etudiant");
    const user = student ? normalizeUser(student) : null;
    const amount = Number(getField(item, "montant") || 0);
    const dueDate = getField(item, "datePaiement") || getField(item, "due_date") || item.createdAt || getField(item, "createdAt");
    const status = getField(item, "statut") || "En attente";

    return {
      id: item.id || getField(item, "objectId"),
      reference: getField(item, "reference") || "PAY",
      studentId: user?.id || "",
      studentName: user?.name || "Etudiant",
      matricule: user?.matricule || "Non renseigne",
      tranche: getField(getField(item, "echeance"), "libelle") || "Tranche",
      amount,
      amountLabel: `${amount.toLocaleString("fr-FR")} MAD`,
      date: formatDate(getField(item, "datePaiement") || getField(item, "createdAt")),
      dueDate: formatDate(dueDate),
      dueDateRaw: dueDate,
      method: getField(item, "mode") || "-",
      status,
      tone:
        String(status).toLowerCase().includes("retard")
          ? "danger"
          : String(status).toLowerCase().includes("part")
            ? "warning"
            : "success",
    };
  });
}

function normalizeAnnouncements(items) {
  return asArray(items).map((item) => {
    const author = getField(item, "auteur");
    const priority = getField(item, "priority") || "Normale";
    const status = getField(item, "statut") || "brouillon";
    const target = getField(item, "categorie") || "Tous";

    return {
      id: item.id || getField(item, "objectId"),
      title: getField(item, "titre") || "Annonce",
      content: getField(item, "description") || "",
      priority,
      status,
      target,
      author: author ? normalizeUser(author).name : "Service UPM",
      createdAt: item.createdAt || getField(item, "createdAt"),
      date: formatDate(item.createdAt || getField(item, "createdAt")),
    };
  });
}

function normalizeNotifications(items) {
  return asArray(items).map((item) => ({
    id: item.id || getField(item, "objectId"),
    title: getField(item, "titre") || "Notification",
    message: getField(item, "message") || "",
    type: getField(item, "type") || "info",
    read: Boolean(getField(item, "lu")),
    date: formatDate(getField(item, "dateEnvoi") || getField(item, "createdAt"), {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    createdAt: getField(item, "dateEnvoi") || getField(item, "createdAt"),
  }));
}

export async function fetchAdminPortalSnapshot(token) {
  const requests = await Promise.allSettled([
    api.get("/admin/dashboard", token),
    api.get("/students", token),
    api.get("/classes", token),
    api.get("/payments", token),
    api.get("/requests", token),
    api.get("/announcements", token),
    api.get("/notifications", token),
  ]);

  const [dashboardRes, studentsRes, classesRes, paymentsRes, requestsRes, announcementsRes, notificationsRes] = requests.map((result) =>
    result.status === "fulfilled" ? result.value : null
  );

  const dashboard = unwrap(dashboardRes) || {};
  const studentsBase = normalizeStudents(unwrap(studentsRes));
  const classes = normalizeClassrooms(unwrap(classesRes));
  const payments = normalizePayments(unwrap(paymentsRes));
  const studentRequests = normalizeRequests(unwrap(requestsRes));
  const announcements = normalizeAnnouncements(unwrap(announcementsRes));
  const notifications = normalizeNotifications(unwrap(notificationsRes));
  const localRequests = getSharedStudentRequests().map((item) => ({
    id: item.id,
    title: item.title,
    type: item.type,
    description: item.description || "",
    status: item.status || "En attente",
    priority: item.priority || "Normale",
    studentId: item.studentId || "",
    studentName: item.studentName || "Etudiant",
    studentEmail: item.studentEmail || "",
    filiere: item.filiere || "Non renseignee",
    niveau: item.niveau || "Non renseigne",
    matricule: item.matricule || "Non renseigne",
    reason: item.reason || "",
    attachments: item.attachments || [],
    documentUrl: item.documentUrl || "",
    documentName: item.documentName || "",
    refusalReason: item.refusalReason || "",
    processedBy: item.processedBy || "",
    processedAt: item.processedAt || "",
    finalStatus: item.finalStatus || "",
    history: item.history || [],
    createdAt: item.createdAt,
    date: formatDate(item.createdAt),
    tone: String(item.status || "").toLowerCase().includes("attente") ? "warning" : "success",
  }));
  const localNotifications = getSharedAdminNotifications().map((item) => ({
    id: item.id,
    title: item.title || "Notification",
    message: item.message || "",
    type: item.type || "info",
    read: Boolean(item.read),
    date: formatDate(item.createdAt, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    createdAt: item.createdAt,
  }));
  const latestPaymentByStudent = new Map();

  payments.forEach((payment) => {
    if (!payment.studentId) {
      return;
    }
    const current = latestPaymentByStudent.get(payment.studentId);
    if (!current || new Date(payment.dueDateRaw || 0) > new Date(current.dueDateRaw || 0)) {
      latestPaymentByStudent.set(payment.studentId, payment);
    }
  });

  const students = studentsBase.map((student) => ({
    ...student,
    paymentStatus: latestPaymentByStudent.get(student.id)?.status || student.paymentStatus || "A verifier",
  }));

  return {
    dashboard,
    students,
    classes,
    payments,
    requests: [...localRequests, ...studentRequests].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
    announcements,
    notifications: [...localNotifications, ...notifications].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
  };
}

export async function fetchFilteredStudents(token, filters) {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.niveau) params.set("niveau", filters.niveau);
  if (filters.statut) params.set("statut", filters.statut);
  if (filters.pole) params.set("pole", filters.pole);

  const response = await api.get(`/students${params.toString() ? `?${params}` : ""}`, token);
  return normalizeStudents(unwrap(response));
}

export async function fetchTeachers(token, filters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.departement) params.set("departement", filters.departement);
  if (filters.statut) params.set("statut", filters.statut);

  try {
    const response = await api.get(`/enseignants${params.toString() ? `?${params}` : ""}`, token);
    return normalizeTeachers(unwrap(response));
  } catch (error) {
    const response = await api.get(`/teachers${params.toString() ? `?${params}` : ""}`, token);
    return normalizeTeachers(unwrap(response));
  }
}

export async function fetchFilteredPayments(token, filters) {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.status) params.set("status", filters.status);

  const response = await api.get(`/payments${params.toString() ? `?${params}` : ""}`, token);
  return normalizePayments(unwrap(response));
}

export async function createAnnouncement(token, payload) {
  const response = await api.post("/announcements", payload, token);
  return normalizeAnnouncements([unwrap(response)])[0];
}

export async function createStudent(token, payload) {
  try {
    const response = await api.post("/students", payload, token);
    return normalizeStudents([unwrap(response)])[0];
  } catch (error) {
    const message = String(error?.message || error?.response?.message || "").toLowerCase();
    const isMissingRoute = message.includes("route not found") || message.includes("cannot post");

    if (!isMissingRoute) {
      throw error;
    }

    const fullName = String(payload.nom || payload.name || "").trim();
    const parts = fullName.split(/\s+/).filter(Boolean);
    const firstName = parts.slice(0, -1).join(" ") || parts[0] || "Etudiant";
    const lastName = parts.length > 1 ? parts.at(-1) : parts[0] || "UPM";

    const registerResponse = await api.post("/auth/register", {
      username: String(payload.email || "").trim().toLowerCase(),
      email: String(payload.email || "").trim().toLowerCase(),
      firstName,
      lastName,
      matricule: String(payload.matricule || "").trim(),
      role: "student",
      filiere: String(payload.filiere || "").trim(),
      department: String(payload.pole || "").trim(),
      password: `Upm!${Math.random().toString(36).slice(2, 10)}`,
    });

    const createdUser = unwrap(registerResponse)?.user || unwrap(registerResponse);

    return normalizeStudents([
      {
        ...createdUser,
        annee: payload.annee || payload.niveau,
        niveau: payload.niveau,
        pole: payload.pole,
        status: payload.statut,
        paymentStatus: payload.paiement,
        filiereLabel: payload.filiere,
        groupe: payload.groupe,
        className: [payload.annee || payload.niveau, payload.filiere, payload.groupe || "A"].filter(Boolean).join(" "),
      },
    ])[0];
  }
}

export async function createTeacher(token, payload) {
  let response;
  try {
    response = await api.post("/enseignants", payload, token);
  } catch {
    response = await api.post("/teachers", payload, token);
  }
  return {
    teacher: normalizeTeachers([unwrap(response)])[0],
    meta: response.meta || {},
  };
}

export async function updateTeacher(token, id, payload) {
  let response;
  try {
    response = await api.put(`/enseignants/${id}`, payload, token);
  } catch {
    response = await api.put(`/teachers/${id}`, payload, token);
  }
  return normalizeTeachers([unwrap(response)])[0];
}

export async function deleteTeacher(token, id) {
  try {
    return await api.delete(`/enseignants/${id}`, token);
  } catch {
    return api.delete(`/teachers/${id}`, token);
  }
}

export async function updateAnnouncement(token, id, payload) {
  const response = await api.put(`/announcements/${id}`, payload, token);
  return normalizeAnnouncements([unwrap(response)])[0];
}

export async function updateRequestStatus(token, id, payload) {
  const response = await api.put(`/requests/${id}`, payload, token);
  return normalizeRequests([unwrap(response)])[0];
}

export async function markAllNotificationsRead(token) {
  return api.post("/notifications/read-all", {}, token);
}
