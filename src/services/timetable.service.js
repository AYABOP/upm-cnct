const { BaseParseService } = require("./base-parse.service");
const { Parse, initializeParseClient } = require("../config/parse-client");
const timetableModel = require("../models/timetable.model");
const { userService } = require("./user-directory.service");

const timetableService = new BaseParseService(
  timetableModel.className,
  timetableModel.defaultIncludes
);

initializeParseClient();

async function listForStudent(userId, { limit = 50 } = {}) {
  const user = await userService.getById(userId, ["promotion"]);
  const promotion = user.get("promotion");

  const query = new Parse.Query(timetableModel.className);

  for (const includeField of timetableModel.defaultIncludes) {
    query.include(includeField);
  }

  if (promotion) {
    query.equalTo("promotion", promotion);
  }

  query.limit(Number(limit));
  query.ascending("dateDebut");

  return query.find({ useMasterKey: true });
}

async function createSession({ jour, heureDebut, heureFin, cours, enseignantId, salle, groupe, niveau, filiere, createdBy }) {
  const session = await timetableService.create({
    jour,
    heureDebut,
    heureFin,
    cours,
    enseignant: createPointer("_User", enseignantId),
    salle,
    groupe,
    niveau,
    filiere,
    createdBy: createPointer("_User", createdBy),
    createdAt: new Date(),
  });
  return session;
}

async function updateSession(id, { jour, heureDebut, heureFin, cours, enseignantId, salle, groupe, niveau, filiere }) {
  const session = await timetableService.getById(id);
  if (!session) throw new Error("Session not found");

  session.set("jour", jour);
  session.set("heureDebut", heureDebut);
  session.set("heureFin", heureFin);
  session.set("cours", cours);
  if (enseignantId) session.set("enseignant", createPointer("_User", enseignantId));
  session.set("salle", salle);
  session.set("groupe", groupe);
  session.set("niveau", niveau);
  session.set("filiere", filiere);
  session.set("updatedAt", new Date());

  await session.save(null, { useMasterKey: true });
  return session;
}

async function deleteSession(id) {
  const session = await timetableService.getById(id);
  if (!session) throw new Error("Session not found");
  await session.destroy({ useMasterKey: true });
  return true;
}

async function checkConflicts({ jour, heureDebut, heureFin, salle, enseignantId, excludeId }) {
  const querySalle = new Parse.Query(timetableModel.className);
  querySalle.equalTo("jour", jour);
  querySalle.equalTo("salle", salle);
  if (excludeId) querySalle.notEqualTo("objectId", excludeId);

  const queryEnseignant = new Parse.Query(timetableModel.className);
  queryEnseignant.equalTo("jour", jour);
  queryEnseignant.equalTo("enseignant", createPointer("_User", enseignantId));
  if (excludeId) queryEnseignant.notEqualTo("objectId", excludeId);

  const mainQuery = Parse.Query.or(querySalle, queryEnseignant);
  const conflicts = await mainQuery.find({ useMasterKey: true });

  // Vérifier le chevauchement horaire
  return conflicts.filter(c => {
    const existingStart = c.get("heureDebut");
    const existingEnd = c.get("heureFin");
    return (heureDebut < existingEnd && heureFin > existingStart);
  });
}

async function getTeachers() {
  const query = new Parse.Query("_User");
  query.equalTo("roleCode", "TEACHER");
  query.select(["firstName", "lastName", "email", "matiere"]);
  const teachers = await query.find({ useMasterKey: true });
  return teachers.map(t => ({
    id: t.id,
    name: `${t.get("firstName")} ${t.get("lastName")}`,
    email: t.get("email"),
    matiere: t.get("matiere"),
  }));
}

async function listForTeacher(userId, { limit = 50 } = {}) {
  const query = new Parse.Query(timetableModel.className);

  for (const includeField of timetableModel.defaultIncludes) {
    query.include(includeField);
  }

  query.equalTo("enseignant", createPointer("_User", userId));
  query.limit(Number(limit));
  query.ascending("jour");

  return query.find({ useMasterKey: true });
}

function createPointer(className, objectId) {
  const pointer = new Parse.Object(className);
  pointer.id = objectId;
  return pointer;
}

module.exports = {
  timetableService,
  listForStudent,
  createSession,
  updateSession,
  deleteSession,
  checkConflicts,
  getTeachers,
};
