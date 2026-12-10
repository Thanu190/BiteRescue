const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s-]{8,14}$/;

export function validateEmail(email) {
  if (!email || !email.trim()) return 'Email address is required.';
  if (!EMAIL_REGEX.test(email.trim())) return 'Enter a valid email address.';
  return '';
}

export function validatePhone(phone) {
  if (!phone || !phone.trim()) return 'Phone number is required.';
  if (!PHONE_REGEX.test(phone.trim())) return 'Enter a valid phone number (10+ digits).';
  return '';
}

export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  return '';
}

export function validateSignInForm({ email, password }) {
  const errors = {};
  const emailErr = validateEmail(email);
  if (emailErr) errors.email = emailErr;
  if (!password) errors.password = 'Password is required.';
  return errors;
}

export function validateRegistrationForm(values) {
  const errors = {};
  if (!values.role) errors.role = 'Please select an account type.';

  if (!values.organizationName?.trim()) {
    errors.organizationName =
      values.role === 'ngo' ? 'NGO name is required.' : 'Organization name is required.';
  }
  if (!values.contactPerson?.trim()) {
    errors.contactPerson = 'Contact person name is required.';
  }

  const emailErr = validateEmail(values.email);
  if (emailErr) errors.email = emailErr;

  const phoneErr = validatePhone(values.phone);
  if (phoneErr) errors.phone = phoneErr;

  const passwordErr = validatePassword(values.password);
  if (passwordErr) errors.password = passwordErr;

  if (values.role === 'donor' && !values.organizationType) {
    errors.organizationType = 'Select an organization type.';
  }
  if (values.role === 'ngo' && !values.serviceArea?.trim()) {
    errors.serviceArea = 'Service area is required.';
  }

  return errors;
}

export function validateFoodListingForm(values) {
  const errors = {};

  if (!values.foodName?.trim()) errors.foodName = 'Food name is required.';
  if (!values.category) errors.category = 'Select a food category.';
  if (!values.description?.trim()) errors.description = 'Brief description helps NGOs plan distribution.';

  const qty = Number(values.quantity);
  if (!values.quantity || Number.isNaN(qty) || qty <= 0) {
    errors.quantity = 'Enter a valid quantity greater than 0.';
  }
  if (!values.unit) errors.unit = 'Select a unit.';

  if (!values.pickupAddress?.trim()) errors.pickupAddress = 'Pickup address is required.';
  if (!values.locality?.trim()) errors.locality = 'Area or locality is required.';

  if (!values.availableFrom) errors.availableFrom = 'Specify when food is available from.';
  if (!values.availableUntil) errors.availableUntil = 'Specify an availability end time.';
  if (!values.expiryDeadline) errors.expiryDeadline = 'Specify an expiry or collection deadline.';

  if (values.availableFrom && values.availableUntil) {
    if (new Date(values.availableUntil) <= new Date(values.availableFrom)) {
      errors.availableUntil = 'End time must be after the start time.';
    }
  }

  if (values.availableFrom && values.expiryDeadline) {
    if (new Date(values.expiryDeadline) < new Date(values.availableFrom)) {
      errors.expiryDeadline = 'Collection deadline cannot be earlier than availability start.';
    }
  }

  return errors;
}

export function validatePickupRequestForm(values, maxQuantity) {
  const errors = {};
  const qty = Number(values.requestedQuantity);
  if (!values.requestedQuantity || Number.isNaN(qty) || qty <= 0) {
    errors.requestedQuantity = 'Enter a quantity greater than 0.';
  } else if (maxQuantity && qty > maxQuantity) {
    errors.requestedQuantity = `Requested quantity cannot exceed available ${maxQuantity}.`;
  }
  if (!values.contactPhone?.trim()) {
    errors.contactPhone = 'Contact phone for pickup coordination is required.';
  }
  if (!values.contactPerson?.trim()) {
    errors.contactPerson = 'Coordinator name is required.';
  }
  return errors;
}
