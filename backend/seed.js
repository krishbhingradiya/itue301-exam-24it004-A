const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const { Appointment } = require('./models/Appointment');

const DEMO_PATIENT = {
  name: 'Demo Patient',
  email: 'patient@medislot.com',
  phone: '9876543210',
  password: 'Patient@123',
  role: 'patient',
};

const SEED_DOCTORS = [
  {
    name: 'Dr. Demo',
    email: 'doctor@medislot.com',
    phone: '9876543211',
    password: 'Doctor@123',
    specialization: 'General Physician',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Aarav Shah',
    email: 'aarav.shah@medislot.com',
    phone: '9876543212',
    password: 'Password@123',
    specialization: 'Cardiologist',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Patel',
    email: 'priya.patel@medislot.com',
    phone: '9876543213',
    password: 'Password@123',
    specialization: 'Dermatologist',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Rahul Mehta',
    email: 'rahul.mehta@medislot.com',
    phone: '9876543214',
    password: 'Password@123',
    specialization: 'Neurologist',
    consultationFee: 1000,
    isAvailable: true,
  },
  {
    name: 'Dr. Neha Desai',
    email: 'neha.desai@medislot.com',
    phone: '9876543215',
    password: 'Password@123',
    specialization: 'Orthopedic',
    consultationFee: 700,
    isAvailable: false,
  },
];

const upsertUser = async ({ name, email, phone, password, role }) => {
  const hashedPassword = await bcrypt.hash(password, 10);
  return User.findOneAndUpdate(
    { email: email.toLowerCase() },
    {
      $set: {
        name,
        email: email.toLowerCase(),
        phone,
        password: hashedPassword,
        role,
      },
    },
    { upsert: true, returnDocument: 'after', runValidators: true }
  );
};

const seedDatabase = async () => {
  await connectDB();

  await upsertUser(DEMO_PATIENT);

  for (const docData of SEED_DOCTORS) {
    const user = await upsertUser({
      name: docData.name,
      email: docData.email,
      phone: docData.phone,
      password: docData.password,
      role: 'doctor',
    });

    await Doctor.findOneAndUpdate(
      { userId: user._id },
      {
        $set: {
          userId: user._id,
          name: docData.name,
          specialization: docData.specialization,
          consultationFee: docData.consultationFee,
          isAvailable: docData.isAvailable,
        },
        $unset: { available: '' },
      },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );
  }

  await Promise.all([
    User.syncIndexes(),
    Doctor.syncIndexes(),
    Appointment.syncIndexes(),
  ]);

  console.log(
    `Database seed complete. Upserted Demo Patient (${DEMO_PATIENT.email}) and ${SEED_DOCTORS.length} doctor account(s).`
  );
  await mongoose.connection.close();
};

seedDatabase().catch(async (error) => {
  console.error('Seed failed:', error.message);
  await mongoose.connection.close();
  process.exit(1);
});
