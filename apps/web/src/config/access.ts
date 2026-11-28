/**
 * Acceso por rol del lado del cliente.
 *
 * IMPORTANTE: esto es una comodidad de navegación (qué módulos mostrar y a qué rutas
 * permitir entrar). La autorización real la aplica SIEMPRE el backend en cada endpoint
 * mediante @Roles(); aquí solo se replica para no ofrecer módulos sin uso.
 *
 * Cada lista refleja los roles que el backend autoriza para las lecturas principales del
 * módulo correspondiente.
 */
export type RoleCode =
  | 'ADMIN'
  | 'MEDICO'
  | 'ENFERMERIA'
  | 'ADMINISTRATIVO'
  | 'AUDITOR'
  | 'PACIENTE';

export const ROLE_LABELS: Record<RoleCode, string> = {
  ADMIN: 'Administrador/a',
  MEDICO: 'Personal médico',
  ENFERMERIA: 'Enfermería',
  ADMINISTRATIVO: 'Personal administrativo',
  AUDITOR: 'Auditoría',
  PACIENTE: 'Paciente',
};

/** Ruta base del módulo -> roles autorizados. Rutas ausentes = cualquier usuario autenticado. */
export const ROUTE_ROLES: Record<string, RoleCode[]> = {
  '/pacientes': ['ADMIN', 'ADMINISTRATIVO', 'MEDICO', 'ENFERMERIA'],
  '/citas': ['ADMIN', 'ADMINISTRATIVO', 'MEDICO', 'ENFERMERIA'],
  '/agenda': ['ADMIN', 'ADMINISTRATIVO', 'MEDICO'],
  '/historia-clinica': ['ADMIN', 'MEDICO', 'ENFERMERIA'],
  '/consultas': ['ADMIN', 'MEDICO', 'ENFERMERIA'],
  '/ordenes': ['ADMIN', 'MEDICO', 'ENFERMERIA'],
  '/prescripciones': ['ADMIN', 'MEDICO', 'ENFERMERIA'],
  '/admisiones': ['ADMIN', 'ADMINISTRATIVO', 'MEDICO', 'ENFERMERIA'],
  '/urgencias': ['ADMIN', 'ADMINISTRATIVO', 'MEDICO', 'ENFERMERIA'],
  '/farmacia': ['ADMIN', 'MEDICO', 'ENFERMERIA'],
  '/farmacia/dispensacion': ['ADMIN', 'ENFERMERIA'],
  '/enfermeria': ['ADMIN', 'MEDICO', 'ENFERMERIA'],
  '/laboratorio': ['ADMIN', 'MEDICO', 'ENFERMERIA'],
  '/imagenologia': ['ADMIN', 'MEDICO', 'ENFERMERIA'],
  '/inventario': ['ADMIN', 'ADMINISTRATIVO', 'ENFERMERIA'],
  '/certificados': ['ADMIN', 'MEDICO', 'ADMINISTRATIVO'],
  '/auditoria': ['ADMIN', 'AUDITOR'],
  '/usuarios': ['ADMIN'],
  '/estructura-fisica': ['ADMIN'],
};

/**
 * Roles exigidos por una ruta (coincidencia exacta o por prefijo, para rutas de detalle
 * como /pacientes/:id). Devuelve undefined si la ruta no está restringida.
 */
export function rolesForPath(pathname: string): RoleCode[] | undefined {
  const key = Object.keys(ROUTE_ROLES)
    .filter((base) => pathname === base || pathname.startsWith(`${base}/`))
    .sort((a, b) => b.length - a.length)[0];
  return key ? ROUTE_ROLES[key] : undefined;
}

/** ¿Puede `role` entrar al módulo indicado? Rutas sin restricción devuelven true. */
export function canAccess(role: string | undefined, pathname: string): boolean {
  const allowed = rolesForPath(pathname);
  if (!allowed) return true;
  return !!role && allowed.includes(role as RoleCode);
}
