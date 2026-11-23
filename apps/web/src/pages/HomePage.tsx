import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon, IconName } from '../components/ui/Icon';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';

interface QuickLink {
  to: string;
  title: string;
  description: string;
  icon: IconName;
}

const QUICK_LINKS: QuickLink[] = [
  {
    to: '/pacientes',
    title: 'Pacientes',
    description: 'Registrar, buscar y actualizar información de pacientes.',
    icon: 'users',
  },
  {
    to: '/citas',
    title: 'Citas',
    description: 'Programar, reprogramar y consultar la agenda.',
    icon: 'calendar',
  },
  {
    to: '/historia-clinica',
    title: 'Historia clínica',
    description: 'Consultar antecedentes, notas y diagnósticos.',
    icon: 'file-text',
  },
  {
    to: '/consultas',
    title: 'Consultas médicas',
    description: 'Registrar hallazgos, evolución y plan de manejo.',
    icon: 'stethoscope',
  },
  {
    to: '/enfermeria',
    title: 'Enfermería',
    description: 'Notas de enfermería y seguimiento asistencial.',
    icon: 'heart-pulse',
  },
  {
    to: '/admisiones',
    title: 'Admisiones',
    description: 'Ingresos, traslados, egresos y ocupación de camas.',
    icon: 'bed',
  },
  {
    to: '/ordenes',
    title: 'Órdenes médicas',
    description: 'Solicitar y dar seguimiento a procedimientos.',
    icon: 'clipboard',
  },
  {
    to: '/laboratorio',
    title: 'Laboratorio',
    description: 'Muestras, resultados y validación de reportes.',
    icon: 'flask',
  },
  {
    to: '/imagenologia',
    title: 'Imagenología',
    description: 'Solicitudes e informes de imágenes diagnósticas.',
    icon: 'scan',
  },
  {
    to: '/prescripciones',
    title: 'Prescripciones',
    description: 'Registro y consulta de prescripciones médicas.',
    icon: 'pill',
  },
  {
    to: '/farmacia',
    title: 'Farmacia',
    description: 'Catálogo, inventario farmacéutico y dispensación.',
    icon: 'capsule',
  },
  {
    to: '/inventario',
    title: 'Inventario',
    description: 'Insumos, equipos y movimientos de recursos.',
    icon: 'package',
  },
  {
    to: '/certificados',
    title: 'Certificados',
    description: 'Emisión y consulta de certificados y remisiones.',
    icon: 'badge-check',
  },
  {
    to: '/notificaciones',
    title: 'Notificaciones',
    description: 'Avisos internos y recordatorios del sistema.',
    icon: 'bell',
  },
  {
    to: '/auditoria',
    title: 'Auditoría',
    description: 'Trazabilidad de accesos y acciones sensibles.',
    icon: 'shield',
  },
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export function HomePage() {
  const { user } = useAuth();

  return (
    <div>
      <PageHeader
        eyebrow="Panel principal"
        eyebrowIcon="home"
        title={`${greeting()}, ${user?.firstName ?? ''}`}
        description="Este es el punto de partida de HISDATA. Desde aquí accedes a los módulos clínicos, administrativos y operativos habilitados para tu rol."
      />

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
          definidas las métricas con los responsables de cada área.
        </span>
      </div>

      <div className="section-title-row section-gap">
        <h2>Accesos rápidos</h2>
        <span className="section-sub">Agrupados por dominio funcional</span>
      </div>

      <div className="quick-links-grid">
        {QUICK_LINKS.map((link) => (
          <Link key={link.to} to={link.to} className="quick-link-card">
            <span className="quick-link-icon">
              <Icon name={link.icon} size={19} />
            </span>
            <span>
              <div className="quick-link-title">{link.title}</div>
              <p className="quick-link-desc">{link.description}</p>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
