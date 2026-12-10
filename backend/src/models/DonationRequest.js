const mongoose = require('mongoose');

const REQUEST_STATUSES = [
  'PENDING',
  'APPROVED',
  'PICKED_UP',
  'COMPLETED',
  'REJECTED',
  'CANCELLED',
];

const VALID_TRANSITIONS = {
  PENDING: ['APPROVED', 'REJECTED', 'CANCELLED'],
  APPROVED: ['PICKED_UP', 'COMPLETED', 'CANCELLED'],
  PICKED_UP: ['COMPLETED'],
  COMPLETED: [],
  REJECTED: [],
  CANCELLED: [],
};

const donationRequestSchema = new mongoose.Schema(
  {
    foodListing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodListing',
      required: true,
      index: true,
    },
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    ngo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    requestedQuantity: {
      type: Number,
      required: true,
      min: 1,
    },
    contactPerson: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    contactPhone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    pickupNotes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: 'Standard NGO pickup scheduled.',
    },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: 'PENDING',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

donationRequestSchema.index({ foodListing: 1, ngo: 1, status: 1 });
donationRequestSchema.index({ donor: 1, status: 1, createdAt: -1 });
donationRequestSchema.index({ ngo: 1, status: 1, createdAt: -1 });

const DonationRequest = mongoose.model('DonationRequest', donationRequestSchema);

module.exports = {
  DonationRequest,
  REQUEST_STATUSES,
  VALID_TRANSITIONS,
};
