import { createContext, useContext, useState, ReactNode } from 'react';
import { api, setTokens } from '../services/api';

interface SessionUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

interface LoginResult {
  requiresTwoFactor: boolean;
  challengeId?: string;
  debugCode?: string;
}

interface AuthState {
  user: SessionUser | null;
  mustChangePassword: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  verifyTwoFactor: (challengeId: string, code: string) => Promise<void>;
  logout: () => void;
  /** Refleja en la sesión los cambios del propio perfil (p. ej. nombre y apellido). */
  updateProfile: (patch: Partial<SessionUser>) => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [mustChangePassword, setMustChangePassword] = useState(false);

  async function login(email: string, password: string): Promise<LoginResult> {
    const { data } = await api.post('/auth/login', { email, password });

    // Roles sensibles (ej. ADMIN) exigen un segundo factor: en desarrollo el backend
    // también puede devolver el código para probar el flujo sin un proveedor de correo.
    if (data.requiresTwoFactor) {
      return {
        requiresTwoFactor: true,
        challengeId: data.challengeId,
        ...(import.meta.env.DEV && data.debugCode ? { debugCode: data.debugCode } : {}),
      };
    }

    setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    setUser(data.user);
    setMustChangePassword(data.mustChangePassword);
    return { requiresTwoFactor: false };
  }

  async function verifyTwoFactor(challengeId: string, code: string) {
    const { data } = await api.post('/auth/login/verify-2fa', { challengeId, code });
    setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    setUser(data.user);
    setMustChangePassword(data.mustChangePassword);
  }

  function logout() {
    setTokens(null);
    setUser(null);
  }

  function updateProfile(patch: Partial<SessionUser>) {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }

  return (
    <AuthContext.Provider
      value={{ user, mustChangePassword, login, verifyTwoFactor, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
