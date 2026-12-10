const express = require('express');
const userController = require('../controllers/userController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { updateProfileValidation } = require('../validators/authValidators');

const router = express.Router();

router.use(requireAuth);

router.get('/profile', userController.getProfile);
router.put('/profile', updateProfileValidation, validateRequest, userController.updateProfile);
router.patch('/profile', updateProfileValidation, validateRequest, userController.updateProfile);

module.exports = router;
