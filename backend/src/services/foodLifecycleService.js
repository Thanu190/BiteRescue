const { FoodListing } = require('../models/FoodListing');

/**
 * Automatically transitions open listings whose collection deadline has passed
 * into 'Expired' status so queries and pickup request checks remain consistent.
 */
async function syncExpiredListings() {
  const now = new Date();
  await FoodListing.updateMany(
    {
      status: { $in: ['Available', 'Requested'] },
      expiryDeadline: { $lte: now },
    },
    { $set: { status: 'Expired' } }
  );
}

module.exports = { syncExpiredListings };
