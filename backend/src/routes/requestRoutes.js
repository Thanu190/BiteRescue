const express = require('express');
const requestController = require('../controllers/requestController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  createRequestValidation,
  requestIdParamValidation,
  updateRequestStatusValidation,
} = require('../validators/requestValidators');

const router = express.Router();

router.use(requireAuth);

router.post(
  '/',
  requireRole('NGO'),
  createRequestValidation,
  validateRequest,
  requestController.createRequest
);

router.get('/my-requests', requireRole('NGO'), requestController.getMyRequests);
router.get('/incoming', requireRole('DONOR'), requestController.getIncomingRequests);
router.get('/history', requestController.getDonationHistory);

router.get('/:id', requestIdParamValidation, validateRequest, requestController.getRequestById);

router.patch(
  '/:id/approve',
  requireRole('DONOR'),
  requestIdParamValidation,
  validateRequest,
  requestController.approveRequest
);

router.patch(
  '/:id/reject',
  requireRole('DONOR'),
  requestIdParamValidation,
  validateRequest,
  requestController.rejectRequest
);

router.patch(
  '/:id/cancel',
  requireRole('NGO'),
  requestIdParamValidation,
  validateRequest,
  requestController.cancelRequest
);

router.patch(
  '/:id/status',
  updateRequestStatusValidation,
  validateRequest,
  requestController.updateRequestStatus
);

module.exports = router;
