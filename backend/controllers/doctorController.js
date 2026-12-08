const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

/**
 * GET /api/v1/doctors
 * Lists all clinic doctors and their availability/fees.
 */
const getDoctors = async (_req, res, next) => {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/doctors/:id
 * Allows the authenticated doctor to toggle their availability.
 */
const updateDoctorAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { available } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID.',
      });
    }

    if (typeof available !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Availability must be a boolean value.',
      });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    if (doctor.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own availability.',
      });
    }

    doctor.available = available;
    await doctor.save();

    return res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getDoctors, updateDoctorAvailability };
