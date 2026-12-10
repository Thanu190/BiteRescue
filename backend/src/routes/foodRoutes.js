const express = require('express');
const foodController = require('../controllers/foodController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { uploadFoodImage } = require('../middleware/uploadMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  createFoodValidation,
  updateFoodValidation,
  foodIdParamValidation,
} = require('../validators/foodValidators');

const router = express.Router();

router.use(requireAuth);

router.get('/', foodController.getFoodListings);
router.get('/my-listings', requireRole('DONOR'), foodController.getMyListings);

router.post(
  '/',
  requireRole('DONOR'),
  uploadFoodImage.single('imageFile'),
  createFoodValidation,
  validateRequest,
  foodController.createFood
);

router.get('/:id', foodIdParamValidation, validateRequest, foodController.getFoodById);

router.put(
  '/:id',
  requireRole('DONOR'),
  uploadFoodImage.single('imageFile'),
  updateFoodValidation,
  validateRequest,
  foodController.updateFood
);

router.patch(
  '/:id',
  requireRole('DONOR'),
  uploadFoodImage.single('imageFile'),
  updateFoodValidation,
  validateRequest,
  foodController.updateFood
);

router.patch(
  '/:id/unavailable',
  requireRole('DONOR'),
  foodIdParamValidation,
  validateRequest,
  foodController.markFoodUnavailable
);

router.delete(
  '/:id',
  requireRole('DONOR'),
  foodIdParamValidation,
  validateRequest,
  foodController.deleteFood
);

module.exports = router;
