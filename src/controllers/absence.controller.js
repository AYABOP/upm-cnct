const { absenceService } = require("../services/absence.service");
const { CLASSES } = require("../config/classes");
const { ROLES } = require("../config/roles");
const { successResponse } = require("../utils/api-response");

async function listAbsencesController(req, res) {
  const items = await absenceService.list({ limit: 200 });
  res.json(successResponse({ message: "Absences fetched successfully.", data: items }));
}

async function listStudentAbsencesController(req, res) {
  const filters = {
    etudiant: { pointerClass: CLASSES.USER, objectId: req.auth.sub },
  };
  const items = await absenceService.list({ filters, limit: 100 });
  res.json(successResponse({ message: "Student absences fetched successfully.", data: items }));
}

async function createAbsenceController(req, res) {
  const item = await absenceService.create(req.body);
  res.status(201).json(successResponse({ message: "Absence saved successfully.", data: item }));
}

async function justifyAbsenceController(req, res) {
  const { id } = req.params;
  const { fileUrl } = req.body;
  const item = await absenceService.update(id, {
    justifie: true,
    justificatifUrl: fileUrl,
    dateJustification: new Date(),
  });
  res.json(successResponse({ message: "Absence justified successfully.", data: item }));
}

module.exports = {
  listAbsencesController,
  listStudentAbsencesController,
  createAbsenceController,
  justifyAbsenceController,
};
