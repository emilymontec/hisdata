import { FormEvent, useEffect, useState } from 'react';
import { PatientPicker } from '../components/PatientPicker';
import {
  Appointment,
  WaitlistEntry,
  addToWaitlist,
  cancelAppointment,
  cancelWaitlistEntry,
  createAppointment,
  listAppointmentsByPatient,
  listWaitlist,
  markWaitlistScheduled,
} from '../services/appointments';
import { Patient } from '../services/patients';
import { PractitionerOption, listPractitioners } from '../services/users';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

function statusBadgeClass(status: string) {
  if (status === 'CANCELLED') return 'badge badge-danger';
  if (status === 'COMPLETED' || status === 'CONFIRMED') return 'badge badge-success';
  return 'badge badge-primary';
}

export function AppointmentsPage() {
  const { user } = useAuth();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [practitioners, setPractitioners] = useState<PractitionerOption[]>([]);
  const [practitionerId, setPractitionerId] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [waitlistReason, setWaitlistReason] = useState('');

  async function loadWaitlist() {
    const data = await listWaitlist();
    setWaitlist(data);
  }

  useEffect(() => {
    loadWaitlist();
    listPractitioners()
      .then((data) => {
        setPractitioners(data);
        if (user?.role === 'MEDICO') setPractitionerId(user.id);
      })
      .catch(() => setPractitioners([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAddToWaitlist() {
    if (!patient) return;
    await addToWaitlist({ patientId: patient.id, reason: waitlistReason || undefined });
    setWaitlistReason('');
    await loadWaitlist();
  }

  async function handleMarkScheduled(id: string) {
    await markWaitlistScheduled(id);
    await loadWaitlist();
  }

  async function handleCancelWaitlist(id: string) {
    await cancelWaitlistEntry(id);
    await loadWaitlist();
  }

  async function loadAppointments(p: Patient) {
    setPatient(p);
    const data = await listAppointmentsByPatient(p.id);
    setAppointments(data);
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!patient) return;
    if (!practitionerId) {
      setError('Selecciona el profesional que atenderá la cita.');
      return;
    }
    try {
      await createAppointment({
        patientId: patient.id,
        practitionerId,
        startsAt,
        endsAt,
        reason: reason || undefined,
      });
      setStartsAt('');
      setEndsAt('');
      setReason('');
      await loadAppointments(patient);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo crear la cita.');
    }
  }

  async function handleCancel(id: string) {
    if (!patient) return;
    await cancelAppointment(id);
    await loadAppointments(patient);
  }

  return (
    <div>
      <PageHeader
        eyebrow="General"
        eyebrowIcon="calendar"
        title="Citas y agenda"
        description="Programación, consulta y cancelación de citas por paciente."
      />

      <PatientPicker onSelect={loadAppointments} selected={patient} />

      {patient && (
        <>
          <div className="card section-gap card-md">
            <h2>Lista de espera</h2>
            <p className="text-muted" style={{ fontSize: '0.85rem' }}>
              Sin cupo disponible ahora mismo? Agrega a {patient.firstName} a la lista de espera.
            </p>
            <div className="field">
              <label htmlFor="waitlistReason">Motivo (opcional)</label>
              <input id="waitlistReason" value={waitlistReason} onChange={(e) => setWaitlistReason(e.target.value)} />
            </div>
            <button className="btn-secondary" type="button" onClick={handleAddToWaitlist}>
              Agregar a lista de espera
            </button>
          </div>

          <form className="card section-gap card-md" onSubmit={handleCreate}>
            <h2>Nueva cita</h2>
            {error && <p className="error-text">{error}</p>}
            <div className="field">
              <label htmlFor="practitioner">Profesional</label>
              <select
                id="practitioner"
                required
                value={practitionerId}
                onChange={(e) => setPractitionerId(e.target.value)}
              >
                <option value="">Seleccionar profesional…</option>
                {practitioners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.lastName}, {p.firstName}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="startsAt">Inicio</label>
              <input
                id="startsAt"
                type="datetime-local"
                required
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="endsAt">Fin</label>
              <input
                id="endsAt"
                type="datetime-local"
                required
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="reason">Motivo</label>
              <input id="reason" value={reason} onChange={(e) => setReason(e.target.value)} />
            </div>
            <button className="btn-primary" type="submit">Programar cita</button>
          </form>

          <div className="table-wrap section-gap">
            <table className="simple-table">
              <thead>
                <tr>
                  <th>Inicio</th>
                  <th>Fin</th>
                  <th>Estado</th>
                  <th>Motivo</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td>{new Date(a.startsAt).toLocaleString('es-CO')}</td>
                    <td>{new Date(a.endsAt).toLocaleString('es-CO')}</td>
                    <td><span className={statusBadgeClass(a.status)}>{a.status}</span></td>
                    <td>{a.reason ?? '—'}</td>
                    <td>
                      {['SCHEDULED', 'CONFIRMED'].includes(a.status) && (
                        <button className="btn-secondary" onClick={() => handleCancel(a.id)}>
                          Cancelar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {appointments.length === 0 && (
                  <tr><td colSpan={5}>Este paciente no tiene citas registradas.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="section-title-row section-gap">
        <h2>Lista de espera general</h2>
        <span className="section-sub">Orden de solicitud (FIFO) — sin priorización automática</span>
      </div>

      {waitlist.length > 0 ? (
        <div className="table-wrap">
          <table className="simple-table">
            <thead><tr><th>Paciente</th><th>Motivo</th><th>Desde</th><th></th></tr></thead>
            <tbody>
              {waitlist.map((w) => (
                <tr key={w.id}>
                  <td>{w.patient.firstName} {w.patient.lastName}</td>
                  <td>{w.reason ?? '—'}</td>
                  <td>{new Date(w.createdAt).toLocaleDateString('es-CO')}</td>
                  <td>
                    <button className="btn-ghost" onClick={() => handleMarkScheduled(w.id)}>Ya agendada</button>{' '}
                    <button className="btn-ghost" onClick={() => handleCancelWaitlist(w.id)}>Quitar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon="calendar" title="Lista de espera vacía" description="No hay pacientes esperando cupo en este momento." />
      )}
    </div>
  );
}
