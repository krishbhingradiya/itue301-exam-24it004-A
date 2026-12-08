const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

/**
 * GET /api/v1/doctors
 * Lists all clinic doctors with public fields only.
 */
const getDoctors = async (_req, res, next) => {
  try {
    const doctors = await Doctor.find()
      .select('name specialization consultationFee isAvailable')
      .sort({ name: 1 });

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
 * Allows an authenticated doctor to update or toggle isAvailable.
 * Prepared for cache invalidation in Task 5.
 */
const updateDoctorAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID.',
      });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    if (req.body && req.body.isAvailable !== undefined) {
      if (typeof req.body.isAvailable !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: 'isAvailable must be a boolean value.',
        });
      }
      doctor.isAvailable = req.body.isAvailable;
    } else {
      doctor.isAvailable = !doctor.isAvailable;
    }

    await doctor.save();

    // TODO (Task 5): Invalidate cached doctor list after availability update

    return res.status(200).json({
      success: true,
      doctor: {
        _id: doctor._id,
        name: doctor.name,
        specialization: doctor.specialization,
        consultationFee: doctor.consultationFee,
        isAvailable: doctor.isAvailable,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getDoctors, updateDoctorAvailability };
