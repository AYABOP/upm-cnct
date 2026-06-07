const { getStudentDashboard } = require("../services/dashboard.service");
const { listStudents, listStudentsFiltered, userService, createStudent } = require("../services/user-directory.service");
const { successResponse } = require("../utils/api-response");
const { AppError } = require("../utils/app-error");

async function getStudentDashboardController(req, res) {
  const dashboard = await getStudentDashboard(req.auth.sub);
  res.json(successResponse({ message: "Student dashboard fetched successfully.", data: dashboard }));
}

async function listStudentsController(req, res) {
  const hasFilters = req.query.search || req.query.niveau || req.query.statut || req.query.pole;
  const students = hasFilters
    ? await listStudentsFiltered({
        search: req.query.search,
        niveau: req.query.niveau,
        statut: req.query.statut,
        pole: req.query.pole,
      })
    : await listStudents();
  res.json(successResponse({ message: "Students fetched successfully.", data: students }));
}

async function createStudentController(req, res) {
  try {
    const result = await createStudent(req.body);
    const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    res.status(201).json(
      successResponse({
        message: "Student created successfully.",
        data: result.user,
        meta: {
          activationLink: `${baseUrl}/activation-compte?token=${result.activationToken}`,
        },
      })
    );
  } catch (error) {
    throw new AppError(error.message || "Unable to create student.", 422);
  }
}

async function getCurrentStudentProfileController(req, res) {
  const student = await userService.getById(req.auth.sub);
  res.json(successResponse({ message: "Current student fetched successfully.", data: student }));
}

async function getStudentProfileController(req, res) {
  const student = await userService.getById(req.params.id);
  res.json(successResponse({ message: "Student fetched successfully.", data: student }));
}

module.exports = {
  getStudentDashboardController,
  listStudentsController,
  createStudentController,
  getCurrentStudentProfileController,
  getStudentProfileController,
};
