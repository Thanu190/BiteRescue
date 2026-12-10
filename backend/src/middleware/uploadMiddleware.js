const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { getEnv } = require('../config/env');
const { ApiError } = require('../utils/ApiError');

const uploadsDir = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ['.png', '.jpg', '.jpeg', '.webp'].includes(ext) ? ext : '.jpg';
    cb(null, `food-${Date.now()}-${Math.round(Math.random() * 1e6)}${safeExt}`);
  },
});

function fileFilter(req, file, cb) {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(new ApiError(400, 'Only PNG, JPG, and WEBP image files are permitted.'));
  }
  return cb(null, true);
}

const { uploadMaxBytes } = getEnv();

const uploadFoodImage = multer({
  storage,
  fileFilter,
  limits: { fileSize: uploadMaxBytes },
});

module.exports = { uploadFoodImage, uploadsDir };
