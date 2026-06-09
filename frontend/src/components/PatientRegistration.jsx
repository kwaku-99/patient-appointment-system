import { useState } from "react";
import { createPatient } from "../api.js";

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: ""
};

function PatientRegistration({ onPatientCreated }) {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function validate() {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      return "Patient first and last name are required.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      return "Enter a valid email address.";
    }

    if (!form.phone.trim()) {
      return "Phone number is required.";
    }

    if (!form.dateOfBirth) {
      return "Date of birth is required.";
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
      await createPatient(form);
      setForm(initialForm);
      setMessage("Patient registered.");
      await onPatientCreated();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <p className="eyebrow">Registration</p>
        <h2>Add Patient</h2>
      </div>

      <form className="form-grid" onSubmit={handleSubmit}>
        <label>
          First name
          <input
            name="firstName"
            value={form.firstName}
            onChange={updateField}
            placeholder="Jane"
            required
          />
        </label>

        <label>
          Last name
          <input
            name="lastName"
            value={form.lastName}
            onChange={updateField}
            placeholder="Miller"
            required
          />
        </label>

        <label className="full-span">
          Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={updateField}
            placeholder="jane@example.com"
            required
          />
        </label>

        <label>
          Phone
          <input
            name="phone"
            value={form.phone}
            onChange={updateField}
            placeholder="555-0123"
            required
          />
        </label>

        <label>
          Date of birth
          <input
            type="date"
            name="dateOfBirth"
            value={form.dateOfBirth}
            onChange={updateField}
            required
          />
        </label>

        <button className="primary-button full-span" type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : "Register Patient"}
        </button>
      </form>

      {message && <p className="form-message">{message}</p>}
    </section>
  );
}

export default PatientRegistration;
