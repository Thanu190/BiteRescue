const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { User } = require('../models/User');
const { ApiError } = require('../utils/ApiError');
const { signAccessToken } = require('../utils/jwt');
const { getEnv } = require('../config/env');

function attachAuthCookie(res, token) {
  const { nodeEnv } = getEnv();
  res.cookie('foodloop_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

async function register(req, res, next) {
  try {
    const role = String(req.body.role || '').toUpperCase();
    const email = String(req.body.email || '').trim().toLowerCase();

    const existing = await User.findOne({ email });
    if (existing) {
      return next(new ApiError(409, 'An account with this email already exists.'));
    }

    const passwordHash = await bcrypt.hash(req.body.password, 10);

    const userData = {
      role,
      organizationName: req.body.organizationName.trim(),
      contactPerson: req.body.contactPerson.trim(),
      email,
      phone: req.body.phone.trim(),
      passwordHash,
      address: req.body.address?.trim() || '',
      locality: req.body.locality?.trim() || '',
    };

    if (role === 'DONOR') {
      userData.organizationType = req.body.organizationType;
      userData.operatingHours = req.body.operatingHours?.trim() || '9:00 AM – 9:00 PM';
    } else {
      userData.serviceArea = req.body.serviceArea.trim();
      userData.registrationNumber = req.body.registrationNumber?.trim() || '';
    }

    const user = await User.create(userData);
    const token = signAccessToken(user);
    attachAuthCookie(res, token);

    return res.status(201).json({
      success: true,
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const { password } = req.body;

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    const token = signAccessToken(user);
    attachAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user.toSafeJSON(),
  });
}

async function logout(req, res) {
  res.clearCookie('foodloop_token', { path: '/' });
  return res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
}

async function forgotPassword(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email });

    if (user) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      user.resetPasswordTokenHash = tokenHash;
      user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();
    }

    return res.status(200).json({
      success: true,
      message: `If an account exists for ${email}, password reset instructions have been prepared.`,
    });
  } catch (err) {
    return next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
    }).select('+resetPasswordTokenHash +resetPasswordExpiresAt');

    if (!user) {
      return next(new ApiError(400, 'Reset token is invalid or has expired.'));
    }

    user.passwordHash = await bcrypt.hash(password, 10);
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiresAt = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Your password has been updated. You can now sign in.',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  getMe,
  logout,
  forgotPassword,
  resetPassword,
};
