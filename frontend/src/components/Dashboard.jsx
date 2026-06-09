const STATUS_LABELS = ["Pending", "Confirmed", "Cancelled", "Completed"];

function Dashboard({ stats }) {
  const statuses = stats?.statuses || {};

  return (
    <section className="dashboard-grid" aria-label="Dashboard summary">
      <article className="summary-card">
        <span className="summary-label">Patients</span>
        <strong>{stats?.patients ?? 0}</strong>
      </article>
      <article className="summary-card">
        <span className="summary-label">Doctors</span>
        <strong>{stats?.doctors ?? 0}</strong>
      </article>
      <article className="summary-card">
        <span className="summary-label">Appointments</span>
        <strong>{stats?.appointments ?? 0}</strong>
      </article>
      <article className="summary-card status-card">
        <span className="summary-label">Status overview</span>
        <div className="status-row">
          {STATUS_LABELS.map((status) => (
            <span key={status}>
              {status}: <b>{statuses[status] ?? 0}</b>
            </span>
          ))}
        </div>
      </article>
    </section>
  );
}

export default Dashboard;
