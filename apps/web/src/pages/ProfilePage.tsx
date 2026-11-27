import { FormEvent, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { changeOwnPassword } from '../services/users';
import { PageHeader } from '../components/ui/PageHeader';

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrador/a',
  MEDICO: 'Personal médico',
  ENFERMERIA: 'Enfermería',
  ADMINISTRATIVO: 'Personal administrativo',
  AUDITOR: 'Auditoría',
  PACIENTE: 'Paciente',
};

export function ProfilePage() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleChangePassword(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      await changeOwnPassword(currentPassword, newPassword);
      setSuccess('Tu contraseña se actualizó correctamente.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo cambiar la contraseña. Verifica la actual.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="General"
        eyebrowIcon="users"
        title="Mi perfil"
        description="Información de tu cuenta en HISDATA."
      />

      <div className="card" style={{ maxWidth: 480 }}>
        <div className="flex-row" style={{ marginBottom: '1.25rem' }}>
          <span className="avatar" style={{ width: 48, height: 48, fontSize: '1rem' }}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </span>
          <div>
            <div style={{ fontWeight: 700 }}>{user?.firstName} {user?.lastName}</div>
            <div className="text-muted">{user?.email}</div>
          </div>
        </div>

        <div className="field">
          <label>Rol</label>
          <p><span className="badge badge-primary">{user ? ROLE_LABELS[user.role] ?? user.role : '—'}</span></p>
        </div>
      </div>

      <form className="card section-gap" onSubmit={handleChangePassword} style={{ maxWidth: 480 }}>
        <h2>Cambiar contraseña</h2>
        {error && <p className="error-text">{error}</p>}
        {success && <p className="success-text">{success}</p>}
        <div className="field">
          <label htmlFor="currentPassword">Contraseña actual</label>
          <input
            id="currentPassword"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="newPassword">Nueva contraseña (mín. 10 caracteres)</label>
          <input
            id="newPassword"
            type="password"
            required
            minLength={10}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Guardando…' : 'Cambiar contraseña'}
        </button>
      </form>
    </div>
  );
}
