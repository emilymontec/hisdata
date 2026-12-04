import { Link } from 'react-router-dom';
import { Brand } from '../components/ui/Brand';
import { Icon, IconName } from '../components/ui/Icon';

const MODULE_GROUPS: { icon: IconName; title: string; modules: string[] }[] = [
  {
    icon: 'users',
    title: 'Atención y continuidad',
    modules: [
      'Registro y ficha de pacientes',
      'Citas, agenda y admisiones',
      'Historia clínica y consultas',
      'Urgencias, enfermería y camas',
    ],
  },
  {
    icon: 'flask',
    title: 'Diagnóstico y tratamiento',
    modules: [
      'Órdenes médicas y prescripciones',
      'Laboratorio e imagenología',
      'Farmacia y dispensación',
      'Inventario de insumos y equipos',
    ],
  },
  {
    icon: 'shield',
    title: 'Administración y trazabilidad',
    modules: [
      'Usuarios, roles y permisos',
      'Auditoría de accesos y acciones',
      'Pabellones y disponibilidad de camas',
      'Certificados, remisiones y notificaciones',
    ],
  },
];

const FLOW = [
  { title: 'Admisión', detail: 'Ingreso y disponibilidad de camas' },
  { title: 'Atención', detail: 'Historia clínica y consultas' },
  { title: 'Diagnóstico', detail: 'Órdenes y resultados' },
  { title: 'Tratamiento', detail: 'Prescripciones y dispensación' },
];

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'file-text',
    title: 'Una historia clínica, sin repetir datos',
    text: 'Antecedentes, notas de evolución y resultados conviven en la misma ficha del paciente.',
  },
  {
    icon: 'flask',
    title: 'Órdenes y resultados conectados',
    text: 'Cada solicitud conserva su estado y su informe, del pedido a la validación.',
  },
  {
    icon: 'shield',
    title: 'Control por rol y trazabilidad',
    text: 'Las acciones sensibles quedan registradas y acotadas al perfil de cada usuario.',
  },
];

const ROLES = [
  'Administración',
  'Personal médico',
  'Enfermería',
  'Personal administrativo',
  'Auditoría',
];

const SECURITY_ITEMS: { title: string; text: string }[] = [
  {
    title: 'Permisos según el rol asignado',
    text: 'Cada perfil accede solo a los módulos y acciones que le corresponden.',
  },
  {
    title: 'Trazabilidad de accesos y acciones',
    text: 'La auditoría registra consultas y cambios sobre información sensible.',
  },
  {
    title: 'Verificación adicional para roles sensibles',
    text: 'Algunos perfiles requieren un segundo factor al iniciar sesión.',
  },
];

const AREAS = [
  'Admisión y camas',
  'Consulta externa',
  'Urgencias',
  'Laboratorio',
  'Imagenología',
  'Farmacia',
];

export function LandingPage() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/bienvenida" className="landing-brand" aria-label="HISDATA — inicio">
            <Brand />
          </Link>
          <nav className="landing-nav-links" aria-label="Navegación principal">
            <a href="#plataforma">Plataforma</a>
            <a href="#modulos">Módulos</a>
            <a href="#seguridad">Seguridad</a>
            <Link to="/login" className="landing-nav-login">
              Iniciar sesión
            </Link>
            <Link to="/login" className="btn-primary">
              Acceder
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="landing-hero" id="plataforma">
          <div className="landing-hero-copy">
            <p className="landing-eyebrow">Sistema de información hospitalario</p>
            <h1>Todo el recorrido del paciente, en un solo sistema.</h1>
            <p className="landing-lead">
              HISDATA conecta el registro y la admisión con la historia clínica, el diagnóstico y
              el tratamiento, junto con la operación administrativa que sostiene la institución.
            </p>
            <div className="landing-actions">
              <Link to="/login" className="btn-primary btn-lg">
                Acceder a la plataforma
                <Icon name="chevron-right" size={16} />
              </Link>
              <a href="#modulos" className="btn-ghost btn-lg">
                Conocer los módulos
              </a>
            </div>
            <p className="landing-note">
              Acceso exclusivo para personal autorizado de la institución.
            </p>
          </div>

          <div className="landing-hero-art" aria-hidden="true">
            <div className="app-mock">
              <div className="app-mock-chrome">
                <span className="app-mock-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="app-mock-url">hisdata · panel principal</span>
              </div>
              <div className="app-mock-body">
                <aside className="app-mock-side">
                  <span className="app-mock-logo">
                    <Icon name="heart-pulse" size={15} />
                  </span>
                  <span className="app-mock-nav active" />
                  <span className="app-mock-nav" />
                  <span className="app-mock-nav" />
                  <span className="app-mock-nav" />
                  <span className="app-mock-nav" />
                </aside>
                <div className="app-mock-content">
                  <div className="app-mock-head">
                    <div>
                      <small>Panel principal</small>
                      <strong>Buenos días, Dra. Rojas</strong>
                    </div>
                    <span className="app-mock-pill">En vivo</span>
                  </div>

                  <div className="app-mock-stats">
                    <div className="app-mock-stat">
                      <span>Pacientes</span>
                      <strong>1.284</strong>
                    </div>
                    <div className="app-mock-stat">
                      <span>Citas de hoy</span>
                      <strong>36</strong>
                    </div>
                    <div className="app-mock-stat">
                      <span>Órdenes</span>
                      <strong>12</strong>
                    </div>
                  </div>

                  <div className="app-mock-table">
                    <div className="app-mock-row head">
                      <span>Paciente</span>
                      <span>Servicio</span>
                      <span>Estado</span>
                    </div>
                    <div className="app-mock-row">
                      <b>P. Ramírez</b>
                      <span>Urgencias</span>
                      <span className="app-mock-tag is-warning">En espera</span>
                    </div>
                    <div className="app-mock-row">
                      <b>L. Cárdenas</b>
                      <span>Hospitalización</span>
                      <span className="app-mock-tag">En atención</span>
                    </div>
                    <div className="app-mock-row">
                      <b>M. Ospina</b>
                      <span>Consulta externa</span>
                      <span className="app-mock-tag is-success">Alta</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-trust" aria-label="Áreas cubiertas">
          <p className="landing-trust-label">Cubre la operación de</p>
          <ul>
            {AREAS.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
        </section>

        <section className="landing-band-dark" id="flujo">
          <div className="landing-band-inner">
            <p className="landing-eyebrow landing-eyebrow-inverse">Un sistema conectado</p>
            <h2>Cada registro alimenta el siguiente paso.</h2>
            <p className="landing-band-lead">
              La información viaja con el paciente entre servicios: lo que se admite se atiende,
              lo que se ordena se procesa y lo que se prescribe se dispensa, sin volver a
              capturarlo.
            </p>

            <div className="landing-flow">
              {FLOW.map((step, index) => (
                <div key={step.title} className="landing-flow-item">
                  <span className="landing-flow-index">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <strong>{step.title}</strong>
                    <small>{step.detail}</small>
                  </div>
                </div>
              ))}
            </div>

            <div className="landing-dark-grid">
              {FEATURES.map((feature) => (
                <article key={feature.title}>
                  <span className="landing-feature-icon">
                    <Icon name={feature.icon} size={19} />
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-modules" id="modulos">
          <div className="landing-section-head">
            <p className="landing-eyebrow">Herramientas del sistema</p>
            <h2>Una plataforma para el trabajo diario</h2>
            <p className="landing-section-lead">
              Funciones clínicas, diagnósticas y administrativas reunidas en el mismo sistema, con
              accesos definidos según el rol de cada persona.
            </p>
          </div>

          <div className="landing-module-grid">
            {MODULE_GROUPS.map((group, index) => (
              <article key={group.title} className="landing-module-card">
                <div className="landing-module-heading">
                  <span className="landing-module-icon">
                    <Icon name={group.icon} size={21} />
                  </span>
                  <span className="landing-module-number">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3>{group.title}</h3>
                <ul>
                  {group.modules.map((module) => (
                    <li key={module}>{module}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-security" id="seguridad">
          <div className="landing-security-inner">
            <div>
              <p className="landing-eyebrow">Seguridad operativa</p>
              <h2>Acceso responsable, según cada función</h2>
              <p className="landing-security-lead">
                La administración de usuarios y roles define qué puede hacer cada persona dentro
                del sistema. Las acciones sensibles cuentan con trazabilidad y los perfiles que lo
                requieren inician sesión con un segundo factor.
              </p>
              <ul className="landing-roles">
                {ROLES.map((role) => (
                  <li key={role}>{role}</li>
                ))}
              </ul>
            </div>

            <ul className="landing-security-list">
              {SECURITY_ITEMS.map((item) => (
                <li key={item.title}>
                  <Icon name="check-circle" size={18} />
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.text}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="landing-cta">
          <h2>Continúa donde quedó la atención.</h2>
          <p>
            Inicia sesión con tu cuenta institucional para acceder a los módulos habilitados para
            tu rol.
          </p>
          <Link to="/login" className="btn-primary btn-lg">
            Iniciar sesión
            <Icon name="chevron-right" size={16} />
          </Link>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-card">
          <div className="landing-footer-brand">
            <Brand />
            <p>
              Sistema de información hospitalario para la operación clínica y administrativa de la
              institución.
            </p>
          </div>

          <div className="landing-footer-col">
            <h3>Plataforma</h3>
            <ul>
              <li>
                <a href="#plataforma">Visión general</a>
              </li>
              <li>
                <a href="#modulos">Módulos</a>
              </li>
              <li>
                <a href="#seguridad">Seguridad</a>
              </li>
            </ul>
          </div>

          <div className="landing-footer-col">
            <h3>Módulos</h3>
            <ul>
              <li>
                <a href="#modulos">Atención clínica</a>
              </li>
              <li>
                <a href="#modulos">Apoyo diagnóstico</a>
              </li>
              <li>
                <a href="#modulos">Administración</a>
              </li>
            </ul>
          </div>

          <div className="landing-footer-col">
            <h3>Acceso</h3>
            <ul>
              <li>
                <Link to="/login">Iniciar sesión</Link>
              </li>
              <li>
                <Link to="/recuperar-contrasena">Recuperar contraseña</Link>
              </li>
              <li>
                <Link to="/bienvenida">Página de inicio</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="landing-footer-bottom">
          <span>© 2026 HISDATA · Sistema de información hospitalario</span>
          <span>Uso institucional</span>
        </div>
      </footer>
    </div>
  );
}
