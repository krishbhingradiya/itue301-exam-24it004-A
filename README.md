# MediSlot – Clinic Appointment Booking System

Full-stack MERN application for the CHARUSAT **ITUE301 Advanced Web Development Frameworks** examination project (Set B).

## MongoDB Setup & Connection

- **Database Name:** `medislot`
- **Connection URI (`backend/.env`):**
  ```env
  PORT=5001
  MONGO_URI=mongodb://127.0.0.1:27017/medislot
  JWT_SECRET=change_this_secret
  ```
- **Collections Created:**
  - `users` (`User` model)
  - `doctors` (`Doctor` model)
  - `appointments` (`Appointment` model)
- Inspect records locally in **MongoDB Compass** using `mongodb://127.0.0.1:27017/medislot`.

## Mongoose Schemas & Compound Indexes

### 1. `User` (`users`)
- `name`: String, required, trimmed, min 2 characters
- `email`: String, required, unique, lowercase, valid email regex
- `phone`: String, required, exactly 10 digits (`/^\d{10}$/`)
- `password`: String, required, min 6 characters, `select: false`, bcrypt-hashed via `pre('save')` without double hashing
- `role`: Enum `['patient', 'doctor', 'admin']`, default `'patient'`
- `timestamps: true`

### 2. `Doctor` (`doctors`)
- `userId`: ObjectId ref `'User'`, required, unique
- `name`: String, required
- `specialization`: String, required
- `consultationFee`: Number, required, `min: 100`, `max: 5000`
- `isAvailable`: Boolean, default `true`
- `timestamps: true`

### 3. `Appointment` (`appointments`)
- `appointmentNo`: String, required, unique (`MS<timestamp><randomDigits>`)
- `patientId`: ObjectId ref `'User'`, required
- `doctorId`: ObjectId ref `'Doctor'`, required
- `date`: Date, required (stored at UTC midnight `00:00:00.000Z`)
- `timeSlot`: String, required, enum `['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']`
- `visitType`: Enum `['in-person', 'video']`, default `'in-person'`
- `fee`: Number, required, `min: 0` (server-calculated: `100%` in-person, `Math.round(80%)` video)
- `status`: Enum `['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled']`, default `'booked'`
- `timestamps: true`

### Compound Indexes (`Appointment`)
- `{ doctorId: 1, date: 1, timeSlot: 1 }` *(unique partial index for active statuses `['booked', 'checked-in', 'in-consultation', 'completed']` so double bookings are blocked while cancelled slots can be rebooked)*
- `{ patientId: 1, date: -1 }` *(fast newest-first patient appointment history queries)*

## Seed Command & Demo Credentials

```bash
cd backend
npm install
npm run seed
```

Upserts `Demo Patient` and 5 clinic doctors (with different specializations, fees ₹500–₹1000, and availability):
- **Demo Patient:** `patient@medislot.com` / `Patient@123`
- **Demo Doctor:** `doctor@medislot.com` / `Doctor@123` (`General Physician`, ₹500, Available)
- Additional seeded doctors (`Password@123`): `aarav.shah@medislot.com` (`Cardiologist`, ₹800, Available), `priya.patel@medislot.com` (`Dermatologist`, ₹600, Available), `rahul.mehta@medislot.com` (`Neurologist`, ₹1000, Available), `neha.desai@medislot.com` (`Orthopedic`, ₹700, Unavailable).

## REST API Endpoints (`/api/v1`)

| # | Method | Endpoint | Access | Purpose |
|---|--------|----------|--------|---------|
| 1 | `POST` | `/api/v1/auth/register` | Public | Register patient (`role: 'patient'`), validate phone/email, hash password, `409` duplicate check |
| 2 | `POST` | `/api/v1/auth/login` | Public | Verify password with `bcrypt.compare()` and return 1h JWT `{ id, role }` |
| 3 | `GET` | `/api/v1/doctors` | Public | Return clinic doctors (`name`, `specialization`, `consultationFee`, `isAvailable`) |
| 4 | `PATCH` | `/api/v1/doctors/:id` | Doctor only | Toggle/update `isAvailable` with ObjectId validation |
| 5 | `POST` | `/api/v1/appointments` | Patient only | Validate input, check availability & duplicate active slot, calculate fee server-side |
| 6 | `GET` | `/api/v1/appointments/my` | Patient only | Fetch `req.user.id` appointments sorted newest first with populated `doctorId` |
| 7 | `PATCH` | `/api/v1/appointments/:id/cancel` | Owner | Cancel own `booked` appointment (`403` for non-owners, `400` for other statuses) |
| 8 | `PATCH` | `/api/v1/appointments/:id/status` | Doctor only | Enforce forward progression: `booked → checked-in → in-consultation → completed` |

*(Plus `GET /api/v1/health` and `GET /api/v1/appointments/doctor` for the Doctor Panel.)*

## Example API Responses

### 1. Successful Booking (`201 Created` — Video Appointment, ₹500 → ₹400)
```json
{
  "success": true,
  "appointmentNo": "MS1796722100412",
  "appointment": {
    "_id": "67a9f2b1c4e8a90012345678",
    "appointmentNo": "MS1796722100412",
    "patientId": "67a9f100c4e8a90012345001",
    "doctorId": {
      "_id": "67a9f000c4e8a90012340001",
      "name": "Dr. Demo",
      "specialization": "General Physician",
      "consultationFee": 500
    },
    "date": "2026-12-28T00:00:00.000Z",
    "timeSlot": "10:30",
    "visitType": "video",
    "status": "booked",
    "fee": 400
  }
}
```

### 2. Double-Booking Conflict (`409 Conflict`)
```json
{
  "success": false,
  "message": "This doctor already has an appointment in this time slot."
}
```

### 3. Database Validation Error (`400 Bad Request`)
```json
{
  "success": false,
  "message": "Consultation fee must be at least 100"
}
```

## Running the Project

```bash
# Backend
cd backend
npm run seed
npm start       # or npm run dev

# Frontend
cd frontend
npm install
npm run dev     # http://localhost:5173
npm run build
```

## Richardson Maturity Model

**Level Reached: Level 2 (HTTP Verbs & Status Codes)**  
MediSlot organizes endpoints around distinct domain resources (`/auth`, `/doctors`, `/appointments`), uses semantic HTTP verbs (`GET`, `POST`, `PATCH`), and returns accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not claim Level 3 because JSON payloads do not embed HATEOAS hypermedia control links (`_links`).
