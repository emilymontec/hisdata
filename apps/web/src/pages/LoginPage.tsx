import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon } from '../components/ui/Icon';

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
      const result = await login(email, password);
      if (result.requiresTwoFactor && result.challengeId) {
        setChallengeId(result.challengeId);
        setDebugCode(result.debugCode ?? null);
        setCode(result.debugCode ?? '');
      } else {
        navigate('/');
      }
    } catch {
      setError('No pudimos iniciar tu sesión. Verifica tu correo y contraseña.');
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
    } catch {
      setError('El código es inválido o expiró.');
    } finally {
      setLoading(false);
    }
  }

  if (challengeId) {
    return (
      <div className="auth-screen">
        <form className="auth-card" onSubmit={handleVerify}>
          <div className="auth-product">H.I.S.DATA</div>
          <div className="brand">Verifica tu identidad</div>
          <p className="subtitle">
            {debugCode
              ? 'Código temporal de verificación para este entorno de desarrollo:'
              : 'Tu rol requiere un segundo factor. Enviamos un código de 6 dígitos a tu correo.'}
          </p>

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
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? 'Verificando…' : 'Verificar e ingresar'}
          </button>

          <p className="auth-footnote">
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
          </p>

          {debugCode && (
            <p className="auth-footnote">
              Código local: <strong>{debugCode}</strong>
            </p>
          )}
        </form>
      </div>
    );
  }

  return (
    <div className="auth-screen">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-product">H.I.S.DATA</div>
        <div className="brand">Iniciar sesión</div>
        <p className="subtitle">Sistema de información hospitalario</p>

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

        <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
          {loading ? 'Ingresando…' : 'Iniciar sesión'}
        </button>

        <p className="auth-footnote">
          <Link to="/recuperar-contrasena">¿Olvidaste tu contraseña?</Link>
        </p>
        <p className="auth-footnote">Acceso restringido a personal autorizado de la institución.</p>
      </form>
    </div>
  );
}
