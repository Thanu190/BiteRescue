/**
 * Validates image references (local upload path, https URL, or safe image data URI).
 * Rejects javascript: or SVG script payloads.
 */
function sanitizeImageReference(value) {
  if (!value || typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('/uploads/')) return trimmed;
  if (/^https?:\/\/[^\s]+$/i.test(trimmed)) return trimmed;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

function serializeFoodListing(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  const donorObj = obj.donor && typeof obj.donor === 'object' ? obj.donor : null;

  return {
    id: (obj._id || obj.id).toString(),
    donorId: donorObj ? (donorObj._id || donorObj.id).toString() : obj.donor?.toString(),
    donorName: donorObj?.organizationName || obj.donorName || '',
    donorType: donorObj?.organizationType || obj.donorType || 'Food business',
    donorPhone: donorObj?.phone || obj.donorPhone || '',
    foodName: obj.foodName,
    category: obj.category,
    description: obj.description,
    quantity: obj.quantity,
    remainingQuantity: obj.remainingQuantity,
    unit: obj.unit,
    preparedAt: obj.preparedAt,
    pickupAddress: obj.pickupAddress,
    locality: obj.locality,
    pickupInstructions: obj.pickupInstructions,
    availableFrom: obj.availableFrom,
    availableUntil: obj.availableUntil,
    expiryDeadline: obj.expiryDeadline,
    dietaryType: obj.dietaryType,
    allergens: obj.allergens,
    storageInstructions: obj.storageInstructions,
    safetyNotes: obj.safetyNotes,
    image: obj.image || '',
    status: obj.status,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

function serializeDonationRequest(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  const foodObj = obj.foodListing && typeof obj.foodListing === 'object' ? obj.foodListing : null;
  const donorObj = obj.donor && typeof obj.donor === 'object' ? obj.donor : null;
  const ngoObj = obj.ngo && typeof obj.ngo === 'object' ? obj.ngo : null;

  return {
    id: (obj._id || obj.id).toString(),
    foodId: foodObj ? (foodObj._id || foodObj.id).toString() : obj.foodListing?.toString(),
    foodName: foodObj?.foodName || '',
    category: foodObj?.category || '',
    unit: foodObj?.unit || 'Meals',
    pickupAddress: foodObj?.pickupAddress || '',
    pickupInstructions: foodObj?.pickupInstructions || '',
    availableUntil: foodObj?.availableUntil || null,
    donorId: donorObj ? (donorObj._id || donorObj.id).toString() : obj.donor?.toString(),
    donorName: donorObj?.organizationName || '',
    ngoId: ngoObj ? (ngoObj._id || ngoObj.id).toString() : obj.ngo?.toString(),
    ngoName: ngoObj?.organizationName || '',
    ngoRegistration: ngoObj?.registrationNumber || '',
    ngoServiceArea: ngoObj?.serviceArea || '',
    contactPerson: obj.contactPerson,
    contactPhone: obj.contactPhone,
    requestedQuantity: obj.requestedQuantity,
    pickupNotes: obj.pickupNotes,
    status: obj.status,
    requestedAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

function serializeNotification(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  return {
    id: (obj._id || obj.id).toString(),
    role: obj.role,
    type: obj.type,
    title: obj.title,
    message: obj.message,
    link: obj.link || '',
    read: Boolean(obj.read),
    createdAt: obj.createdAt,
  };
}

module.exports = {
  sanitizeImageReference,
  serializeFoodListing,
  serializeDonationRequest,
  serializeNotification,
};
