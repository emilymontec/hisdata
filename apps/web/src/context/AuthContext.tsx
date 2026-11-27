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
}

interface AuthState {
  user: SessionUser | null;
  mustChangePassword: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  verifyTwoFactor: (challengeId: string, code: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [mustChangePassword, setMustChangePassword] = useState(false);

  async function login(email: string, password: string): Promise<LoginResult> {
    const { data } = await api.post('/auth/login', { email, password });

    // Roles sensibles (ej. ADMIN) exigen un segundo factor por correo: el backend no
    // entrega tokens todavía, solo un challengeId para verificar el código enviado.
    if (data.requiresTwoFactor) {
      return { requiresTwoFactor: true, challengeId: data.challengeId };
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

  return (
    <AuthContext.Provider value={{ user, mustChangePassword, login, verifyTwoFactor, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
