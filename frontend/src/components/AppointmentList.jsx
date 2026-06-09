const STATUSES = ["Pending", "Confirmed", "Cancelled", "Completed"];

function formatDate(dateValue) {
  if (!dateValue) {
    return "";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(`${dateValue}T00:00:00`));
}

function AppointmentList({ appointments, search, onSearchChange, onStatusChange }) {
  return (
    <section className="panel appointments-panel">
      <div className="section-heading horizontal-heading">
        <div>
          <p className="eyebrow">Appointments</p>
          <h2>All Appointments</h2>
        </div>

        <label className="search-box">
          Search patient
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by name"
          />
        </label>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Date</th>
              <th>Time</th>
              <th>Reason</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => (
              <tr key={appointment.id}>
                <td>
                  <strong>{appointment.patient.name}</strong>
                  <span>{appointment.patient.email}</span>
                </td>
                <td>
                  <strong>{appointment.doctor.name}</strong>
                  <span>{appointment.doctor.specialty}</span>
                </td>
                <td>{formatDate(appointment.appointmentDate)}</td>
                <td>{appointment.appointmentTime}</td>
                <td>{appointment.reason}</td>
                <td>
                  <select
                    className={`status-select status-${appointment.status.toLowerCase()}`}
                    value={appointment.status}
                    onChange={(event) => onStatusChange(appointment.id, event.target.value)}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}

            {appointments.length === 0 && (
              <tr>
                <td className="empty-state" colSpan="6">
                  No appointments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default AppointmentList;
