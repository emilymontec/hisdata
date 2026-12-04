import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { confirmPasswordReset, requestPasswordReset } from '../services/auth';
import { Icon } from '../components/ui/Icon';
import { AuthLayout } from '../components/ui/AuthLayout';
import { apiErrorMessage } from '../services/errors';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tokenFromLink = searchParams.get('token');
  const [step, setStep] = useState<'solicitar' | 'confirmar'>(tokenFromLink ? 'confirmar' : 'solicitar');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState(tokenFromLink ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRequest(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await requestPasswordReset(email.trim());
      setInfo(
        'Si el correo está registrado, se enviará un enlace de recuperación. Revisa tu bandeja de entrada.',
      );
      // El envío real de correo está pendiente de un proveedor aprobado (ver
      // docs/gestion/decisiones-pendientes.md). En entornos no productivos el backend
      // devuelve el token aquí mismo para poder completar el flujo sin bandeja de correo.
      if (result.debugToken) {
        setToken(result.debugToken);
      }
      setStep('confirmar');
    } catch (err) {
      setError(apiErrorMessage(err, 'No pudimos procesar la solicitud. Intenta de nuevo.'));
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirm(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await confirmPasswordReset(token.trim(), newPassword);
      setInfo('Contraseña actualizada. Ya puedes iniciar sesión con tu nueva contraseña.');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(
        apiErrorMessage(
          err,
          'El token no es válido, expiró, o la contraseña no cumple los requisitos mínimos (10 caracteres).',
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Recuperar contraseña"
      subtitle={
        step === 'solicitar'
          ? 'Ingresa tu correo institucional para iniciar la recuperación.'
          : 'Ingresa el token recibido y tu nueva contraseña.'
      }
      footnote={<Link to="/login">Volver a iniciar sesión</Link>}
    >
      {error && (
        <p className="error-text">
          <Icon name="alert-circle" size={16} />
          {error}
        </p>
      )}
      {info && (
        <p className="success-text">
          <Icon name="check-circle" size={16} />
          {info}
        </p>
      )}

      {step === 'solicitar' && (
        <form onSubmit={handleRequest}>
          <div className="field">
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Enviando…' : 'Enviar enlace de recuperación'}
          </button>
        </form>
      )}

      {step === 'confirmar' && (
        <form onSubmit={handleConfirm}>
          <div className="field">
            <label htmlFor="token">Token de recuperación</label>
            <input id="token" required value={token} onChange={(e) => setToken(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="newPassword">Nueva contraseña</label>
            <input
              id="newPassword"
              type="password"
              required
              minLength={10}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <span className="field-hint">Mínimo 10 caracteres.</span>
          </div>
          <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Guardando…' : 'Cambiar contraseña'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
