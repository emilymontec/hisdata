import { FormEvent, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { changeOwnPassword, updateOwnProfile } from '../services/users';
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
  const { user, updateProfile } = useAuth();

  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const displayName = `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim();

  async function handleSaveProfile(event: FormEvent) {
    event.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);
    setProfileLoading(true);
    try {
      const nextFirstName = firstName.trim();
      const nextLastName = lastName.trim();
      await updateOwnProfile(nextFirstName, nextLastName);
      updateProfile({ firstName: nextFirstName, lastName: nextLastName });
      setFirstName(nextFirstName);
      setLastName(nextLastName);
      setProfileSuccess('Tus datos personales se actualizaron correctamente.');
    } catch (err: any) {
      setProfileError(err?.response?.data?.message ?? 'No se pudieron guardar los cambios.');
    } finally {
      setProfileLoading(false);
    }
  }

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
        description="Gestiona tus datos personales y tu contraseña en H.I.S.DATA."
      />

      <div className="profile-layout">
        <div className="card profile-identity">
          <div className="flex-row">
            <span className="avatar" style={{ width: 48, height: 48, fontSize: '1rem' }}>
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </span>
            <div>
              <div style={{ fontWeight: 700 }}>{displayName || '—'}</div>
              <div className="text-muted">{user?.email}</div>
            </div>
          </div>

          <div className="field profile-role">
            <label>Rol</label>
            <p>
              <span className="badge badge-primary">
                {user ? ROLE_LABELS[user.role] ?? user.role : '—'}
              </span>
            </p>
          </div>
        </div>

        <form className="card" onSubmit={handleSaveProfile}>
          <h2>Datos personales</h2>
          {profileError && <p className="error-text">{profileError}</p>}
          {profileSuccess && <p className="success-text">{profileSuccess}</p>}

          <div className="form-grid">
            <div className="field">
              <label htmlFor="firstName">Nombre</label>
              <input
                id="firstName"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="lastName">Apellido</label>
              <input
                id="lastName"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="email">Correo electrónico</label>
            <input id="email" type="email" value={user?.email ?? ''} readOnly disabled />
            <span className="field-hint">Asignado por la institución; no se puede modificar.</span>
          </div>

          <button className="btn-primary" type="submit" disabled={profileLoading}>
            {profileLoading ? 'Guardando…' : 'Guardar datos personales'}
          </button>
        </form>

        <form className="card" onSubmit={handleChangePassword}>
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
    </div>
  );
}
