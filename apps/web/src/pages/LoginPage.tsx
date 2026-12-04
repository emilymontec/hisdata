import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon } from '../components/ui/Icon';
import { AuthLayout } from '../components/ui/AuthLayout';
import { apiErrorMessage } from '../services/errors';

export function LoginPage() {
  const { login, verifyTwoFactor } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [debugCode, setDebugCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await login(email.trim(), password);
      if (result.requiresTwoFactor && result.challengeId) {
        setChallengeId(result.challengeId);
        setDebugCode(result.debugCode ?? null);
        setCode(result.debugCode ?? '');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(apiErrorMessage(err, 'No pudimos iniciar tu sesión. Verifica tu correo y contraseña.'));
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(event: FormEvent) {
    event.preventDefault();
    if (!challengeId) return;
    setError(null);
    setLoading(true);
    try {
      await verifyTwoFactor(challengeId, code);
      navigate('/');
    } catch (err) {
      setError(apiErrorMessage(err, 'El código es inválido o expiró.'));
    } finally {
      setLoading(false);
    }
  }

  if (challengeId) {
    return (
      <AuthLayout
        title="Verifica tu identidad"
        subtitle={
          debugCode
            ? 'Código temporal de verificación para este entorno de desarrollo.'
            : 'Tu rol requiere un segundo factor. Enviamos un código de 6 dígitos a tu correo.'
        }
        footnote={
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              setChallengeId(null);
              setDebugCode(null);
              setCode('');
            }}
          >
            Volver
          </button>
        }
      >
        <form onSubmit={handleVerify}>
          {error && (
            <p className="error-text">
              <Icon name="alert-circle" size={16} />
              {error}
            </p>
          )}

          <div className="field">
            <label htmlFor="code">Código de verificación</label>
            <input
              id="code"
              inputMode="numeric"
              maxLength={6}
              required
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          <button
            className="btn-primary"
            type="submit"
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading ? 'Verificando…' : 'Verificar e ingresar'}
          </button>

          {debugCode && (
            <p className="auth-footnote">
              Código local: <strong>{debugCode}</strong>
            </p>
          )}
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Iniciar sesión"
      subtitle="Accede con tu cuenta institucional para entrar a HISDATA."
      footnote={
        <>
          <Link to="/recuperar-contrasena">¿Olvidaste tu contraseña?</Link>
          <br />
          <Link to="/bienvenida">Volver a la página de inicio</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        {error && (
          <p className="error-text">
            <Icon name="alert-circle" size={16} />
            {error}
          </p>
        )}

        <div className="field">
          <label htmlFor="email">Correo electrónico</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          className="btn-primary"
          type="submit"
          disabled={loading}
          style={{ width: '100%' }}
        >
          {loading ? 'Ingresando…' : 'Iniciar sesión'}
        </button>
      </form>
    </AuthLayout>
  );
}
