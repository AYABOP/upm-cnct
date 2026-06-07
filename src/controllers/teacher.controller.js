const { getTeacherDashboard } = require("../services/dashboard.service");
const {
  listTeachers,
  listTeachersFiltered,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  userService,
} = require("../services/user-directory.service");
const { successResponse } = require("../utils/api-response");
const { AppError } = require("../utils/app-error");

function buildActivationLink(token) {
  const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  return `${baseUrl}/activation-compte?token=${token}`;
}

async function getTeacherDashboardController(req, res) {
  const dashboard = await getTeacherDashboard(req.auth.sub);
  res.json(successResponse({ message: "Teacher dashboard fetched successfully.", data: dashboard }));
}

async function listTeachersController(req, res) {
  const hasFilters = req.query.search || req.query.departement || req.query.statut;
  const teachers = hasFilters
    ? await listTeachersFiltered({
        search: req.query.search,
        departement: req.query.departement,
        statut: req.query.statut,
      })
    : await listTeachers();

  res.json(successResponse({ message: "Teachers fetched successfully.", data: teachers }));
}

async function createTeacherController(req, res) {
  try {
    const result = await createTeacher(req.body);
    res.status(201).json(
      successResponse({
        message: "Teacher created successfully.",
        data: result.user,
        meta: {
          activationLink: buildActivationLink(result.activationToken),
        },
      })
    );
  } catch (error) {
    throw new AppError(error.message || "Unable to create teacher.", 422);
  }
}

async function updateTeacherController(req, res) {
  try {
    const teacher = await updateTeacher(req.params.id, req.body);
    res.json(successResponse({ message: "Teacher updated successfully.", data: teacher }));
  } catch (error) {
    throw new AppError(error.message || "Unable to update teacher.", 422);
  }
}

async function deleteTeacherController(req, res) {
  try {
    await deleteTeacher(req.params.id);
    res.json(successResponse({ message: "Teacher deleted successfully.", data: { id: req.params.id } }));
  } catch (error) {
    throw new AppError(error.message || "Unable to delete teacher.", 422);
  }
}

async function getTeacherProfileController(req, res) {
  const teacher = await userService.getById(req.params.id);
  res.json(successResponse({ message: "Teacher fetched successfully.", data: teacher }));
}

async function getCurrentTeacherProfileController(req, res) {
  const teacher = await userService.getById(req.auth.sub);
  res.json(successResponse({
    message: "Current teacher fetched successfully.",
    data: {
      id: teacher.id,
      firstName: teacher.get("firstName"),
      lastName: teacher.get("lastName"),
      email: teacher.get("email"),
      phone: teacher.get("phone"),
      department: teacher.get("department"),
      grade: teacher.get("grade"),
      office: teacher.get("office"),
      avatar: teacher.get("avatar"),
      classeNom: teacher.get("classeNom") || "",
      status: teacher.get("status"),
    },
  }));
}

module.exports = {
  getTeacherDashboardController,
  listTeachersController,
  createTeacherController,
  updateTeacherController,
  deleteTeacherController,
  getTeacherProfileController,
  getCurrentTeacherProfileController,
};
