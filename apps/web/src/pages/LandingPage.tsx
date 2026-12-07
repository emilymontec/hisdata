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

const STATS: { icon: IconName; value: string; label: string }[] = [
  { icon: 'layers', value: '19', label: 'Módulos funcionales activos' },
  { icon: 'users', value: '6', label: 'Perfiles de acceso con permisos propios' },
  { icon: 'shield', value: '100%', label: 'Operaciones sensibles con auditoría' },
  { icon: 'activity', value: '1', label: 'Historia clínica por paciente, sin duplicar datos' },
];

const ABOUT_POINTS: { title: string; text: string }[] = [
  {
    title: 'Pensado desde los procesos, no desde el formulario',
    text: 'Cada módulo sigue el recorrido real del paciente: admisión, atención, apoyo diagnóstico, tratamiento y egreso, en lugar de pantallas aisladas.',
  },
  {
    title: 'Evoluciona por módulos independientes',
    text: 'La plataforma crece agregando funciones sin reescribir lo existente, preparada para separar servicios si el volumen de la institución lo requiere.',
  },
  {
    title: 'Transparente sobre sus límites',
    text: 'Las funciones que dependen de equipos médicos, catálogos oficiales o definiciones regulatorias se documentan como tal; no se simulan resultados clínicos.',
  },
];

const FAQS: { question: string; answer: string }[] = [
  {
    question: '¿HISDATA reemplaza el criterio del personal de salud?',
    answer:
      'No. HISDATA organiza y centraliza la información para que esté disponible donde se necesita; las decisiones clínicas siguen siendo responsabilidad del profesional de salud a cargo.',
  },
  {
    question: '¿El sistema se conecta con equipos de laboratorio o de imágenes?',
    answer:
      'La integración directa con analizadores de laboratorio, equipos PACS/DICOM u otro hardware médico depende de contratos y protocolos propios de cada fabricante, y se habilita institución por institución.',
  },
  {
    question: '¿Qué pasa con los módulos de facturación o portal del paciente?',
    answer:
      'Están fuera del alcance de esta versión porque dependen de reglas tarifarias, contables o normativas que deben aprobarse antes de implementarse. El detalle está en la documentación de decisiones pendientes del proyecto.',
  },
  {
    question: '¿Cómo se protege la información de los pacientes?',
    answer:
      'Mediante control de acceso por rol validado en el servidor, segundo factor de autenticación para perfiles sensibles y registro de auditoría sobre consultas y cambios a información clínica.',
  },
];

const CONTACT_CHANNELS: { icon: IconName; label: string; value: string }[] = [
  { icon: 'mail', label: 'Soporte funcional', value: 'soporte@hisdata.example' },
  { icon: 'phone', label: 'Mesa de ayuda institucional', value: 'Ext. 1800 (horario hábil)' },
  { icon: 'clock', label: 'Horario de atención', value: 'Lunes a sábado, 7:00–19:00' },
  { icon: 'map-pin', label: 'Implementación', value: 'Por institución, en sitio o en la nube' },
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
            <a href="#contacto">Contacto</a>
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
                      <strong>Vista general</strong>
                    </div>
                  </div>

                  <div className="app-mock-stats">
                    {[0, 1, 2].map((i) => (
                      <div className="app-mock-stat" key={i}>
                        <span className="skeleton" style={{ height: 7, width: '55%', marginBottom: 6 }} />
                        <span className="skeleton" style={{ height: 14, width: '40%' }} />
                      </div>
                    ))}
                  </div>

                  <div className="app-mock-table">
                    <div className="app-mock-row head">
                      <span>Paciente</span>
                      <span>Servicio</span>
                      <span>Estado</span>
                    </div>
                    {[0, 1, 2].map((i) => (
                      <div className="app-mock-row" key={i}>
                        <span className="skeleton" style={{ height: 8, width: '70%' }} />
                        <span className="skeleton" style={{ height: 8, width: '60%' }} />
                        <span className="skeleton" style={{ height: 8, width: '50%' }} />
                      </div>
                    ))}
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

        <section className="landing-stats" aria-label="HISDATA en cifras">
          {STATS.map((stat) => (
            <div key={stat.label} className="landing-stat">
              <span className="landing-stat-icon">
                <Icon name={stat.icon} size={18} />
              </span>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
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

        <section className="landing-about" id="plataforma-info">
          <div className="landing-about-copy">
            <p className="landing-eyebrow">Sobre la plataforma</p>
            <h2>Un sistema construido para la operación hospitalaria real</h2>
            <p className="landing-section-lead">
              HISDATA nace para instituciones que necesitan dejar de sostener su operación en
              hojas sueltas y sistemas desconectados, sin prometer automatizar decisiones
              clínicas que corresponden al personal de salud.
            </p>
          </div>
          <div className="landing-about-grid">
            {ABOUT_POINTS.map((point) => (
              <article key={point.title} className="landing-about-item">
                <h3>{point.title}</h3>
                <p>{point.text}</p>
              </article>
            ))}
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

        <section className="landing-faq" id="preguntas">
          <div className="landing-section-head">
            <p className="landing-eyebrow">Preguntas frecuentes</p>
            <h2>Antes de empezar</h2>
          </div>
          <div className="landing-faq-list">
            {FAQS.map((item) => (
              <details key={item.question} className="landing-faq-item">
                <summary>
                  {item.question}
                  <Icon name="chevron-down" size={16} />
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="landing-contact" id="contacto">
          <div className="landing-section-head">
            <p className="landing-eyebrow">Contacto</p>
            <h2>Hablemos de tu institución</h2>
            <p className="landing-section-lead">
              Cada implementación se configura según los servicios, roles y volumen de la
              institución. Escríbenos para resolver dudas funcionales o técnicas.
            </p>
          </div>
          <div className="landing-contact-grid">
            {CONTACT_CHANNELS.map((channel) => (
              <div key={channel.label} className="landing-contact-item">
                <span className="landing-contact-icon">
                  <Icon name={channel.icon} size={18} />
                </span>
                <div>
                  <strong>{channel.label}</strong>
                  <span>{channel.value}</span>
                </div>
              </div>
            ))}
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
              <li>
                <a href="#preguntas">Preguntas frecuentes</a>
              </li>
              <li>
                <a href="#contacto">Contacto</a>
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
