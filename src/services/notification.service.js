const { BaseParseService } = require("./base-parse.service");
const notificationModel = require("../models/notification.model");

const notificationService = new BaseParseService(
  notificationModel.className,
  notificationModel.defaultIncludes
);

async function createNotification({ userId, title, message, type, metadata = {} }) {
  return notificationService.create({
    user: createUserPointer(userId),
    title,
    message,
    type,
    metadata,
    read: false,
    createdAt: new Date(),
  });
}

function createUserPointer(userId) {
  const pointer = new Parse.Object("_User");
  pointer.id = userId;
  return pointer;
}

async function getUserNotifications(userId) {
  const query = notificationService.buildQuery();
  query.equalTo("user", createUserPointer(userId));
  query.descending("createdAt");
  query.limit(50);
  return query.find({ useMasterKey: true });
}

async function markNotificationAsRead(notificationId) {
  const notification = await notificationService.getById(notificationId);
  notification.set("read", true);
  notification.set("readAt", new Date());
  return notification.save(null, { useMasterKey: true });
}

async function markAllNotificationsAsRead(userId) {
  const query = notificationService.buildQuery();
  query.equalTo("user", createUserPointer(userId));
  query.equalTo("read", false);
  const notifications = await query.find({ useMasterKey: true });
  
  const savePromises = notifications.map(n => {
    n.set("read", true);
    n.set("readAt", new Date());
    return n.save(null, { useMasterKey: true });
  });
  
  return Promise.all(savePromises);
}

module.exports = {
  notificationService,
  createNotification,
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
};
