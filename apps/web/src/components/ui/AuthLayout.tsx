import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Brand } from './Brand';
import { Icon } from './Icon';

const POINTS = [
  'Historia clínica, órdenes y resultados en una misma línea de atención.',
  'Acceso por rol para cada área de la institución.',
  'Trazabilidad de las acciones sensibles del sistema.',
];

interface AuthLayoutProps {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footnote?: ReactNode;
}

/**
 * Marco de autenticación: panel de marca (oscuro) + formulario sobre lienzo claro.
 * Comparte la gramática visual de la landing y de los módulos internos.
 */
export function AuthLayout({ title, subtitle, children, footnote }: AuthLayoutProps) {
  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <Link to="/bienvenida" aria-label="HISDATA — página de inicio">
          <Brand />
        </Link>

        <div className="auth-aside-copy">
          <p className="auth-aside-eyebrow">Acceso institucional</p>
          <h2>Del ingreso a la continuidad del cuidado.</h2>
          <p className="auth-aside-lead">
            Registro, atención, diagnóstico y tratamiento del paciente conectados en una sola
            plataforma institucional.
          </p>
          <ul className="auth-aside-list">
            {POINTS.map((point) => (
              <li key={point}>
                <Icon name="check-circle" size={16} />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <p className="auth-aside-foot">
          Acceso restringido a personal autorizado · Uso institucional
        </p>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-card-brand">
            <Brand />
          </div>
          <h1 className="brand">{title}</h1>
          {subtitle && <p className="subtitle">{subtitle}</p>}
          {children}
          {footnote && <p className="auth-footnote">{footnote}</p>}
        </div>
      </main>
    </div>
  );
}
