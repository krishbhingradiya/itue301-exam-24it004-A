const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const PHONE_PATTERN = /^\d{10}$/;

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
};

const formatUserResponse = (user, doctorId = null) => {
  const safeUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
  if (doctorId) {
    safeUser.doctorId = doctorId;
  }
  return safeUser;
};

/**
 * POST /api/v1/auth/register
 * Registers a new patient account in MongoDB with a bcrypt-hashed password.
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in full name, email, phone number, and password.',
      });
    }

    if (String(name).trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Full name must be at least 2 characters long.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      });
    }

    const normalizedPhone = String(phone).trim();
    if (!PHONE_PATTERN.test(normalizedPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Phone number must be exactly 10 digits.',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Force role to patient regardless of any role sent by client
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      password: String(password),
      role: 'patient',
    });

    return res.status(201).json({
      success: true,
      message: 'Registration successful. Please log in.',
      user: formatUserResponse(user),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/v1/auth/login
 * Authenticates a registered user against MongoDB + bcrypt and returns a 1h JWT.
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter both email and password.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Account not found. Please register first.',
      });
    }

    const isPasswordValid = await user.comparePassword(String(password));
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect email or password.',
      });
    }

    let doctorId = null;
    if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: user._id }).select('_id');
      doctorId = doctor ? doctor._id : null;
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      token,
      user: formatUserResponse(user, doctorId),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { register, login };
