import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarX2, Filter } from 'lucide-react';
import AppointmentCard from '../components/AppointmentCard';
import { AuthContext } from '../context/AuthContext';
import { INITIAL_APPOINTMENTS } from '../data/mockData';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  const handleCancel = (appointmentNo) => {
    setAppointments((prev) =>
      prev.map((item) =>
        item.appointmentNo === appointmentNo ? { ...item, status: 'cancelled' } : item
      )
    );
  };

  const filteredAppointments = appointments.filter((item) => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    const matchesVisitType = visitTypeFilter === 'All' || item.visitType === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  const totalCount = appointments.length;
  const bookedCount = appointments.filter((item) => item.status === 'booked').length;
  const completedCount = appointments.filter((item) => item.status === 'completed').length;
  const cancelledCount = appointments.filter((item) => item.status === 'cancelled').length;

  const resetFilters = () => {
    setStatusFilter('All');
    setVisitTypeFilter('All');
  };

  return (
    <main className="page-container">
      <div className="page-header page-header-split">
        <div>
          <h1>Welcome, {user?.name || 'Patient'}</h1>
          <p className="muted-text">
            Track upcoming consultations, filter visits, and manage booked slots.
          </p>
        </div>

        <Link to="/book" className="btn btn-primary">
          + Book New Appointment
        </Link>
      </div>

      <section className="stats-grid" aria-label="Appointment summary">
        <div className="stat-card">
          <span className="stat-label">Total Appointments</span>
          <strong className="stat-value">{totalCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Booked</span>
          <strong className="stat-value stat-blue">{bookedCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Completed</span>
          <strong className="stat-value stat-green">{completedCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Cancelled</span>
          <strong className="stat-value stat-grey">{cancelledCount}</strong>
        </div>
      </section>

      <section className="card filter-bar" aria-label="Appointment filters">
        <div className="filter-heading">
          <Filter size={17} aria-hidden="true" />
          <span>Filter Appointments</span>
        </div>

        <div className="filter-controls">
          <div className="form-group">
            <label htmlFor="status-filter">Status</label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="visit-type-filter">Visit Type</label>
            <select
              id="visit-type-filter"
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              {VISIT_TYPE_OPTIONS.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {(statusFilter !== 'All' || visitTypeFilter !== 'All') && (
            <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
              Reset Filters
            </button>
          )}
        </div>
      </section>

      {filteredAppointments.length === 0 ? (
        <section className="card empty-state">
          <CalendarX2 size={36} aria-hidden="true" />
          <h2>No appointments match your filters</h2>
          <p className="muted-text">
            Try clearing the filters or book a new clinic or video appointment.
          </p>
          <div className="empty-actions">
            <button type="button" className="btn btn-outline" onClick={resetFilters}>
              Show All Appointments
            </button>
            <Link to="/book" className="btn btn-primary">
              Book Appointment
            </Link>
          </div>
        </section>
      ) : (
        <section className="appointments-grid" aria-label="Appointment list">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.appointmentNo}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorName}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={handleCancel}
            />
          ))}
        </section>
      )}
    </main>
  );
}
