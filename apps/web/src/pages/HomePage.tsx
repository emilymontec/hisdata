import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Appointment, listAppointmentsByPractitioner } from '../services/appointments';
import { Icon, IconName } from '../components/ui/Icon';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { EmptyState } from '../components/ui/EmptyState';
import { TableSkeleton } from '../components/ui/Skeleton';

interface QuickLink {
  to: string;
  title: string;
  description: string;
  icon: IconName;
  /** Solo visible para el rol ADMIN (usuarios, estructura física). */
  adminOnly?: boolean;
}

interface QuickGroup {
  label: string;
  links: QuickLink[];
}

const QUICK_GROUPS: QuickGroup[] = [
  {
    label: 'General',
    links: [
      { to: '/pacientes', title: 'Pacientes', description: 'Registrar, buscar y actualizar información de pacientes.', icon: 'users' },
      { to: '/citas', title: 'Citas', description: 'Programar, reprogramar y consultar la agenda.', icon: 'calendar' },
      { to: '/agenda', title: 'Agenda', description: 'Vista diaria o semanal de citas por profesional.', icon: 'calendar' },
    ],
  },
  {
    label: 'Atención clínica',
    links: [
      { to: '/historia-clinica', title: 'Historia clínica', description: 'Consultar antecedentes, notas y diagnósticos.', icon: 'file-text' },
      { to: '/consultas', title: 'Consultas médicas', description: 'Registrar hallazgos, evolución y plan de manejo.', icon: 'stethoscope' },
      { to: '/enfermeria', title: 'Enfermería', description: 'Notas de enfermería y seguimiento asistencial.', icon: 'heart-pulse' },
      { to: '/admisiones', title: 'Admisiones', description: 'Ingresos, traslados, egresos y ocupación de camas.', icon: 'bed' },
      { to: '/urgencias', title: 'Urgencias', description: 'Tablero de pacientes activos y clasificación por triage.', icon: 'heart-pulse' },
    ],
  },
  {
    label: 'Apoyo diagnóstico',
    links: [
      { to: '/ordenes', title: 'Órdenes médicas', description: 'Solicitar y dar seguimiento a procedimientos.', icon: 'clipboard' },
      { to: '/laboratorio', title: 'Laboratorio', description: 'Muestras, resultados y validación de reportes.', icon: 'flask' },
      { to: '/imagenologia', title: 'Imagenología', description: 'Solicitudes e informes de imágenes diagnósticas.', icon: 'scan' },
      { to: '/prescripciones', title: 'Prescripciones', description: 'Registro y consulta de prescripciones médicas.', icon: 'pill' },
      { to: '/farmacia', title: 'Farmacia', description: 'Catálogo, inventario farmacéutico y dispensación.', icon: 'capsule' },
    ],
  },
  {
    label: 'Administración',
    links: [
      { to: '/inventario', title: 'Inventario', description: 'Insumos, equipos y movimientos de recursos.', icon: 'package' },
      { to: '/certificados', title: 'Certificados', description: 'Emisión y consulta de certificados y remisiones.', icon: 'badge-check' },
      { to: '/notificaciones', title: 'Notificaciones', description: 'Avisos internos y recordatorios del sistema.', icon: 'bell' },
      { to: '/auditoria', title: 'Auditoría', description: 'Trazabilidad de accesos y acciones sensibles.', icon: 'shield' },
      { to: '/usuarios', title: 'Usuarios y roles', description: 'Gestión de usuarios, roles y permisos.', icon: 'users', adminOnly: true },
      { to: '/estructura-fisica', title: 'Estructura física', description: 'Pabellones, camas y ocupación del servicio.', icon: 'bed', adminOnly: true },
    ],
  },
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

/** Normaliza para comparar sin distinguir mayúsculas ni acentos. */
function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function statusBadgeClass(status: string) {
  if (status === 'CANCELLED') return 'badge badge-danger';
  if (status === 'COMPLETED' || status === 'CONFIRMED') return 'badge badge-success';
  return 'badge badge-primary';
}

/** Fecha y hora actual en vivo (se actualiza cada segundo). */
function LiveClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const rawDate = now.toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const date = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);
  const time = now.toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div className="home-clock" title="Fecha y hora actual">
      <Icon name="calendar" size={15} />
      <span>{date}</span>
      <span className="home-clock-sep" aria-hidden="true">·</span>
      <span className="tabular-nums">{time}</span>
    </div>
  );
}

/** Sección "tu día" para el rol MEDICO: citas de hoy con datos reales (sin inventar indicadores). */
function TodayAppointmentsForDoctor({ practitionerId }: { practitionerId: string }) {
  const [appointments, setAppointments] = useState<Appointment[] | null>(null);

  useEffect(() => {
    const now = new Date();
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);

    listAppointmentsByPractitioner(practitionerId, start.toISOString(), end.toISOString())
      .then((data) => setAppointments(data.sort((a, b) => a.startsAt.localeCompare(b.startsAt))))
      .catch(() => setAppointments([]));
  }, [practitionerId]);

  return (
    <>
      <div className="section-title-row section-gap">
        <h2>Tus citas de hoy</h2>
        <Link to="/agenda" className="section-sub">Ver agenda completa →</Link>
      </div>

      {appointments === null && <TableSkeleton rows={3} columns={3} />}

      {appointments && appointments.length > 0 && (
        <div className="table-wrap">
          <table className="simple-table">
            <thead>
              <tr><th>Hora</th><th>Motivo</th><th>Estado</th></tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td className="tabular-nums">{new Date(a.startsAt).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td>{a.reason ?? '—'}</td>
                  <td><span className={statusBadgeClass(a.status)}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {appointments && appointments.length === 0 && (
        <EmptyState icon="calendar" title="Sin citas hoy" description="No tienes citas programadas para el día de hoy." />
      )}
    </>
  );
}

export function HomePage() {
  const { user } = useAuth();
  const isMedico = user?.role === 'MEDICO';
  const [query, setQuery] = useState('');

  const normalizedQuery = normalize(query.trim());
  const visibleGroups = QUICK_GROUPS.map((group) => ({
    ...group,
    links: group.links.filter(
      (link) =>
        (!link.adminOnly || user?.role === 'ADMIN') &&
        (normalizedQuery === '' ||
          normalize(link.title).includes(normalizedQuery) ||
          normalize(link.description).includes(normalizedQuery)),
    ),
  })).filter((group) => group.links.length > 0);

  const totalVisible = visibleGroups.reduce((sum, group) => sum + group.links.length, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Panel principal"
        eyebrowIcon="home"
        title={`${greeting()}, ${user?.firstName ?? ''}`}
        description="Este es el punto de partida de H.I.S.DATA. Desde aquí accedes a los módulos clínicos, administrativos y operativos habilitados para tu rol."
        actions={<LiveClock />}
      />

      {isMedico && user ? (
        <TodayAppointmentsForDoctor practitionerId={user.id} />
      ) : (
        <>
          <div className="stat-grid">
            <StatCard icon="users" label="Pacientes activos" value="—" tone="primary" />
            <StatCard icon="calendar" label="Citas de hoy" value="—" tone="accent" />
            <StatCard icon="bed" label="Camas ocupadas" value="—" tone="warning" />
            <StatCard icon="clipboard" label="Órdenes pendientes" value="—" tone="success" />
          </div>

          <div className="callout callout-info">
            <Icon name="info" size={17} />
            <span>
              Los contadores del panel son un espacio reservado: se conectarán a indicadores reales
              del módulo de <strong>Reportes y analítica</strong> en un incremento posterior, una vez
              definidas las métricas con los responsables de cada área. {user?.role === 'ENFERMERIA'
                ? 'Un tablero de tareas del turno para enfermería está pendiente de un endpoint específico (ver decisiones pendientes).'
                : user?.role === 'ADMINISTRATIVO'
                  ? 'Un listado de llegadas pendientes para admisiones está pendiente de un endpoint específico (ver decisiones pendientes).'
                  : ''}
            </span>
          </div>
        </>
      )}

      <div className="section-title-row section-gap">
        <h2>Accesos rápidos</h2>
        <span className="section-sub">
          Agrupados por dominio funcional
          {normalizedQuery !== '' ? ` · ${totalVisible} resultado${totalVisible === 1 ? '' : 's'}` : ''}
        </span>
      </div>

      <div className="home-quick-toolbar">
        <span className="home-quick-search">
          <Icon name="search" size={15} />
          <label htmlFor="quick-filter" className="sr-only">
            Filtrar módulos por nombre o descripción
          </label>
          <input
            id="quick-filter"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar módulos por nombre o descripción…"
          />
          {query !== '' && (
            <button
              type="button"
              className="home-quick-clear"
              onClick={() => setQuery('')}
              aria-label="Limpiar filtro"
              title="Limpiar filtro"
            >
              <Icon name="x" size={14} />
            </button>
          )}
        </span>
      </div>

      {visibleGroups.length === 0 ? (
        <EmptyState
          icon="search"
          title="Sin resultados"
          description={`Ningún módulo coincide con «${query.trim()}».`}
          action={
            <button type="button" className="btn-secondary" onClick={() => setQuery('')}>
              Limpiar filtro
            </button>
          }
        />
      ) : (
        visibleGroups.map((group) => (
          <div key={group.label} className="home-quick-group">
            <h3 className="home-quick-group-title">{group.label}</h3>
            <div className="quick-links-grid">
              {group.links.map((link, index) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="quick-link-card home-card-in"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <span className="quick-link-icon">
                    <Icon name={link.icon} size={19} />
                  </span>
                  <span>
                    <div className="quick-link-title">{link.title}</div>
                    <p className="quick-link-desc">{link.description}</p>
                  </span>
                  <span className="quick-link-arrow" aria-hidden="true">
                    <Icon name="chevron-right" size={16} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
