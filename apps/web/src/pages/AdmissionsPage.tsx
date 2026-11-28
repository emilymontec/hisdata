import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PatientPicker } from '../components/PatientPicker';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/ui/Icon';
import {
  Admission,
  AdmissionSummary,
  Ward,
  bedAvailability,
  createAdmission,
  dischargeAdmission,
  listAdmissions,
  transferAdmission,
} from '../services/admissions';
import { Patient } from '../services/patients';

export function AdmissionsPage() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [wards, setWards] = useState<Ward[]>([]);
  const [admissions, setAdmissions] = useState<AdmissionSummary[]>([]);
  const [selectedBedId, setSelectedBedId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [currentAdmission, setCurrentAdmission] = useState<Admission | null>(null);
  const [admissionIdInput, setAdmissionIdInput] = useState('');
  const [transferBedId, setTransferBedId] = useState('');
  const [transferReason, setTransferReason] = useState('');

  async function loadWards() {
    const data = await bedAvailability();
    setWards(data);
  }

  async function loadAdmissions() {
    const data = await listAdmissions().catch(() => []);
    setAdmissions(data);
  }

  useEffect(() => {
    loadWards();
    loadAdmissions();
  }, []);

  async function handleAdmit(event: FormEvent) {
    event.preventDefault();
    if (!patient) return;
    setError(null);
    setSuccess(null);
    try {
      const admission = await createAdmission({ patientId: patient.id, bedId: selectedBedId || undefined });
      setCurrentAdmission(admission);
      setSuccess('Admisión registrada correctamente. Ya puedes gestionar su traslado o egreso abajo.');
      setSelectedBedId('');
      await Promise.all([loadWards(), loadAdmissions()]);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar la admisión.');
    }
  }

  function handleTrackAdmission(event: FormEvent) {
    event.preventDefault();
    if (!admissionIdInput.trim()) return;
    setCurrentAdmission({ id: admissionIdInput.trim(), status: 'DESCONOCIDO', admittedAt: '' });
  }

  async function handleTransfer(event: FormEvent) {
    event.preventDefault();
    if (!currentAdmission || !transferBedId) return;
    setError(null);
    setSuccess(null);
    try {
      await transferAdmission(currentAdmission.id, { toBedId: transferBedId, reason: transferReason || undefined });
      setSuccess('Traslado registrado correctamente.');
      setTransferBedId('');
      setTransferReason('');
      await Promise.all([loadWards(), loadAdmissions()]);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el traslado.');
    }
  }

  async function handleDischarge() {
    if (!currentAdmission) return;
    setError(null);
    setSuccess(null);
    try {
      await dischargeAdmission(currentAdmission.id);
      setSuccess('Egreso registrado correctamente.');
      setCurrentAdmission(null);
      await Promise.all([loadWards(), loadAdmissions()]);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el egreso.');
    }
  }

  const activeAdmissions = admissions.filter((a) => a.status === 'ADMITTED');

  return (
    <div>
      <PageHeader
        eyebrow="Atención clínica"
        eyebrowIcon="bed"
        title="Admisiones, traslados y egresos"
        description="Registro de ingresos y consulta de disponibilidad de camas por pabellón."
      />

      {(error || success) && (
        <>
          {error && <p className="error-text">{error}</p>}
          {success && <p className="success-text">{success}</p>}
        </>
      )}

      <PatientPicker onSelect={setPatient} selected={patient} />

      {patient && (
        <form className="card section-gap card-md" onSubmit={handleAdmit}>
          <h2>Registrar ingreso</h2>
          <div className="field">
            <label htmlFor="bed">Cama (opcional)</label>
            <select id="bed" value={selectedBedId} onChange={(e) => setSelectedBedId(e.target.value)}>
              <option value="">Sin asignar</option>
              {wards.map((w) => (
                <optgroup key={w.id} label={w.name}>
                  {w.beds.filter((b) => !b.isOccupied).map((b) => (
                    <option key={b.id} value={b.id}>{b.code}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <button className="btn-primary" type="submit">Registrar ingreso</button>
        </form>
      )}

      <form className="toolbar section-gap" onSubmit={handleTrackAdmission}>
        <div className="field">
          <label htmlFor="admissionId">O gestionar admisión existente por ID</label>
          <input id="admissionId" value={admissionIdInput} onChange={(e) => setAdmissionIdInput(e.target.value)} />
        </div>
        <button className="btn-secondary" type="submit">Cargar</button>
      </form>

      <div className="section-gap">
        <div className="section-title-row">
          <h2>Admisiones activas</h2>
          <span className="section-sub">Abre Enfermería directamente sobre la admisión del paciente</span>
        </div>

        {activeAdmissions.length === 0 ? (
          <EmptyState
            icon="bed"
            title="Sin admisiones activas"
            description="No hay pacientes admitidos en este momento."
          />
        ) : (
          <div className="table-wrap">
            <table className="simple-table">
              <thead>
                <tr><th>Paciente</th><th>Cama</th><th>Ingreso</th><th></th></tr>
              </thead>
              <tbody>
                {activeAdmissions.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <Link to={`/pacientes/${a.patient.id}`}>
                        {a.patient.lastName}, {a.patient.firstName}
                      </Link>
                      <div className="text-muted">
                        {a.patient.documentType} {a.patient.documentNumber}
                      </div>
                    </td>
                    <td>{a.bed ? `${a.bed.ward.name} · ${a.bed.code}` : '—'}</td>
                    <td>{a.admittedAt ? new Date(a.admittedAt).toLocaleString('es-CO') : '—'}</td>
                    <td>
                      <Link className="btn-ghost" to={`/enfermeria?admision=${a.id}`}>
                        <Icon name="heart-pulse" size={14} />
                        Enfermería
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {currentAdmission && (
        <div className="card section-gap card-lg">
          <div className="card-title-row">
            <h2>Admisión {currentAdmission.id.slice(0, 8)}…</h2>
            <span className="badge badge-primary">{currentAdmission.status}</span>
          </div>

          <form onSubmit={handleTransfer} className="section-gap">
            <h3 style={{ fontSize: '0.9rem' }}>Trasladar a otra cama</h3>
            <div className="field">
              <label htmlFor="toBed">Cama destino</label>
              <select id="toBed" required value={transferBedId} onChange={(e) => setTransferBedId(e.target.value)}>
                <option value="">Seleccionar…</option>
                {wards.map((w) => (
                  <optgroup key={w.id} label={w.name}>
                    {w.beds.filter((b) => !b.isOccupied).map((b) => (
                      <option key={b.id} value={b.id}>{b.code}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="reason">Motivo (opcional)</label>
              <input id="reason" value={transferReason} onChange={(e) => setTransferReason(e.target.value)} />
            </div>
            <button className="btn-secondary" type="submit">
              <Icon name="bed" size={14} />
              Registrar traslado
            </button>
          </form>

          <button className="btn-primary section-gap" type="button" onClick={handleDischarge}>
            Registrar egreso
          </button>
        </div>
      )}

      <div className="section-gap">
        <h2>Disponibilidad de camas</h2>
        {wards.length === 0 && <p>No hay pabellones/camas registrados todavía (cargar datos base en la institución).</p>}
        {wards.map((w) => (
          <div key={w.id} className="card section-gap">
            <h3>{w.name}</h3>
            <p>
              {w.beds.map((b) => (
                <span
                  key={b.id}
                  className={`badge ${b.isOccupied ? 'badge-danger' : 'badge-success'}`}
                  style={{ marginRight: '0.4rem' }}
                >
                  {b.code}: {b.isOccupied ? 'ocupada' : 'libre'}
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
