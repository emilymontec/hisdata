import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS, canAccess } from '../config/access';
import { ForbiddenPage } from '../pages/ForbiddenPage';
import { Icon, IconName } from './ui/Icon';

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'General',
    items: [
      { to: '/', label: 'Inicio', icon: 'home' },
      { to: '/pacientes', label: 'Pacientes', icon: 'users' },
      { to: '/citas', label: 'Citas', icon: 'calendar' },
      { to: '/agenda', label: 'Agenda', icon: 'calendar' },
    ],
  },
  {
    label: 'Atención clínica',
    items: [
      { to: '/historia-clinica', label: 'Historia clínica', icon: 'file-text' },
      { to: '/consultas', label: 'Consultas', icon: 'stethoscope' },
      { to: '/enfermeria', label: 'Enfermería', icon: 'heart-pulse' },
      { to: '/admisiones', label: 'Admisiones', icon: 'bed' },
      { to: '/urgencias', label: 'Urgencias', icon: 'heart-pulse' },
    ],
  },
  {
    label: 'Apoyo diagnóstico',
    items: [
      { to: '/ordenes', label: 'Órdenes médicas', icon: 'clipboard' },
      { to: '/laboratorio', label: 'Laboratorio', icon: 'flask' },
      { to: '/imagenologia', label: 'Imagenología', icon: 'scan' },
      { to: '/prescripciones', label: 'Prescripciones', icon: 'pill' },
      { to: '/farmacia', label: 'Farmacia', icon: 'capsule' },
      { to: '/farmacia/dispensacion', label: 'Dispensación', icon: 'capsule' },
    ],
  },
  {
    label: 'Administración',
    items: [
      { to: '/inventario', label: 'Inventario', icon: 'package' },
      { to: '/certificados', label: 'Certificados', icon: 'badge-check' },
      { to: '/notificaciones', label: 'Notificaciones', icon: 'bell' },
      { to: '/auditoria', label: 'Auditoría', icon: 'shield' },
    ],
  },
];

const ADMIN_NAV_ITEMS: NavItem[] = [
  { to: '/usuarios', label: 'Usuarios y roles', icon: 'users' },
  { to: '/estructura-fisica', label: 'Estructura física', icon: 'bed' },
];

/** Metadatos de vista derivados de la navegación, para breadcrumbs y título de la topbar. */
const ALL_NAV_ITEMS: NavItem[] = [...NAV_GROUPS.flatMap((g) => g.items), ...ADMIN_NAV_ITEMS];

interface ViewMeta {
  label: string;
  group: string;
}

const EXTRA_META: Record<string, ViewMeta> = {
  '/perfil': { label: 'Mi perfil', group: 'Cuenta' },
  '/pacientes/:id': { label: 'Ficha del paciente', group: 'General' },
};

function resolveViewMeta(pathname: string): ViewMeta | null {
  if (EXTRA_META[pathname]) return EXTRA_META[pathname];

  const exact = ALL_NAV_ITEMS.find((item) => item.to === pathname);
  if (exact) {
    const group = NAV_GROUPS.find((g) => g.items.some((i) => i.to === exact.to))?.label;
    return { label: exact.label, group: group ?? 'Administración' };
  }

  // Rutas de detalle: /pacientes/:patientId
  const metaEntry = Object.keys(EXTRA_META).find((pattern) => {
    const [base] = pattern.split('/:');
    return base !== '/' && pathname.startsWith(`${base}/`);
  });
  if (metaEntry) return EXTRA_META[metaEntry];

  return null;
}

function initials(firstName?: string, lastName?: string) {
  return `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase();
}

function roleLabel(role?: string) {
  return role ? ROLE_LABELS[role as keyof typeof ROLE_LABELS] ?? role : '';
}

/** Ancho a partir del cual la navegación pasa a modo off-canvas. */
const MOBILE_BREAKPOINT = 780;
const SIDEBAR_STORAGE_KEY = 'hisdata.sidebar-collapsed';

export function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    const stored = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (stored !== null) return stored === 'true';
    return window.innerWidth <= MOBILE_BREAKPOINT;
  });
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  // Persiste la preferencia de la barra lateral entre sesiones.
  useEffect(() => {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
  }, [collapsed]);

  // En pantallas estrechas (off-canvas) la navegación se cierra al cambiar de vista.
  useEffect(() => {
    if (window.innerWidth <= MOBILE_BREAKPOINT) setCollapsed(true);
  }, [location.pathname]);

  // Atajo Ctrl/Cmd+K para enfocar el buscador global.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  function handleGlobalSearch(event: FormEvent) {
    event.preventDefault();
    const term = searchTerm.trim();
    if (!term) return;
    navigate(`/pacientes?q=${encodeURIComponent(term)}`);
  }

  function toggleGroup(label: string) {
    setCollapsedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  }

  const navGroups: NavGroup[] = NAV_GROUPS.map((group) => {
    const items = (
      group.label === 'Administración' && user?.role === 'ADMIN'
        ? [...group.items, ...ADMIN_NAV_ITEMS]
        : group.items
    ).filter((item) => canAccess(user?.role, item.to));
    return { ...group, items };
  }).filter((group) => group.items.length > 0);

  const viewMeta = resolveViewMeta(location.pathname);
  const allowedHere = canAccess(user?.role, location.pathname);

  return (
    <div className="app-shell">
      <header className="app-topbar">
        <div className="app-topbar-left">
          <button
            type="button"
            className="sidebar-toggle"
            onClick={() => setCollapsed((v) => !v)}
            aria-label="Mostrar u ocultar navegación"
            aria-expanded={!collapsed}
            aria-controls="app-sidebar"
            title="Mostrar u ocultar navegación"
          >
            <Icon name="menu" size={17} />
          </button>
          <Link to="/" className="app-topbar-brand" title="Ir al inicio">
            H.I.S.DATA
          </Link>

          <span className="topbar-divider" aria-hidden="true" />

          <div className="topbar-context">
            <nav className="breadcrumbs" aria-label="Ubicación">
              {viewMeta && viewMeta.group !== 'Inicio' && (
                <>
                  <span>{viewMeta.group}</span>
                  <span className="crumb-sep">
                    <Icon name="chevron-right" size={12} />
                  </span>
                </>
              )}
              {viewMeta && <span className="crumb-current">{viewMeta.label}</span>}
            </nav>
            {viewMeta && <span className="view-title">{viewMeta.label}</span>}
          </div>
        </div>

        <div className="app-topbar-search">
          <form className="topbar-search-box" role="search" onSubmit={handleGlobalSearch}>
            <Icon name="search" size={15} />
            <label htmlFor="global-search" className="sr-only">
              Buscar pacientes por nombre o documento
            </label>
            <input
              id="global-search"
              ref={searchInputRef}
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar paciente por nombre o documento…"
            />
            <span className="kbd-hint" aria-hidden="true">Ctrl K</span>
          </form>
        </div>

        <div className="app-topbar-user">
          <button className="icon-btn" aria-label="Notificaciones" title="Notificaciones">
            <Icon name="bell" size={17} />
            <span className="dot" />
          </button>
          <Link to="/perfil" className="user-menu" title="Mi perfil">
            <span className="app-topbar-role">{roleLabel(user?.role)}</span>
            <span className="avatar">{initials(user?.firstName, user?.lastName)}</span>
          </Link>
          <button className="btn-ghost" onClick={logout}>
            <Icon name="log-out" size={14} />
            Salir
          </button>
        </div>
      </header>

      <div className={`app-body${collapsed ? ' sidebar-collapsed' : ''}`}>
        <aside className="app-sidebar" id="app-sidebar">
          <nav>
            {navGroups.map((group) => {
              const isGroupCollapsed = collapsedGroups[group.label];
              return (
                <div key={group.label} className="nav-group">
                  {!collapsed && (
                    <button
                      type="button"
                      className="nav-group-header"
                      onClick={() => toggleGroup(group.label)}
                      title={group.label}
                    >
                      <span className="nav-group-label-text">{group.label}</span>
                      <Icon
                        name="chevron-down"
                        size={13}
                        className={`nav-group-chevron${isGroupCollapsed ? ' collapsed' : ''}`}
                      />
                    </button>
                  )}
                  {!isGroupCollapsed &&
                    group.items.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === '/'}
                        title={item.label}
                      >
                        <Icon name={item.icon} size={16} />
                        <span className="nav-label">{item.label}</span>
                      </NavLink>
                    ))}
                </div>
              );
            })}
          </nav>
        </aside>
        {!collapsed && (
          <div
            className="sidebar-backdrop"
            aria-hidden="true"
            onClick={() => setCollapsed(true)}
          />
        )}
        <main className="app-main">
          <div className="page-container">
            {allowedHere ? <Outlet /> : <ForbiddenPage />}
          </div>
        </main>
      </div>
    </div>
  );
}
