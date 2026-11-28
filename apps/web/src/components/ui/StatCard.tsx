import { Icon, IconName } from './Icon';

interface StatCardProps {
  icon: IconName;
  label: string;
  value: string | number;
  tone?: 'primary' | 'accent' | 'success' | 'warning';
}

const TONE_STYLES: Record<NonNullable<StatCardProps['tone']>, { bg: string; fg: string }> = {
  primary: { bg: 'var(--color-primary-soft)', fg: 'var(--color-primary-hover)' },
  accent: { bg: 'var(--color-accent-soft)', fg: 'var(--color-accent-ink)' },
  success: { bg: 'var(--color-success-soft)', fg: 'var(--color-success)' },
  warning: { bg: 'var(--color-warning-soft)', fg: 'var(--color-warning)' },
};

export function StatCard({ icon, label, value, tone = 'primary' }: StatCardProps) {
  const toneStyle = TONE_STYLES[tone];
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div className="stat-card-icon" style={{ background: toneStyle.bg, color: toneStyle.fg }}>
          <Icon name={icon} size={18} />
        </div>
      </div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-label">{label}</div>
    </div>
  );
}
