const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/donor', requireRole('DONOR'), dashboardController.getDonorDashboard);
router.get('/ngo', requireRole('NGO'), dashboardController.getNgoDashboard);

module.exports = router;
