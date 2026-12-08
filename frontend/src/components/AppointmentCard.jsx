import { Calendar, Clock, Hash, IndianRupee, UserRound, Video } from 'lucide-react';

const STATUS_COLOR_MAP = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

const formatDateDDMMYYYY = (dateValue) => {
  if (!dateValue) return '';
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateValue)) {
    return dateValue;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateValue));
  if (match) {
    const [, year, month, day] = match;
    return `${day}/${month}/${year}`;
  }
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const statusColor = STATUS_COLOR_MAP[status] || 'grey';
  const isVideo = visitType === 'video';
  const canCancel = status === 'booked';

  return (
    <article className="appointment-card">
      <div className="appointment-card-header">
        <div className="appointment-id">
          <Hash size={15} aria-hidden="true" />
          <span>{appointmentNo}</span>
        </div>

        <div className="appointment-badges">
          {isVideo && (
            <span className="tag-video">
              <Video size={13} aria-hidden="true" />
              <span>VIDEO</span>
            </span>
          )}
          <span className={`status-badge status-${statusColor}`}>
            {status}
          </span>
        </div>
      </div>

      <div className="appointment-doctor">
        <UserRound size={18} aria-hidden="true" />
        <h3>{doctorName}</h3>
      </div>

      <dl className="appointment-meta">
        <div className="meta-item">
          <dt>
            <Calendar size={14} aria-hidden="true" />
            <span>Date</span>
          </dt>
          <dd>{formatDateDDMMYYYY(date)}</dd>
        </div>

        <div className="meta-item">
          <dt>
            <Clock size={14} aria-hidden="true" />
            <span>Time</span>
          </dt>
          <dd>{timeSlot}</dd>
        </div>

        <div className="meta-item">
          <dt>Visit Type</dt>
          <dd className="capitalize">{visitType}</dd>
        </div>

        <div className="meta-item">
          <dt>
            <IndianRupee size={14} aria-hidden="true" />
            <span>Fee</span>
          </dt>
          <dd>₹{fee}</dd>
        </div>
      </dl>

      {canCancel && (
        <div className="appointment-card-actions">
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel Appointment
          </button>
        </div>
      )}
    </article>
  );
}
