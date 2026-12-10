const mongoose = require('mongoose');

const NOTIFICATION_TYPES = [
  'request_received',
  'request_approved',
  'request_rejected',
  'expiring_soon',
  'pickup_completed',
  'new_listing',
];

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ['DONOR', 'NGO'],
      required: true,
    },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    link: {
      type: String,
      default: '',
    },
    read: {
      type: Boolean,
      default: false,
      index: true,
    },
    relatedFood: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodListing',
    },
    relatedRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DonationRequest',
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({ recipient: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = { Notification, NOTIFICATION_TYPES };
