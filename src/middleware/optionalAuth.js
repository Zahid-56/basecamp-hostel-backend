const { verifyToken } = require('../utils/jwt');

// Like requireAuth, but never blocks the request - just attaches req.user
// if a valid token happens to be present. Used for routes that work for
// both guests (anonymous bookings) and logged-in users.
function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme === 'Bearer' && token) {
    try {
      req.user = verifyToken(token);
    } catch (err) {
      // Invalid/expired token on an optional route - just proceed as a guest.
    }
  }
  next();
}

module.exports = { optionalAuth };
