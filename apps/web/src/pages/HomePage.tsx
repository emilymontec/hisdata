import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RoleCode, canAccess } from '../config/access';
import { Appointment, listAppointmentsByPractitioner } from '../services/appointments';
import { DashboardSummary, getDashboardSummary } from '../services/dashboard';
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
}

/**
 * Accesos rápidos del panel: solo un puñado de atajos por rol, los de uso más frecuente.
 * El catálogo completo de módulos vive en la barra de navegación lateral; aquí NO se replica.
 */
const QUICK_LINKS_BY_ROLE: Record<RoleCode, QuickLink[]> = {
  ADMIN: [
    { to: '/usuarios', title: 'Usuarios y roles', description: 'Gestionar usuarios, roles y permisos.', icon: 'users' },
    { to: '/estructura-fisica', title: 'Estructura física', description: 'Pabellones, camas y ocupación.', icon: 'bed' },
    { to: '/auditoria', title: 'Auditoría', description: 'Trazabilidad de accesos y acciones.', icon: 'shield' },
  ],
  MEDICO: [
    { to: '/agenda', title: 'Mi agenda', description: 'Citas del día por profesional.', icon: 'calendar' },
    { to: '/historia-clinica', title: 'Historia clínica', description: 'Antecedentes, notas y diagnósticos.', icon: 'file-text' },
    { to: '/prescripciones', title: 'Prescripciones', description: 'Registrar y consultar prescripciones.', icon: 'pill' },
  ],
  ENFERMERIA: [
    { to: '/enfermeria', title: 'Enfermería', description: 'Notas y seguimiento asistencial.', icon: 'heart-pulse' },
    { to: '/farmacia/dispensacion', title: 'Dispensación', description: 'Entrega de medicamentos prescritos.', icon: 'capsule' },
    { to: '/urgencias', title: 'Urgencias', description: 'Tablero de pacientes y triage.', icon: 'heart-pulse' },
  ],
  ADMINISTRATIVO: [
    { to: '/pacientes', title: 'Pacientes', description: 'Registrar y consultar pacientes.', icon: 'users' },
    { to: '/citas', title: 'Citas', description: 'Programar y reprogramar citas.', icon: 'calendar' },
    { to: '/admisiones', title: 'Admisiones', description: 'Ingresos y ocupación de camas.', icon: 'bed' },
  ],
  AUDITOR: [
    { to: '/auditoria', title: 'Auditoría', description: 'Trazabilidad de accesos y acciones sensibles.', icon: 'shield' },
  ],
  PACIENTE: [
    { to: '/notificaciones', title: 'Notificaciones', description: 'Avisos y recordatorios.', icon: 'bell' },
    { to: '/perfil', title: 'Mi perfil', description: 'Datos de tu cuenta.', icon: 'users' },
  ],
};

/** Roles que pueden ver los indicadores agregados del panel. */
const STATS_ROLES: RoleCode[] = ['ADMIN', 'ADMINISTRATIVO', 'MEDICO', 'ENFERMERIA'];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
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

/** Indicadores agregados reales del panel (conteos del backend, sin datos inventados). */
function DashboardStats() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    getDashboardSummary()
      .then(setSummary)
      .catch(() => setError(true));
  }, []);

  if (error) {
    return (
      <div className="callout callout-info">
        <Icon name="info" size={17} />
        <span>No se pudieron cargar los indicadores del panel. Recarga la página para reintentar.</span>
      </div>
    );
  }

  const value = (n?: number) => (summary ? (n ?? 0) : '…');

  return (
    <div className="stat-grid">
      <StatCard icon="users" label="Pacientes registrados" value={value(summary?.patients)} tone="primary" />
      <StatCard icon="calendar" label="Citas de hoy" value={value(summary?.appointmentsToday)} tone="accent" />
      <StatCard icon="bed" label="Camas ocupadas" value={value(summary?.bedsOccupied)} tone="warning" />
      <StatCard icon="clipboard" label="Órdenes pendientes" value={value(summary?.pendingOrders)} tone="success" />
    </div>
  );
}

export function HomePage() {
  const { user } = useAuth();
  const isMedico = user?.role === 'MEDICO';
  const canSeeStats = !!user?.role && STATS_ROLES.includes(user.role as RoleCode);

  const quickLinks = (user?.role ? QUICK_LINKS_BY_ROLE[user.role as RoleCode] ?? [] : []).filter(
    (link) => canAccess(user?.role, link.to),
  );

  return (
    <div>
      <PageHeader
        eyebrow="Panel principal"
        eyebrowIcon="home"
        title={`${greeting()}, ${user?.firstName ?? ''}`}
        description="Este es tu punto de partida en HISDATA. Aquí tienes tus atajos más frecuentes; el resto de módulos está en el menú lateral."
        actions={<LiveClock />}
      />

      {canSeeStats && <DashboardStats />}

      {isMedico && user && <TodayAppointmentsForDoctor practitionerId={user.id} />}

      <div className="section-title-row section-gap">
        <h2>Accesos rápidos</h2>
        <span className="section-sub">Tus rutas más frecuentes · el catálogo completo está en el menú lateral</span>
      </div>

      {quickLinks.length === 0 ? (
        <EmptyState
          icon="home"
          title="Sin atajos"
          description="Usa el menú lateral para navegar entre los módulos habilitados para tu rol."
        />
      ) : (
        <div className="quick-links-grid">
          {quickLinks.map((link, index) => (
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
      )}
    </div>
  );
}
