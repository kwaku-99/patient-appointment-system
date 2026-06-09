const express = require("express");
const cors = require("cors");
const {
  all,
  get,
  initDatabase,
  run
} = require("./src/db");

const app = express();
const PORT = 5000;
const ALLOWED_STATUSES = ["Pending", "Confirmed", "Cancelled", "Completed"];

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isTime(value) {
  return /^\d{2}:\d{2}$/.test(value);
}

function appointmentSelect() {
  return `
    SELECT
      a.id,
      a.appointment_date AS appointmentDate,
      a.appointment_time AS appointmentTime,
      a.reason,
      a.status,
      a.created_at AS createdAt,
      a.updated_at AS updatedAt,
      p.id AS patientId,
      p.first_name AS patientFirstName,
      p.last_name AS patientLastName,
      p.email AS patientEmail,
      p.phone AS patientPhone,
      d.id AS doctorId,
      d.name AS doctorName,
      d.specialty AS doctorSpecialty
    FROM appointments a
    JOIN patients p ON p.id = a.patient_id
    JOIN doctors d ON d.id = a.doctor_id
  `;
}

function mapAppointment(row) {
  return {
    id: row.id,
    appointmentDate: row.appointmentDate,
    appointmentTime: row.appointmentTime,
    reason: row.reason,
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    patient: {
      id: row.patientId,
      firstName: row.patientFirstName,
      lastName: row.patientLastName,
      name: `${row.patientFirstName} ${row.patientLastName}`,
      email: row.patientEmail,
      phone: row.patientPhone
    },
    doctor: {
      id: row.doctorId,
      name: row.doctorName,
      specialty: row.doctorSpecialty
    }
  };
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "patient-appointment-api" });
});

app.get("/api/stats", async (req, res, next) => {
  try {
    const patientCount = await get("SELECT COUNT(*) AS count FROM patients");
    const doctorCount = await get("SELECT COUNT(*) AS count FROM doctors");
    const appointmentCount = await get("SELECT COUNT(*) AS count FROM appointments");
    const statusRows = await all(
      "SELECT status, COUNT(*) AS count FROM appointments GROUP BY status"
    );

    const statusCounts = ALLOWED_STATUSES.reduce((counts, status) => {
      counts[status] = 0;
      return counts;
    }, {});

    statusRows.forEach((row) => {
      statusCounts[row.status] = row.count;
    });

    res.json({
      patients: patientCount.count,
      doctors: doctorCount.count,
      appointments: appointmentCount.count,
      statuses: statusCounts
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/doctors", async (req, res, next) => {
  try {
    const doctors = await all(`
      SELECT
        id,
        name,
        specialty,
        email,
        phone
      FROM doctors
      ORDER BY name
    `);
    res.json(doctors);
  } catch (error) {
    next(error);
  }
});

app.get("/api/patients", async (req, res, next) => {
  try {
    const patients = await all(`
      SELECT
        id,
        first_name AS firstName,
        last_name AS lastName,
        email,
        phone,
        date_of_birth AS dateOfBirth,
        created_at AS createdAt
      FROM patients
      ORDER BY first_name, last_name
    `);
    res.json(patients);
  } catch (error) {
    next(error);
  }
});

app.post("/api/patients", async (req, res, next) => {
  try {
    const firstName = text(req.body.firstName);
    const lastName = text(req.body.lastName);
    const email = text(req.body.email).toLowerCase();
    const phone = text(req.body.phone);
    const dateOfBirth = text(req.body.dateOfBirth);

    if (!firstName || !lastName || !email || !phone || !dateOfBirth) {
      return res.status(400).json({ message: "All patient fields are required." });
    }

    if (!isEmail(email)) {
      return res.status(400).json({ message: "Enter a valid patient email." });
    }

    if (!isDate(dateOfBirth)) {
      return res.status(400).json({ message: "Enter a valid date of birth." });
    }

    const result = await run(
      `
        INSERT INTO patients (first_name, last_name, email, phone, date_of_birth)
        VALUES (?, ?, ?, ?, ?)
      `,
      [firstName, lastName, email, phone, dateOfBirth]
    );

    const patient = await get(
      `
        SELECT
          id,
          first_name AS firstName,
          last_name AS lastName,
          email,
          phone,
          date_of_birth AS dateOfBirth,
          created_at AS createdAt
        FROM patients
        WHERE id = ?
      `,
      [result.id]
    );

    res.status(201).json(patient);
  } catch (error) {
    if (error.message && error.message.includes("UNIQUE")) {
      return res.status(409).json({ message: "A patient with that email already exists." });
    }
    next(error);
  }
});

app.get("/api/appointments", async (req, res, next) => {
  try {
    const search = text(req.query.search).toLowerCase();
    const params = [];
    let sql = appointmentSelect();

    if (search) {
      sql += `
        WHERE LOWER(p.first_name || ' ' || p.last_name) LIKE ?
      `;
      params.push(`%${search}%`);
    }

    sql += " ORDER BY a.appointment_date DESC, a.appointment_time DESC";

    const rows = await all(sql, params);
    res.json(rows.map(mapAppointment));
  } catch (error) {
    next(error);
  }
});

app.post("/api/appointments", async (req, res, next) => {
  try {
    const patientId = Number(req.body.patientId);
    const doctorId = Number(req.body.doctorId);
    const appointmentDate = text(req.body.appointmentDate);
    const appointmentTime = text(req.body.appointmentTime);
    const reason = text(req.body.reason);

    if (!patientId || !doctorId || !appointmentDate || !appointmentTime || !reason) {
      return res.status(400).json({ message: "All appointment fields are required." });
    }

    if (!isDate(appointmentDate)) {
      return res.status(400).json({ message: "Enter a valid appointment date." });
    }

    if (!isTime(appointmentTime)) {
      return res.status(400).json({ message: "Enter a valid appointment time." });
    }

    const patient = await get("SELECT id FROM patients WHERE id = ?", [patientId]);
    if (!patient) {
      return res.status(404).json({ message: "Selected patient was not found." });
    }

    const doctor = await get("SELECT id FROM doctors WHERE id = ?", [doctorId]);
    if (!doctor) {
      return res.status(404).json({ message: "Selected doctor was not found." });
    }

    const result = await run(
      `
        INSERT INTO appointments
          (patient_id, doctor_id, appointment_date, appointment_time, reason, status)
        VALUES (?, ?, ?, ?, ?, 'Pending')
      `,
      [patientId, doctorId, appointmentDate, appointmentTime, reason]
    );

    const row = await get(`${appointmentSelect()} WHERE a.id = ?`, [result.id]);
    res.status(201).json(mapAppointment(row));
  } catch (error) {
    next(error);
  }
});

app.patch("/api/appointments/:id/status", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const status = text(req.body.status);

    if (!id) {
      return res.status(400).json({ message: "Appointment id is required." });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${ALLOWED_STATUSES.join(", ")}.`
      });
    }

    const existing = await get("SELECT id FROM appointments WHERE id = ?", [id]);
    if (!existing) {
      return res.status(404).json({ message: "Appointment was not found." });
    }

    await run(
      `
        UPDATE appointments
        SET status = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
      [status, id]
    );

    const row = await get(`${appointmentSelect()} WHERE a.id = ?`, [id]);
    res.json(mapAppointment(row));
  } catch (error) {
    next(error);
  }
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: "Something went wrong on the server." });
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to initialize database", error);
    process.exit(1);
  });
