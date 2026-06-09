function DoctorList({ doctors }) {
  return (
    <section className="panel">
      <div className="section-heading horizontal-heading">
        <div>
          <p className="eyebrow">Care team</p>
          <h2>Doctors</h2>
        </div>
        <span className="count-badge">{doctors.length} available</span>
      </div>

      <div className="doctor-grid">
        {doctors.map((doctor) => (
          <article className="doctor-card" key={doctor.id}>
            <h3>{doctor.name}</h3>
            <p>{doctor.specialty}</p>
            <span>{doctor.phone}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

export default DoctorList;
