const { successResponse } = require("../utils/api-response");
const { listClassrooms, listStudentsByClassroom } = require("../services/classroom.service");

async function listClassroomsController(req, res) {
  const items = await listClassrooms();
  res.json(successResponse({ message: "Classrooms fetched successfully.", data: items }));
}

async function listClassroomStudentsController(req, res) {
  const students = await listStudentsByClassroom(req.params.id);
  res.json(successResponse({ message: "Classroom students fetched successfully.", data: students }));
}

module.exports = {
  listClassroomsController,
  listClassroomStudentsController,
};
