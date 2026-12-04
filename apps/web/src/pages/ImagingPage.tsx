import { FormEvent, useEffect, useState } from 'react';
import {
  ImagingRequestDetail,
  createReport,
  getImagingRequest,
  listImagingRequests,
  markInProgress,
} from '../services/imaging';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

function statusBadgeClass(status: string) {
  if (status === 'PENDING') return 'badge badge-warning';
  if (status === 'IN_PROGRESS') return 'badge badge-primary';
  return 'badge badge-success';
}

export function ImagingPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<ImagingRequestDetail[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [request, setRequest] = useState<ImagingRequestDetail | null>(null);
  const [findings, setFindings] = useState('');
  const [error, setError] = useState<string | null>(null);

  const isMedico = user?.role === 'MEDICO';

  async function loadList() {
    setLoadingList(true);
    setError(null);
    try {
      setRequests(await listImagingRequests());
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
      const data = await getImagingRequest(id);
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

  async function handleInProgress() {
    if (!request) return;
    await markInProgress(request.id);
    await Promise.all([load(request.id), loadList()]);
  }

  async function handleReport(event: FormEvent) {
    event.preventDefault();
    if (!request || !findings.trim()) return;
    try {
      await createReport(request.id, { findings });
      setFindings('');
      await Promise.all([load(request.id), loadList()]);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el informe.');
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Apoyo diagnóstico y terapéutico"
        eyebrowIcon="scan"
        title="Imagenología"
        description="Consulta y seguimiento de solicitudes de imágenes diagnósticas."
      />

      <div className="section-title-row">
        <h2>Solicitudes de imagenología</h2>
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
                <th>Modalidad</th>
                <th>Estado</th>
                <th>Informe</th>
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
                  <td>{r.modality}</td>
                  <td><span className={statusBadgeClass(r.status)}>{r.status}</span></td>
                  <td>{r.report ? 'Sí' : 'No'}</td>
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
          icon="scan"
          title="Sin solicitudes"
          description="No hay solicitudes de imagenología registradas todavía."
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
              Modalidad: <span className="badge badge-primary">{request.modality}</span>
            </p>
          )}

          {isMedico && request.status === 'PENDING' && (
            <button className="btn-secondary" onClick={handleInProgress}>Marcar en proceso</button>
          )}

          {isMedico && request.status === 'IN_PROGRESS' && !request.report && (
            <form onSubmit={handleReport} className="section-gap card-md">
              <h2>Registrar informe</h2>
              <div className="field">
                <label htmlFor="findings">Hallazgos</label>
                <input id="findings" required value={findings} onChange={(e) => setFindings(e.target.value)} />
              </div>
              <button className="btn-primary" type="submit">Guardar informe</button>
            </form>
          )}

          {request.report && (
            <div className="section-gap">
              <h2>Informe</h2>
              <p>{request.report.findings}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
