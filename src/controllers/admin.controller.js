const { getAdminDashboard } = require("../services/dashboard.service");
const { announcementService } = require("../services/announcement.service");
const { paymentService } = require("../services/payment.service");
const { requestService } = require("../services/request.service");
const { notificationService } = require("../services/notification.service");
const { successResponse } = require("../utils/api-response");

async function getAdminDashboardController(req, res) {
  const dashboard = await getAdminDashboard();
  res.json(successResponse({ message: "Admin dashboard fetched successfully.", data: dashboard }));
}

async function listAdministrativeRequestsController(req, res) {
  const requests = await requestService.list({ limit: 50 });
  res.json(successResponse({ message: "Administrative requests fetched successfully.", data: requests }));
}

async function listAdminPaymentsController(req, res) {
  const payments = await paymentService.list({ limit: 50 });
  res.json(successResponse({ message: "Payments fetched successfully.", data: payments }));
}

async function listAdminAnnouncementsController(req, res) {
  const items = await announcementService.list({ limit: 50 });
  res.json(successResponse({ message: "Announcements fetched successfully.", data: items }));
}

async function listAdminNotificationsController(req, res) {
  const items = await notificationService.list({ limit: 50 });
  res.json(successResponse({ message: "Notifications fetched successfully.", data: items }));
}

module.exports = {
  getAdminDashboardController,
  listAdministrativeRequestsController,
  listAdminPaymentsController,
  listAdminAnnouncementsController,
  listAdminNotificationsController,
};
