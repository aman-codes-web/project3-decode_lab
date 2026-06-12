const jwt = require('jsonwebtoken');

const secretKey = process.env.JWT_SECRET;

if (!secretKey) {
  console.error('FATAL: JWT_SECRET is not set in environment variables.');
  process.exit(1);
}

function generateToken(payload) {
  return jwt.sign(payload, secretKey, { expiresIn: '24h' });
}

function validateToken(token) {
  try {
    return jwt.verify(token, secretKey);
  } catch {
    return null;
  }
}

module.exports = { generateToken, validateToken };
