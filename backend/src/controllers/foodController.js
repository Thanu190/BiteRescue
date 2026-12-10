const { FoodListing } = require('../models/FoodListing');
const { DonationRequest } = require('../models/DonationRequest');
const { ApiError } = require('../utils/ApiError');
const { sanitizeImageReference, serializeFoodListing } = require('../utils/serializers');
const { syncExpiredListings } = require('../services/foodLifecycleService');

function resolveImageInput(req) {
  if (req.file) {
    return `/uploads/${req.file.filename}`;
  }
  const candidate = req.body.image || req.body.imagePreview || '';
  return sanitizeImageReference(candidate);
}

async function createFood(req, res, next) {
  try {
    const isDraft =
      req.body.isDraft === true ||
      req.body.isDraft === 'true' ||
      req.body.status === 'Draft';

    const quantity = Number(req.body.quantity || 1);
    const now = new Date();
    const defaultUntil = new Date(now.getTime() + 4 * 3600 * 1000);
    const defaultExpiry = new Date(now.getTime() + 6 * 3600 * 1000);

    const listing = await FoodListing.create({
      donor: req.user._id,
      foodName: req.body.foodName.trim(),
      category: req.body.category || 'Cooked meals',
      description: req.body.description?.trim() || '',
      quantity,
      remainingQuantity: quantity,
      unit: req.body.unit || 'Meals',
      preparedAt: req.body.preparedAt ? new Date(req.body.preparedAt) : now,
      pickupAddress: req.body.pickupAddress?.trim() || req.user.address || '',
      locality: req.body.locality?.trim() || req.user.locality || '',
      pickupInstructions:
        req.body.pickupInstructions?.trim() || 'Coordinate at main reception.',
      availableFrom: req.body.availableFrom ? new Date(req.body.availableFrom) : now,
      availableUntil: req.body.availableUntil ? new Date(req.body.availableUntil) : defaultUntil,
      expiryDeadline: req.body.expiryDeadline ? new Date(req.body.expiryDeadline) : defaultExpiry,
      dietaryType: req.body.dietaryType || 'Vegetarian',
      allergens: req.body.allergens?.trim() || 'None specified',
      storageInstructions:
        req.body.storageInstructions?.trim() || 'Keep covered in clean container.',
      safetyNotes:
        req.body.safetyNotes?.trim() || 'Surplus fresh food safe for immediate redistribution.',
      image: resolveImageInput(req),
      status: isDraft ? 'Draft' : 'Available',
    });

    await listing.populate('donor', 'organizationName organizationType phone');

    return res.status(201).json({
      success: true,
      listing: serializeFoodListing(listing),
    });
  } catch (err) {
    return next(err);
  }
}

async function getFoodListings(req, res, next) {
  try {
    await syncExpiredListings();

    const {
      status,
      category,
      locality,
      search,
      sort = 'newest',
      onlyAvailableForNgo,
      donorId,
      page,
      limit,
    } = req.query;

    const query = {};

    if (donorId) {
      query.donor = donorId;
    } else if (onlyAvailableForNgo === 'true') {
      query.status = { $in: ['Available', 'Requested'] };
    } else if (!status || status === 'all') {
      // Exclude drafts from general browse unless querying a specific donor
      query.status = { $ne: 'Draft' };
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (locality && locality !== 'all') {
      query.locality = { $regex: locality.trim(), $options: 'i' };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { foodName: regex },
        { description: regex },
        { locality: regex },
      ];
    }

    const sortSpec =
      sort === 'expiry'
        ? { expiryDeadline: 1 }
        : sort === 'quantity'
        ? { quantity: -1 }
        : { createdAt: -1 };

    let dbQuery = FoodListing.find(query)
      .populate('donor', 'organizationName organizationType phone')
      .sort(sortSpec);

    const pageNum = Number(page);
    const limitNum = Number(limit);
    if (pageNum > 0 && limitNum > 0) {
      dbQuery = dbQuery.skip((pageNum - 1) * limitNum).limit(Math.min(limitNum, 50));
    }

    const [docs, total] = await Promise.all([
      dbQuery.exec(),
      FoodListing.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      total,
      listings: docs.map(serializeFoodListing),
    });
  } catch (err) {
    return next(err);
  }
}

async function getMyListings(req, res, next) {
  try {
    await syncExpiredListings();

    const { status, category, search, sort = 'newest' } = req.query;
    const query = { donor: req.user._id };

    if (status && status !== 'all') query.status = status;
    if (category && category !== 'all') query.category = category;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ foodName: regex }, { locality: regex }, { description: regex }];
    }

    const sortSpec =
      sort === 'expiry' ? { expiryDeadline: 1 } : { createdAt: -1 };

    const docs = await FoodListing.find(query)
      .populate('donor', 'organizationName organizationType phone')
      .sort(sortSpec);

    return res.status(200).json({
      success: true,
      listings: docs.map(serializeFoodListing),
    });
  } catch (err) {
    return next(err);
  }
}

async function getFoodById(req, res, next) {
  try {
    await syncExpiredListings();

    const listing = await FoodListing.findById(req.params.id).populate(
      'donor',
      'organizationName organizationType phone'
    );

    if (!listing) {
      return next(new ApiError(404, 'Food listing could not be found.'));
    }

    return res.status(200).json({
      success: true,
      listing: serializeFoodListing(listing),
    });
  } catch (err) {
    return next(err);
  }
}

async function updateFood(req, res, next) {
  try {
    await syncExpiredListings();

    const listing = await FoodListing.findById(req.params.id);
    if (!listing) {
      return next(new ApiError(404, 'Food listing not found.'));
    }

    if (listing.donor.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'You can only modify your own food listings.'));
    }

    if (listing.status === 'Completed') {
      return next(new ApiError(400, 'Completed donations cannot be modified.'));
    }

    const updatableFields = [
      'foodName',
      'category',
      'description',
      'unit',
      'pickupAddress',
      'locality',
      'pickupInstructions',
      'dietaryType',
      'allergens',
      'storageInstructions',
      'safetyNotes',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        listing[field] = String(req.body[field]).trim();
      }
    });

    if (req.body.quantity !== undefined) {
      const qty = Number(req.body.quantity);
      listing.quantity = qty;
      listing.remainingQuantity = qty;
    }

    ['preparedAt', 'availableFrom', 'availableUntil', 'expiryDeadline'].forEach((dateField) => {
      if (req.body[dateField]) {
        listing[dateField] = new Date(req.body[dateField]);
      }
    });

    if (req.file) {
      listing.image = `/uploads/${req.file.filename}`;
    } else if (req.body.image !== undefined || req.body.imagePreview !== undefined) {
      listing.image = sanitizeImageReference(req.body.image || req.body.imagePreview);
    }

    if (req.body.isDraft === true || req.body.isDraft === 'true') {
      listing.status = 'Draft';
    } else if (req.body.status !== undefined) {
      listing.status = req.body.status;
    }

    await listing.save();
    await listing.populate('donor', 'organizationName organizationType phone');

    return res.status(200).json({
      success: true,
      listing: serializeFoodListing(listing),
    });
  } catch (err) {
    return next(err);
  }
}

async function markFoodUnavailable(req, res, next) {
  try {
    const listing = await FoodListing.findById(req.params.id);
    if (!listing) {
      return next(new ApiError(404, 'Food listing not found.'));
    }

    if (listing.donor.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'You can only update your own food listings.'));
    }

    if (listing.status === 'Completed' || listing.status === 'Expired') {
      return next(
        new ApiError(400, `Cannot mark a ${listing.status.toLowerCase()} listing unavailable.`)
      );
    }

    listing.status = 'Unavailable';
    await listing.save();
    await listing.populate('donor', 'organizationName organizationType phone');

    return res.status(200).json({
      success: true,
      listing: serializeFoodListing(listing),
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteFood(req, res, next) {
  try {
    const listing = await FoodListing.findById(req.params.id);
    if (!listing) {
      return next(new ApiError(404, 'Food listing not found.'));
    }

    if (listing.donor.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'You can only delete your own food listings.'));
    }

    const activePickup = await DonationRequest.exists({
      foodListing: listing._id,
      status: { $in: ['APPROVED', 'PICKED_UP'] },
    });

    if (activePickup) {
      return next(
        new ApiError(
          400,
          'Cannot delete a listing with an approved or in-progress pickup.'
        )
      );
    }

    await DonationRequest.updateMany(
      { foodListing: listing._id, status: 'PENDING' },
      { $set: { status: 'CANCELLED' } }
    );

    await listing.deleteOne();

    return res.status(200).json({
      success: true,
      deleted: true,
      id: req.params.id,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createFood,
  getFoodListings,
  getMyListings,
  getFoodById,
  updateFood,
  markFoodUnavailable,
  deleteFood,
};
