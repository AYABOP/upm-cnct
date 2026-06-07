const LOCAL_REQUESTS_KEY = "upm-shared-student-requests";
const LOCAL_ADMIN_NOTIFICATIONS_KEY = "upm-admin-request-notifications";
const LOCAL_STUDENT_NOTIFICATIONS_KEY = "upm-student-request-notifications";

function readJson(key) {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeJson(key, value) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getSharedStudentRequests() {
  const value = readJson(LOCAL_REQUESTS_KEY);
  return Array.isArray(value) ? value : [];
}

export function getSharedAdminNotifications() {
  const value = readJson(LOCAL_ADMIN_NOTIFICATIONS_KEY);
  return Array.isArray(value) ? value : [];
}

export function getSharedStudentNotifications(studentId) {
  const value = readJson(LOCAL_STUDENT_NOTIFICATIONS_KEY);
  const all = Array.isArray(value) ? value : [];
  return studentId ? all.filter((item) => item.studentId === studentId) : all;
}

export function appendSharedStudentRequest(request) {
  const current = getSharedStudentRequests();
  const next = [request, ...current];
  writeJson(LOCAL_REQUESTS_KEY, next);
  return request;
}

export function appendSharedAdminNotification(notification) {
  const current = getSharedAdminNotifications();
  const next = [notification, ...current];
  writeJson(LOCAL_ADMIN_NOTIFICATIONS_KEY, next);
  return notification;
}

export function appendSharedStudentNotification(notification) {
  const current = getSharedStudentNotifications();
  const next = [notification, ...current];
  writeJson(LOCAL_STUDENT_NOTIFICATIONS_KEY, next);
  return notification;
}

export function updateSharedStudentRequest(id, updater) {
  const current = getSharedStudentRequests();
  const next = current.map((item) => {
    if (item.id !== id) return item;
    return typeof updater === "function" ? updater(item) : { ...item, ...updater };
  });
  writeJson(LOCAL_REQUESTS_KEY, next);
  return next.find((item) => item.id === id) || null;
}
