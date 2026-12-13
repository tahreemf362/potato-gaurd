import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { RiskLevel } from '../types/potatoguard';

interface RiskBadgeProps {
  level: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
}

export function RiskBadge({ level, size = 'md' }: RiskBadgeProps) {
  const styles: Record<
    RiskLevel,
    { container: string; label: string; Icon: typeof CheckCircle2 }
  > = {
    Low: {
      container:
        'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-400/35',
      label: 'LOW',
      Icon: CheckCircle2,
    },
    Medium: {
      container:
        'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-400/35',
      label: 'MEDIUM',
      Icon: AlertTriangle,
    },
    High: {
      container:
        'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-400/35',
      label: 'HIGH',
      Icon: ShieldAlert,
    },
  };

  const { container, label, Icon } = styles[level];

  const sizeClass =
    size === 'sm'
      ? 'px-2 py-0.5 text-xs gap-1'
      : size === 'lg'
        ? 'px-3.5 py-1.5 text-sm gap-2'
        : 'px-2.5 py-1 text-xs gap-1.5';

  const iconClass = size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <span
      className={`inline-flex items-center font-semibold tracking-wide border rounded-md whitespace-nowrap shrink-0 ${container} ${sizeClass}`}
    >
      <Icon className={iconClass} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
