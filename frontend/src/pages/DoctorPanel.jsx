import { useContext } from 'react';
import { Calendar, Clock, Info, Stethoscope, UserCheck } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { INITIAL_APPOINTMENTS } from '../data/mockData';

export default function DoctorPanel() {
  const { user } = useContext(AuthContext);

  const activeQueue = INITIAL_APPOINTMENTS.filter(
    (item) => item.status !== 'cancelled'
  );

  return (
    <main className="page-container">
      <div className="page-header">
        <h1>Doctor Panel — Welcome, {user?.name || 'Doctor'}</h1>
        <p className="muted-text">
          Review your profile details and monitor today&apos;s patient consultation queue.
        </p>
      </div>

      <section className="doctor-panel-grid">
        <article className="card doctor-profile-card">
          <div className="panel-card-title">
            <Stethoscope size={20} aria-hidden="true" />
            <h2>Doctor Information</h2>
          </div>

          <dl className="summary-list">
            <div className="summary-row">
              <dt>Name</dt>
              <dd>{user?.name || 'Clinic Doctor'}</dd>
            </div>
            <div className="summary-row">
              <dt>Email</dt>
              <dd>{user?.email || 'doctor@medislot.local'}</dd>
            </div>
            <div className="summary-row">
              <dt>Role</dt>
              <dd className="capitalize">{user?.role || 'doctor'}</dd>
            </div>
            <div className="summary-row">
              <dt>Clinic Hours</dt>
              <dd>09:00 AM – 12:30 PM</dd>
            </div>
            <div className="summary-row">
              <dt>Availability</dt>
              <dd>
                <span className="availability-badge availability-yes">Active</span>
              </dd>
            </div>
          </dl>
        </article>

        <article className="card doctor-queue-card">
          <div className="panel-card-title">
            <UserCheck size={20} aria-hidden="true" />
            <h2>Appointment Management</h2>
          </div>

          <div className="info-notice">
            <Info size={17} aria-hidden="true" />
            <span>
              Status transition controls are preview placeholders. Live status updates will be
              connected to the backend API in Task 2.
            </span>
          </div>

          <div className="queue-list">
            {activeQueue.map((item) => (
              <div key={item.appointmentNo} className="queue-item">
                <div className="queue-main">
                  <div className="queue-title">
                    <strong>{item.appointmentNo}</strong>
                    <span>• {item.patientName}</span>
                    {item.visitType === 'video' && <span className="tag-video">VIDEO</span>}
                  </div>
                  <div className="queue-sub">
                    <span>
                      <Calendar size={14} aria-hidden="true" />{' '}
                      {item.date.split('-').reverse().join('/')}
                    </span>
                    <span>
                      <Clock size={14} aria-hidden="true" /> {item.timeSlot}
                    </span>
                    <span>Current status: {item.status}</span>
                  </div>
                </div>

                <div className="queue-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled
                    title="Available after backend API integration in Task 2"
                  >
                    Update Status (Task 2)
                  </button>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}
