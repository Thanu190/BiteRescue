const { FoodListing } = require('../models/FoodListing');
const { DonationRequest } = require('../models/DonationRequest');
const { Notification } = require('../models/Notification');
const {
  serializeFoodListing,
  serializeDonationRequest,
  serializeNotification,
} = require('../utils/serializers');
const { syncExpiredListings } = require('../services/foodLifecycleService');

async function getDonorDashboard(req, res, next) {
  try {
    await syncExpiredListings();

    const donorId = req.user._id;
    const now = new Date();
    const soonThreshold = new Date(now.getTime() + 5 * 3600 * 1000);

    const [activeListings, pendingRequests, completedCount, expiringSoonListings, notifications] =
      await Promise.all([
        FoodListing.find({
          donor: donorId,
          status: { $in: ['Available', 'Requested', 'Approved'] },
        })
          .populate('donor', 'organizationName organizationType phone')
          .sort({ createdAt: -1 }),
        DonationRequest.find({
          donor: donorId,
          status: 'PENDING',
        })
          .populate('foodListing', 'foodName category unit pickupAddress pickupInstructions availableUntil')
          .populate('donor', 'organizationName')
          .populate('ngo', 'organizationName registrationNumber serviceArea')
          .sort({ createdAt: -1 }),
        FoodListing.countDocuments({ donor: donorId, status: 'Completed' }),
        FoodListing.find({
          donor: donorId,
          status: { $in: ['Available', 'Requested', 'Approved'] },
          expiryDeadline: { $gt: now, $lte: soonThreshold },
        }).sort({ expiryDeadline: 1 }),
        Notification.find({ recipient: donorId }).sort({ createdAt: -1 }).limit(8),
      ]);

    return res.status(200).json({
      success: true,
      summary: {
        activeListingsCount: activeListings.length,
        pendingRequestsCount: pendingRequests.length,
        completedDonationsCount: completedCount,
        expiringSoonCount: expiringSoonListings.length,
      },
      activeListings: activeListings.map(serializeFoodListing),
      expiringSoonListings: expiringSoonListings.map(serializeFoodListing),
      pendingRequests: pendingRequests.map(serializeDonationRequest),
      recentActivity: notifications.map(serializeNotification),
    });
  } catch (err) {
    return next(err);
  }
}

async function getNgoDashboard(req, res, next) {
  try {
    await syncExpiredListings();

    const ngoId = req.user._id;

    const [availableListings, myRequests, notifications] = await Promise.all([
      FoodListing.find({ status: { $in: ['Available', 'Requested'] } })
        .populate('donor', 'organizationName organizationType phone')
        .sort({ createdAt: -1 })
        .limit(12),
      DonationRequest.find({ ngo: ngoId })
        .populate('foodListing', 'foodName category unit pickupAddress pickupInstructions availableUntil')
        .populate('donor', 'organizationName')
        .populate('ngo', 'organizationName registrationNumber serviceArea')
        .sort({ createdAt: -1 }),
      Notification.find({ recipient: ngoId }).sort({ createdAt: -1 }).limit(8),
    ]);

    const pendingRequests = myRequests.filter((r) => r.status === 'PENDING');
    const approvedPickups = myRequests.filter(
      (r) => r.status === 'APPROVED' || r.status === 'PICKED_UP'
    );
    const completedCount = myRequests.filter((r) => r.status === 'COMPLETED').length;

    return res.status(200).json({
      success: true,
      summary: {
        availableFoodCount: availableListings.length,
        pendingRequestsCount: pendingRequests.length,
        approvedPickupsCount: approvedPickups.length,
        completedCollectionsCount: completedCount,
      },
      availableListings: availableListings.map(serializeFoodListing),
      upcomingPickups: approvedPickups.map(serializeDonationRequest),
      recentActivity: notifications.map(serializeNotification),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getDonorDashboard, getNgoDashboard };
