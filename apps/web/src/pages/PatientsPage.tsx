import { FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Patient, createPatient, searchPatients } from '../services/patients';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { Drawer } from '../components/ui/Drawer';
import { TableSkeleton } from '../components/ui/Skeleton';
import { Icon } from '../components/ui/Icon';

const EMPTY_FORM = {
  documentType: 'CC',
  documentNumber: '',
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  sex: '',
  phone: '',
  email: '',
  address: '',
};

export function PatientsPage() {
  const [searchParams] = useSearchParams();
  const queryFromUrl = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(queryFromUrl);
  const [results, setResults] = useState<Patient[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function runSearch(term: string) {
    setSearching(true);
    try {
      const data = await searchPatients(term);
      setResults(data);
      setSearched(true);
    } finally {
      setSearching(false);
    }
  }

  // Búsqueda proveniente del buscador global (topbar) vía ?q=
  useEffect(() => {
    if (!queryFromUrl) return;
    setQuery(queryFromUrl);
    runSearch(queryFromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryFromUrl]);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      const created = await createPatient(form);
      setSuccess(`Paciente ${created.firstName} ${created.lastName} registrado correctamente.`);
      setForm(EMPTY_FORM);
      setShowForm(false);
      setResults((prev) => [created, ...prev]);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el paciente.');
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="General"
        eyebrowIcon="users"
        title="Pacientes"
        description="Registro, búsqueda y consulta de información de identificación y contacto."
        notice="Cubre registro y búsqueda básica; funcionalidades más avanzadas (fusión de duplicados, historial de cambios) se agregan en incrementos posteriores."
        actions={
          <button type="button" className="btn-primary" onClick={() => setShowForm(true)}>
            <Icon name="plus" size={14} />
            Nuevo paciente
          </button>
        }
      />

      <div className="toolbar">
        <div className="field" style={{ flex: '1 1 320px' }}>
          <label htmlFor="q">Buscar por documento o nombre</label>
          <input
            id="q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && runSearch(query)}
            placeholder="Ej.: CC 1020304050 o María Gómez"
          />
        </div>
        <button type="button" className="btn-secondary" onClick={() => runSearch(query)} disabled={searching}>
          <Icon name="search" size={14} />
          {searching ? 'Buscando…' : 'Buscar'}
        </button>
      </div>

      {success && <p className="success-text"><Icon name="check-circle" size={16} />{success}</p>}

      <Drawer
        open={showForm}
        title="Registrar paciente"
        subtitle="Los datos de identificación son obligatorios."
        onClose={() => setShowForm(false)}
        footer={
          <>
            <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>
              Cancelar
            </button>
            <button type="submit" form="patient-create-form" className="btn-primary">
              Guardar paciente
            </button>
          </>
        }
      >
        <form id="patient-create-form" onSubmit={handleCreate}>
          {error && <p className="error-text">{error}</p>}

          <div className="form-grid">
            <div className="field">
              <label htmlFor="documentType">Tipo de documento</label>
              <select
                id="documentType"
                value={form.documentType}
                onChange={(e) => setForm({ ...form, documentType: e.target.value })}
              >
                <option value="CC">Cédula de ciudadanía</option>
                <option value="TI">Tarjeta de identidad</option>
                <option value="CE">Cédula de extranjería</option>
                <option value="PASAPORTE">Pasaporte</option>
                <option value="REGISTRO_CIVIL">Registro civil</option>
                <option value="OTRO">Otro</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="documentNumber">Número de documento</label>
              <input
                id="documentNumber"
                required
                value={form.documentNumber}
                onChange={(e) => setForm({ ...form, documentNumber: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="firstName">Nombres</label>
              <input
                id="firstName"
                required
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="lastName">Apellidos</label>
              <input
                id="lastName"
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="dateOfBirth">Fecha de nacimiento</label>
              <input
                id="dateOfBirth"
                type="date"
                required
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="sex">Sexo</label>
              <input
                id="sex"
                required
                value={form.sex}
                onChange={(e) => setForm({ ...form, sex: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="phone">Teléfono</label>
              <input
                id="phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="email">Correo</label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="address">Dirección</label>
            <input
              id="address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
        </form>
      </Drawer>

      {searching && <TableSkeleton rows={4} columns={5} />}

      {!searching && results.length > 0 && (
        <div className="table-wrap">
          <table className="simple-table">
            <thead>
              <tr>
                <th>Documento</th>
                <th>Nombre</th>
                <th>Fecha de nacimiento</th>
                <th>Teléfono</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {results.map((p) => (
                <tr key={p.id}>
                  <td className="mono">{p.documentType} {p.documentNumber}</td>
                  <td>
                    {p.firstName} {p.lastName}{' '}
                    {p.duplicateOfId && <span className="badge badge-warning">posible duplicado</span>}
                  </td>
                  <td className="tabular-nums">{p.dateOfBirth?.slice(0, 10)}</td>
                  <td className="tabular-nums">{p.phone ?? '—'}</td>
                  <td><Link to={`/pacientes/${p.id}`} className="btn-ghost">Ver ficha</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {searched && results.length === 0 && !searching && (
        <EmptyState
          icon="users"
          title="Sin resultados"
          description="No se encontraron pacientes con ese documento o nombre. Puedes registrar uno nuevo."
          action={
            <button type="button" className="btn-primary" onClick={() => setShowForm(true)}>
              <Icon name="plus" size={14} />
              Nuevo paciente
            </button>
          }
        />
      )}
    </div>
  );
}
