import { useState } from "react";
import { createAppointment } from "../api.js";

const initialForm = {
  patientId: "",
  doctorId: "",
  appointmentDate: "",
  appointmentTime: "",
  reason: ""
};

function AppointmentForm({ doctors, patients, minDate, onAppointmentCreated }) {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function validate() {
    if (!form.patientId) {
      return "Select a patient.";
    }

    if (!form.doctorId) {
      return "Select a doctor.";
    }

    if (!form.appointmentDate || !form.appointmentTime) {
      return "Appointment date and time are required.";
    }

    if (!form.reason.trim()) {
      return "Reason for visit is required.";
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    const validationMessage = validate();
    if (validationMessage) {
      setMessage(validationMessage);
      return;
    }

    setIsSaving(true);

    try {
      await createAppointment(form);
      setForm(initialForm);
      setMessage("Appointment booked.");
      await onAppointmentCreated();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <p className="eyebrow">Scheduling</p>
        <h2>Book Appointment</h2>
      </div>

      <form className="form-grid" onSubmit={handleSubmit}>
        <label className="full-span">
          Patient
          <select
            name="patientId"
            value={form.patientId}
            onChange={updateField}
            required
          >
            <option value="">Select patient</option>
            {patients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.firstName} {patient.lastName}
              </option>
            ))}
          </select>
        </label>

        <label className="full-span">
          Doctor
          <select name="doctorId" value={form.doctorId} onChange={updateField} required>
            <option value="">Select doctor</option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.name} - {doctor.specialty}
              </option>
            ))}
          </select>
        </label>

        <label>
          Date
          <input
            type="date"
            name="appointmentDate"
            min={minDate}
            value={form.appointmentDate}
            onChange={updateField}
            required
          />
        </label>

        <label>
          Time
          <input
            type="time"
            name="appointmentTime"
            value={form.appointmentTime}
            onChange={updateField}
            required
          />
        </label>

        <label className="full-span">
          Reason
          <textarea
            name="reason"
            value={form.reason}
            onChange={updateField}
            placeholder="Briefly describe the visit"
            rows="3"
            required
          />
        </label>

        <button className="primary-button full-span" type="submit" disabled={isSaving}>
          {isSaving ? "Booking..." : "Book Appointment"}
        </button>
      </form>

      {message && <p className="form-message">{message}</p>}
    </section>
  );
}

export default AppointmentForm;
