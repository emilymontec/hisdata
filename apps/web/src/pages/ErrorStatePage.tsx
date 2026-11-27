import { Link } from 'react-router-dom';
import { Icon, IconName } from '../components/ui/Icon';

interface Props {
  code: string;
  icon: IconName;
  title: string;
  description: string;
}

export function ErrorStatePage({ code, icon, title, description }: Props) {
  return (
    <div className="auth-screen">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <div
          className="auth-brand-mark"
          style={{ margin: '0 auto 1rem', background: 'var(--color-bg-sunken)', color: 'var(--color-text-muted)' }}
        >
          <Icon name={icon} size={22} />
        </div>
        <div className="page-header-eyebrow" style={{ justifyContent: 'center' }}>
          <span>Error {code}</span>
        </div>
        <div className="brand">{title}</div>
        <p className="subtitle">{description}</p>
        <Link to="/" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
