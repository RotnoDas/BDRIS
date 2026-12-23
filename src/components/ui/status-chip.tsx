'use client';

import * as React from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  FlaskConical,
  Globe,
  Info,
  ShieldCheck,
  Tag,
  XCircle,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

export type StatusChipVariant =
  | 'verified'
  | 'approved'
  | 'success'
  | 'pending'
  | 'warning'
  | 'inReview'
  | 'info'
  | 'escalated'
  | 'rejected'
  | 'error'
  | 'demo'
  | 'online'
  | 'officeAssisted'
  | 'neutral';

const VARIANT_STYLES: Record<StatusChipVariant, string> = {
  verified: 'bg-success-bg text-success border-success-border',
  approved: 'bg-success-bg text-success border-success-border',
  success: 'bg-success-bg text-success border-success-border',
  pending: 'bg-warning-bg text-warning border-warning-border',
  warning: 'bg-warning-bg text-warning border-warning-border',
  inReview: 'bg-info-bg text-info border-info-border',
  info: 'bg-info-bg text-info border-info-border',
  escalated: 'bg-warning-bg text-warning border-warning-border',
  rejected: 'bg-error-bg text-error border-error-border',
  error: 'bg-error-bg text-error border-error-border',
  demo: 'bg-surface-subtle text-text-secondary border-border-subtle',
  online:
    'bg-brand-tint text-brand-primary border-brand-tint-border',
  officeAssisted: 'bg-surface-subtle text-text-secondary border-border-subtle',
  neutral: 'bg-surface-subtle text-text-secondary border-border-subtle',
};

const VARIANT_ICONS: Record<StatusChipVariant, React.ComponentType<{ className?: string }>> = {
  verified: ShieldCheck,
  approved: CheckCircle2,
  success: CheckCircle2,
  pending: Clock,
  warning: AlertTriangle,
  inReview: Info,
  info: Info,
  escalated: AlertTriangle,
  rejected: XCircle,
  error: XCircle,
  demo: FlaskConical,
  online: Globe,
  officeAssisted: Building2,
  neutral: Tag,
};

const FALLBACK_KEY_MAP: Record<StatusChipVariant, string> = {
  verified: 'verified',
  approved: 'approved',
  success: 'approved',
  pending: 'pending',
  warning: 'pending',
  inReview: 'inReview',
  info: 'inReview',
  escalated: 'escalated',
  rejected: 'rejected',
  error: 'rejected',
  demo: 'demo',
  online: 'online',
  officeAssisted: 'officeAssisted',
  neutral: 'officeAssisted',
};

export interface StatusChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant: StatusChipVariant;
  label?: string;
}

export function StatusChip({ variant, label, className, ...props }: StatusChipProps) {
  const t = useTranslations('status');
  const Icon = VARIANT_ICONS[variant];

  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-xs leading-tight font-semibold sm:text-sm',
        VARIANT_STYLES[variant],
        className,
      )}
      {...props}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="min-w-0 break-words">{label ?? t(FALLBACK_KEY_MAP[variant])}</span>
    </span>
  );
}

export { StatusChip as StatusBadge };
export type { StatusChipProps as StatusBadgeProps, StatusChipVariant as StatusBadgeVariant };
