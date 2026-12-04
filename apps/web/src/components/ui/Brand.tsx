import { Icon } from './Icon';

interface BrandProps {
  compact?: boolean;
}

export function Brand({ compact = false }: BrandProps) {
  return (
    <span className={`brand-lockup${compact ? ' brand-lockup-compact' : ''}`}>
      <span className="brand-symbol">
        <Icon name="heart-pulse" size={18} />
      </span>
      <span className="brand-wordmark">
        HISDATA
        {!compact && <small>Sistema de información hospitalario</small>}
      </span>
    </span>
  );
}
