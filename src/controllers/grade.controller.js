const { gradeService } = require("../services/grade.service");
const { CLASSES } = require("../config/classes");
const { ROLES } = require("../config/roles");
const { successResponse } = require("../utils/api-response");

async function listGradesController(req, res) {
  const items = await gradeService.list({ limit: 200 });
  res.json(successResponse({ message: "Grades fetched successfully.", data: items }));
}

async function listStudentGradesController(req, res) {
  const filters = {
    etudiant: { pointerClass: CLASSES.USER, objectId: req.auth.sub },
  };
  const items = await gradeService.list({ filters, limit: 100 });
  res.json(successResponse({ message: "Student grades fetched successfully.", data: items }));
}

async function createGradeController(req, res) {
  const item = await gradeService.create(req.body);
  res.status(201).json(successResponse({ message: "Grade created successfully.", data: item }));
}

module.exports = {
  listGradesController,
  listStudentGradesController,
  createGradeController,
};
