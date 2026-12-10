const { ApiError } = require('../utils/ApiError');

function requireRole(...allowedRoles) {
  const normalizedAllowed = allowedRoles.map((r) => String(r).toUpperCase());

  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }
    const userRole = String(req.user.role || '').toUpperCase();
    if (!normalizedAllowed.includes(userRole)) {
      return next(
        new ApiError(403, 'You do not have permission to perform this action.')
      );
    }
    return next();
  };
}

module.exports = { requireRole };
