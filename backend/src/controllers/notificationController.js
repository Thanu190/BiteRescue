const { Notification } = require('../models/Notification');
const { ApiError } = require('../utils/ApiError');
const { serializeNotification } = require('../utils/serializers');

async function getNotifications(req, res, next) {
  try {
    const docs = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(25);

    return res.status(200).json({
      success: true,
      notifications: docs.map(serializeNotification),
    });
  } catch (err) {
    return next(err);
  }
}

async function markRead(req, res, next) {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { $set: { read: true } },
      { new: true }
    );

    if (!notif) {
      return next(new ApiError(404, 'Notification not found.'));
    }

    return res.status(200).json({
      success: true,
      notification: serializeNotification(notif),
    });
  } catch (err) {
    return next(err);
  }
}

async function markAllRead(req, res, next) {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, read: false },
      { $set: { read: true } }
    );

    return res.status(200).json({
      success: true,
      updated: true,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getNotifications, markRead, markAllRead };
