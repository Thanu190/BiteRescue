const { FoodListing } = require('../models/FoodListing');
const { DonationRequest, VALID_TRANSITIONS } = require('../models/DonationRequest');
const { ApiError } = require('../utils/ApiError');
const { serializeDonationRequest } = require('../utils/serializers');
const { syncExpiredListings } = require('../services/foodLifecycleService');
const { createNotification } = require('../services/notificationService');

const STATUS_ALIASES = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  PICKED_UP: 'PICKED_UP',
  'PICKED UP': 'PICKED_UP',
  COMPLETED: 'COMPLETED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
};

function normalizeRequestStatus(input) {
  const key = String(input || '').trim().toUpperCase().replace(/\s+/g, '_');
  return STATUS_ALIASES[key] || null;
}

async function applyStatusTransition({ request, nextStatus, actor }) {
  const currentStatus = request.status;
  const allowedNext = VALID_TRANSITIONS[currentStatus] || [];

  if (!allowedNext.includes(nextStatus)) {
    throw new ApiError(
      400,
      `Invalid status transition from ${currentStatus} to ${nextStatus}.`
    );
  }

  const isDonorOwner = request.donor.toString() === actor._id.toString();
  const isNgoOwner = request.ngo.toString() === actor._id.toString();

  if (actor.role === 'DONOR') {
    if (!isDonorOwner) {
      throw new ApiError(403, 'You can only manage requests for your own listings.');
    }
    if (!['APPROVED', 'REJECTED', 'COMPLETED'].includes(nextStatus)) {
      throw new ApiError(403, 'Donors cannot perform this status update.');
    }
  } else if (actor.role === 'NGO') {
    if (!isNgoOwner) {
      throw new ApiError(403, 'You can only manage your own pickup requests.');
    }
    if (!['CANCELLED', 'PICKED_UP', 'COMPLETED'].includes(nextStatus)) {
      throw new ApiError(403, 'NGOs cannot perform this status update.');
    }
  } else {
    throw new ApiError(403, 'Unauthorized role.');
  }

  const food = await FoodListing.findById(request.foodListing);

  if (nextStatus === 'APPROVED') {
    if (!food || food.isExpiredNow() || ['Expired', 'Completed', 'Unavailable'].includes(food.status)) {
      throw new ApiError(400, 'Cannot approve a request for an expired or closed listing.');
    }
    if (request.requestedQuantity > food.remainingQuantity) {
      throw new ApiError(400, 'Insufficient remaining food quantity to approve this request.');
    }
    food.remainingQuantity = Math.max(0, food.remainingQuantity - request.requestedQuantity);
    food.status = 'Approved';
    await food.save();

    await createNotification({
      recipient: request.ngo,
      role: 'NGO',
      type: 'request_approved',
      title: 'Pickup request approved',
      message: `${actor.organizationName} approved your request for ${request.requestedQuantity} ${food.unit} of ${food.foodName}.`,
      link: '/ngo/approved',
      relatedFood: food._id,
      relatedRequest: request._id,
    });
  } else if (nextStatus === 'REJECTED') {
    if (food) {
      const otherActive = await DonationRequest.exists({
        _id: { $ne: request._id },
        foodListing: food._id,
        status: { $in: ['PENDING', 'APPROVED', 'PICKED_UP'] },
      });
      if (!otherActive && !food.isExpiredNow() && food.status === 'Requested') {
        food.status = 'Available';
        await food.save();
      }
      await createNotification({
        recipient: request.ngo,
        role: 'NGO',
        type: 'request_rejected',
        title: 'Pickup request declined',
        message: `${actor.organizationName} could not approve your request for ${food.foodName}.`,
        link: '/ngo/requests',
        relatedFood: food._id,
        relatedRequest: request._id,
      });
    }
  } else if (nextStatus === 'CANCELLED') {
    if (food) {
      if (currentStatus === 'APPROVED') {
        food.remainingQuantity = Math.min(
          food.quantity,
          food.remainingQuantity + request.requestedQuantity
        );
      }
      const otherActive = await DonationRequest.exists({
        _id: { $ne: request._id },
        foodListing: food._id,
        status: { $in: ['PENDING', 'APPROVED', 'PICKED_UP'] },
      });
      if (!otherActive && !food.isExpiredNow() && ['Requested', 'Approved'].includes(food.status)) {
        food.status = 'Available';
      }
      await food.save();
    }
  } else if (nextStatus === 'COMPLETED') {
    if (food) {
      food.status = 'Completed';
      await food.save();
      await createNotification({
        recipient: request.donor,
        role: 'DONOR',
        type: 'pickup_completed',
        title: 'Pickup completed',
        message: `Collection of ${request.requestedQuantity} ${food.unit} of ${food.foodName} is marked completed.`,
        link: '/donor/history',
        relatedFood: food._id,
        relatedRequest: request._id,
      });
    }
  }

  request.status = nextStatus;
  await request.save();
  await request.populate([
    { path: 'foodListing', select: 'foodName category unit pickupAddress pickupInstructions availableUntil' },
    { path: 'donor', select: 'organizationName' },
    { path: 'ngo', select: 'organizationName registrationNumber serviceArea' },
  ]);

  return serializeDonationRequest(request);
}

async function createRequest(req, res, next) {
  try {
    await syncExpiredListings();

    const { foodId, requestedQuantity, contactPerson, contactPhone, pickupNotes } = req.body;
    const food = await FoodListing.findById(foodId);

    if (!food) {
      return next(new ApiError(404, 'Food listing not found.'));
    }

    if (
      food.isExpiredNow() ||
      ['Expired', 'Completed', 'Unavailable', 'Draft'].includes(food.status)
    ) {
      return next(
        new ApiError(400, 'This food listing is no longer accepting pickup requests.')
      );
    }

    const qty = Number(requestedQuantity);
    if (qty > food.remainingQuantity) {
      return next(
        new ApiError(
          400,
          `Requested quantity (${qty}) exceeds available ${food.remainingQuantity} ${food.unit}.`
        )
      );
    }

    const existingActive = await DonationRequest.findOne({
      foodListing: food._id,
      ngo: req.user._id,
      status: { $in: ['PENDING', 'APPROVED', 'PICKED_UP'] },
    });

    if (existingActive) {
      return next(
        new ApiError(409, 'You already have an active pickup request for this listing.')
      );
    }

    const created = await DonationRequest.create({
      foodListing: food._id,
      donor: food.donor,
      ngo: req.user._id,
      requestedQuantity: qty,
      contactPerson: contactPerson.trim(),
      contactPhone: contactPhone.trim(),
      pickupNotes: pickupNotes?.trim() || 'Standard NGO pickup scheduled.',
      status: 'PENDING',
    });

    if (food.status === 'Available') {
      food.status = 'Requested';
      await food.save();
    }

    await createNotification({
      recipient: food.donor,
      role: 'DONOR',
      type: 'request_received',
      title: 'New pickup request received',
      message: `${req.user.organizationName} requested ${qty} ${food.unit} of ${food.foodName}.`,
      link: '/donor/requests',
      relatedFood: food._id,
      relatedRequest: created._id,
    });

    await created.populate([
      { path: 'foodListing', select: 'foodName category unit pickupAddress pickupInstructions availableUntil' },
      { path: 'donor', select: 'organizationName' },
      { path: 'ngo', select: 'organizationName registrationNumber serviceArea' },
    ]);

    return res.status(201).json({
      success: true,
      request: serializeDonationRequest(created),
    });
  } catch (err) {
    return next(err);
  }
}

async function getMyRequests(req, res, next) {
  try {
    const docs = await DonationRequest.find({ ngo: req.user._id })
      .populate('foodListing', 'foodName category unit pickupAddress pickupInstructions availableUntil')
      .populate('donor', 'organizationName')
      .populate('ngo', 'organizationName registrationNumber serviceArea')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      requests: docs.map(serializeDonationRequest),
    });
  } catch (err) {
    return next(err);
  }
}

async function getIncomingRequests(req, res, next) {
  try {
    const docs = await DonationRequest.find({ donor: req.user._id })
      .populate('foodListing', 'foodName category unit pickupAddress pickupInstructions availableUntil')
      .populate('donor', 'organizationName')
      .populate('ngo', 'organizationName registrationNumber serviceArea')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      requests: docs.map(serializeDonationRequest),
    });
  } catch (err) {
    return next(err);
  }
}

async function getRequestById(req, res, next) {
  try {
    const doc = await DonationRequest.findById(req.params.id)
      .populate('foodListing', 'foodName category unit pickupAddress pickupInstructions availableUntil')
      .populate('donor', 'organizationName')
      .populate('ngo', 'organizationName registrationNumber serviceArea');

    if (!doc) {
      return next(new ApiError(404, 'Pickup request not found.'));
    }

    const isOwner =
      doc.donor._id.toString() === req.user._id.toString() ||
      doc.ngo._id.toString() === req.user._id.toString();

    if (!isOwner) {
      return next(new ApiError(403, 'You do not have permission to view this request.'));
    }

    return res.status(200).json({
      success: true,
      request: serializeDonationRequest(doc),
    });
  } catch (err) {
    return next(err);
  }
}

async function approveRequest(req, res, next) {
  try {
    await syncExpiredListings();
    const request = await DonationRequest.findById(req.params.id);
    if (!request) return next(new ApiError(404, 'Pickup request not found.'));
    const updated = await applyStatusTransition({
      request,
      nextStatus: 'APPROVED',
      actor: req.user,
    });
    return res.status(200).json({ success: true, request: updated });
  } catch (err) {
    return next(err);
  }
}

async function rejectRequest(req, res, next) {
  try {
    const request = await DonationRequest.findById(req.params.id);
    if (!request) return next(new ApiError(404, 'Pickup request not found.'));
    const updated = await applyStatusTransition({
      request,
      nextStatus: 'REJECTED',
      actor: req.user,
    });
    return res.status(200).json({ success: true, request: updated });
  } catch (err) {
    return next(err);
  }
}

async function cancelRequest(req, res, next) {
  try {
    const request = await DonationRequest.findById(req.params.id);
    if (!request) return next(new ApiError(404, 'Pickup request not found.'));
    const updated = await applyStatusTransition({
      request,
      nextStatus: 'CANCELLED',
      actor: req.user,
    });
    return res.status(200).json({ success: true, request: updated });
  } catch (err) {
    return next(err);
  }
}

async function updateRequestStatus(req, res, next) {
  try {
    await syncExpiredListings();
    const normalized = normalizeRequestStatus(req.body.status);
    if (!normalized) {
      return next(new ApiError(400, 'Invalid pickup request status.'));
    }

    const request = await DonationRequest.findById(req.params.id);
    if (!request) {
      return next(new ApiError(404, 'Pickup request not found.'));
    }

    const updated = await applyStatusTransition({
      request,
      nextStatus: normalized,
      actor: req.user,
    });

    return res.status(200).json({
      success: true,
      request: updated,
    });
  } catch (err) {
    return next(err);
  }
}

async function getDonationHistory(req, res, next) {
  try {
    await syncExpiredListings();

    if (req.user.role === 'DONOR') {
      const [completedRequests, expiredListings] = await Promise.all([
        DonationRequest.find({ donor: req.user._id, status: 'COMPLETED' })
          .populate('foodListing', 'foodName category unit')
          .populate('donor', 'organizationName')
          .populate('ngo', 'organizationName')
          .sort({ updatedAt: -1 }),
        FoodListing.find({ donor: req.user._id, status: 'Expired' }).sort({
          expiryDeadline: -1,
        }),
      ]);

      const completedRows = completedRequests.map((r) => ({
        id: r._id.toString(),
        foodName: r.foodListing?.foodName || 'Food listing',
        category: r.foodListing?.category || 'Other',
        quantity: r.requestedQuantity,
        unit: r.foodListing?.unit || 'Meals',
        donorId: r.donor?._id?.toString(),
        donorName: r.donor?.organizationName || req.user.organizationName,
        ngoId: r.ngo?._id?.toString(),
        ngoName: r.ngo?.organizationName || 'Partner NGO',
        date: r.updatedAt,
        status: 'Completed',
      }));

      const expiredRows = expiredListings.map((f) => ({
        id: f._id.toString(),
        foodName: f.foodName,
        category: f.category,
        quantity: f.quantity,
        unit: f.unit,
        donorId: req.user._id.toString(),
        donorName: req.user.organizationName,
        ngoId: '—',
        ngoName: 'No collection scheduled',
        date: f.expiryDeadline || f.updatedAt,
        status: 'Expired',
      }));

      const history = [...completedRows, ...expiredRows].sort(
        (a, b) => new Date(b.date) - new Date(a.date)
      );

      return res.status(200).json({ success: true, history });
    }

    const completedNgo = await DonationRequest.find({
      ngo: req.user._id,
      status: 'COMPLETED',
    })
      .populate('foodListing', 'foodName category unit')
      .populate('donor', 'organizationName')
      .populate('ngo', 'organizationName')
      .sort({ updatedAt: -1 });

    const history = completedNgo.map((r) => ({
      id: r._id.toString(),
      foodName: r.foodListing?.foodName || 'Food listing',
      category: r.foodListing?.category || 'Other',
      quantity: r.requestedQuantity,
      unit: r.foodListing?.unit || 'Meals',
      donorId: r.donor?._id?.toString(),
      donorName: r.donor?.organizationName || 'Food donor',
      ngoId: req.user._id.toString(),
      ngoName: req.user.organizationName,
      date: r.updatedAt,
      status: 'Completed',
    }));

    return res.status(200).json({ success: true, history });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createRequest,
  getMyRequests,
  getIncomingRequests,
  getRequestById,
  approveRequest,
  rejectRequest,
  cancelRequest,
  updateRequestStatus,
  getDonationHistory,
};
