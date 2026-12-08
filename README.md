# MediSlot – Multi-Speciality Clinic Appointment Booking System

> **Your Health, Your Time.** — A full-stack MERN clinic appointment scheduling platform built for the **CHARUSAT B.Tech ITUE301 (Advanced Web Development Frameworks)** practical examination (Set B).

![React](https://img.shields.io/badge/React-19-0d9488?style=for-the-badge&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-0f766e?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-1e293b?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-15803d?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT_%2B_bcrypt-1d4ed8?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![NodeCache](https://img.shields.io/badge/Cache-node--cache_(60s)-0369a1?style=for-the-badge)

---

## Table of Contents

- [1. Project Overview & Problem Statement](#1-project-overview--problem-statement)
- [2. Main Features](#2-main-features)
- [3. Technology Stack](#3-technology-stack)
- [4. Architecture & Mermaid Diagrams](#4-architecture--mermaid-diagrams)
- [5. Complete Project Structure](#5-complete-project-structure)
- [6. Task-Wise Implementation Summary (Tasks 1–5)](#6-task-wise-implementation-summary-tasks-15)
- [7. REST API Endpoints](#7-rest-api-endpoints)
- [8. Database Schemas & Compound Indexes](#8-database-schemas--compound-indexes)
- [9. Authentication, Booking Rules & Fee Calculation](#9-authentication-booking-rules--fee-calculation)
- [10. Caching (`node-cache`) & Event-Driven Reminders](#10-caching-node-cache--event-driven-reminders)
- [11. Installation, Environment & Run Commands](#11-installation-environment--run-commands)
- [12. Demo Accounts](#12-demo-accounts)
- [13. Screenshots & Verification Results](#13-screenshots--verification-results)
- [14. Performance, Lazy Loading & Richardson Maturity Model](#14-performance-lazy-loading--richardson-maturity-model)
- [15. Scaling Analysis, Limitations & Future Improvements](#15-scaling-analysis-limitations--future-improvements)
- [16. Author & Repository](#16-author--repository)

---

## 1. Project Overview & Problem Statement

Multi-speciality clinics frequently suffer from double-booked time slots, manual fee calculation errors across consultation modes, delayed API responses under repeated doctor directory lookups, and blocking notification tasks.

**MediSlot** solves these issues with:
- A responsive **React + Vite** single-page application with role-restricted routing and code splitting (`React.lazy` + `Suspense`).
- A stateless **Express.js** REST API secured by **JWT** and **bcrypt**, backed by **MongoDB** partial unique compound indexes to guarantee double-booking protection.
- **In-memory caching (`node-cache`)** for high-read doctor listings with automatic cache invalidation on availability updates.
- **Non-blocking event-driven reminders (`EventEmitter`)** decoupled from the booking HTTP response lifecycle.

---

## 2. Main Features

- **Role-Based Authentication:** Patient public signup (`role: "patient"` enforced), bcrypt password hashing (`select: false`), 1-hour JWT sessions, and separate Patient/Doctor login modes with demo autofill controls.
- **Smart Appointment Booking:** Live doctor availability checks, 8 fixed clinic time slots (`09:00`–`12:30`), render-derived fee previews (`100%` In-Person, `80%` Video), and authoritative server-side fee calculation.
- **Concurrency-Safe Slot Management:** MongoDB partial unique index prevents duplicate active slots (`409 Conflict`) while permitting cancelled slots to be booked again.
- **Patient Dashboard (`MyAppointmentsPage`):** Real-time status & visit-type filters, formatted `DD/MM/YYYY` cards, color-coded status badges, and owner-only cancellation.
- **Lazy-Loaded Doctor Panel:** Code-split `DoctorPanel` chunk for doctors to toggle `isAvailable` and advance consultations strictly (`booked → checked-in → in-consultation → completed`).
- **Performance & Async Processing:** `X-Cache: MISS/HIT` tracking on `GET /api/v1/doctors` and asynchronous `[REMINDER]` background processing after HTTP `201`.

---

## 3. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 19, Vite 8, JavaScript | Component UI, controlled forms, production bundle splitting |
| Routing & State | React Router DOM, Context API | Protected client routes and persistent JWT auth state |
| Icons & Styling | Lucide React, Custom CSS | Clean healthcare SaaS UI and responsive layouts |
| Backend Runtime | Node.js, Express 5 | REST API server, custom middleware pipeline, error handling |
| Database & ODM | MongoDB, Mongoose 9 | Persistent storage, schema validation, compound indexes |
| Security | `jsonwebtoken`, `bcryptjs` | Stateless 1-hour JWTs and salted password hashing |
| Performance & Async | `node-cache`, Node `EventEmitter` | 60s TTL doctor caching and non-blocking SMS reminder logs |

---

## 4. Architecture & Mermaid Diagrams

### 4.1 Overall System Architecture

```mermaid
flowchart TD
    Client["React + Vite SPA (localhost:5173)"] -->|"Fetch JSON + Bearer JWT"| Router["Express API (/api/v1)"]
    Router --> Logger["requestLogger Middleware"]
    Logger --> Routes["Auth / Doctors / Appointments Routes"]
    Routes -->|"Cache Lookup (doctors:all)"| Cache["node-cache (stdTTL: 60s)"]
    Routes -->|"Mongoose ODM"| DB[("MongoDB medislot")]
    Routes -->|"setImmediate emit appointment-booked"| Emitter["AppointmentEmitter (EventEmitter)"]
    Emitter --> Listener["reminderListener (2s Async SMS Log)"]

    classDef ui fill:#e6f7f5,stroke:#0d9488,color:#0f172a,stroke-width:2px
    classDef api fill:#dbeafe,stroke:#1d4ed8,color:#0f172a,stroke-width:2px
    classDef store fill:#dcfce7,stroke:#15803d,color:#0f172a,stroke-width:2px
    classDef async fill:#ffedd5,stroke:#c2410c,color:#0f172a,stroke-width:2px

    class Client ui
    class Router,Logger,Routes api
    class Cache,DB store
    class Emitter,Listener async
```

### 4.2 User Role Workflow (Patient, Doctor & Admin)

```mermaid
flowchart TD
    Start(["User Opens MediSlot"]) --> Login["LoginPage (/)"]
    Login -->|"role = patient"| PatientNav["Patient Navigation"]
    Login -->|"role = doctor"| DoctorNav["Doctor Navigation"]
    Login -->|"role = admin (Schema Supported)"| AdminNote["Protected Routes Guarded"]

    PatientNav --> Book["/book - BookAppointmentPage"]
    PatientNav --> MyAppts["/my-appointments - MyAppointmentsPage"]
    DoctorNav --> Panel["/doctor - Lazy DoctorPanel"]
    Panel --> Toggle["Toggle Availability (PATCH /doctors/:id)"]
    Panel --> Advance["Advance Status (PATCH /appointments/:id/status)"]
    MyAppts --> Cancel["Cancel Booked Slot (PATCH /appointments/:id/cancel)"]

    classDef entry fill:#f1f5f9,stroke:#475569,color:#0f172a,stroke-width:2px
    classDef patient fill:#ccfbf1,stroke:#0d9488,color:#0f172a,stroke-width:2px
    classDef doctor fill:#dbeafe,stroke:#1d4ed8,color:#0f172a,stroke-width:2px
    classDef admin fill:#ede9fe,stroke:#6d28d9,color:#0f172a,stroke-width:2px

    class Start,Login entry
    class PatientNav,Book,MyAppts,Cancel patient
    class DoctorNav,Panel,Toggle,Advance doctor
    class AdminNote admin
```

### 4.3 Appointment Booking & Status Lifecycle

```mermaid
flowchart LR
    Booked["booked"] -->|"Doctor checks in patient"| CheckedIn["checked-in"]
    CheckedIn -->|"Consultation begins"| InConsult["in-consultation"]
    InConsult -->|"Consultation ends"| Completed["completed"]
    Booked -->|"Patient owner cancels"| Cancelled["cancelled (Slot Reusable)"]

    classDef blue fill:#dbeafe,stroke:#1d4ed8,color:#1e3a8a,stroke-width:2px
    classDef teal fill:#ccfbf1,stroke:#0d9488,color:#134e4a,stroke-width:2px
    classDef orange fill:#ffedd5,stroke:#c2410c,color:#7c2d12,stroke-width:2px
    classDef green fill:#dcfce7,stroke:#15803d,color:#14532d,stroke-width:2px
    classDef grey fill:#e2e8f0,stroke:#475569,color:#1e293b,stroke-width:2px

    class Booked blue
    class CheckedIn teal
    class InConsult orange
    class Completed green
    class Cancelled grey
```

### 4.4 Backend API Request & Middleware Pipeline

```mermaid
flowchart LR
    Req["HTTP Request"] --> RL["requestLogger (res.on finish)"]
    RL --> AG["authGuard (Verify JWT)"]
    AG -->|"Invalid/Missing"| E401["401 Unauthorized"]
    AG --> AZ["authorize(role)"]
    AZ -->|"Wrong Role"| E403["403 Forbidden"]
    AZ --> VA["validateAppointment (Pre-DB Check)"]
    VA -->|"Invalid Payload"| E400["400 Bad Request"]
    VA --> Ctrl["Controller + Mongoose"]
    Ctrl -->|"Unknown Route"| E404["404 Route not found"]
    Ctrl --> GEH["Global errorHandler (Structured JSON)"]

    classDef ok fill:#dcfce7,stroke:#15803d,color:#0f172a,stroke-width:2px
    classDef guard fill:#dbeafe,stroke:#1d4ed8,color:#0f172a,stroke-width:2px
    classDef err fill:#fee2e2,stroke:#dc2626,color:#7f1d1d,stroke-width:2px

    class Req,Ctrl ok
    class RL,AG,AZ,VA guard
    class E401,E403,E400,E404,GEH err
```

### 4.5 Appointment Reminder Event Flow

```mermaid
sequenceDiagram
    participant Client as React / Postman
    participant API as POST /api/v1/appointments
    participant Logger as requestLogger
    participant Bus as appointmentEvents
    participant Listener as reminderListener

    Client->>API: Book slot with Bearer JWT
    API->>API: Validate, check slot, save to MongoDB
    API-->>Client: HTTP 201 Created (Immediate)
    API->>Logger: Response finish -> Log [POST] [201] [ms]
    API->>Bus: setImmediate -> emit("appointment-booked")
    Bus->>Listener: Invoke registered async listener
    Listener->>Listener: Log [REMINDER] start
    Note over Listener: Async ~2000ms delay (non-blocking)
    Listener->>Listener: Log [REMINDER] done
```

### 4.6 Database Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| DOCTORS : "links doctor profile (userId)"
    USERS ||--o{ APPOINTMENTS : "books as patient (patientId)"
    DOCTORS ||--o{ APPOINTMENTS : "receives bookings (doctorId)"

    USERS {
        ObjectId _id PK
        string name
        string email UK
        string phone
        string password
        string role
        date createdAt
        date updatedAt
    }

    DOCTORS {
        ObjectId _id PK
        ObjectId userId FK
        string name
        string specialization
        number consultationFee
        boolean isAvailable
        date createdAt
        date updatedAt
    }

    APPOINTMENTS {
        ObjectId _id PK
        string appointmentNo UK
        ObjectId patientId FK
        ObjectId doctorId FK
        date date
        string timeSlot
        string visitType
        number fee
        string status
        date createdAt
        date updatedAt
    }
```

---

## 5. Complete Project Structure

```text
itue301-exam-24it004-A/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   ├── server.js
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── healthController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorMiddleware.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   └── routes/
│       ├── appointmentRoutes.js
│       ├── authRoutes.js
│       ├── doctorRoutes.js
│       └── healthRoutes.js
└── frontend/
    ├── .env.example
    ├── .oxlintrc.json
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── BookAppointmentPage.jsx
        │   ├── DoctorPanel.jsx
        │   ├── LoginPage.jsx
        │   └── MyAppointmentsPage.jsx
        └── utils/
            └── api.js
```

---

## 6. Task-Wise Implementation Summary (Tasks 1–5)

| Task | Focus Area | Key Deliverables |
|---|---|---|
| **Task 1** | React Frontend UI | Responsive healthcare SaaS UI, `AuthContext`, `ProtectedRoute`, `NavBar`, `AppointmentCard` (`DD/MM/YYYY`, status colour map, `VIDEO` tag), render-derived fee calculation |
| **Task 2** | Full-Stack API Integration & Lazy Loading | Fetch API utility (`api.js`), live MongoDB login/registration, doctor & appointment sync, `401` auto-logout, `React.lazy` + `Suspense` chunking for `DoctorPanel` |
| **Task 3** | Express REST APIs & Middleware | 8 REST endpoints under `/api/v1`, JWT (`1h`), `bcryptjs`, `requestLogger`, `authGuard`, `authorize`, `validateAppointment`, structured `404` & error handling |
| **Task 4** | MongoDB & Mongoose Architecture | `users`, `doctors`, `appointments` collections, validation constraints, partial unique compound index, server-side fee calculation, UTC midnight storage, idempotent `seed.js` |
| **Task 5** | Caching, Events & Scaling | `node-cache` (`stdTTL: 60`, key `doctors:all`), `X-Cache: MISS/HIT`, post-DB cache invalidation, shared `EventEmitter` + async 2s reminder listener, multi-instance scaling analysis |

---

## 7. REST API Endpoints

| # | Method | Path | Access Role | Purpose |
|---|---|---|---|---|
| 1 | `POST` | `/api/v1/auth/register` | Public | Register new patient (`role: "patient"` enforced, 10-digit phone, bcrypt hash, `409` duplicate email) |
| 2 | `POST` | `/api/v1/auth/login` | Public | Verify credentials via `bcrypt.compare()`, return 1h JWT `{ id, role }` and safe user info |
| 3 | `GET` | `/api/v1/doctors` | Public | Return clinic doctors (`name`, `specialization`, `consultationFee`, `isAvailable`) with `X-Cache` header |
| 4 | `PATCH` | `/api/v1/doctors/:id` | Doctor | Validate ObjectId, update/toggle `isAvailable`, invalidate `doctors:all` cache on success |
| 5 | `POST` | `/api/v1/appointments` | Patient | Pre-validate payload, check doctor availability & duplicate slot (`409`), compute fee, emit reminder event |
| 6 | `GET` | `/api/v1/appointments/my` | Patient | Return logged-in patient's appointments sorted newest first with populated `doctorId` |
| 7 | `PATCH` | `/api/v1/appointments/:id/cancel` | Owner | Cancel own `booked` appointment (`403` for non-owners, `400` for other statuses) |
| 8 | `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status strictly (`booked → checked-in → in-consultation → completed`; `400` otherwise) |

Additional supporting endpoints:
- `GET /api/v1/health` — Public API and MongoDB connection readiness check.
- `GET /api/v1/appointments/doctor` — Doctor-only endpoint returning appointments assigned to the logged-in doctor for `DoctorPanel`.

### Example API Responses

**Successful Booking (`201 Created`)**
```json
{
  "success": true,
  "appointmentNo": "MS1796723091164153",
  "appointment": {
    "_id": "6b17d19342e1b9932e77cad6",
    "appointmentNo": "MS1796723091164153",
    "patientId": "6b17c88f9ce48610957d4d30",
    "doctorId": {
      "_id": "6b17c6ad634f791a18340078",
      "name": "Dr. Aarav Shah",
      "specialization": "Cardiologist",
      "consultationFee": 800
    },
    "date": "2026-12-30T00:00:00.000Z",
    "timeSlot": "12:00",
    "visitType": "video",
    "status": "booked",
    "fee": 640
  }
}
```

**Double-Booking Conflict (`409 Conflict`)**
```json
{
  "success": false,
  "message": "This doctor already has an appointment in this time slot."
}
```

**Database Validation Error (`400 Bad Request`)**
```json
{
  "success": false,
  "message": "Consultation fee must be at least 100"
}
```

---

## 8. Database Schemas & Compound Indexes

- **`User` (`users`):** `name` (required, min 2), `email` (required, unique, lowercase), `phone` (required, `/^\d{10}$/`), `password` (required, min 6, `select: false`, bcrypt-hashed without double hashing), `role` (`['patient', 'doctor', 'admin']`, default `'patient'`), `timestamps: true`.
- **`Doctor` (`doctors`):** `userId` (`ObjectId` ref `User`, required, unique), `name` (required), `specialization` (required), `consultationFee` (required, `min: 100`, `max: 5000`), `isAvailable` (`Boolean`, default `true`), `timestamps: true`.
- **`Appointment` (`appointments`):** `appointmentNo` (required, unique), `patientId` (ref `User`, required), `doctorId` (ref `Doctor`, required), `date` (required, UTC midnight), `timeSlot` (enum `09:00`–`12:30`), `visitType` (`['in-person', 'video']`, default `'in-person'`), `fee` (`min: 0`), `status` (`['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled']`, default `'booked'`), `timestamps: true`.

### Compound Indexes (`appointments`)
- `{ doctorId: 1, date: 1, timeSlot: 1 }` with `unique: true` and `partialFilterExpression: { status: { $in: ['booked', 'checked-in', 'in-consultation', 'completed'] } }` — prevents concurrent double bookings on active slots while allowing cancelled slots to be booked again.
- `{ patientId: 1, date: -1 }` — optimizes newest-first `GET /api/v1/appointments/my` queries.

---

## 9. Authentication, Booking Rules & Fee Calculation

- **Authentication:** `POST /auth/login` verifies passwords using `bcrypt.compare()`, signs `{ id, role }` with `JWT_SECRET` (`expiresIn: '1h'`), and never exposes password hashes.
- **Authorization:** `authGuard` validates the `Bearer` JWT and sets `req.user = { id, role }`. `authorize(...roles)` blocks unauthorized roles with `403 Forbidden`. On the frontend, `ProtectedRoute` restricts `/book` and `/my-appointments` to `patient` and `/doctor` to `doctor`.
- **Booking & Fee Rules:**
  - Allowed slots: `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, `12:30`.
  - Dates are normalized to UTC midnight (`00:00:00.000Z`) and past dates are rejected (`400`).
  - Missing or unavailable doctors are rejected (`400`).
  - Any client-supplied `fee` is ignored; backend computes `consultationFee` (In-Person) or `Math.round(consultationFee * 0.8)` (Video).

---

## 10. Caching (`node-cache`) & Event-Driven Reminders

- **In-Memory Caching (`backend/config/cache.js`):** Configured with `stdTTL: 60` and cache key `doctors:all`.
  - First `GET /api/v1/doctors` misses cache, queries MongoDB, sets `doctors:all`, and returns header `X-Cache: MISS`.
  - Subsequent requests within 60 seconds return cached data with `X-Cache: HIT` without querying MongoDB.
  - `PATCH /api/v1/doctors/:id` deletes `doctors:all` only after `await doctor.save()` completes.
- **Event-Driven Background Processing:**
  - `backend/events/appointmentEvents.js` exports one shared `AppointmentEmitter` instance.
  - `backend/listeners/reminderListener.js` is registered once in `backend/server.js`, handles `appointment-booked` with a ~2-second async delay and `try/catch` safety.
  - `POST /api/v1/appointments` returns `201` immediately and uses `setImmediate()` so `[POST] [/api/v1/appointments] [201]` logs before `[REMINDER] start` and `[REMINDER] done`:

```text
[POST] [/api/v1/appointments] [201] [4ms]
[REMINDER] start - MS1796723091164153 - 2026-12-08T09:44:51.167Z
[REMINDER] done - MS1796723091164153 - 2026-12-08T09:44:53.169Z
```

---

## 11. Installation, Environment & Run Commands

### Prerequisites
- Node.js (v18+ recommended) and npm
- Local MongoDB running on `127.0.0.1:27017` (inspectable via MongoDB Compass at `mongodb://127.0.0.1:27017/medislot`)

### Environment Variables

**`backend/.env.example` (copy to `backend/.env`):**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=change_this_secret
```
*(Set `PORT=5001` in local `backend/.env` if port `5000` is used by macOS AirPlay Receiver.)*

**`frontend/.env.example` (copy to `frontend/.env`):**
```env
VITE_API_URL=http://localhost:5001/api/v1
```

### Run Commands

```bash
# 1. Install backend dependencies & seed MongoDB
cd backend
npm install
npm run seed

# 2. Start backend API (http://localhost:5001)
npm start        # or: npm run dev

# 3. Install frontend dependencies & run dev/build
cd ../frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # Production bundle in frontend/dist
npm run preview  # Serve production chunks locally on http://localhost:4173
```

---

## 12. Demo Accounts

Seeded idempotently by `backend/seed.js` (`npm run seed`):

| Account Type | Name | Email | Password | Details |
|---|---|---|---|---|
| Patient Demo | Demo Patient | `patient@medislot.com` | `Patient@123` | `role: "patient"` |
| Doctor Demo | Dr. Demo | `doctor@medislot.com` | `Doctor@123` | General Physician, ₹500, Available |
| Clinic Doctor | Dr. Aarav Shah | `aarav.shah@medislot.com` | `Password@123` | Cardiologist, ₹800, Available |
| Clinic Doctor | Dr. Priya Patel | `priya.patel@medislot.com` | `Password@123` | Dermatologist, ₹600, Available |
| Clinic Doctor | Dr. Rahul Mehta | `rahul.mehta@medislot.com` | `Password@123` | Neurologist, ₹1000, Available |
| Clinic Doctor | Dr. Neha Desai | `neha.desai@medislot.com` | `Password@123` | Orthopedic, ₹700, Unavailable |

---

## 13. Screenshots & Verification Results

No static screenshot PNG files are stored inside this repository (report screenshots are submitted separately in `[RollNo]_SetB_Report.pdf`). Required evidence items verified by running the application:
1. `MyAppointmentsPage` with `AppointmentCard`s, status badges, and Status/Visit Type filters.
2. API client `POST /api/v1/appointments` returning `201 Created`.
3. API client `POST /api/v1/appointments` returning `409 Conflict` for double-booked slot.
4. `npm run build` chunk output (`DoctorPanel` separate chunk) and DevTools Network tab under `Slow 3G`.
5. `GET /api/v1/doctors` response headers showing `X-Cache: MISS` then `X-Cache: HIT`.
6. Backend terminal log showing `[POST] [/api/v1/appointments] [201]` before `[REMINDER] start` and `[REMINDER] done`.
7. MongoDB Compass showing saved document(s) in `medislot.appointments`.

### Automated Verification Summary
- **Backend API & MongoDB Suites:** Verified health check, idempotent doctor seeding (`6` users, `5` doctors), registration validation (`409` duplicate, `400` bad phone), login errors (`401`), RBAC (`403`), double booking (`409`), cancelled slot reuse (`201`), strict sequential status transitions (`400` on invalid transitions), `X-Cache: MISS/HIT` + `PATCH` invalidation, 60s TTL expiration, `null`-payload listener error resilience, and `404` handler (`Route not found`).
- **Frontend Lint & Build:** `oxlint` passed with **0 errors** (1 Fast Refresh warning on context/provider export in `AuthContext.jsx`); `vite build` generated separate lazy chunk `DoctorPanel-DsHClLMr.js` (`4.91 kB`).
- **Note on Live Browser UI:** Automated Chrome DevTools click-through could not attach because Chrome remote debugging was not enabled on the host machine; UI verification was performed manually via Vite dev/preview server.

---

## 14. Performance, Lazy Loading & Richardson Maturity Model

- **Code Splitting (`frontend/src/App.jsx`):** `DoctorPanel` is loaded via `React.lazy(() => import('./pages/DoctorPanel'))` inside `<Suspense fallback={...}>` (`"Loading doctor tools…"`), isolating doctor dashboard code (`DoctorPanel-DsHClLMr.js`, `4.91 kB`, gzip `1.65 kB`) from the main patient bundle (`index-CmXuyHMr.js`, `294.05 kB`).
- **Cache Response-Time Observations (Automated Local Node HTTP Calls):**

*(Measured via automated local `fetch` script `verify_task5.js` against `http://127.0.0.1:5003/api/v1/doctors`. Fill Postman GUI measurements directly when running in Postman.)*

| Request | Cache | Local Automated HTTP Time | Postman Measurement |
|---|---|---|---|
| 1 | MISS | `1.77 ms` | `<Measure in Postman>` |
| 2 | MISS | `0.98 ms` | `<Measure in Postman>` |
| 3 | MISS | `0.76 ms` | `<Measure in Postman>` |
| 4 | HIT | `0.51 ms` | `<Measure in Postman>` |
| 5 | HIT | `0.41 ms` | `<Measure in Postman>` |
| 6 | HIT | `0.47 ms` | `<Measure in Postman>` |

- **Observed Averages (Local HTTP):** Average MISS = `1.17 ms`, Average HIT = `0.46 ms` (`~2.5x` faster because cached responses read from RAM instead of querying MongoDB and serializing BSON documents).
- **Postman Average Formulas:** `Average MISS = (MISS1 + MISS2 + MISS3) / 3`, `Average HIT = (HIT1 + HIT2 + HIT3) / 3`.

### Richardson Maturity Model
**Level Reached: Level 2 (HTTP Verbs & Status Codes)**  
MediSlot exposes domain-oriented resource URIs (`/auth`, `/doctors`, `/appointments`), applies semantic HTTP methods (`GET`, `POST`, `PATCH`), and uses accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not reach Level 3 because JSON responses do not include HATEOAS hypermedia links (`_links`).

---

## 15. Scaling Analysis, Limitations & Future Improvements

### Scaling Analysis – Three Backend Instances
With 3 backend instances behind a load balancer, in-memory `node-cache` creates inconsistent per-instance caches, so it must be replaced with a shared **Redis** cache. An in-process `EventEmitter` only fires inside the originating instance, so background reminders should move to a distributed message broker or queue such as **RabbitMQ** or **Redis Streams**. Simultaneous slot bookings across instances can race past `findOne` before `save`, requiring a database-level atomic reservation such as MongoDB's unique compound partial index (`{ doctorId: 1, date: 1, timeSlot: 1 }`) with transactions or distributed locking. This follows stateless service design where instances hold no shared application state in local RAM so any instance can safely handle any request.

### Limitations & Future Improvements
- **Current Limitations:** In-memory `node-cache` and `EventEmitter` operate within a single Node.js process; `admin` role is enforced at schema/API level without a dedicated Admin dashboard page.
- **Future Improvements:** Shared Redis caching, BullMQ/RabbitMQ job queues for SMS/email reminders, Admin management UI, and automated end-to-end Playwright/Supertest CI suites.

---

## 16. Author & Repository

- **Author:** Krish Bhingradiya (`24IT004`) — B.Tech IT (ITUE301)
- **GitHub Repository:** [https://github.com/krishbhingradiya/itue301-exam-24it004-A](https://github.com/krishbhingradiya/itue301-exam-24it004-A)
