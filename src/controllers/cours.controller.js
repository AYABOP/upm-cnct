const { coursService, listForStudent } = require("../services/cours.service");
const { CLASSES } = require("../config/classes");
const { successResponse } = require("../utils/api-response");

async function listCoursController(req, res) {
  const items = await coursService.list({ limit: 200 });
  res.json(successResponse({ message: "Cours fetched successfully.", data: items }));
}

async function listStudentCoursController(req, res) {
  const items = await listForStudent(req.auth.sub, { limit: 100 });
  res.json(successResponse({ message: "Student cours fetched successfully.", data: items }));
}

module.exports = {
  listCoursController,
  listStudentCoursController,
};
