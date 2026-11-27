import { useEffect, useState } from 'react';
import { Patient, getPatient, searchPatients } from '../services/patients';
import { Icon } from './ui/Icon';
import { EmptyState } from './ui/EmptyState';

interface Props {
  onSelect: (patient: Patient) => void;
  selected?: Patient | null;
  /** Si se recibe (p. ej. desde la ficha del paciente), precarga ese paciente al montar. */
  initialPatientId?: string;
}

/**
 * Componente provisional: busca por documento/nombre y permite elegir un paciente.
 * Se reemplazará por un selector más completo en el frontend oficial.
 */
export function PatientPicker({ onSelect, selected, initialPatientId }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (initialPatientId && !selected) {
      getPatient(initialPatientId).then(onSelect).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPatientId]);

  async function handleSearch() {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const data = await searchPatients(query.trim());
      setResults(data);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="toolbar">
        <div className="field">
          <label htmlFor="patient-search">Buscar paciente (documento o nombre)</label>
          <input
            id="patient-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <button type="button" className="btn-secondary" onClick={handleSearch} disabled={loading}>
          <Icon name="search" size={14} />
          {loading ? 'Buscando…' : 'Buscar'}
        </button>
      </div>

      {selected && (
        <div className="callout callout-success">
          <Icon name="check-circle" size={17} />
          <span>
            Paciente seleccionado: <strong>{selected.firstName} {selected.lastName}</strong>{' '}
            <span className="badge badge-primary">{selected.documentType} {selected.documentNumber}</span>
          </span>
        </div>
      )}

      {results.length > 0 && (
        <table className="simple-table">
          <thead>
            <tr>
              <th>Documento</th>
              <th>Nombre</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {results.map((p) => (
              <tr key={p.id} className="clickable" onClick={() => { onSelect(p); setResults([]); }}>
                <td>{p.documentType} {p.documentNumber}</td>
                <td>{p.firstName} {p.lastName}</td>
                <td>Elegir</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {searched && results.length === 0 && !loading && (
        <EmptyState
          icon="users"
          title="Sin resultados"
          description="No se encontraron pacientes con ese documento o nombre."
        />
      )}
    </div>
  );
}
