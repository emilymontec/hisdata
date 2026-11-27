import { FormEvent, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PatientPicker } from '../components/PatientPicker';
import {
  ClinicalRecordView,
  addClinicalNote,
  addDiagnosis,
  viewClinicalRecord,
} from '../services/clinicalRecord';
import { CatalogEntry, searchDiagnosisCatalog } from '../services/catalogs';
import { Patient } from '../services/patients';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/ui/PageHeader';

export function ClinicalRecordPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [record, setRecord] = useState<ClinicalRecordView | null>(null);
  const [noteContent, setNoteContent] = useState('');
  const [diagnosisDescription, setDiagnosisDescription] = useState('');
  const [diagnosisCode, setDiagnosisCode] = useState('');
  const [suggestions, setSuggestions] = useState<CatalogEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const isMedico = user?.role === 'MEDICO';

  async function loadRecord(p: Patient) {
    setPatient(p);
    setError(null);
    try {
      const data = await viewClinicalRecord(p.id);
      setRecord(data);
    } catch {
      // Sin historia clínica previa: se crea automáticamente al registrar la primera nota.
      setRecord({ id: '', patientId: p.id, notes: [], diagnoses: [] });
    }
  }

  async function handleAddNote(event: FormEvent) {
    event.preventDefault();
    if (!patient || !noteContent.trim()) return;
    try {
      await addClinicalNote(patient.id, noteContent.trim());
      setNoteContent('');
      await loadRecord(patient);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar la nota.');
    }
  }

  async function handleAddDiagnosis(event: FormEvent) {
    event.preventDefault();
    if (!patient || !diagnosisDescription.trim()) return;
    try {
      await addDiagnosis(patient.id, {
        description: diagnosisDescription.trim(),
        code: diagnosisCode.trim() || undefined,
        codeSystem: diagnosisCode.trim() ? 'CIE-10' : undefined,
      });
      setDiagnosisDescription('');
      setDiagnosisCode('');
      setSuggestions([]);
      await loadRecord(patient);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el diagnóstico.');
    }
  }

  async function handleDescriptionChange(value: string) {
    setDiagnosisDescription(value);
    if (value.trim().length >= 3) {
      const results = await searchDiagnosisCatalog(value.trim());
      setSuggestions(results);
    } else {
      setSuggestions([]);
    }
  }

  function pickSuggestion(entry: CatalogEntry) {
    setDiagnosisDescription(entry.description);
    setDiagnosisCode(entry.code);
    setSuggestions([]);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Atención clínica"
        eyebrowIcon="file-text"
        title="Historia clínica"
        description="Notas clínicas y diagnósticos asociados al paciente, con trazabilidad de accesos."
        notice="Interfaz provisional — toda lectura de este módulo queda registrada en auditoría, como exige el diseño del backend."
      />

      <PatientPicker
        onSelect={loadRecord}
        selected={patient}
        initialPatientId={searchParams.get('paciente') ?? undefined}
      />

      {error && <p className="error-text section-gap">{error}</p>}

      {record && (
        <>
          <div className="card section-gap">
            <h2>Notas clínicas</h2>
            {record.notes.length === 0 && <p>Sin notas registradas todavía.</p>}
            {record.notes.map((n) => (
              <p key={n.id} style={{ borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '0.5rem' }}>
                {n.content}
                <br />
                <span className="badge">{new Date(n.createdAt).toLocaleString('es-CO')}</span>
              </p>
            ))}

            {isMedico && (
              <form onSubmit={handleAddNote} className="section-gap">
                <div className="field">
                  <label htmlFor="note">Nueva nota clínica</label>
                  <input
                    id="note"
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                  />
                </div>
                <button className="btn-secondary" type="submit">Agregar nota</button>
              </form>
            )}
          </div>

          <div className="card section-gap">
            <h2>Diagnósticos</h2>
            {record.diagnoses.length === 0 && <p>Sin diagnósticos registrados todavía.</p>}
            {record.diagnoses.map((d) => (
              <p key={d.id}>
                {d.description}{' '}
                {d.code && <span className="badge badge-primary">{d.codeSystem ?? 'código'}: {d.code}</span>}
              </p>
            ))}

            {isMedico && (
              <form onSubmit={handleAddDiagnosis} className="section-gap">
                <div className="field" style={{ position: 'relative' }}>
                  <label htmlFor="diagnosis">Nuevo diagnóstico (descripción)</label>
                  <input
                    id="diagnosis"
                    value={diagnosisDescription}
                    onChange={(e) => handleDescriptionChange(e.target.value)}
                    autoComplete="off"
                  />
                  {suggestions.length > 0 && (
                    <div
                      className="card"
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        zIndex: 5,
                        padding: '0.4rem',
                        marginTop: '0.2rem',
                      }}
                    >
                      {suggestions.map((s) => (
                        <div
                          key={s.id}
                          onClick={() => pickSuggestion(s)}
                          style={{ padding: '0.4rem 0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}
                          className="text-muted"
                        >
                          <strong>{s.code}</strong> — {s.description}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="field">
                  <label htmlFor="diagnosisCode">Código CIE-10 (opcional)</label>
                  <input
                    id="diagnosisCode"
                    value={diagnosisCode}
                    onChange={(e) => setDiagnosisCode(e.target.value)}
                    placeholder="Ej. J00"
                  />
                </div>
                <button className="btn-secondary" type="submit">Agregar diagnóstico</button>
              </form>
            )}
          </div>
        </>
      )}
    </div>
  );
}
