import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface Props {
  children: JSX.Element;
  /** Roles permitidos. Si se omite, cualquier usuario autenticado puede ver la vista.
   *  Esto es una comodidad de navegación: el backend siempre vuelve a validar el permiso
   *  en cada endpoint, por lo que esta verificación en el cliente nunca es la única barrera. */
  roles?: string[];
  /** A dónde redirigir si no hay sesión. Por defecto, /login. */
  redirectTo?: string;
}

export function ProtectedRoute({ children, roles, redirectTo = '/login' }: Props) {
  const { user } = useAuth();
  if (!user) return <Navigate to={redirectTo} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/403" replace />;
  return children;
}
