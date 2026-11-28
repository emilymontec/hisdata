import { Link } from 'react-router-dom';
import { Icon } from './Icon';

export interface Crumb {
  label: string;
  /** Si se omite, el crumb se renderiza como texto plano (elemento actual). */
  to?: string;
}

interface BreadcrumbsProps {
  items: Crumb[];
}

/** Ruta de navegación jerárquica (estilo Jira/Linear). */
export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav className="breadcrumbs" aria-label="Ubicación">
      {items.map((crumb, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${crumb.label}-${index}`} className="flex-row" style={{ gap: '0.3rem' }}>
            {index > 0 && (
              <span className="crumb-sep">
                <Icon name="chevron-right" size={12} />
              </span>
            )}
            {crumb.to && !isLast ? (
              <Link to={crumb.to}>{crumb.label}</Link>
            ) : (
              <span className="crumb-current">{crumb.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
