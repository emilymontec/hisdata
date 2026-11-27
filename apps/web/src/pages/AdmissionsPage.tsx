import { FormEvent, useEffect, useState } from 'react';
import { PatientPicker } from '../components/PatientPicker';
import { PageHeader } from '../components/ui/PageHeader';
import { Icon } from '../components/ui/Icon';
import {
  Admission,
  Ward,
  bedAvailability,
  createAdmission,
  dischargeAdmission,
  transferAdmission,
} from '../services/admissions';
import { Patient } from '../services/patients';

export function AdmissionsPage() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [wards, setWards] = useState<Ward[]>([]);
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

  useEffect(() => {
    loadWards();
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
      await loadWards();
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
      await loadWards();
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
      await loadWards();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el egreso.');
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Atención clínica"
        eyebrowIcon="bed"
        title="Admisiones, traslados y egresos"
        description="Registro de ingresos y consulta de disponibilidad de camas por pabellón."
        notice="Interfaz provisional — no existe un listado de admisiones por paciente en el backend todavía, así que el traslado/egreso se gestiona por ID de admisión (el que arroja este formulario al admitir, o uno conocido)."
      />

      {(error || success) && (
        <>
          {error && <p className="error-text">{error}</p>}
          {success && <p className="success-text">{success}</p>}
        </>
      )}

      <PatientPicker onSelect={setPatient} selected={patient} />

      {patient && (
        <form className="card section-gap" onSubmit={handleAdmit} style={{ maxWidth: 480 }}>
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

      {currentAdmission && (
        <div className="card section-gap" style={{ maxWidth: 520 }}>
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
