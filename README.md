# MediSlot – Clinic Appointment Booking System

Foundation architecture for the B.Tech **ITUE301** examination project (**MediSlot**).

## Tech Stack

- **Frontend:** React, Vite, JavaScript, React Router DOM, Lucide React
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Package Manager:** npm

## Project Structure

```text
.
├── backend/
│   ├── config/          # Database connection configuration (db.js)
│   ├── controllers/     # Route request handlers
│   ├── events/          # Domain event emitters (for upcoming tasks)
│   ├── listeners/       # Domain event listeners (for upcoming tasks)
│   ├── middleware/      # Custom Express middleware (404 & error handling)
│   ├── models/          # Mongoose schemas & models (for upcoming tasks)
│   ├── routes/          # Express route definitions
│   ├── .env.example     # Sample environment variables template
│   ├── package.json     # Backend dependencies and scripts
│   └── server.js        # Express app entry point
├── frontend/            # React + Vite frontend application
├── .gitignore           # Ignored files (node_modules, .env, dist)
└── README.md
```

## Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** running locally on `127.0.0.1:27017`
- **MongoDB Compass** (optional GUI to inspect the `medislot` database)

## Environment Setup

1. Navigate to `backend/` and copy `.env.example` to `.env`:

```bash
cd backend
cp .env.example .env
```

2. Review `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=change_this_secret
```

> **macOS Note:** macOS Control Center (AirPlay Receiver) uses port `5000` by default. If port `5000` is occupied on your machine, set `PORT=5001` in your local `backend/.env` (or turn off AirPlay Receiver in System Settings). Never commit `backend/.env` to GitHub, and replace `JWT_SECRET` with a strong secret before implementing authentication.

## Running the Project

### 1. Backend

```bash
cd backend
npm install
npm run dev      # Development with nodemon
# or
npm start        # Production start with node
```

Verify the backend health endpoint:

```text
GET http://localhost:5001/api/v1/health
```
*(Replace `5001` with your configured `PORT` in `backend/.env`.)*

### 2. Frontend

```bash
cd frontend
npm install
npm run dev      # Start Vite development server
npm run build    # Create production bundle in frontend/dist
```

## Connecting with MongoDB Compass

Open **MongoDB Compass** and connect using:

```text
mongodb://127.0.0.1:27017/medislot
```
