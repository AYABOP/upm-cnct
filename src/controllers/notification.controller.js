const { notificationService } = require("../services/notification.service");
const { CLASSES } = require("../config/classes");
const { ROLES } = require("../config/roles");
const { successResponse } = require("../utils/api-response");

async function listNotificationsController(req, res) {
  const filters =
    req.auth.role === ROLES.STUDENT
      ? {
          destinataire: { pointerClass: CLASSES.USER, objectId: req.auth.sub },
        }
      : {};

  const items = await notificationService.list({ filters, limit: 100 });
  const unreadOnly = String(req.query.unread || "").trim().toLowerCase() === "true";
  const filtered = unreadOnly ? items.filter((item) => !item.get("lu")) : items;
  res.json(successResponse({ message: "Notifications fetched successfully.", data: filtered }));
}

async function markAllNotificationsReadController(req, res) {
  const filters =
    req.auth.role === ROLES.STUDENT
      ? {
          destinataire: { pointerClass: CLASSES.USER, objectId: req.auth.sub },
        }
      : {};

  const items = await notificationService.list({ filters, limit: 100 });

  await Promise.all(
    items.map(async (item) => {
      item.set("lu", true);
      await item.save(null, { useMasterKey: true });
    })
  );

  res.json(successResponse({ message: "Notifications marked as read.", data: { count: items.length } }));
}

module.exports = {
  listNotificationsController,
  markAllNotificationsReadController,
};
