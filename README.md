# MediSlot – Clinic Appointment Booking System

Full-stack MERN application for the B.Tech **ITUE301** examination project (**MediSlot – Your Health, Your Time.**).

## Tech Stack

- **Frontend:** React, Vite, JavaScript, React Router DOM, Lucide React, Fetch API
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`
- **Database:** MongoDB, Mongoose
- **Package Manager:** npm

## Project Structure

```text
.
├── backend/
│   ├── config/          # MongoDB connection (db.js)
│   ├── controllers/     # Auth, Doctor, Appointment, Health handlers
│   ├── middleware/      # requestLogger, authGuard, authorize, validateAppointment, errorMiddleware
│   ├── models/          # Mongoose schemas (User, Doctor, Appointment)
│   ├── routes/          # Express route definitions under /api/v1
│   ├── .env.example     # Backend environment variables template
│   ├── package.json     # Backend scripts and dependencies
│   ├── seed.js          # Idempotent doctor seed script
│   └── server.js        # Express app entry point
├── frontend/
│   ├── .env.example     # Frontend environment variables template
│   ├── src/
│   │   ├── components/  # AppointmentCard, NavBar, ProtectedRoute
│   │   ├── context/     # AuthContext
│   │   ├── pages/       # LoginPage, BookAppointmentPage, MyAppointmentsPage, DoctorPanel (lazy)
│   │   ├── utils/       # api.js Fetch helper
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** (v18+) and **npm**
- **MongoDB** running locally on `127.0.0.1:27017`
- **MongoDB Compass** (connect to `mongodb://127.0.0.1:27017/medislot`)

## Environment Setup

1. Backend (`backend/.env`):
```bash
cp backend/.env.example backend/.env
```
```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=change_this_secret
```
*(Note: `.env.example` uses `PORT=5000`; on macOS, port `5000` may be used by AirPlay Receiver, so `PORT=5001` is recommended locally.)*

2. Frontend (`frontend/.env`):
```bash
cp frontend/.env.example frontend/.env
```
```env
VITE_API_URL=http://localhost:5001/api/v1
```

## Setup & Run Commands

### 1. Seed Initial Doctors into MongoDB
```bash
cd backend
npm install
npm run seed
```
Seeded demo accounts created by `npm run seed`:
- **Demo Patient:** `patient@medislot.com` / `Patient@123` (`role: "patient"`)
- **Demo Doctor:** `doctor@medislot.com` / `Doctor@123` (`role: "doctor"`)
- Additional clinic doctors (password `Password@123`): `aarav.shah@medislot.com` (Cardiologist, ₹800, Available), `priya.patel@medislot.com` (Dermatologist, ₹600, Available), `rahul.mehta@medislot.com` (Neurologist, ₹1000, Available), `neha.desai@medislot.com` (Orthopedic, ₹700, Unavailable).

### 2. Start Backend Server
```bash
cd backend
npm run dev      # Development with nodemon
# or
npm start        # Production start with node
```

### 3. Start Frontend Dev Server / Production Build
```bash
cd frontend
npm install
npm run dev      # Development server
npm run build    # Production build in frontend/dist
```

## API Endpoints (`/api/v1`)

- `GET /health` – API and MongoDB health status
- `POST /auth/register` – Register a patient account
- `POST /auth/login` – Login (patient or doctor) and receive JWT (1h expiry)
- `GET /doctors` – List all clinic doctors
- `PATCH /doctors/:id` – Doctor toggles own availability (`doctor` role)
- `POST /appointments` – Book appointment (`patient` role, server-side fee calculation, 409 on duplicate slot)
- `GET /appointments/my` – Fetch authenticated user's appointments
- `PATCH /appointments/:id/cancel` – Cancel own booked appointment (`patient` role)
- `PATCH /appointments/:id/status` – Update appointment status (`doctor` role)
