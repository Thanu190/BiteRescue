const jwt = require('jsonwebtoken');
const { getEnv } = require('../config/env');

function signAccessToken(user) {
  const { jwtSecret, jwtExpiresIn } = getEnv();
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    jwtSecret,
    { expiresIn: jwtExpiresIn }
  );
}

function verifyAccessToken(token) {
  const { jwtSecret } = getEnv();
  return jwt.verify(token, jwtSecret);
}

module.exports = { signAccessToken, verifyAccessToken };
