import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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
    label: 'Apoyo diagnóstico y terapéutico',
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

function initials(firstName?: string, lastName?: string) {
  return `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase();
}

function roleLabel(role?: string) {
  const labels: Record<string, string> = {
    ADMIN: 'Administrador/a',
    MEDICO: 'Personal médico',
    ENFERMERIA: 'Enfermería',
    ADMINISTRATIVO: 'Personal administrativo',
    AUDITOR: 'Auditoría',
    PACIENTE: 'Paciente',
  };
  return role ? labels[role] ?? role : '';
}

export function AppShell() {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  function toggleGroup(label: string) {
    setCollapsedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  }

  const navGroups: NavGroup[] =
    user?.role === 'ADMIN'
      ? NAV_GROUPS.map((group) =>
          group.label === 'Administración'
            ? { ...group, items: [...group.items, ...ADMIN_NAV_ITEMS] }
            : group,
        )
      : NAV_GROUPS;

  return (
    <div className="app-shell">
      <header className="app-topbar">
        <div className="app-topbar-left">
          <button
            type="button"
            className="sidebar-toggle"
            onClick={() => setCollapsed((v) => !v)}
            aria-label="Mostrar u ocultar navegación"
            title="Mostrar u ocultar navegación"
          >
            <Icon name="menu" size={18} />
          </button>
          <div className="app-topbar-brand">
            <span className="brand-mark">H</span>
            {!collapsed && <span>HISDATA</span>}
          </div>
        </div>

        <div className="app-topbar-search">
          <div className="topbar-search-box">
            <Icon name="search" size={16} />
            <input type="text" placeholder="Buscar paciente, cita u orden…" aria-label="Buscar" />
            <span className="kbd-hint">Ctrl K</span>
          </div>
        </div>

        <div className="app-topbar-user">
          <button className="icon-btn" aria-label="Notificaciones" title="Notificaciones">
            <Icon name="bell" size={18} />
            <span className="dot" />
          </button>
          <Link to="/perfil" className="user-menu" title="Mi perfil">
            <span className="app-topbar-role">{roleLabel(user?.role)}</span>
            <span className="avatar">{initials(user?.firstName, user?.lastName)}</span>
          </Link>
          <button className="btn-ghost" onClick={logout}>
            <Icon name="log-out" size={15} />
            Salir
          </button>
        </div>
      </header>

      <div className={`app-body${collapsed ? ' sidebar-collapsed' : ''}`}>
        <aside className="app-sidebar">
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
                        <Icon name={item.icon} size={17} />
                        <span className="nav-label">{item.label}</span>
                      </NavLink>
                    ))}
                </div>
              );
            })}
          </nav>
        </aside>
        <main className="app-main">
          <div className="page-container">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
