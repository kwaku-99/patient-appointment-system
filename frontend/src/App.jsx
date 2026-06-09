import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getAppointments,
  getDoctors,
  getPatients,
  getStats,
  updateAppointmentStatus
} from "./api.js";
import AppointmentForm from "./components/AppointmentForm.jsx";
import AppointmentList from "./components/AppointmentList.jsx";
import Dashboard from "./components/Dashboard.jsx";
import DoctorList from "./components/DoctorList.jsx";
import PatientRegistration from "./components/PatientRegistration.jsx";

function App() {
  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const refreshStats = useCallback(async () => {
    const nextStats = await getStats();
    setStats(nextStats);
  }, []);

  const refreshPatients = useCallback(async () => {
    const nextPatients = await getPatients();
    setPatients(nextPatients);
  }, []);

  const refreshAppointments = useCallback(async (term = search) => {
    const nextAppointments = await getAppointments(term);
    setAppointments(nextAppointments);
  }, [search]);

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const [nextStats, nextDoctors, nextPatients, nextAppointments] = await Promise.all([
        getStats(),
        getDoctors(),
        getPatients(),
        getAppointments("")
      ]);

      setStats(nextStats);
      setDoctors(nextDoctors);
      setPatients(nextPatients);
      setAppointments(nextAppointments);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      refreshAppointments(search).catch((requestError) => {
        setError(requestError.message);
      });
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [refreshAppointments, search]);

  async function handlePatientCreated() {
    await Promise.all([refreshPatients(), refreshStats()]);
  }

  async function handleAppointmentCreated() {
    await Promise.all([refreshAppointments(), refreshStats()]);
  }

  async function handleStatusChange(id, status) {
    setError("");

    try {
      await updateAppointmentStatus(id, status);
      await Promise.all([refreshAppointments(), refreshStats()]);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Clinic scheduler</p>
          <h1>Patient Appointment Management</h1>
        </div>
        <div className="api-pill">API: localhost:5000</div>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {isLoading ? (
        <section className="panel loading-panel">Loading clinic data...</section>
      ) : (
        <>
          <Dashboard stats={stats} />

          <section className="content-grid">
            <PatientRegistration onPatientCreated={handlePatientCreated} />
            <AppointmentForm
              doctors={doctors}
              patients={patients}
              minDate={today}
              onAppointmentCreated={handleAppointmentCreated}
            />
          </section>

          <DoctorList doctors={doctors} />

          <AppointmentList
            appointments={appointments}
            search={search}
            onSearchChange={setSearch}
            onStatusChange={handleStatusChange}
          />
        </>
      )}
    </main>
  );
}

export default App;
