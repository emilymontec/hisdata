import { FormEvent, useEffect, useState } from 'react';
import {
  LabRequest,
  getLabRequest,
  listLabRequests,
  registerResult,
  registerSampleCollected,
  validateAndPublish,
} from '../services/laboratory';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

function statusBadgeClass(status: string) {
  if (status === 'PENDING') return 'badge badge-warning';
  if (status === 'RESULT_REGISTERED' || status === 'SAMPLE_COLLECTED') return 'badge badge-primary';
  return 'badge badge-success';
}

export function LaboratoryPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<LabRequest[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [request, setRequest] = useState<LabRequest | null>(null);
  const [parameter, setParameter] = useState('');
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState('');
  const [error, setError] = useState<string | null>(null);

  const isMedico = user?.role === 'MEDICO';

  async function loadList() {
    setLoadingList(true);
    setError(null);
    try {
      setRequests(await listLabRequests());
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudieron cargar las solicitudes.');
      setRequests([]);
    } finally {
      setLoadingList(false);
    }
  }

  async function load(id: string) {
    setError(null);
    try {
      const data = await getLabRequest(id);
      setRequest(data);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Solicitud no encontrada.');
      setRequest(null);
    }
  }

  useEffect(() => {
    loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSample() {
    if (!request) return;
    await registerSampleCollected(request.id);
    await Promise.all([load(request.id), loadList()]);
  }

  async function handleResult(event: FormEvent) {
    event.preventDefault();
    if (!request || !parameter.trim() || !value.trim()) return;
    try {
      await registerResult(request.id, { parameter, value, unit: unit || undefined });
      setParameter('');
      setValue('');
      setUnit('');
      await Promise.all([load(request.id), loadList()]);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el resultado.');
    }
  }

  async function handleValidate() {
    if (!request) return;
    try {
      await validateAndPublish(request.id);
      await Promise.all([load(request.id), loadList()]);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo validar/publicar.');
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Apoyo diagnóstico y terapéutico"
        eyebrowIcon="flask"
        title="Laboratorio clínico"
        description="Seguimiento de solicitudes, muestras y resultados de laboratorio."
      />

      <div className="section-title-row">
        <h2>Solicitudes de laboratorio</h2>
        <button className="btn-secondary" type="button" onClick={loadList} disabled={loadingList}>
          {loadingList ? 'Cargando…' : 'Actualizar'}
        </button>
      </div>

      {error && <p className="error-text">{error}</p>}

      {requests.length > 0 ? (
        <div className="table-wrap">
          <table className="simple-table">
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Orden</th>
                <th>Estado</th>
                <th>Resultados</th>
                <th>Fecha</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.medicalOrder?.patient
                      ? `${r.medicalOrder.patient.lastName}, ${r.medicalOrder.patient.firstName}`
                      : '—'}
                    {r.medicalOrder?.patient && (
                      <div className="text-muted">
                        {r.medicalOrder.patient.documentType} {r.medicalOrder.patient.documentNumber}
                      </div>
                    )}
                  </td>
                  <td>{r.medicalOrder?.description ?? '—'}</td>
                  <td><span className={statusBadgeClass(r.status)}>{r.status}</span></td>
                  <td>{r.results.length}</td>
                  <td>{r.createdAt ? new Date(r.createdAt).toLocaleString('es-CO') : '—'}</td>
                  <td>
                    <button className="btn-ghost" type="button" onClick={() => load(r.id)}>
                      Abrir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon="flask"
          title="Sin solicitudes"
          description="No hay solicitudes de laboratorio registradas todavía."
        />
      )}

      {request && (
        <div className="card section-gap">
          <div className="card-title-row">
            <h2>Solicitud seleccionada</h2>
            <span className={`badge ${statusBadgeClass(request.status)}`}>{request.status}</span>
          </div>
          {request.medicalOrder?.patient && (
            <p className="text-muted">
              {request.medicalOrder.patient.lastName}, {request.medicalOrder.patient.firstName} ·{' '}
              {request.medicalOrder.description}
            </p>
          )}

          {request.status === 'PENDING' && (
            <button className="btn-secondary" onClick={handleSample}>Registrar toma de muestra</button>
          )}

          {isMedico && ['SAMPLE_COLLECTED', 'RESULT_REGISTERED'].includes(request.status) && (
            <form onSubmit={handleResult} className="section-gap card-sm">
              <h2>Registrar resultado</h2>
              <div className="field">
                <label htmlFor="parameter">Parámetro</label>
                <input id="parameter" required value={parameter} onChange={(e) => setParameter(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="value">Valor</label>
                <input id="value" required value={value} onChange={(e) => setValue(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="unit">Unidad</label>
                <input id="unit" value={unit} onChange={(e) => setUnit(e.target.value)} />
              </div>
              <button className="btn-primary" type="submit">Agregar resultado</button>
            </form>
          )}

          {isMedico && request.status === 'RESULT_REGISTERED' && (
            <button className="btn-primary section-gap" onClick={handleValidate}>
              Validar y publicar
            </button>
          )}

          <div className="section-gap">
            <h2>Resultados</h2>
            {request.results.length === 0 && <p>Sin resultados registrados.</p>}
            <div className="table-wrap">
              <table className="simple-table">
                <thead>
                  <tr><th>Parámetro</th><th>Valor</th><th>Unidad</th><th>Validado</th></tr>
                </thead>
                <tbody>
                  {request.results.map((r) => (
                    <tr key={r.id}>
                      <td>{r.parameter}</td>
                      <td>{r.value}</td>
                      <td>{r.unit ?? '—'}</td>
                      <td>{r.validatedAt ? 'Sí' : 'No'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
