/**
 * Restricts route access to users with one of the specified roles.
 *
 * @param {...string} roles - Permitted user roles.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.',
      });
    }
    return next();
  };
};

module.exports = authorize;
