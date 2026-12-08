import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Loader2, Stethoscope, UserCheck } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const STATUS_CHOICES = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];

export default function DoctorPanel() {
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [doctorProfile, setDoctorProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    let active = true;

    const loadDoctorData = async () => {
      try {
        setLoading(true);
        setError('');

        const [doctorsRes, appointmentsRes] = await Promise.all([
          apiRequest('/doctors'),
          apiRequest('/appointments/my', { token }),
        ]);

        if (!active) return;

        const ownProfile = (doctorsRes.doctors || []).find(
          (doc) => doc.userId === user?.id
        );
        setDoctorProfile(ownProfile || null);
        setAppointments(appointmentsRes.appointments || []);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError(err.message || 'Unable to load doctor dashboard.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDoctorData();
    return () => {
      active = false;
    };
  }, [token, user?.id, logout, navigate]);

  const handleToggleAvailability = async () => {
    if (!doctorProfile) return;

    setError('');
    try {
      const data = await apiRequest(`/doctors/${doctorProfile._id}`, {
        method: 'PATCH',
        token,
        body: { available: !doctorProfile.available },
      });
      setDoctorProfile(data.doctor);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Failed to update availability.');
    }
  };

  const handleStatusChange = async (appointmentId, newStatus) => {
    setError('');
    setUpdatingId(appointmentId);
    try {
      const data = await apiRequest(`/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        token,
        body: { status: newStatus },
      });
      const updated = data.appointment;
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Failed to update appointment status.');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <main className="page-container">
      <div className="page-header">
        <h1>Doctor Panel — Welcome, {user?.name || 'Doctor'}</h1>
        <p className="muted-text">
          Manage your clinic availability and update patient appointment statuses.
        </p>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <section className="card loading-state" role="status">
          <Loader2 size={24} className="spin-icon" aria-hidden="true" />
          <span>Loading doctor workspace…</span>
        </section>
      ) : (
        <section className="doctor-panel-grid">
          <article className="card doctor-profile-card">
            <div className="panel-card-title">
              <Stethoscope size={20} aria-hidden="true" />
              <h2>Doctor Information</h2>
            </div>

            <dl className="summary-list">
              <div className="summary-row">
                <dt>Name</dt>
                <dd>{doctorProfile?.name || user?.name}</dd>
              </div>
              <div className="summary-row">
                <dt>Email</dt>
                <dd>{user?.email}</dd>
              </div>
              <div className="summary-row">
                <dt>Specialization</dt>
                <dd>{doctorProfile?.specialization || '-'}</dd>
              </div>
              <div className="summary-row">
                <dt>Consultation Fee</dt>
                <dd>{doctorProfile ? `₹${doctorProfile.consultationFee}` : '-'}</dd>
              </div>
              <div className="summary-row">
                <dt>Availability</dt>
                <dd>
                  <span
                    className={`availability-badge ${
                      doctorProfile?.available ? 'availability-yes' : 'availability-no'
                    }`}
                  >
                    {doctorProfile?.available ? 'Available' : 'Unavailable'}
                  </span>
                </dd>
              </div>
            </dl>

            {doctorProfile && (
              <div className="doctor-toggle-row">
                <button
                  type="button"
                  className="btn btn-outline btn-full"
                  onClick={handleToggleAvailability}
                >
                  {doctorProfile.available ? 'Mark as Unavailable' : 'Mark as Available'}
                </button>
              </div>
            )}
          </article>

          <article className="card doctor-queue-card">
            <div className="panel-card-title">
              <UserCheck size={20} aria-hidden="true" />
              <h2>Appointment Management</h2>
            </div>

            {appointments.length === 0 ? (
              <p className="muted-text">No appointments assigned yet.</p>
            ) : (
              <div className="queue-list">
                {appointments.map((item) => (
                  <div key={item._id} className="queue-item">
                    <div className="queue-main">
                      <div className="queue-title">
                        <strong>{item.appointmentNo}</strong>
                        <span>• {item.patientId?.name || 'Patient'}</span>
                        {item.visitType === 'video' && <span className="tag-video">VIDEO</span>}
                      </div>
                      <div className="queue-sub">
                        <span>
                          <Calendar size={14} aria-hidden="true" />{' '}
                          {String(item.date).split('T')[0].split('-').reverse().join('/')}
                        </span>
                        <span>
                          <Clock size={14} aria-hidden="true" /> {item.timeSlot}
                        </span>
                        <span>Fee: ₹{item.fee}</span>
                      </div>
                    </div>

                    <div className="queue-actions">
                      <select
                        aria-label={`Status for ${item.appointmentNo}`}
                        className="status-select-inline"
                        value={item.status}
                        disabled={updatingId === item._id}
                        onChange={(e) => handleStatusChange(item._id, e.target.value)}
                      >
                        {STATUS_CHOICES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>
        </section>
      )}
    </main>
  );
}
