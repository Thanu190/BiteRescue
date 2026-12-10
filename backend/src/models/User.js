const mongoose = require('mongoose');

const DONOR_ORGANIZATION_TYPES = [
  'Restaurant',
  'Cafe',
  'Bakery',
  'College canteen',
  'Grocery store',
  'Catering business',
  'Other',
];

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['DONOR', 'NGO'],
      required: true,
      index: true,
    },
    organizationName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    contactPerson: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    organizationType: {
      type: String,
      enum: DONOR_ORGANIZATION_TYPES,
    },
    serviceArea: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    registrationNumber: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    locality: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    operatingHours: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    logoPreview: {
      type: String,
      default: '',
    },
    verified: {
      type: Boolean,
      default: false,
    },
    resetPasswordTokenHash: {
      type: String,
      select: false,
    },
    resetPasswordExpiresAt: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id.toString(),
    role: this.role,
    organizationName: this.organizationName,
    contactPerson: this.contactPerson,
    email: this.email,
    phone: this.phone,
    organizationType: this.organizationType,
    serviceArea: this.serviceArea,
    registrationNumber: this.registrationNumber,
    address: this.address,
    locality: this.locality,
    operatingHours: this.operatingHours,
    description: this.description,
    logoPreview: this.logoPreview,
    verified: this.verified,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const User = mongoose.model('User', userSchema);

module.exports = { User, DONOR_ORGANIZATION_TYPES };
