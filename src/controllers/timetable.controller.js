const { timetableService, listForStudent, createSession, updateSession, deleteSession, checkConflicts } = require("../services/timetable.service");
const { ROLES } = require("../config/roles");
const { successResponse } = require("../utils/api-response");
const { AppError } = require("../utils/app-error");

async function listTimetableController(req, res) {
  const items = await timetableService.list({ limit: 200 });
  res.json(successResponse({ message: "Timetable fetched successfully.", data: items }));
}

async function listStudentTimetableController(req, res) {
  const items = await listForStudent(req.auth.sub, { limit: 100 });
  res.json(successResponse({ message: "Student timetable fetched successfully.", data: items }));
}

async function createTimetableController(req, res) {
  const { jour, heureDebut, heureFin, cours, enseignantId, salle, groupe, niveau, filiere } = req.body;

  if (!jour || !heureDebut || !heureFin || !cours || !enseignantId || !salle || !groupe) {
    throw new AppError("Tous les champs obligatoires sont requis.", 400);
  }

  // Vérifier les conflits
  const conflicts = await checkConflicts({ jour, heureDebut, heureFin, salle, enseignantId });
  if (conflicts.length > 0) {
    throw new AppError("Conflit détecté : la salle ou l'enseignant est déjà occupé à ce créneau.", 409);
  }

  const session = await createSession({
    jour,
    heureDebut,
    heureFin,
    cours,
    enseignantId,
    salle,
    groupe,
    niveau,
    filiere,
    createdBy: req.auth.sub,
  });

  res.status(201).json(successResponse({ message: "Cours ajouté avec succès.", data: session }));
}

async function updateTimetableController(req, res) {
  const { id } = req.params;
  const { jour, heureDebut, heureFin, cours, enseignantId, salle, groupe, niveau, filiere } = req.body;

  // Vérifier les conflits (en excluant le cours actuel)
  const conflicts = await checkConflicts({ jour, heureDebut, heureFin, salle, enseignantId, excludeId: id });
  if (conflicts.length > 0) {
    throw new AppError("Conflit détecté : la salle ou l'enseignant est déjà occupé à ce créneau.", 409);
  }

  const session = await updateSession(id, {
    jour,
    heureDebut,
    heureFin,
    cours,
    enseignantId,
    salle,
    groupe,
    niveau,
    filiere,
  });

  res.json(successResponse({ message: "Cours modifié avec succès.", data: session }));
}

async function deleteTimetableController(req, res) {
  const { id } = req.params;
  await deleteSession(id);
  res.json(successResponse({ message: "Cours supprimé avec succès." }));
}

async function getTeachersForScheduleController(req, res) {
  const teachers = await timetableService.getTeachers();
  res.json(successResponse({ message: "Enseignants récupérés.", data: teachers }));
}

module.exports = {
  listTimetableController,
  listStudentTimetableController,
  createTimetableController,
  updateTimetableController,
  deleteTimetableController,
  getTeachersForScheduleController,
};
