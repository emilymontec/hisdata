import { FormEvent, useEffect, useState } from 'react';
import { PatientPicker } from '../components/PatientPicker';
import { Patient } from '../services/patients';
import {
  EmergencyVisit,
  TriageLevel,
  dischargeEmergencyVisit,
  emergencyBoard,
  hospitalizeFromEmergency,
  registerEmergencyVisit,
  setTriage,
  startAttention,
} from '../services/emergency';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/ui/Icon';

const TRIAGE_OPTIONS: { value: TriageLevel; label: string; badgeClass: string }[] = [
  { value: 'ROJO', label: 'Rojo — atención inmediata', badgeClass: 'badge-danger' },
  { value: 'NARANJA', label: 'Naranja — muy urgente', badgeClass: 'badge-warning' },
  { value: 'AMARILLO', label: 'Amarillo — urgente', badgeClass: 'badge-warning' },
  { value: 'VERDE', label: 'Verde — menos urgente', badgeClass: 'badge-success' },
  { value: 'AZUL', label: 'Azul — no urgente', badgeClass: 'badge-primary' },
];

function triageBadgeClass(level: TriageLevel | null) {
  return TRIAGE_OPTIONS.find((o) => o.value === level)?.badgeClass ?? 'badge';
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    ESPERANDO_TRIAGE: 'Esperando triage',
    ESPERANDO_ATENCION: 'Esperando atención',
    EN_ATENCION: 'En atención',
    HOSPITALIZADO: 'Hospitalizado',
    REMITIDO: 'Remitido',
    EGRESADO: 'Egresado',
  };
  return labels[status] ?? status;
}

function minutesWaiting(arrivalAt: string) {
  return Math.max(0, Math.round((Date.now() - new Date(arrivalAt).getTime()) / 60000));
}

export function EmergencyPage() {
  const { user } = useAuth();
  const canTriage = user?.role === 'ENFERMERIA' || user?.role === 'MEDICO';
  const canAttend = user?.role === 'MEDICO';

  const [patient, setPatient] = useState<Patient | null>(null);
  const [visits, setVisits] = useState<EmergencyVisit[]>([]);
  const [triageFor, setTriageFor] = useState<string | null>(null);
  const [triageLevel, setTriageLevel] = useState<TriageLevel>('VERDE');
  const [triageNotes, setTriageNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function loadBoard() {
    const data = await emergencyBoard();
    setVisits(data);
  }

  useEffect(() => {
    loadBoard();
    const interval = setInterval(loadBoard, 30000);
    return () => clearInterval(interval);
  }, []);

  async function handleRegister() {
    if (!patient) return;
    setError(null);
    setSuccess(null);
    try {
      await registerEmergencyVisit(patient.id);
      setSuccess('Llegada registrada. El paciente aparece en el tablero esperando triage.');
      setPatient(null);
      await loadBoard();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar la llegada.');
    }
  }

  async function handleSetTriage(event: FormEvent) {
    event.preventDefault();
    if (!triageFor) return;
    try {
      await setTriage(triageFor, { triageLevel, triageNotes: triageNotes || undefined });
      setTriageFor(null);
      setTriageNotes('');
      await loadBoard();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el triage.');
    }
  }

  async function handleStartAttention(id: string) {
    await startAttention(id);
    await loadBoard();
  }

  async function handleDischarge(id: string) {
    await dischargeEmergencyVisit(id);
    await loadBoard();
  }

  async function handleHospitalize(id: string) {
    await hospitalizeFromEmergency(id);
    await loadBoard();
  }

  return (
    <div>
      <PageHeader
        eyebrow="Urgencias"
        eyebrowIcon="heart-pulse"
        title="Tablero de urgencias"
        description="Pacientes activos ordenados por nivel de triage y tiempo de espera."
        notice="El nivel de triage SIEMPRE lo asigna manualmente el personal clínico — el sistema nunca lo calcula ni lo sugiere automáticamente. El tablero se actualiza cada 30 segundos."
        noticeVariant="warning"
      />

      {error && <p className="error-text">{error}</p>}
      {success && <p className="success-text">{success}</p>}

      <div className="card">
        <h2>Registrar llegada</h2>
        <PatientPicker onSelect={setPatient} selected={patient} />
        {patient && (
          <button className="btn-primary section-gap" onClick={handleRegister}>
            Registrar llegada de {patient.firstName} {patient.lastName}
          </button>
        )}
      </div>

      <div className="section-title-row section-gap">
        <h2>Pacientes activos</h2>
        <span className="section-sub">{visits.length} en curso</span>
      </div>

      {visits.length > 0 ? (
        <div className="table-wrap">
          <table className="simple-table">
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Triage</th>
                <th>Estado</th>
                <th>Espera</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visits.map((v) => (
                <tr key={v.id}>
                  <td>{v.patient.firstName} {v.patient.lastName}</td>
                  <td>
                    <span className={`badge ${triageBadgeClass(v.triageLevel)}`}>
                      {v.triageLevel ?? 'Sin clasificar'}
                    </span>
                  </td>
                  <td>{statusLabel(v.status)}</td>
                  <td>{minutesWaiting(v.arrivalAt)} min</td>
                  <td>
                    {canTriage && v.status === 'ESPERANDO_TRIAGE' && (
                      <button className="btn-secondary" onClick={() => setTriageFor(v.id)}>
                        <Icon name="clipboard" size={13} />
                        Hacer triage
                      </button>
                    )}
                    {canAttend && v.status === 'ESPERANDO_ATENCION' && (
                      <button className="btn-secondary" onClick={() => handleStartAttention(v.id)}>Iniciar atención</button>
                    )}
                    {canAttend && v.status === 'EN_ATENCION' && (
                      <>
                        <button className="btn-ghost" onClick={() => handleHospitalize(v.id)}>Hospitalizar</button>{' '}
                        <button className="btn-ghost" onClick={() => handleDischarge(v.id)}>Dar de alta</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon="heart-pulse" title="Sin pacientes activos" description="No hay pacientes en urgencias en este momento." />
      )}

      {triageFor && (
        <form className="card section-gap card-md" onSubmit={handleSetTriage}>
          <h2>Clasificación de triage</h2>
          <div className="field">
            <label htmlFor="level">Nivel (asignación manual)</label>
            <select id="level" value={triageLevel} onChange={(e) => setTriageLevel(e.target.value as TriageLevel)}>
              {TRIAGE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="notes">Notas (opcional)</label>
            <input id="notes" value={triageNotes} onChange={(e) => setTriageNotes(e.target.value)} />
          </div>
          <button className="btn-primary" type="submit">Guardar triage</button>
        </form>
      )}
    </div>
  );
}
