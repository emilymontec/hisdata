import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Appointment,
  cancelAppointment,
  completeAppointment,
  listAppointmentsByRange,
} from '../services/appointments';
import { PractitionerOption, listPractitioners } from '../services/users';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

function startOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function toInputDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function statusBadgeClass(status: string) {
  if (status === 'CANCELLED') return 'badge badge-danger';
  if (status === 'COMPLETED' || status === 'CONFIRMED') return 'badge badge-success';
  return 'badge badge-primary';
}

export function AgendaPage() {
  const { user } = useAuth();
  const isMedico = user?.role === 'MEDICO';
  const [practitioners, setPractitioners] = useState<PractitionerOption[]>([]);
  const [practitionerId, setPractitionerId] = useState('');
  const [view, setView] = useState<'dia' | 'semana'>('dia');
  const [referenceDate, setReferenceDate] = useState(toInputDate(new Date()));
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    setError(null);
    setLoading(true);
    try {
      const base = new Date(referenceDate + 'T00:00:00');
      const desde = startOfDay(base);
      const hasta = view === 'dia' ? endOfDay(base) : endOfDay(addDays(base, 6));
      const data = await listAppointmentsByRange(
        desde.toISOString(),
        hasta.toISOString(),
        isMedico ? user?.id : practitionerId || undefined,
      );
      setAppointments(data.sort((a, b) => a.startsAt.localeCompare(b.startsAt)));
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo cargar la agenda.');
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isMedico) return;
    listPractitioners()
      .then(setPractitioners)
      .catch(() => setPractitioners([]));
  }, [isMedico]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    load();
  }

  async function handleComplete(id: string) {
    await completeAppointment(id);
    await load();
  }

  async function handleCancel(id: string) {
    await cancelAppointment(id);
    await load();
  }

  return (
    <div>
      <PageHeader
        eyebrow="General"
        eyebrowIcon="calendar"
        title="Agenda"
        description="Vista diaria o semanal de citas por profesional."
      />

      <form className="toolbar" onSubmit={handleSubmit}>
        {!isMedico && (
          <div className="field">
            <label htmlFor="practitioner">Profesional</label>
            <select
              id="practitioner"
              value={practitionerId}
              onChange={(e) => setPractitionerId(e.target.value)}
            >
              <option value="">Todos los profesionales</option>
              {practitioners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.lastName}, {p.firstName}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="field">
          <label htmlFor="date">Fecha de referencia</label>
          <input id="date" type="date" value={referenceDate} onChange={(e) => setReferenceDate(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="view">Vista</label>
          <select id="view" value={view} onChange={(e) => setView(e.target.value as 'dia' | 'semana')}>
            <option value="dia">Diaria</option>
            <option value="semana">Semanal (7 días)</option>
          </select>
        </div>
        <button className="btn-secondary" type="submit" disabled={loading}>
          {loading ? 'Cargando…' : 'Consultar'}
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}

      {appointments.length > 0 ? (
        <div className="table-wrap">
          <table className="simple-table">
            <thead>
              <tr>
                <th>Inicio</th>
                <th>Fin</th>
                <th>Paciente</th>
                <th>Profesional</th>
                <th>Motivo</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td>{new Date(a.startsAt).toLocaleString('es-CO')}</td>
                  <td>{new Date(a.endsAt).toLocaleTimeString('es-CO')}</td>
                  <td>
                    {a.patient ? `${a.patient.lastName}, ${a.patient.firstName}` : '—'}
                  </td>
                  <td>
                    {a.practitioner ? `${a.practitioner.lastName}, ${a.practitioner.firstName}` : '—'}
                  </td>
                  <td>{a.reason ?? '—'}</td>
                  <td><span className={statusBadgeClass(a.status)}>{a.status}</span></td>
                  <td>
                    {a.status === 'SCHEDULED' && (
                      <>
                        <button className="btn-ghost" onClick={() => handleComplete(a.id)}>Completar</button>{' '}
                        <button className="btn-ghost" onClick={() => handleCancel(a.id)}>Cancelar</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon="calendar"
          title="Sin citas"
          description="No hay citas programadas para el rango y profesional seleccionados."
        />
      )}

      <div className="callout callout-info section-gap">
        <span>
          ¿Buscas las citas de un paciente específico? Ve al módulo de{' '}
          <Link to="/citas">Citas y agenda</Link>.
        </span>
      </div>
    </div>
  );
}
