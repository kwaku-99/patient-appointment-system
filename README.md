# Patient Appointment Management

A complete full-stack patient appointment management website built with React + Vite, Node.js + Express, and SQLite.

## Features

- Home dashboard with quick counts
- Patient registration
- Seeded doctor list
- Book appointment form
- View all appointments
- Search appointments by patient name
- Update appointment status: Pending, Confirmed, Cancelled, Completed
- Basic frontend and backend validation
- Responsive, simple CSS

## Project Structure

```text
patient-appointment-management/
  backend/
    data/
    src/
      db.js
    package.json
    server.js
  frontend/
    src/
      components/
        AppointmentForm.jsx
        AppointmentList.jsx
        Dashboard.jsx
        DoctorList.jsx
        PatientRegistration.jsx
      api.js
      App.jsx
      main.jsx
      styles.css
    index.html
    package.json
    vite.config.js
  package.json
  README.md
```

## Requirements

- Node.js 18 or newer
- npm

## Install

From the project root:

```bash
npm install
npm run install:all
```

## Run Both Apps

From the project root:

```bash
npm run dev
```

- Backend API: http://localhost:5000
- Frontend app: http://localhost:5173

## Run Separately

Backend:

```bash
cd backend
npm install
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | API health check |
| GET | `/api/stats` | Dashboard counts |
| GET | `/api/doctors` | List seeded doctors |
| GET | `/api/patients` | List registered patients |
| POST | `/api/patients` | Register a patient |
| GET | `/api/appointments` | List appointments |
| GET | `/api/appointments?search=name` | Search appointments by patient name |
| POST | `/api/appointments` | Book an appointment |
| PATCH | `/api/appointments/:id/status` | Update appointment status |

## Database

The backend creates a SQLite database automatically at:

```text
backend/data/appointments.sqlite
```

Sample doctors are seeded automatically when the doctors table is empty.
