const SHARED_GRADES_KEY = "upm-shared-student-grades";
const SHARED_ABSENCES_KEY = "upm-shared-student-absences";
const SHARED_RESOURCES_KEY = "upm-shared-student-resources";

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

function normalizeCollection(value) {
  return Array.isArray(value) ? value : [];
}

function matchStudent(record, studentIdentity) {
  if (!studentIdentity) return true;
  const studentIds = [studentIdentity.id, studentIdentity.objectId, studentIdentity.username].filter(Boolean);
  const studentEmails = [studentIdentity.email].filter(Boolean);
  return studentIds.includes(record.studentId) || studentEmails.includes(record.studentEmail);
}

export function getSharedStudentGrades(studentIdentity) {
  const all = normalizeCollection(readJson(SHARED_GRADES_KEY));
  return studentIdentity ? all.filter((item) => matchStudent(item, studentIdentity)) : all;
}

export function appendSharedStudentGrades(entries) {
  const current = getSharedStudentGrades();
  const nextEntries = normalizeCollection(entries);
  const next = [...nextEntries, ...current];
  writeJson(SHARED_GRADES_KEY, next);
  return nextEntries;
}

export function getSharedStudentAbsences(studentIdentity) {
  const all = normalizeCollection(readJson(SHARED_ABSENCES_KEY));
  return studentIdentity ? all.filter((item) => matchStudent(item, studentIdentity)) : all;
}

export function appendSharedStudentAbsences(entries) {
  const current = getSharedStudentAbsences();
  const nextEntries = normalizeCollection(entries);
  const next = [...nextEntries, ...current];
  writeJson(SHARED_ABSENCES_KEY, next);
  return nextEntries;
}

export function getSharedStudentResources(studentIdentity) {
  const all = normalizeCollection(readJson(SHARED_RESOURCES_KEY));
  return studentIdentity ? all.filter((item) => matchStudent(item, studentIdentity)) : all;
}

export function appendSharedStudentResources(entries) {
  const current = getSharedStudentResources();
  const nextEntries = normalizeCollection(entries);
  const next = [...nextEntries, ...current];
  writeJson(SHARED_RESOURCES_KEY, next);
  return nextEntries;
}
