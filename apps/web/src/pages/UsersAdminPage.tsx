import { FormEvent, useEffect, useState } from 'react';
import { ManagedUser, createUser, listUsers, updateUser } from '../services/users';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

const ROLES = ['ADMIN', 'MEDICO', 'ENFERMERIA', 'ADMINISTRATIVO', 'AUDITOR', 'PACIENTE'];

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrador/a',
  MEDICO: 'Personal médico',
  ENFERMERIA: 'Enfermería',
  ADMINISTRATIVO: 'Personal administrativo',
  AUDITOR: 'Auditoría',
  PACIENTE: 'Paciente',
};

function statusBadge(status: string) {
  if (status === 'ACTIVE') return 'badge badge-success';
  if (status === 'SUSPENDED') return 'badge badge-warning';
  return 'badge badge-danger';
}

export function UsersAdminPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [roleCode, setRoleCode] = useState('MEDICO');
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function load() {
    const data = await listUsers();
    setUsers(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await createUser({ email, firstName, lastName, roleCode, temporaryPassword });
      setSuccess(`Usuario ${email} creado. Debe cambiar su contraseña temporal al ingresar.`);
      setEmail('');
      setFirstName('');
      setLastName('');
      setTemporaryPassword('');
      setShowForm(false);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo crear el usuario.');
    }
  }

  async function handleRoleChange(id: string, newRole: string) {
    await updateUser(id, { roleCode: newRole });
    await load();
  }

  async function handleStatusChange(id: string, status: 'ACTIVE' | 'SUSPENDED' | 'LOCKED') {
    await updateUser(id, { status });
    await load();
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administración"
        eyebrowIcon="users"
        title="Usuarios y roles"
        description="Creación, desactivación y asignación de roles del personal con acceso a H.I.S.DATA."
        notice="Interfaz provisional — la contraseña temporal se entrega aquí mismo; el usuario debe cambiarla en su primer ingreso (flujo de 'olvidé mi contraseña')."
        actions={
          <button className="btn-primary" type="button" onClick={() => setShowForm((v) => !v)}>
            {showForm ? 'Cancelar' : '+ Nuevo usuario'}
          </button>
        }
      />

      {success && <p className="success-text">{success}</p>}

      {showForm && (
        <form className="card card-lg" onSubmit={handleCreate}>
          <h2>Nuevo usuario</h2>
          {error && <p className="error-text">{error}</p>}
          <div className="form-grid">
            <div className="field">
              <label htmlFor="firstName">Nombres</label>
              <input id="firstName" required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="lastName">Apellidos</label>
              <input id="lastName" required value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="email">Correo electrónico</label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="role">Rol</label>
              <select id="role" value={roleCode} onChange={(e) => setRoleCode(e.target.value)}>
                {ROLES.map((r) => (
                  <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="temp">Contraseña temporal (mín. 10 caracteres)</label>
              <input
                id="temp"
                type="text"
                required
                minLength={10}
                value={temporaryPassword}
                onChange={(e) => setTemporaryPassword(e.target.value)}
              />
            </div>
          </div>
          <button className="btn-primary" type="submit">Crear usuario</button>
        </form>
      )}

      {users.length > 0 ? (
        <div className="table-wrap section-gap">
          <table className="simple-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.firstName} {u.lastName}</td>
                  <td>{u.email}</td>
                  <td>
                    <select value={u.roleCode} onChange={(e) => handleRoleChange(u.id, e.target.value)}>
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                      ))}
                    </select>
                  </td>
                  <td><span className={statusBadge(u.status)}>{u.status}</span></td>
                  <td>
                    {u.status === 'ACTIVE' ? (
                      <button className="btn-ghost" onClick={() => handleStatusChange(u.id, 'SUSPENDED')}>Suspender</button>
                    ) : (
                      <button className="btn-secondary" onClick={() => handleStatusChange(u.id, 'ACTIVE')}>Reactivar</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="section-gap">
          <EmptyState icon="users" title="Sin usuarios" description="No hay usuarios registrados todavía." />
        </div>
      )}
    </div>
  );
}
