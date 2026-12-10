const mongoose = require('mongoose');

const FOOD_CATEGORIES = [
  'Cooked meals',
  'Bakery',
  'Fruits and vegetables',
  'Packaged food',
  'Dairy',
  'Other',
];

const QUANTITY_UNITS = ['Meals', 'Kilograms', 'Packets', 'Boxes'];

const DIETARY_TYPES = ['Vegetarian', 'Vegan', 'Non-vegetarian', 'Mixed'];

const LISTING_STATUSES = [
  'Available',
  'Requested',
  'Approved',
  'Completed',
  'Expired',
  'Draft',
  'Unavailable',
];

const foodListingSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    foodName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    category: {
      type: String,
      enum: FOOD_CATEGORIES,
      default: 'Cooked meals',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1200,
      default: '',
    },
    quantity: {
      type: Number,
      min: 1,
      default: 1,
    },
    remainingQuantity: {
      type: Number,
      min: 0,
      default: 1,
    },
    unit: {
      type: String,
      enum: QUANTITY_UNITS,
      default: 'Meals',
    },
    preparedAt: {
      type: Date,
      default: Date.now,
    },
    pickupAddress: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    locality: {
      type: String,
      trim: true,
      maxlength: 120,
      index: true,
      default: '',
    },
    pickupInstructions: {
      type: String,
      trim: true,
      maxlength: 500,
      default: 'Coordinate at main reception.',
    },
    availableFrom: {
      type: Date,
      default: Date.now,
    },
    availableUntil: {
      type: Date,
    },
    expiryDeadline: {
      type: Date,
      index: true,
    },
    dietaryType: {
      type: String,
      enum: DIETARY_TYPES,
      default: 'Vegetarian',
    },
    allergens: {
      type: String,
      trim: true,
      maxlength: 300,
      default: 'None specified',
    },
    storageInstructions: {
      type: String,
      trim: true,
      maxlength: 300,
      default: 'Keep covered in clean container.',
    },
    safetyNotes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: 'Surplus fresh food safe for immediate redistribution.',
    },
    image: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: LISTING_STATUSES,
      default: 'Available',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

foodListingSchema.index({ status: 1, expiryDeadline: 1 });
foodListingSchema.index({ donor: 1, createdAt: -1 });

foodListingSchema.methods.isExpiredNow = function isExpiredNow() {
  if (this.status === 'Expired') return true;
  if (!this.expiryDeadline) return false;
  return new Date(this.expiryDeadline).getTime() <= Date.now();
};

const FoodListing = mongoose.model('FoodListing', foodListingSchema);

module.exports = {
  FoodListing,
  FOOD_CATEGORIES,
  QUANTITY_UNITS,
  DIETARY_TYPES,
  LISTING_STATUSES,
};
