import { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AuditLogEntry, listAuditLogs } from '../services/audit';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

export function AuditPage() {
  const { user } = useAuth();
  const [entityType, setEntityType] = useState('');
  const [entityId, setEntityId] = useState('');
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const allowed = user?.role === 'AUDITOR' || user?.role === 'ADMIN';

  async function load() {
    setError(null);
    try {
      const data = await listAuditLogs({ entityType: entityType || undefined, entityId: entityId || undefined });
      setLogs(data);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo cargar la auditoría.');
    }
  }

  useEffect(() => {
    if (allowed) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!allowed) {
    return (
      <div>
        <PageHeader eyebrow="Administración" eyebrowIcon="shield" title="Auditoría" />
        <EmptyState
          icon="shield"
          title="Acceso restringido"
          description="Esta sección está restringida a los roles Auditor y Administrador."
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administración"
        eyebrowIcon="shield"
        title="Auditoría y seguridad"
        description="Trazabilidad de accesos y acciones sensibles sobre entidades del sistema."
        notice="Interfaz provisional — consulta de solo lectura."
      />

      <form
        className="toolbar"
        onSubmit={(e: FormEvent) => { e.preventDefault(); load(); }}
      >
        <div className="field">
          <label htmlFor="entityType">Tipo de entidad</label>
          <input id="entityType" placeholder="Patient, ClinicalRecord…" value={entityType} onChange={(e) => setEntityType(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="entityId">ID de entidad</label>
          <input id="entityId" value={entityId} onChange={(e) => setEntityId(e.target.value)} />
        </div>
        <button className="btn-secondary" type="submit">Filtrar</button>
      </form>

      {error && <p className="error-text">{error}</p>}

      {logs.length > 0 ? (
        <div className="table-wrap section-gap">
          <table className="simple-table">
            <thead>
              <tr><th>Acción</th><th>Entidad</th><th>Actor</th><th>Fecha</th></tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td>{l.action}</td>
                  <td>{l.entityType ? `${l.entityType} · ${l.entityId}` : '—'}</td>
                  <td>{l.actorUserId ?? '—'}</td>
                  <td>{new Date(l.createdAt).toLocaleString('es-CO')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="section-gap">
          <EmptyState icon="shield" title="Sin registros" description="No hay registros de auditoría para los filtros aplicados." />
        </div>
      )}
    </div>
  );
}
