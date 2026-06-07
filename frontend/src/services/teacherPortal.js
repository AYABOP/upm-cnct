import { api } from "./api";

const STORAGE_PREFIX = "upm-teacher-portal";

function getTeacherId(authUser) {
  return authUser?.id || authUser?.objectId || authUser?.username || "teacher";
}

function unwrapResponse(response) {
  return response?.data ?? null;
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function readStore(key, fallback) {
  if (typeof window === "undefined") {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(key, JSON.stringify(value));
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
  const start = new Date(startValue);
  const end = new Date(endValue);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return "-";
  }
  const formatter = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });
  return `${formatter.format(start)} - ${formatter.format(end)}`;
}

function groupTimetableByDay(sessions) {
  const formatter = new Intl.DateTimeFormat("fr-FR", { weekday: "long" });
  const grouped = new Map();
  sessions.forEach((session) => {
    const dayKey = formatter.format(new Date(session.startAt));
    const current = grouped.get(dayKey) || [];
    current.push(session);
    grouped.set(dayKey, current);
  });

  return Array.from(grouped.entries()).map(([day, items]) => ({
    day: day.charAt(0).toUpperCase() + day.slice(1),
    sessions: items.map((item) => ({
      id: item.id,
      title: item.moduleName,
      className: item.className,
      teacher: item.teacherName,
      time: formatDateTimeRange(item.startAt, item.endAt),
      room: item.room,
      type: item.type,
      tone: item.type === "TP" ? "orange" : item.type === "TD" ? "green" : "blue",
      startAt: item.startAt,
      endAt: item.endAt,
      day: formatDate(item.startAt, { weekday: "long" }),
    })),
  }));
}

function createSeed(authUser) {
  const profile = {
    firstName: authUser?.firstName || "",
    lastName: authUser?.lastName || "",
    email: authUser?.email || "",
    phone: "",
    department: "",
    grade: "",
    office: "",
    className: "",
  };

  const modules = [];
  const classes = [];
  const timetableSessions = [];
  const resources = [];
  const gradebooks = [];
  const attendance = [];
  const notifications = [];

  return { profile, modules, classes, timetableSessions, resources, gradebooks, attendance, notifications };
}

function buildStorageState(seed) {
  return {
    gradebooks: [],
    attendance: [],
    resources: [],
    notifications: [],
  };
}

function normalizeFileType(fileName) {
  const extension = String(fileName || "").split(".").pop()?.toLowerCase();
  if (extension === "pdf") return "PDF";
  if (extension === "doc" || extension === "docx") return "Word";
  if (extension === "ppt" || extension === "pptx") return "PPT";
  return extension?.toUpperCase() || "Fichier";
}

function normalizeStudentIdentity(student) {
  return {
    studentId: student.id || student.objectId || student.username || student.email,
    studentEmail: student.email || "",
    studentName: student.name || [student.firstName, student.lastName].filter(Boolean).join(" ").trim() || "Etudiant",
  };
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

function getTeacherFullName(authUser) {
  return `${authUser?.firstName || ""} ${authUser?.lastName || ""}`.trim() || authUser?.username || "Dr. Enseignant";
}

function getName(record, fallback = "") {
  if (!record) return fallback;
  if (typeof record === "string") return record || fallback;
  return (
    getField(record, "nom")
    || getField(record, "name")
    || getField(record, "titre")
    || getField(record, "label")
    || fallback
  );
}

function getUserFullName(record, fallback = "Enseignant") {
  if (!record) return fallback;
  return (
    `${getField(record, "firstName") || ""} ${getField(record, "lastName") || ""}`.trim()
    || getField(record, "username")
    || getField(record, "name")
    || fallback
  );
}

function normalizeDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

function buildIsoDateTime(dayValue, timeValue) {
  const day = String(dayValue || "").trim();
  const time = String(timeValue || "").trim();
  if (!day || !time) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return `${day}T${time.length === 5 ? `${time}:00` : time}`;
  }
  return "";
}

function normalizeRemoteTimetable(items, authUser, classrooms = []) {
  const teacherId = authUser?.id || authUser?.objectId || "";
  const teacherName = getTeacherFullName(authUser).toLowerCase();
  const classroomNames = new Set(classrooms.map((item) => item.name).filter(Boolean));

  const sessions = asArray(items).map((item, index) => {
    const teacher = getField(item, "enseignant");
    const module = getField(item, "module");
    const room = getField(item, "salle");
    const moduleName = getField(item, "moduleName") || getField(item, "cours") || getField(item, "titre") || getName(module, "Cours");
    const className =
      getField(item, "className")
      || getField(item, "classeNom")
      || getField(item, "groupe")
      || getField(item, "promotionNom")
      || getField(item, "niveau")
      || "";
    const teacherLabel = getField(item, "teacherName") || getUserFullName(teacher, getTeacherFullName(authUser));
    const startAt = normalizeDateTime(getField(item, "dateDebut")) || buildIsoDateTime(getField(item, "jour"), getField(item, "heureDebut"));
    const endAt = normalizeDateTime(getField(item, "dateFin")) || buildIsoDateTime(getField(item, "jour"), getField(item, "heureFin"));
    const rawType = String(getField(item, "type") || getField(item, "statut") || getField(item, "description") || "Cours");
    const type = rawType.toLowerCase().includes("tp")
      ? "TP"
      : rawType.toLowerCase().includes("td")
        ? "TD"
        : "Cours";

    return {
      id: item.id || item.objectId || `session-${index}`,
      moduleId: getField(item, "moduleId") || getField(module, "objectId") || moduleName,
      moduleName,
      className,
      room: getName(room, getField(item, "salleNom") || getField(item, "salle") || "Salle"),
      type,
      startAt,
      endAt,
      teacherId: getField(item, "teacherId") || getField(teacher, "objectId") || "",
      teacherName: teacherLabel,
    };
  });

  const filtered = sessions.filter((item) => {
    if (teacherId && item.teacherId && item.teacherId === teacherId) return true;
    if (teacherName && item.teacherName && item.teacherName.toLowerCase() === teacherName) return true;
    if (item.className && classroomNames.has(item.className)) return true;
    return false;
  });

  return filtered.length ? filtered : sessions;
}

function normalizeRemoteResources(items, teacherContext, modules = []) {
  const teacherId = teacherContext?.id || teacherContext?.objectId || "";
  const teacherName = getTeacherFullName(teacherContext).toLowerCase();
  const moduleMap = new Map(modules.map((item) => [item.id, item.name]));

  const resources = asArray(items).map((item, index) => {
    const file = getField(item, "fichier");
    const moduleId = getField(item, "moduleId") || "";
    const moduleName = getField(item, "moduleName") || moduleMap.get(moduleId) || "Module";
    return {
      id: item.id || item.objectId || `resource-${index}`,
      moduleId,
      moduleName,
      className: getField(item, "className") || "",
      title: getField(item, "titre") || getField(item, "title") || getField(item, "fileName") || "Support de cours",
      fileName: getField(item, "fileName") || getField(file, "name") || "document",
      fileType: getField(item, "fileType") || normalizeFileType(getField(item, "fileName") || getField(file, "name")),
      kind: getField(item, "kind") || getField(item, "chapitre") || "Support de cours",
      fileUrl: getField(item, "urlExterne") || getField(file, "url") || "",
      uploadedAt: getField(item, "createdAt") || new Date().toISOString(),
      teacherId: getField(item, "teacherId") || getField(item, "uploadedById") || "",
      teacherName: getField(item, "teacherName") || getField(item, "uploadedByName") || "",
    };
  });

  const filtered = resources.filter((item) => {
    if (teacherId && item.teacherId && item.teacherId === teacherId) return true;
    if (teacherName && item.teacherName && item.teacherName.toLowerCase() === teacherName) return true;
    if (item.moduleId && moduleMap.has(item.moduleId)) return true;
    return false;
  });

  return filtered.length ? filtered : resources;
}

function mergeResources(remoteResources, localResources) {
  const merged = new Map();
  [...asArray(localResources), ...asArray(remoteResources)].forEach((item) => {
    const key = item.id || `${item.moduleId}-${item.fileName}-${item.uploadedAt}`;
    merged.set(key, item);
  });
  return Array.from(merged.values()).sort((a, b) => new Date(b.uploadedAt || 0) - new Date(a.uploadedAt || 0));
}

function buildModulesFromData(classrooms, sessions, resources = []) {
  const classMap = new Map(classrooms.map((item) => [item.name, item]));
  const moduleMap = new Map();

  const touchModule = (key, payload) => {
    if (!key) return;
    if (!moduleMap.has(key)) {
      moduleMap.set(key, {
        id: payload.id || key,
        name: payload.name || "Cours",
        code: payload.code || "",
        description: payload.description || "",
        classes: [],
        studentsCount: 0,
        resourcesCount: 0,
        nextSession: "A planifier",
      });
    }
    const current = moduleMap.get(key);
    if (payload.className && !current.classes.includes(payload.className)) {
      current.classes.push(payload.className);
      const classInfo = classMap.get(payload.className);
      current.studentsCount += classInfo?.studentCount || classInfo?.students?.length || 0;
    }
    if (payload.sessionDate && current.nextSession === "A planifier") {
      current.nextSession = formatDate(payload.sessionDate, { weekday: "long", hour: "2-digit", minute: "2-digit" });
    }
    if (payload.resource) {
      current.resourcesCount += 1;
    }
  };

  sessions.forEach((session) => {
    touchModule(session.moduleId || session.moduleName, {
      id: session.moduleId || session.moduleName,
      name: session.moduleName,
      code: session.className || "",
      description: session.className ? `Suivi pedagogique de la classe ${session.className}.` : "",
      className: session.className,
      sessionDate: session.startAt,
    });
  });

  resources.forEach((resource) => {
    touchModule(resource.moduleId || resource.moduleName, {
      id: resource.moduleId || resource.moduleName,
      name: resource.moduleName,
      className: resource.className,
      resource: true,
    });
  });

  if (!moduleMap.size) {
    return buildModulesFromClasses(classrooms, resources);
  }

  return Array.from(moduleMap.values()).map((item) => ({
    ...item,
    studentsCount: item.studentsCount || item.classes.reduce((sum, className) => {
      const classInfo = classMap.get(className);
      return sum + (classInfo?.studentCount || classInfo?.students?.length || 0);
    }, 0),
  }));
}

function normalizeRemoteGradebooks(items, teacherContext, modules, classes, fallbackGradebooks = []) {
  const teacherId = teacherContext?.id || teacherContext?.objectId || "";
  const teacherName = getTeacherFullName(teacherContext).toLowerCase();
  const classNames = new Set(classes.map((item) => item.name));
  const moduleMap = new Map(modules.map((item) => [item.id, item.name]));
  const groups = new Map();

  asArray(items)
    .filter((item) => {
      const itemTeacherId = getField(item, "teacherId") || "";
      const itemTeacherName = String(getField(item, "teacherName") || "").toLowerCase();
      const itemClassName = getField(item, "className") || "";
      return (
        (teacherId && itemTeacherId === teacherId)
        || (teacherName && itemTeacherName === teacherName)
        || (itemClassName && classNames.has(itemClassName))
      );
    })
    .forEach((item) => {
      const moduleId = getField(item, "moduleId") || "";
      const moduleName = getField(item, "moduleName") || moduleMap.get(moduleId) || "Evaluation";
      const className = getField(item, "className") || "Classe";
      const key = `${moduleId || moduleName}::${className}`;
      if (!groups.has(key)) {
        groups.set(key, {
          moduleId: moduleId || key,
          moduleName,
          className,
          updatedAt: getField(item, "updatedAt") || getField(item, "createdAt") || new Date().toISOString(),
          sentToAdminAt: getField(item, "sentToAdminAt") || "",
          sentToStudentsAt: getField(item, "sentToStudentsAt") || "",
          students: [],
        });
      }
      const current = groups.get(key);
      current.students.push({
        id: getField(item, "studentId") || item.id || item.objectId,
        name: getField(item, "studentName") || "Etudiant",
        email: getField(item, "studentEmail") || "",
        controle: getField(item, "controle") ?? "",
        examen: getField(item, "examen") ?? getField(item, "valeur") ?? "",
        tp: getField(item, "tp") ?? "",
        projet: getField(item, "projet") ?? "",
      });
    });

  const remoteGradebooks = Array.from(groups.values()).map((group) => {
    const uniqueStudents = new Map();
    group.students.forEach((student) => {
      uniqueStudents.set(student.id, student);
    });
    return { ...group, students: Array.from(uniqueStudents.values()) };
  });

  if (!remoteGradebooks.length) {
    return fallbackGradebooks;
  }

  const merged = new Map();
  [...asArray(fallbackGradebooks), ...remoteGradebooks].forEach((item) => {
    merged.set(`${item.moduleId}::${item.className}`, item);
  });
  return Array.from(merged.values());
}

function normalizeRemoteAttendance(items, teacherContext, classes, fallbackAttendance = []) {
  const teacherId = teacherContext?.id || teacherContext?.objectId || "";
  const teacherName = getTeacherFullName(teacherContext).toLowerCase();
  const classNames = new Set(classes.map((item) => item.name));
  const groups = new Map();

  asArray(items)
    .filter((item) => {
      const itemTeacherId = getField(item, "teacherId") || "";
      const itemTeacherName = String(getField(item, "teacherName") || "").toLowerCase();
      const itemClassName = getField(item, "className") || "";
      return (
        (teacherId && itemTeacherId === teacherId)
        || (teacherName && itemTeacherName === teacherName)
        || (itemClassName && classNames.has(itemClassName))
      );
    })
    .forEach((item) => {
      const moduleId = getField(item, "moduleId") || "";
      const className = getField(item, "className") || "Classe";
      const sessionId = getField(item, "sessionId") || getField(item, "sessionLabel") || item.id || item.objectId;
      const key = `${moduleId}::${className}::${sessionId}`;
      if (!groups.has(key)) {
        groups.set(key, {
          moduleId,
          moduleName: getField(item, "moduleName") || "Cours",
          className,
          sessionId,
          updatedAt: getField(item, "updatedAt") || getField(item, "createdAt") || new Date().toISOString(),
          students: [],
        });
      }
      groups.get(key).students.push({
        id: getField(item, "studentId") || item.id || item.objectId,
        name: getField(item, "studentName") || "Etudiant",
        email: getField(item, "studentEmail") || "",
        status: String(getField(item, "statut") || "present").toLowerCase().includes("abs")
          ? "absent"
          : "present",
        absenceType: getField(item, "absenceType") || "",
      });
    });

  const remoteAttendance = Array.from(groups.values()).map((group) => {
    const uniqueStudents = new Map();
    group.students.forEach((student) => {
      uniqueStudents.set(student.id, student);
    });
    return { ...group, students: Array.from(uniqueStudents.values()) };
  });

  if (!remoteAttendance.length) {
    return fallbackAttendance;
  }

  const merged = new Map();
  [...asArray(fallbackAttendance), ...remoteAttendance].forEach((item) => {
    merged.set(`${item.moduleId}::${item.className}::${item.sessionId}`, item);
  });
  return Array.from(merged.values());
}

function buildGradeAverage(student) {
  const grades = [student.controle, student.examen, student.tp, student.projet]
    .map((value) => Number(value))
    .filter((value) => !Number.isNaN(value) && value > 0);
  if (!grades.length) return 0;
  return Number((grades.reduce((sum, value) => sum + value, 0) / grades.length).toFixed(2));
}

function normalizeRemoteClassrooms(items, authUser) {
  const teacherId = authUser?.id || authUser?.objectId || "";
  const teacherName = getTeacherFullName(authUser).toLowerCase();
  const normalized = asArray(items).map((item) => ({
    id: item.id || item.objectId || "",
    name: item.nom || item.name || item.classeNom || "",
    slug: item.slug || "",
    level: item.niveau || item.annee || "",
    filiere: item.filiere || item.filiereLabel || "",
    group: item.groupe || "",
    teacherId: item.teacherId || "",
    teacherName: item.teacherName || "",
    studentCount: Number(item.studentCount || 0),
    students: asArray(item.studentsPreview).map((student) => ({
      id: student.id || student.objectId || student.email,
      name: student.fullName || student.name || "Etudiant",
      email: student.email || "",
    })),
  }));

  const filtered = normalized.filter((item) => {
    if (teacherId && item.teacherId && item.teacherId === teacherId) {
      return true;
    }
    if (teacherName && item.teacherName && item.teacherName.toLowerCase() === teacherName) {
      return true;
    }
    return false;
  });

  return filtered.length ? filtered : normalized;
}

function normalizeRemoteStudents(items) {
  return asArray(items).map((student) => ({
    id: student.id || student.objectId || getField(student, "objectId") || getField(student, "email"),
    name:
      `${getField(student, "firstName") || ""} ${getField(student, "lastName") || ""}`.trim()
      || getField(student, "username")
      || "Etudiant",
    email: getField(student, "email") || "",
  }));
}

function buildModulesFromClasses(classrooms, resources = []) {
  if (!classrooms.length) {
    return [];
  }

  const resourceCountByClass = classrooms.reduce((accumulator, classroom) => {
    accumulator[classroom.name] = resources.filter((item) => item.className === classroom.name).length;
    return accumulator;
  }, {});

  return classrooms.map((classroom, index) => ({
    id: `module-${classroom.slug || index + 1}`,
    name: `Cours ${classroom.filiere || classroom.name}`,
    code: `${classroom.level || "UPM"}-${classroom.group || "A"}`,
    description: `Suivi pedagogique de la classe ${classroom.name}.`,
    classes: [classroom.name],
    studentsCount: classroom.studentCount || classroom.students.length || 0,
    resourcesCount: resourceCountByClass[classroom.name] || 0,
    nextSession: "A planifier",
  }));
}

function buildTimetableFromClasses(classrooms, teacherName) {
  return classrooms.map((classroom, index) => ({
    id: `tt-dev-${classroom.slug || index + 1}`,
    moduleId: `module-${classroom.slug || index + 1}`,
    moduleName: `Cours ${classroom.filiere || classroom.name}`,
    className: classroom.name,
    room: `Salle ${200 + index + 1}`,
    type: "Cours",
    startAt: `2026-05-${String(19 + index).padStart(2, "0")}T09:00:00`,
    endAt: `2026-05-${String(19 + index).padStart(2, "0")}T10:30:00`,
    teacherName,
  }));
}

export async function fetchTeacherPortalSnapshot(token, authUser) {
  const seed = createSeed(authUser);
  const store = buildStorageState(seed);

  const requests = await Promise.allSettled([
    api.get("/teachers/dashboard", token),
    api.get("/classrooms", token),
    api.get("/timetable", token),
    api.get("/grades", token),
    api.get("/absences", token),
    api.get("/resources", token),
    api.get("/notifications", token),
    api.get("/teachers/me", token),
  ]);

  const dashboardRes = requests[0]?.status === "fulfilled" ? requests[0].value?.data : null;
  const classroomsRes = requests[1]?.status === "fulfilled" ? unwrapResponse(requests[1].value) : null;
  const timetableRes = requests[2]?.status === "fulfilled" ? unwrapResponse(requests[2].value) : null;
  const gradesRes = requests[3]?.status === "fulfilled" ? unwrapResponse(requests[3].value) : null;
  const absencesRes = requests[4]?.status === "fulfilled" ? unwrapResponse(requests[4].value) : null;
  const resourcesRes = requests[5]?.status === "fulfilled" ? unwrapResponse(requests[5].value) : null;
  const notificationsRes = requests[6]?.status === "fulfilled" ? requests[6].value?.data : null;
  const profileRes = requests[7]?.status === "fulfilled" ? requests[7].value?.data : null;

  const profile = {
    ...seed.profile,
    firstName: profileRes?.firstName || seed.profile.firstName,
    lastName: profileRes?.lastName || seed.profile.lastName,
    email: profileRes?.email || seed.profile.email,
    phone: profileRes?.phone || seed.profile.phone,
    department: profileRes?.department || profileRes?.departement || seed.profile.department,
    grade: profileRes?.grade || seed.profile.grade,
    office: profileRes?.office || seed.profile.office,
    className: profileRes?.classeNom || profileRes?.className || "",
  };

  const remoteClasses = normalizeRemoteClassrooms(classroomsRes, authUser || profileRes || {});
  const classroomStudentResponses = await Promise.allSettled(
    remoteClasses.map((classroom) => api.get(`/classrooms/${classroom.id}/students`, token))
  );
  const remoteClassesWithStudents = remoteClasses.map((classroom, index) => {
    const response = classroomStudentResponses[index];
    const students =
      response?.status === "fulfilled"
        ? normalizeRemoteStudents(unwrapResponse(response.value))
        : classroom.students || [];

    return {
      ...classroom,
      students,
      studentCount: students.length || classroom.studentCount || 0,
    };
  });
  const classes = remoteClasses.length ? remoteClassesWithStudents : seed.classes;
  const hydratedClasses = classes;
  const remoteTimetableSessions = normalizeRemoteTimetable(timetableRes, authUser || profileRes || {}, remoteClassesWithStudents);
  const derivedTimetableSessions = remoteTimetableSessions.length
    ? remoteTimetableSessions
    : remoteClasses.length
      ? buildTimetableFromClasses(remoteClasses, getTeacherFullName(profileRes || authUser))
      : seed.timetableSessions;

  const baseResources = normalizeRemoteResources(resourcesRes, authUser || profileRes || {}, seed.modules);
  const mergedResources = mergeResources(baseResources, store.resources || []);
  const baseModules = remoteClasses.length || derivedTimetableSessions.length || mergedResources.length
    ? buildModulesFromData(remoteClassesWithStudents, derivedTimetableSessions, mergedResources)
    : seed.modules;

  const modules = baseModules.map((module) => ({
    ...module,
    resourcesCount: mergedResources.filter((item) => item.moduleId === module.id || item.moduleName === module.name).length,
  }));

  const gradebooks = normalizeRemoteGradebooks(gradesRes, authUser || profileRes || {}, modules, hydratedClasses, store.gradebooks || []);
  const attendance = normalizeRemoteAttendance(absencesRes, authUser || profileRes || {}, hydratedClasses, store.attendance || []);

  const mergedNotifications = [
    ...(Array.isArray(notificationsRes)
      ? notificationsRes.map((item) => ({
          id: item.id || item.objectId || `notif-${Math.random().toString(36).slice(2, 8)}`,
          title: item.titre || item.title || "Notification",
          message: item.message || "",
          unread: item.lu === false || item.unread === true,
          createdAt: item.dateEnvoi || item.createdAt || new Date().toISOString(),
        }))
      : []),
    ...(store.notifications || []),
  ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  const timetableDays = groupTimetableByDay(derivedTimetableSessions);
  const unreadNotifications = mergedNotifications.filter((item) => item.unread).length;
  const totalStudents = hydratedClasses.reduce((sum, item) => sum + (item.students?.length || item.studentCount || 0), 0);
  const sentGradebooks = gradebooks.filter((item) => item.sentToAdminAt || item.sentToStudentsAt).length;
  const dashboard = {
    summary: {
      totalModules: modules.length,
      totalStudents,
      upcomingSessions: derivedTimetableSessions.length,
      unreadNotifications,
      sentGradebooks,
    },
    remote: dashboardRes || {},
  };

  return {
    dashboard,
    profile,
    modules,
    classes: hydratedClasses,
    timetableDays,
    timetableSessions: derivedTimetableSessions,
    gradebooks,
    attendance,
    resources: mergedResources,
    notifications: mergedNotifications,
  };
}

export async function updateTeacherProfile(token, payload) {
  const response = await api.put("/auth/profile", payload, token);
  return unwrapResponse(response);
}

export async function updateTeacherPassword(token, payload) {
  const response = await api.put("/auth/password", payload, token);
  return unwrapResponse(response);
}

export async function saveTeacherGradebook(token, authUser, payload) {
  const nextEntry = {
    ...payload,
    updatedAt: new Date().toISOString(),
  };

  try {
    await Promise.all(
      (payload.students || []).map((student) =>
        api.post(
          "/grades",
          {
            valeur: buildGradeAverage(student),
            coefficient: 1,
            moduleId: payload.moduleId,
            moduleName: payload.moduleName,
            className: payload.className,
            teacherId: getTeacherId(authUser),
            teacherName: getTeacherFullName(authUser),
            studentId: student.id,
            studentName: student.name,
            studentEmail: student.email || "",
            controle: Number(student.controle) || 0,
            examen: Number(student.examen) || 0,
            tp: Number(student.tp) || 0,
            projet: Number(student.projet) || 0,
            updatedAt: nextEntry.updatedAt,
          },
          token
        )
      )
    );
  } catch {}

  return nextEntry;
}

export async function sendTeacherGradebook(token, authUser, payload) {
  const saved = await saveTeacherGradebook(token, authUser, payload);
  return saved;
}

export async function saveTeacherAttendance(token, authUser, payload) {
  const nextEntry = {
    ...payload,
    updatedAt: new Date().toISOString(),
  };

  try {
    await Promise.all(
      (payload.students || []).map((student) =>
        api.post(
          "/absences",
          {
            moduleId: payload.moduleId,
            moduleName: payload.moduleName,
            className: payload.className,
            sessionId: payload.sessionId,
            sessionLabel: payload.sessionLabel,
            teacherId: getTeacherId(authUser),
            teacherName: getTeacherFullName(authUser),
            studentId: student.id,
            studentName: student.name,
            studentEmail: student.email || "",
            statut: student.status === "absent" ? "absent" : "present",
            absenceType: student.absenceType || "",
            motif: student.absenceType || "",
            updatedAt: nextEntry.updatedAt,
          },
          token
        )
      )
    );
  } catch {}

  return nextEntry;
}

export async function uploadTeacherResource(token, authUser, payload) {
  const uploadedAt = new Date().toISOString();
  const nextResource = {
    id: `resource-${Date.now()}`,
    moduleId: payload.moduleId,
    moduleName: payload.moduleName,
    className: payload.className || "",
    title: payload.title,
    fileName: payload.fileName,
    fileType: payload.fileType || normalizeFileType(payload.fileName),
    kind: payload.kind,
    fileUrl: payload.fileUrl || "",
    uploadedAt,
  };

  try {
    await api.post(
      "/resources",
      {
        titre: payload.title,
        description: `${payload.kind} - ${payload.moduleName}`,
        chapitre: payload.kind,
        moduleId: payload.moduleId,
        moduleName: payload.moduleName,
        className: payload.className || "",
        classNames: payload.classNames || [],
        kind: payload.kind,
        fileName: payload.fileName,
        fileType: payload.fileType || normalizeFileType(payload.fileName),
        fileBase64: payload.fileUrl || "",
        urlExterne: payload.fileUrl || "",
        teacherId: getTeacherId(authUser),
        teacherName: getTeacherFullName(authUser),
        uploadedById: getTeacherId(authUser),
        uploadedByName: getTeacherFullName(authUser),
      },
      token
    );
  } catch {}

  return nextResource;
}
