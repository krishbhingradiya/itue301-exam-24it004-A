const mongoose = require('mongoose');

const MONGOOSE_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Handles GET /api/v1/health to report API and MongoDB readiness.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 */
const getHealth = (req, res) => {
  const readyState = mongoose.connection.readyState;
  const isConnected = readyState === 1;
  const dbStatus = MONGOOSE_STATE_LABELS[readyState] || 'unknown';

  const statusCode = isConnected ? 200 : 503;

  res.status(statusCode).json({
    success: isConnected,
    status: isConnected ? 'ok' : 'degraded',
    service: 'MediSlot API',
    database: {
      status: dbStatus,
      name: mongoose.connection.name || null,
    },
    timestamp: new Date().toISOString(),
  });
};

module.exports = { getHealth };

