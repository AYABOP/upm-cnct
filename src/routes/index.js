const express = require("express");

const authRoutes = require("./auth.routes");
const studentRoutes = require("./student.routes");
const teacherRoutes = require("./teacher.routes");
const adminRoutes = require("./admin.routes");
const superadminRoutes = require("./superadmin.routes");
const timetableRoutes = require("./timetable.routes");
const gradeRoutes = require("./grade.routes");
const absenceRoutes = require("./absence.routes");
const paymentRoutes = require("./payment.routes");
const messageRoutes = require("./message.routes");
const notificationRoutes = require("./notification.routes");
const announcementRoutes = require("./announcement.routes");
const resourceRoutes = require("./resource.routes");
const requestRoutes = require("./request.routes");
const assistantRoutes = require("./assistant.routes");
const coursRoutes = require("./cours.routes");
const friendshipRoutes = require("./friendship.routes");
const statsRoutes = require("./stats.routes");
const logsRoutes = require("./logs.routes");
const usersRoutes = require("./users.routes");
const classroomRoutes = require("./classroom.routes");

const router = express.Router();

// Root route - list available endpoints
router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "UPM API v1",
    endpoints: [
      "/auth",
      "/users",
      "/students",
      "/classes",
      "/teachers",
      "/stats",
      "/logs",
      "/admin",
      "/superadmin",
      "/payments",
      "/announcements",
      "/timetable",
      "/absences",
      "/messages",
      "/notifications",
    ],
  });
});

router.use("/auth", authRoutes);
router.use("/students", studentRoutes);
router.use("/classes", classroomRoutes);
router.use("/teachers", teacherRoutes);
router.use("/enseignants", teacherRoutes);
router.use("/admin", adminRoutes);
router.use("/superadmin", superadminRoutes);
router.use("/timetable", timetableRoutes);
router.use("/emploi-du-temps", timetableRoutes);
router.use("/grades", gradeRoutes);
router.use("/notes", gradeRoutes);
router.use("/absences", absenceRoutes);
router.use("/payments", paymentRoutes);
router.use("/messages", messageRoutes);
router.use("/notifications", notificationRoutes);
router.use("/announcements", announcementRoutes);
router.use("/resources", resourceRoutes);
router.use("/requests", requestRoutes);
router.use("/assistant", assistantRoutes);
router.use("/cours", coursRoutes);
router.use("/friendships", friendshipRoutes);
router.use("/stats", statsRoutes);
router.use("/logs", logsRoutes);
router.use("/users", usersRoutes);

module.exports = router;
