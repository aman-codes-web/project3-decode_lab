const { validateToken } = require('../utils/jwt');

function authenticate(req, res, next) {
  const header = req.headers.authorization;

  if (!header) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  const parts = header.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ error: 'Access denied. Invalid token format.' });
  }

  const token = parts[1];
  const decoded = validateToken(token);

  if (!decoded) {
    return res.status(401).json({ error: 'Access denied. Token invalid or expired.' });
  }

  req.user = decoded;
  next();
}

module.exports = authenticate;
