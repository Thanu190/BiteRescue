const { Notification } = require('../models/Notification');

async function createNotification({
  recipient,
  role,
  type,
  title,
  message,
  link = '',
  relatedFood,
  relatedRequest,
}) {
  return Notification.create({
    recipient,
    role: String(role).toUpperCase(),
    type,
    title,
    message,
    link,
    relatedFood,
    relatedRequest,
  });
}

module.exports = { createNotification };
