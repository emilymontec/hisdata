import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CarePlanItem,
  MedicationAdministration,
  NursingNote,
  PrescriptionItemOption,
  completeCarePlanItem,
  createCarePlanItem,
  createMedicationAdministration,
  createNursingNote,
  listCarePlanByAdmission,
  listMedicationAdministrationsByAdmission,
  listNotesByAdmission,
  listPrescriptionItemsByAdmission,
} from '../services/nursing';
import { AdmissionSummary, listAdmissions } from '../services/admissions';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

/** Intervalo de refresco automático (ms) para que el equipo clínico vea los cambios casi en vivo. */
const LIVE_REFRESH_MS = 5000;

export function NursingPage() {
  const [searchParams] = useSearchParams();
  const [admissions, setAdmissions] = useState<AdmissionSummary[]>([]);
  const [admissionId, setAdmissionId] = useState('');
  const [activeAdmissionId, setActiveAdmissionId] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [notes, setNotes] = useState<NursingNote[]>([]);
  const [carePlan, setCarePlan] = useState<CarePlanItem[]>([]);
  const [administrations, setAdministrations] = useState<MedicationAdministration[]>([]);
  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionItemOption[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const [observation, setObservation] = useState('');
  const [temperature, setTemperature] = useState('');
  const [bloodPressure, setBloodPressure] = useState('');

  const [taskDescription, setTaskDescription] = useState('');
  const [prescriptionItemId, setPrescriptionItemId] = useState('');
  const [administrationNotes, setAdministrationNotes] = useState('');

  const [error, setError] = useState<string | null>(null);

  async function loadAll(id: string) {
    const [notesData, carePlanData, adminData, itemsData] = await Promise.all([
      listNotesByAdmission(id),
      listCarePlanByAdmission(id).catch(() => []),
      listMedicationAdministrationsByAdmission(id).catch(() => []),
      listPrescriptionItemsByAdmission(id).catch(() => []),
    ]);
    setNotes(notesData);
    setCarePlan(carePlanData);
    setAdministrations(adminData);
    setPrescriptionItems(itemsData);
    setLastUpdated(new Date());
  }

  async function loadAdmissions() {
    try {
      setAdmissions(await listAdmissions({ status: 'ADMITTED' }));
    } catch {
      setAdmissions([]);
    }
  }

  useEffect(() => {
    loadAdmissions();
  }, []);

  // Refresco automático: si un médico tiene abierta la misma admisión, verá casi en vivo
  // las notas y signos vitales que registra enfermería (sin recargar la página).
  useEffect(() => {
    if (!loaded || !activeAdmissionId) return;
    const interval = setInterval(() => {
      loadAll(activeAdmissionId).catch(() => undefined);
    }, LIVE_REFRESH_MS);
    return () => clearInterval(interval);
  }, [loaded, activeAdmissionId]);

  // Enlace directo (ej. desde Admisiones): /enfermeria?admision=<id> precarga la admisión.
  useEffect(() => {
    const initial = searchParams.get('admision') ?? searchParams.get('admissionId');
    if (!initial) return;
    setAdmissionId(initial);
    loadAll(initial)
      .then(() => {
        setActiveAdmissionId(initial);
        setLoaded(true);
      })
      .catch(() => setError('No se encontró información para esa admisión.'));
    // Solo en el primer montaje.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleLoad(event: FormEvent) {
    event.preventDefault();
    if (!admissionId.trim()) return;
    setError(null);
    try {
      const id = admissionId.trim();
      await loadAll(id);
      setActiveAdmissionId(id);
      setLoaded(true);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se encontró información para esa admisión.');
    }
  }

  async function handleCreateNote(event: FormEvent) {
    event.preventDefault();
    if (!activeAdmissionId || !observation.trim()) return;
    setError(null);
    try {
      const vitalSigns: Record<string, unknown> = {};
      if (temperature) vitalSigns.temperatura = `${temperature} °C`;
      if (bloodPressure) vitalSigns.presionArterial = bloodPressure;

      await createNursingNote({
        admissionId: activeAdmissionId,
        observation: observation.trim(),
        vitalSigns: Object.keys(vitalSigns).length ? vitalSigns : undefined,
      });
      setObservation('');
      setTemperature('');
      setBloodPressure('');
      await loadAll(activeAdmissionId);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar la nota.');
    }
  }

  async function handleCreateTask(event: FormEvent) {
    event.preventDefault();
    if (!taskDescription.trim()) return;
    setError(null);
    try {
      await createCarePlanItem({ admissionId: activeAdmissionId, description: taskDescription.trim() });
      setTaskDescription('');
      await loadAll(activeAdmissionId);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar la tarea.');
    }
  }

  async function handleCompleteTask(id: string) {
    await completeCarePlanItem(id);
    await loadAll(activeAdmissionId);
  }

  async function handleRegisterAdministration(event: FormEvent) {
    event.preventDefault();
    if (!prescriptionItemId.trim()) return;
    setError(null);
    try {
      await createMedicationAdministration({
        prescriptionItemId: prescriptionItemId.trim(),
        admissionId: activeAdmissionId,
        notes: administrationNotes || undefined,
      });
      setPrescriptionItemId('');
      setAdministrationNotes('');
      await loadAll(activeAdmissionId);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar la administración.');
    }
  }

  const latestVitals = notes.find((n) => n.vitalSigns && Object.keys(n.vitalSigns).length > 0);

  return (
    <div>
      <PageHeader
        eyebrow="Atención clínica"
        eyebrowIcon="heart-pulse"
        title="Enfermería"
        description="Notas de enfermería, tablero de tareas del turno (kardex) y registro de administración de medicamentos (MAR), por admisión."
        actions={
          loaded ? (
            <span className="live-badge" title={`Se actualiza solo cada ${LIVE_REFRESH_MS / 1000} segundos`}>
              <span className="live-dot" aria-hidden="true" />
              En vivo
              {lastUpdated && (
                <span className="live-time">· {lastUpdated.toLocaleTimeString('es-CO')}</span>
              )}
            </span>
          ) : undefined
        }
      />

      <form className="toolbar" onSubmit={handleLoad}>
        <div className="field">
          <label htmlFor="admissionId">Admisión</label>
          <select id="admissionId" value={admissionId} onChange={(e) => setAdmissionId(e.target.value)}>
            <option value="">Seleccionar admisión…</option>
            {admissions.map((a) => (
              <option key={a.id} value={a.id}>
                {a.patient.lastName}, {a.patient.firstName}
                {a.bed ? ` · ${a.bed.ward.name} ${a.bed.code}` : ' · sin cama'}
              </option>
            ))}
            {admissionId && !admissions.some((a) => a.id === admissionId) && (
              <option value={admissionId}>Admisión {admissionId.slice(0, 8)}…</option>
            )}
          </select>
        </div>
        <button className="btn-secondary" type="submit">Cargar</button>
        <button className="btn-secondary" type="button" onClick={loadAdmissions}>Actualizar admisiones</button>
      </form>

      {error && <p className="error-text">{error}</p>}

      {loaded && (
        <>
          {latestVitals && (
            <div className="card live-vitals">
              <div className="card-title-row">
                <h2>Signos vitales más recientes</h2>
                <span className="section-sub">
                  Registrado {new Date(latestVitals.createdAt).toLocaleString('es-CO')}
                </span>
              </div>
              <div className="vitals-grid">
                {Object.entries(latestVitals.vitalSigns ?? {}).map(([key, value]) => (
                  <div key={key} className="vital-item">
                    <span className="vital-label">{key}</span>
                    <span className="vital-value">{String(value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="section-title-row section-gap">
            <h2>Tablero de tareas del turno (kardex)</h2>
          </div>

          <form className="toolbar" onSubmit={handleCreateTask}>
            <div className="field">
              <label htmlFor="task">Nueva tarea</label>
              <input id="task" required value={taskDescription} onChange={(e) => setTaskDescription(e.target.value)} />
            </div>
            <button className="btn-primary" type="submit">Agregar</button>
          </form>

          {carePlan.length > 0 ? (
            <div className="table-wrap">
              <table className="simple-table">
                <thead><tr><th>Tarea</th><th>Estado</th><th></th></tr></thead>
                <tbody>
                  {carePlan.map((item) => (
                    <tr key={item.id}>
                      <td>{item.description}</td>
                      <td>
                        <span className={`badge ${item.status === 'COMPLETADA' ? 'badge-success' : 'badge-warning'}`}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        {item.status === 'PENDIENTE' && (
                          <button className="btn-ghost" onClick={() => handleCompleteTask(item.id)}>Marcar completada</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon="clipboard" title="Sin tareas" description="No hay tareas registradas para esta admisión." />
          )}

          <div className="section-title-row section-gap">
            <h2>Administración de medicamentos (MAR)</h2>
            <span className="section-sub">Registra cada dosis aplicada (ya dispensada por farmacia)</span>
          </div>

          <form className="toolbar" onSubmit={handleRegisterAdministration}>
            <div className="field">
              <label htmlFor="itemId">Ítem de prescripción activa</label>
              <select
                id="itemId"
                required
                value={prescriptionItemId}
                onChange={(e) => setPrescriptionItemId(e.target.value)}
                disabled={prescriptionItems.length === 0}
              >
                <option value="">
                  {prescriptionItems.length === 0 ? 'Sin prescripciones activas' : 'Seleccionar medicamento…'}
                </option>
                {prescriptionItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.medicationName} · {item.dosageInstructions}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="adminNotes">Notas (opcional)</label>
              <input id="adminNotes" value={administrationNotes} onChange={(e) => setAdministrationNotes(e.target.value)} />
            </div>
            <button className="btn-primary" type="submit" disabled={prescriptionItems.length === 0}>
              Registrar administración
            </button>
          </form>

          {administrations.length > 0 ? (
            <div className="table-wrap">
              <table className="simple-table">
                <thead><tr><th>Medicamento</th><th>Hora</th><th>Notas</th></tr></thead>
                <tbody>
                  {administrations.map((a) => (
                    <tr key={a.id}>
                      <td>{a.prescriptionItem?.medication?.name ?? a.prescriptionItem?.freeTextDrug ?? a.prescriptionItemId}</td>
                      <td>{new Date(a.administeredAt).toLocaleString('es-CO')}</td>
                      <td>{a.notes ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon="pill" title="Sin administraciones" description="No se han registrado dosis administradas para esta admisión." />
          )}

          <div className="section-title-row section-gap">
            <h2>Notas de enfermería</h2>
          </div>

          <form className="card card-md" onSubmit={handleCreateNote}>
            <h2 style={{ fontSize: '0.95rem' }}>Nueva nota</h2>
            <div className="field">
              <label htmlFor="observation">Observación</label>
              <input id="observation" required value={observation} onChange={(e) => setObservation(e.target.value)} />
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="temp">Temperatura (°C)</label>
                <input id="temp" value={temperature} onChange={(e) => setTemperature(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="bp">Presión arterial</label>
                <input id="bp" value={bloodPressure} onChange={(e) => setBloodPressure(e.target.value)} />
              </div>
            </div>
            <button className="btn-primary" type="submit">Registrar nota</button>
          </form>

          <div className="section-gap">
            {notes.map((n) => (
              <div key={n.id} className="card section-gap">
                <p>{n.observation}</p>
                {n.vitalSigns && Object.keys(n.vitalSigns).length > 0 && (
                  <p className="badge">
                    {Object.entries(n.vitalSigns).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                  </p>
                )}
                <p className="badge">{new Date(n.createdAt).toLocaleString('es-CO')}</p>
              </div>
            ))}
            {notes.length === 0 && (
              <EmptyState icon="heart-pulse" title="Sin notas" description="No hay notas de enfermería registradas para esta admisión." />
            )}
          </div>
        </>
      )}
    </div>
  );
}
