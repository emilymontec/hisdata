import { ReactNode } from 'react';
import { Icon, IconName } from './Icon';

interface PageHeaderProps {
  title: string;
  eyebrow?: string;
  eyebrowIcon?: IconName;
  description?: ReactNode;
  actions?: ReactNode;
  /** Mensaje de aviso tipo "callout" (por ejemplo, funcionalidad provisional). */
  notice?: ReactNode;
  noticeVariant?: 'info' | 'warning' | 'danger' | 'success';
}

const NOTICE_ICON: Record<NonNullable<PageHeaderProps['noticeVariant']>, IconName> = {
  info: 'info',
  warning: 'alert-triangle',
  danger: 'alert-circle',
  success: 'check-circle',
};

/**
 * Encabezado estándar de página: título + descripción + acciones a la derecha,
 * con un aviso opcional en formato "callout" (reemplaza al antiguo <h1> suelto
 * + <p className="provisional-notice">).
 */
export function PageHeader({
  title,
  eyebrow,
  eyebrowIcon,
  description,
  actions,
  notice,
  noticeVariant = 'info',
}: PageHeaderProps) {
  return (
    <div>
      <div className="page-header">
        <div className="page-header-titles">
          {eyebrow && (
            <div className="page-header-eyebrow">
              {eyebrowIcon && <Icon name={eyebrowIcon} size={14} />}
              <span>{eyebrow}</span>
            </div>
          )}
          <h1>{title}</h1>
          {description && <p className="page-header-description">{description}</p>}
        </div>
        {actions && <div className="page-header-actions">{actions}</div>}
      </div>

      {notice && (
        <div className={`callout callout-${noticeVariant}`}>
          <Icon name={NOTICE_ICON[noticeVariant]} size={17} />
          <span>{notice}</span>
        </div>
      )}
    </div>
  );
}
