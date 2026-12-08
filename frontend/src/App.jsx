import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CalendarCheck, Clock, ShieldCheck, Stethoscope } from 'lucide-react';

function WelcomePage() {
  return (
    <main className="welcome-page">
      <section className="welcome-card">
        <div className="brand-badge">
          <Stethoscope size={20} aria-hidden="true" />
          <span>MediSlot</span>
        </div>

        <h1>Clinic Appointment Booking System</h1>
        <p className="subtitle">
          Welcome to the MediSlot full-stack application foundation. The React
          frontend, Express API, and MongoDB connection are configured and ready
          for Task 1 development.
        </p>

        <div className="highlights">
          <div className="highlight-item">
            <CalendarCheck size={20} aria-hidden="true" />
            <div>
              <h2>Slot Scheduling</h2>
              <p>Structured foundation for clinic appointment workflows.</p>
            </div>
          </div>

          <div className="highlight-item">
            <Clock size={20} aria-hidden="true" />
            <div>
              <h2>Real-Time Ready</h2>
              <p>Event and listener architecture prepared on the backend.</p>
            </div>
          </div>

          <div className="highlight-item">
            <ShieldCheck size={20} aria-hidden="true" />
            <div>
              <h2>Modular Stack</h2>
              <p>React, Express, and Mongoose configured for clean scaling.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
