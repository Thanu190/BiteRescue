const { User } = require('../models/User');
const { ApiError } = require('../utils/ApiError');
const { sanitizeImageReference } = require('../utils/serializers');

async function getProfile(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user.toSafeJSON(),
  });
}

async function updateProfile(req, res, next) {
  try {
    const user = req.user;
    const allowedCommon = [
      'organizationName',
      'contactPerson',
      'phone',
      'address',
      'locality',
      'description',
    ];

    allowedCommon.forEach((field) => {
      if (req.body[field] !== undefined) {
        user[field] = String(req.body[field]).trim();
      }
    });

    if (req.body.email !== undefined) {
      const nextEmail = String(req.body.email).trim().toLowerCase();
      if (nextEmail !== user.email) {
        const duplicate = await User.findOne({ email: nextEmail, _id: { $ne: user._id } });
        if (duplicate) {
          return next(new ApiError(409, 'Email address is already in use by another account.'));
        }
        user.email = nextEmail;
      }
    }

    if (req.body.logoPreview !== undefined) {
      user.logoPreview = sanitizeImageReference(req.body.logoPreview);
    }

    if (user.role === 'DONOR') {
      if (req.body.organizationType !== undefined) {
        user.organizationType = req.body.organizationType;
      }
      if (req.body.operatingHours !== undefined) {
        user.operatingHours = String(req.body.operatingHours).trim();
      }
    } else if (user.role === 'NGO') {
      if (req.body.serviceArea !== undefined) {
        user.serviceArea = String(req.body.serviceArea).trim();
      }
      if (req.body.registrationNumber !== undefined) {
        user.registrationNumber = String(req.body.registrationNumber).trim();
      }
    }

    await user.save();

    return res.status(200).json({
      success: true,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getProfile, updateProfile };
