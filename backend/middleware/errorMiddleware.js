/**
 * Middleware for unmatched API routes (404 Not Found).
 */
const notFound = (_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
};

/**
 * Centralized Express error-handling middleware.
 * Normalizes Mongoose validation/cast/duplicate errors and avoids leaking stack traces.
 */
const errorHandler = (err, req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload.',
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}.`,
    });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: messages.join(' '),
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Duplicate record conflict.',
    });
  }

  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);

  if (statusCode >= 500) {
    console.error(`[Server Error] ${req.method} ${req.originalUrl}:`, err.message);
  }

  const message =
    statusCode >= 500
      ? 'Internal server error.'
      : err.message || 'Request error.';

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = { notFound, errorHandler };
