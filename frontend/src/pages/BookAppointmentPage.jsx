import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, Clock, IndianRupee, Stethoscope, Video } from 'lucide-react';
import { ALLOWED_TIME_SLOTS, DOCTORS } from '../data/mockData';

export default function BookAppointmentPage() {
  const firstAvailableDoctor = DOCTORS.find((doc) => doc.available);

  const [selectedDoctorId, setSelectedDoctorId] = useState(
    firstAvailableDoctor ? firstAvailableDoctor.id : ''
  );
  const [appointmentDate, setAppointmentDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');
  const [todayIso] = useState(() => new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [bookingConfirmation, setBookingConfirmation] = useState(null);

  // Derive selected doctor and payable fee directly during render
  const selectedDoctor = DOCTORS.find((doc) => doc.id === selectedDoctorId) || null;
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.fee * 0.8)
      : selectedDoctor.fee
    : 0;

  const handleDoctorSelect = (doctor) => {
    if (!doctor.available) return;
    setSelectedDoctorId(doctor.id);
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!selectedDoctor || !selectedDoctor.available) {
      setError('Please select an available doctor.');
      return;
    }

    if (!appointmentDate) {
      setError('Please choose an appointment date.');
      return;
    }

    if (!ALLOWED_TIME_SLOTS.includes(timeSlot)) {
      setError('Please select a valid time slot.');
      return;
    }

    setBookingConfirmation({
      appointmentNo: `MS-2026-${Math.floor(100 + Math.random() * 900)}`,
      doctorName: selectedDoctor.name,
      specialty: selectedDoctor.specialty,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee: payableFee,
    });
  };

  return (
    <main className="page-container">
      <div className="page-header">
        <h1>Book an Appointment</h1>
        <p className="muted-text">
          Choose an available specialist, preferred date, time slot, and visit type.
        </p>
      </div>

      {bookingConfirmation && (
        <section className="confirmation-banner" role="status">
          <CheckCircle2 size={22} aria-hidden="true" />
          <div className="confirmation-content">
            <h2>Appointment Request Confirmed</h2>
            <p>
              <strong>{bookingConfirmation.appointmentNo}</strong> with{' '}
              <strong>{bookingConfirmation.doctorName}</strong> ({bookingConfirmation.specialty}) on{' '}
              <strong>{bookingConfirmation.date.split('-').reverse().join('/')}</strong> at{' '}
              <strong>{bookingConfirmation.timeSlot}</strong> ({bookingConfirmation.visitType}) — Payable
              Fee: <strong>₹{bookingConfirmation.fee}</strong>.
            </p>
            <Link to="/my-appointments" className="text-link">
              View My Appointments →
            </Link>
          </div>
        </section>
      )}

      <div className="booking-layout">
        <form className="card booking-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-section">
            <h2>1. Select Doctor</h2>
            <div className="doctor-grid">
              {DOCTORS.map((doctor) => {
                const isSelected = doctor.id === selectedDoctorId;
                return (
                  <button
                    key={doctor.id}
                    type="button"
                    disabled={!doctor.available}
                    onClick={() => handleDoctorSelect(doctor)}
                    className={`doctor-option ${isSelected ? 'doctor-option-selected' : ''} ${
                      !doctor.available ? 'doctor-option-disabled' : ''
                    }`}
                  >
                    <div className="doctor-option-top">
                      <span className="doctor-name">{doctor.name}</span>
                      <span
                        className={`availability-badge ${
                          doctor.available ? 'availability-yes' : 'availability-no'
                        }`}
                      >
                        {doctor.available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                    <div className="doctor-option-meta">
                      <span>{doctor.specialty}</span>
                      <strong>₹{doctor.fee}</strong>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="appointment-date">2. Appointment Date</label>
              <input
                id="appointment-date"
                type="date"
                min={todayIso}
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="time-slot">3. Time Slot</label>
              <select
                id="time-slot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
              >
                {ALLOWED_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-section">
            <span className="field-label">4. Visit Type</span>
            <div className="visit-type-grid">
              <label
                className={`visit-option ${visitType === 'in-person' ? 'visit-option-active' : ''}`}
              >
                <input
                  type="radio"
                  name="visitType"
                  value="in-person"
                  checked={visitType === 'in-person'}
                  onChange={(e) => setVisitType(e.target.value)}
                />
                <Stethoscope size={18} aria-hidden="true" />
                <div>
                  <strong>In-Person</strong>
                  <small>100% of consultation fee</small>
                </div>
              </label>

              <label
                className={`visit-option ${visitType === 'video' ? 'visit-option-active' : ''}`}
              >
                <input
                  type="radio"
                  name="visitType"
                  value="video"
                  checked={visitType === 'video'}
                  onChange={(e) => setVisitType(e.target.value)}
                />
                <Video size={18} aria-hidden="true" />
                <div>
                  <strong>Video Consultation</strong>
                  <small>80% of consultation fee</small>
                </div>
              </label>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            <CalendarCheck size={18} aria-hidden="true" />
            <span>Book Appointment</span>
          </button>
        </form>

        <aside className="card booking-summary">
          <h2>Fee &amp; Booking Summary</h2>
          <dl className="summary-list">
            <div className="summary-row">
              <dt>Selected Doctor</dt>
              <dd>{selectedDoctor ? selectedDoctor.name : 'None'}</dd>
            </div>
            <div className="summary-row">
              <dt>Specialty</dt>
              <dd>{selectedDoctor ? selectedDoctor.specialty : '-'}</dd>
            </div>
            <div className="summary-row">
              <dt>Base Consultation Fee</dt>
              <dd>{selectedDoctor ? `₹${selectedDoctor.fee}` : '-'}</dd>
            </div>
            <div className="summary-row">
              <dt>Visit Type</dt>
              <dd className="capitalize">
                {visitType === 'video' ? 'Video (20% discount)' : 'In-Person (Standard)'}
              </dd>
            </div>
            <div className="summary-row">
              <dt>
                <Clock size={14} aria-hidden="true" /> Slot
              </dt>
              <dd>
                {appointmentDate ? appointmentDate.split('-').reverse().join('/') : 'Not selected'} •{' '}
                {timeSlot}
              </dd>
            </div>
          </dl>

          <div className="payable-box">
            <span>Payable Fee</span>
            <strong>
              <IndianRupee size={20} aria-hidden="true" />
              {payableFee}
            </strong>
          </div>
        </aside>
      </div>
    </main>
  );
}
