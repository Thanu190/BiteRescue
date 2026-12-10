const { body, param } = require('express-validator');
const {
  FOOD_CATEGORIES,
  QUANTITY_UNITS,
  DIETARY_TYPES,
  LISTING_STATUSES,
} = require('../models/FoodListing');

const isPublished = (req) => req.body.isDraft !== true && req.body.isDraft !== 'true' && req.body.status !== 'Draft';

const createFoodValidation = [
  body('foodName')
    .trim()
    .notEmpty()
    .withMessage('Food name is required.')
    .isLength({ max: 140 }),
  body('category')
    .if((val, { req }) => isPublished(req) || Boolean(val))
    .isIn(FOOD_CATEGORIES)
    .withMessage('Invalid food category.'),
  body('description')
    .if((val, { req }) => isPublished(req))
    .trim()
    .notEmpty()
    .withMessage('Description is required when publishing.')
    .isLength({ max: 1200 }),
  body('quantity')
    .if((val, { req }) => isPublished(req) || val !== undefined)
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1.'),
  body('unit')
    .if((val, { req }) => isPublished(req) || Boolean(val))
    .isIn(QUANTITY_UNITS)
    .withMessage('Invalid quantity unit.'),
  body('pickupAddress')
    .if((val, { req }) => isPublished(req))
    .trim()
    .notEmpty()
    .withMessage('Pickup address is required.'),
  body('locality')
    .if((val, { req }) => isPublished(req))
    .trim()
    .notEmpty()
    .withMessage('Area or locality is required.'),
  body('availableFrom')
    .if((val, { req }) => isPublished(req) || Boolean(val))
    .isISO8601()
    .withMessage('Available from must be a valid date.'),
  body('availableUntil')
    .if((val, { req }) => isPublished(req) || Boolean(val))
    .isISO8601()
    .withMessage('Available until must be a valid date.')
    .custom((val, { req }) => {
      if (req.body.availableFrom && new Date(val) <= new Date(req.body.availableFrom)) {
        throw new Error('Available until must be after available from.');
      }
      return true;
    }),
  body('expiryDeadline')
    .if((val, { req }) => isPublished(req) || Boolean(val))
    .isISO8601()
    .withMessage('Collection deadline must be a valid date.')
    .custom((val, { req }) => {
      if (req.body.availableFrom && new Date(val) < new Date(req.body.availableFrom)) {
        throw new Error('Collection deadline cannot be earlier than availability start.');
      }
      return true;
    }),
  body('dietaryType').optional().isIn(DIETARY_TYPES),
  body('allergens').optional().trim().isLength({ max: 300 }),
  body('storageInstructions').optional().trim().isLength({ max: 300 }),
  body('safetyNotes').optional().trim().isLength({ max: 500 }),
  body('pickupInstructions').optional().trim().isLength({ max: 500 }),
];

const updateFoodValidation = [
  param('id').isMongoId().withMessage('Invalid listing ID.'),
  body('foodName').optional().trim().notEmpty().withMessage('Food name cannot be empty.'),
  body('category').optional().isIn(FOOD_CATEGORIES).withMessage('Invalid food category.'),
  body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1.'),
  body('unit').optional().isIn(QUANTITY_UNITS).withMessage('Invalid quantity unit.'),
  body('status').optional().isIn(LISTING_STATUSES).withMessage('Invalid listing status.'),
  body('dietaryType').optional().isIn(DIETARY_TYPES),
  body('availableFrom').optional().isISO8601(),
  body('availableUntil').optional().isISO8601(),
  body('expiryDeadline').optional().isISO8601(),
];

const foodIdParamValidation = [
  param('id').isMongoId().withMessage('Invalid listing ID.'),
];

module.exports = {
  createFoodValidation,
  updateFoodValidation,
  foodIdParamValidation,
};
