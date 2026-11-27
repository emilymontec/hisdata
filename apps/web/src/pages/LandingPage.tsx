import { Link } from 'react-router-dom';
import { Icon, IconName } from '../components/ui/Icon';

const HIGHLIGHTS: { icon: IconName; title: string; description: string }[] = [
  {
    icon: 'users',
    title: 'Pacientes e historia clínica',
    description: 'Registro, búsqueda y consulta centralizada de la información clínica y de contacto.',
  },
  {
    icon: 'calendar',
    title: 'Citas y agenda',
    description: 'Programación, reprogramación y seguimiento de citas por profesional.',
  },
  {
    icon: 'stethoscope',
    title: 'Atención asistencial',
    description: 'Consultas, enfermería, admisiones, urgencias y órdenes médicas en un solo lugar.',
  },
  {
    icon: 'shield',
    title: 'Trazabilidad y seguridad',
    description: 'Control de acceso por rol y auditoría de cada acción sensible sobre los datos.',
  },
];

export function LandingPage() {
  return (
    <div className="auth-screen" style={{ alignItems: 'flex-start', padding: '3rem 1.5rem' }}>
      <div style={{ maxWidth: 880, margin: '0 auto', width: '100%' }}>
        <div className="flex-row" style={{ marginBottom: '1.5rem' }}>
          <span className="brand-mark" style={{ width: 40, height: 40, fontSize: '1.1rem' }}>H</span>
          <span style={{ fontWeight: 800, fontSize: '1.25rem' }}>HISDATA</span>
        </div>

        <h1 style={{ fontSize: '2rem', maxWidth: '20ch' }}>
          Sistema de información hospitalario para centralizar la atención y la gestión clínica
        </h1>
        <p className="page-header-description" style={{ maxWidth: '60ch', fontSize: '1rem', marginBottom: '2rem' }}>
          HISDATA conecta pacientes, agenda, historia clínica, urgencias, farmacia y administración
          en una sola plataforma, con acceso controlado por rol y trazabilidad de cada acción.
        </p>

        <div className="flex-row" style={{ marginBottom: '2.5rem' }}>
          <Link to="/login" className="btn-primary">Iniciar sesión</Link>
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>
            Acceso restringido a personal autorizado de la institución.
          </span>
        </div>

        <div className="quick-links-grid">
          {HIGHLIGHTS.map((h) => (
            <div key={h.title} className="quick-link-card" style={{ cursor: 'default' }}>
              <span className="quick-link-icon">
                <Icon name={h.icon} size={18} />
              </span>
              <span>
                <div className="quick-link-title">{h.title}</div>
                <p className="quick-link-desc">{h.description}</p>
              </span>
            </div>
          ))}
        </div>

        <div className="callout callout-info section-gap">
          <Icon name="info" size={17} />
          <span>
            ¿Eres paciente? El portal de autogestión (citas, resultados y documentos en línea)
            está planeado para una fase posterior del proyecto.
          </span>
        </div>
      </div>
    </div>
  );
}
