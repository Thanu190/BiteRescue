const { body, param } = require('express-validator');

const createRequestValidation = [
  body('foodId').isMongoId().withMessage('Valid foodId is required.'),
  body('requestedQuantity')
    .isInt({ min: 1 })
    .withMessage('Requested quantity must be at least 1.'),
  body('contactPerson')
    .trim()
    .notEmpty()
    .withMessage('Coordinator name is required.')
    .isLength({ max: 100 }),
  body('contactPhone')
    .trim()
    .notEmpty()
    .withMessage('Coordinator phone number is required.')
    .isLength({ max: 30 }),
  body('pickupNotes').optional().trim().isLength({ max: 500 }),
];

const requestIdParamValidation = [
  param('id').isMongoId().withMessage('Invalid request ID.'),
];

const updateRequestStatusValidation = [
  param('id').isMongoId().withMessage('Invalid request ID.'),
  body('status').trim().notEmpty().withMessage('Status is required.'),
];

module.exports = {
  createRequestValidation,
  requestIdParamValidation,
  updateRequestStatusValidation,
};
