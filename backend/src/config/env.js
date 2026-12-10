const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function getEnv() {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret && process.env.NODE_ENV !== 'test') {
    throw new Error('JWT_SECRET environment variable is required.');
  }

  return {
    port: Number(process.env.PORT) || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/foodloop',
    jwtSecret: jwtSecret || 'test-only-ephemeral-secret-key-not-for-prod',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    uploadMaxBytes: (Number(process.env.UPLOAD_MAX_SIZE_MB) || 4) * 1024 * 1024,
  };
}

module.exports = { getEnv };
