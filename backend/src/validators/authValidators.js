const { body } = require('express-validator');
const { DONOR_ORGANIZATION_TYPES } = require('../models/User');

const registerValidation = [
  body('role')
    .trim()
    .toUpperCase()
    .isIn(['DONOR', 'NGO'])
    .withMessage('Role must be DONOR or NGO.'),
  body('organizationName')
    .trim()
    .notEmpty()
    .withMessage('Organization name is required.')
    .isLength({ max: 140 })
    .withMessage('Organization name cannot exceed 140 characters.'),
  body('contactPerson')
    .trim()
    .notEmpty()
    .withMessage('Contact person is required.')
    .isLength({ max: 100 }),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Enter a valid email address.')
    .normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required.')
    .matches(/^[+\d][\d\s-]{8,14}$/)
    .withMessage('Enter a valid phone number.'),
  body('password')
    .isString()
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters.'),
  body('organizationType')
    .if((val, { req }) => String(req.body.role || '').toUpperCase() === 'DONOR')
    .notEmpty()
    .withMessage('Select an organization type.')
    .isIn(DONOR_ORGANIZATION_TYPES)
    .withMessage('Invalid organization type.'),
  body('serviceArea')
    .if((val, { req }) => String(req.body.role || '').toUpperCase() === 'NGO')
    .trim()
    .notEmpty()
    .withMessage('Service area is required for NGO accounts.'),
  body('registrationNumber').optional().trim().isLength({ max: 80 }),
  body('address').optional().trim().isLength({ max: 300 }),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Enter a valid email address.')
    .normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password is required.'),
];

const updateProfileValidation = [
  body('organizationName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Organization name cannot be empty.')
    .isLength({ max: 140 }),
  body('contactPerson')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Contact person cannot be empty.')
    .isLength({ max: 100 }),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Enter a valid email address.')
    .normalizeEmail(),
  body('phone')
    .optional()
    .trim()
    .matches(/^[+\d][\d\s-]{8,14}$/)
    .withMessage('Enter a valid phone number.'),
  body('organizationType')
    .optional()
    .isIn(DONOR_ORGANIZATION_TYPES)
    .withMessage('Invalid organization type.'),
  body('address').optional().trim().isLength({ max: 300 }),
  body('locality').optional().trim().isLength({ max: 100 }),
  body('operatingHours').optional().trim().isLength({ max: 100 }),
  body('serviceArea').optional().trim().isLength({ max: 200 }),
  body('registrationNumber').optional().trim().isLength({ max: 80 }),
  body('description').optional().trim().isLength({ max: 600 }),
];

const forgotPasswordValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid email address.')
    .normalizeEmail(),
];

const resetPasswordValidation = [
  body('token').trim().notEmpty().withMessage('Reset token is required.'),
  body('password')
    .isString()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters.'),
];

module.exports = {
  registerValidation,
  loginValidation,
  updateProfileValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
};
