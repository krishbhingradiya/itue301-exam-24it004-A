const mongoose = require('mongoose');
const { ALLOWED_TIME_SLOTS, VISIT_TYPES } = require('../models/Appointment');

/**
 * Parses a YYYY-MM-DD (or ISO) date string into UTC midnight.
 * Returns null if invalid.
 */
const parseUtcMidnight = (value) => {
  if (!value) return null;
  const datePart = String(value).split('T')[0];
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  return parsed;
};

/**
 * Validates appointment booking payload before executing database queries.
 */
const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'A valid doctorId is required.',
    });
  }

  const utcDate = parseUtcMidnight(date);
  if (!utcDate) {
    return res.status(400).json({
      success: false,
      message: 'A valid appointment date (YYYY-MM-DD) is required.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid time slot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}.`,
    });
  }

  if (!visitType || !VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid visit type. Allowed types: ${VISIT_TYPES.join(', ')}.`,
    });
  }

  req.validatedAppointment = {
    doctorId,
    date: utcDate,
    timeSlot,
    visitType,
  };

  return next();
};

module.exports = validateAppointment;
