import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Loader2, Stethoscope, UserCheck } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const VALID_NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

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
          apiRequest('/appointments/doctor', { token }),
        ]);

        if (!active) return;

        const ownProfile = (doctorsRes.doctors || []).find(
          (doc) =>
            (user?.doctorId && doc._id === user.doctorId) ||
            doc.name === user?.name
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
  }, [token, user?.doctorId, user?.name, logout, navigate]);

  const handleToggleAvailability = async () => {
    if (!doctorProfile) return;

    setError('');
    try {
      const data = await apiRequest(`/doctors/${doctorProfile._id}`, {
        method: 'PATCH',
        token,
        body: { isAvailable: !doctorProfile.isAvailable },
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

  const handleAdvanceStatus = async (appointmentId, nextStatus) => {
    setError('');
    setUpdatingId(appointmentId);
    try {
      const data = await apiRequest(`/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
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
          Manage your clinic availability and advance patient appointments through consultation stages.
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
                      doctorProfile?.isAvailable ? 'availability-yes' : 'availability-no'
                    }`}
                  >
                    {doctorProfile?.isAvailable ? 'Available' : 'Unavailable'}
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
                  {doctorProfile.isAvailable ? 'Mark as Unavailable' : 'Mark as Available'}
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
                {appointments.map((item) => {
                  const nextStatus = VALID_NEXT_STATUS[item.status];
                  return (
                    <div key={item._id} className="queue-item">
                      <div className="queue-main">
                        <div className="queue-title">
                          <strong>{item.appointmentNo}</strong>
                          <span>• {item.patientId?.name || 'Patient'}</span>
                          {item.visitType === 'video' && <span className="tag-video">VIDEO</span>}
                          <span className="status-badge status-teal">{item.status}</span>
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
                        {nextStatus ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={updatingId === item._id}
                            onClick={() => handleAdvanceStatus(item._id, nextStatus)}
                          >
                            {updatingId === item._id
                              ? 'Updating…'
                              : `Move to ${nextStatus}`}
                          </button>
                        ) : (
                          <span className="muted-text">No further transitions</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </article>
        </section>
      )}
    </main>
  );
}
