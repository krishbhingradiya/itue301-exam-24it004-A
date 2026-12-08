import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, Clock, IndianRupee, Stethoscope, Video } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export default function BookAppointmentPage() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');
  const [todayIso] = useState(() => new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingConfirmation, setBookingConfirmation] = useState(null);

  useEffect(() => {
    let active = true;

    const loadDoctors = async () => {
      try {
        setLoadingDoctors(true);
        const data = await apiRequest('/doctors');
        if (!active) return;

        const list = data.doctors || [];
        setDoctors(list);
        const firstAvailable = list.find((doc) => doc.isAvailable);
        if (firstAvailable) {
          setSelectedDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load doctors. Please try again.');
        }
      } finally {
        if (active) {
          setLoadingDoctors(false);
        }
      }
    };

    loadDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive selected doctor and payable fee directly during render
  const selectedDoctor = doctors.find((doc) => doc._id === selectedDoctorId) || null;
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleDoctorSelect = (doctor) => {
    if (!doctor.isAvailable) return;
    setSelectedDoctorId(doctor._id);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!selectedDoctor || !selectedDoctor.isAvailable) {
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

    try {
      setSubmitting(true);
      const data = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: {
          doctorId: selectedDoctor._id,
          date: appointmentDate,
          timeSlot,
          visitType,
        },
      });

      const booked = data.appointment;
      setBookingConfirmation({
        appointmentNo: booked.appointmentNo,
        doctorName: booked.doctorId?.name || selectedDoctor.name,
        specialization: booked.doctorId?.specialization || selectedDoctor.specialization,
        date: String(booked.date).split('T')[0],
        timeSlot: booked.timeSlot,
        visitType: booked.visitType,
        fee: booked.fee,
      });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Could not complete booking.');
    } finally {
      setSubmitting(false);
    }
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
            <h2>Appointment Confirmed — {bookingConfirmation.appointmentNo}</h2>
            <p>
              Booked with <strong>{bookingConfirmation.doctorName}</strong> (
              {bookingConfirmation.specialization}) on{' '}
              <strong>{bookingConfirmation.date.split('-').reverse().join('/')}</strong> at{' '}
              <strong>{bookingConfirmation.timeSlot}</strong> ({bookingConfirmation.visitType}) — Fee:{' '}
              <strong>₹{bookingConfirmation.fee}</strong>.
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
            {loadingDoctors ? (
              <div className="loading-state">Loading doctors…</div>
            ) : doctors.length === 0 ? (
              <p className="muted-text">No doctors available right now.</p>
            ) : (
              <div className="doctor-grid">
                {doctors.map((doctor) => {
                  const isSelected = doctor._id === selectedDoctorId;
                  return (
                    <button
                      key={doctor._id}
                      type="button"
                      disabled={!doctor.isAvailable}
                      onClick={() => handleDoctorSelect(doctor)}
                      className={`doctor-option ${isSelected ? 'doctor-option-selected' : ''} ${
                        !doctor.isAvailable ? 'doctor-option-disabled' : ''
                      }`}
                    >
                      <div className="doctor-option-top">
                        <span className="doctor-name">{doctor.name}</span>
                        <span
                          className={`availability-badge ${
                            doctor.isAvailable ? 'availability-yes' : 'availability-no'
                          }`}
                        >
                          {doctor.isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                      <div className="doctor-option-meta">
                        <span>{doctor.specialization}</span>
                        <strong>₹{doctor.consultationFee}</strong>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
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

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting || loadingDoctors}
          >
            <CalendarCheck size={18} aria-hidden="true" />
            <span>{submitting ? 'Booking Appointment…' : 'Book Appointment'}</span>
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
              <dt>Specialization</dt>
              <dd>{selectedDoctor ? selectedDoctor.specialization : '-'}</dd>
            </div>
            <div className="summary-row">
              <dt>Base Consultation Fee</dt>
              <dd>{selectedDoctor ? `₹${selectedDoctor.consultationFee}` : '-'}</dd>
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
