import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Icon, IconName } from '../components/ui/Icon';

const MODULES: { icon: IconName; title: string; description: string }[] = [
  {
    icon: 'users',
    title: 'Pacientes',
    description: 'Registro, búsqueda por documento y ficha unificada del paciente.',
  },
  {
    icon: 'calendar',
    title: 'Citas y agenda',
    description: 'Programación, reprogramación y seguimiento de citas por profesional.',
  },
  {
    icon: 'file-text',
    title: 'Historia clínica',
    description: 'Notas, diagnósticos y evolución del paciente con trazabilidad.',
  },
  {
    icon: 'stethoscope',
    title: 'Consultas',
    description: 'Atención ambulatoria, órdenes médicas y prescripciones.',
  },
  {
    icon: 'heart-pulse',
    title: 'Urgencias y enfermería',
    description: 'Triaje, cuidados y administración de medicamentos.',
  },
  {
    icon: 'flask',
    title: 'Laboratorio e imágenes',
    description: 'Solicitud, resultado y validación de estudios diagnósticos.',
  },
  {
    icon: 'capsule',
    title: 'Farmacia e inventario',
    description: 'Dispensación y control de existencias de medicamentos.',
  },
  {
    icon: 'shield',
    title: 'Auditoría y roles',
    description: 'Permisos por rol y registro de cada acción sensible.',
  },
];

const CAPABILITIES = [
  'Historia clínica única',
  'Control de acceso por rol',
  'Trazabilidad de acciones',
  'Operación multi-servicio',
];

const ROLES = [
  'Administrador/a',
  'Personal médico',
  'Enfermería',
  'Personal administrativo',
  'Auditoría',
];

const FLOW = ['Admisión', 'Historia clínica', 'Órdenes', 'Farmacia'];

export function LandingPage() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <span className="landing-logo">H.I.S.DATA</span>
        <Link to="/login" className="btn-secondary">
          Iniciar sesión
        </Link>
      </header>

      <main className="landing-main">
        <section className="landing-hero">
          <span className="landing-pill">
            <Icon name="shield" size={13} />
            Uso institucional · acceso por roles
          </span>
          <h1 className="landing-hero-title">
            La operación hospitalaria y la historia clínica en una sola plataforma
          </h1>
          <p className="landing-hero-lead">
            H.I.S.DATA conecta pacientes, agenda, historia clínica, urgencias, farmacia y
            administración con información consistente y trazabilidad de cada acción.
          </p>
          <div className="landing-hero-actions">
            <Link to="/login" className="btn-primary">
              Iniciar sesión
            </Link>
            <a href="#modulos" className="btn-secondary">
              Ver módulos
            </a>
          </div>
          <p className="landing-note">Acceso restringido a personal autorizado de la institución.</p>

          <div className="landing-flow" aria-label="Flujo operativo">
            {FLOW.map((step, index) => (
              <Fragment key={step}>
                <span className="landing-flow-step">{step}</span>
                {index < FLOW.length - 1 && <Icon name="chevron-right" size={13} />}
              </Fragment>
            ))}
          </div>
        </section>

        <ul className="landing-capabilities">
          {CAPABILITIES.map((capability) => (
            <li key={capability}>
              <Icon name="check-circle" size={15} />
              {capability}
            </li>
          ))}
        </ul>

        <section className="landing-section" id="modulos">
          <div className="landing-section-head">
            <h2>Módulos integrados</h2>
            <p>Un mismo flujo de datos, desde la admisión hasta la dispensación de medicamentos.</p>
          </div>
          <div className="landing-grid">
            {MODULES.map((module, index) => (
              <article
                key={module.title}
                className="landing-card landing-card-in"
                style={{ animationDelay: `${index * 45}ms` }}
              >
                <span className="landing-card-icon">
                  <Icon name={module.icon} size={18} />
                </span>
                <h3>{module.title}</h3>
                <p>{module.description}</p>
                <span className="landing-card-foot" aria-hidden="true">
                  <span className="landing-card-index">{String(index + 1).padStart(2, '0')}</span>
                  <Icon name="chevron-right" size={15} />
                </span>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-access">
          <div>
            <h2>Acceso por rol</h2>
            <p>
              Cada perfil ve únicamente los módulos que le corresponden. Los roles sensibles
              requieren un segundo factor de verificación al ingresar.
            </p>
            <ul className="landing-roles">
              {ROLES.map((role) => (
                <li key={role} className="badge">
                  {role}
                </li>
              ))}
            </ul>
          </div>
          <div className="callout callout-info landing-callout">
            <Icon name="info" size={17} />
            <span>
              ¿Eres paciente? El portal de autogestión (citas, resultados y documentos en línea)
              está planeado para una fase posterior del proyecto.
            </span>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <span>H.I.S.DATA · Sistema de información hospitalario</span>
        <Link to="/login">Acceder</Link>
      </footer>
    </div>
  );
}
