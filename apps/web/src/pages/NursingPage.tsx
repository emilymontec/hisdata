import { FormEvent, useState } from 'react';
import {
  CarePlanItem,
  MedicationAdministration,
  NursingNote,
  completeCarePlanItem,
  createCarePlanItem,
  createMedicationAdministration,
  createNursingNote,
  listCarePlanByAdmission,
  listMedicationAdministrationsByAdmission,
  listNotesByAdmission,
} from '../services/nursing';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

export function NursingPage() {
  const [admissionId, setAdmissionId] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [notes, setNotes] = useState<NursingNote[]>([]);
  const [carePlan, setCarePlan] = useState<CarePlanItem[]>([]);
  const [administrations, setAdministrations] = useState<MedicationAdministration[]>([]);

  const [observation, setObservation] = useState('');
  const [temperature, setTemperature] = useState('');
  const [bloodPressure, setBloodPressure] = useState('');

  const [taskDescription, setTaskDescription] = useState('');
  const [prescriptionItemId, setPrescriptionItemId] = useState('');
  const [administrationNotes, setAdministrationNotes] = useState('');

  const [error, setError] = useState<string | null>(null);

  async function loadAll(id: string) {
    const [notesData, carePlanData, adminData] = await Promise.all([
      listNotesByAdmission(id),
      listCarePlanByAdmission(id).catch(() => []),
      listMedicationAdministrationsByAdmission(id).catch(() => []),
    ]);
    setNotes(notesData);
    setCarePlan(carePlanData);
    setAdministrations(adminData);
  }

  async function handleLoad(event: FormEvent) {
    event.preventDefault();
    if (!admissionId.trim()) return;
    setError(null);
    try {
      await loadAll(admissionId.trim());
      setLoaded(true);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se encontró información para esa admisión.');
    }
  }

  async function handleCreateNote(event: FormEvent) {
    event.preventDefault();
    if (!admissionId.trim() || !observation.trim()) return;
    setError(null);
    try {
      const vitalSigns: Record<string, unknown> = {};
      if (temperature) vitalSigns.temperatura = temperature;
      if (bloodPressure) vitalSigns.presionArterial = bloodPressure;

      await createNursingNote({
        admissionId: admissionId.trim(),
        observation: observation.trim(),
        vitalSigns: Object.keys(vitalSigns).length ? vitalSigns : undefined,
      });
      setObservation('');
      setTemperature('');
      setBloodPressure('');
      await loadAll(admissionId.trim());
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar la nota.');
    }
  }

  async function handleCreateTask(event: FormEvent) {
    event.preventDefault();
    if (!taskDescription.trim()) return;
    setError(null);
    try {
      await createCarePlanItem({ admissionId: admissionId.trim(), description: taskDescription.trim() });
      setTaskDescription('');
      await loadAll(admissionId.trim());
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar la tarea.');
    }
  }

  async function handleCompleteTask(id: string) {
    await completeCarePlanItem(id);
    await loadAll(admissionId.trim());
  }

  async function handleRegisterAdministration(event: FormEvent) {
    event.preventDefault();
    if (!prescriptionItemId.trim()) return;
    setError(null);
    try {
      await createMedicationAdministration({
        prescriptionItemId: prescriptionItemId.trim(),
        admissionId: admissionId.trim(),
        notes: administrationNotes || undefined,
      });
      setPrescriptionItemId('');
      setAdministrationNotes('');
      await loadAll(admissionId.trim());
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar la administración.');
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Atención clínica"
        eyebrowIcon="heart-pulse"
        title="Enfermería"
        description="Notas de enfermería, tablero de tareas del turno (kardex) y registro de administración de medicamentos (MAR), por admisión."
        notice="Interfaz provisional — el backend solo permite consultar por ID de admisión (no hay todavía un endpoint para listar admisiones por paciente). El kardex es una lista simple de tareas, no un plan de cuidados clínico estructurado."
      />

      <form className="toolbar" onSubmit={handleLoad}>
        <div className="field">
          <label htmlFor="admissionId">ID de admisión</label>
          <input id="admissionId" value={admissionId} onChange={(e) => setAdmissionId(e.target.value)} />
        </div>
        <button className="btn-secondary" type="submit">Cargar</button>
      </form>

      {error && <p className="error-text">{error}</p>}

      {loaded && (
        <>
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
              <label htmlFor="itemId">ID del ítem de prescripción</label>
              <input id="itemId" required value={prescriptionItemId} onChange={(e) => setPrescriptionItemId(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="adminNotes">Notas (opcional)</label>
              <input id="adminNotes" value={administrationNotes} onChange={(e) => setAdministrationNotes(e.target.value)} />
            </div>
            <button className="btn-primary" type="submit">Registrar administración</button>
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
                {n.vitalSigns && <p className="badge">{JSON.stringify(n.vitalSigns)}</p>}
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
