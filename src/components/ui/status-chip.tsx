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
  XCircle,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

export type StatusChipVariant =
  | 'verified'
  | 'approved'
  | 'pending'
  | 'inReview'
  | 'escalated'
  | 'rejected'
  | 'demo'
  | 'online'
  | 'officeAssisted';

const VARIANT_STYLES: Record<StatusChipVariant, string> = {
  verified: 'bg-success-bg text-success border-success-border',
  approved: 'bg-success-bg text-success border-success-border',
  pending: 'bg-warning-bg text-warning border-warning-border',
  inReview: 'bg-info-bg text-info border-info-border',
  escalated: 'bg-warning-bg text-warning border-warning-border',
  rejected: 'bg-error-bg text-error border-error-border',
  demo: 'bg-warning-bg text-warning border-warning-border',
  online:
    'bg-brand-tint text-brand-dark border-brand-tint-border [[data-contrast=high]_&]:text-brand-primary',
  officeAssisted: 'bg-surface-subtle text-text-secondary border-border-subtle',
};

const VARIANT_ICONS: Record<StatusChipVariant, React.ComponentType<{ className?: string }>> = {
  verified: ShieldCheck,
  approved: CheckCircle2,
  pending: Clock,
  inReview: Info,
  escalated: AlertTriangle,
  rejected: XCircle,
  demo: FlaskConical,
  online: Globe,
  officeAssisted: Building2,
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
        'inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1 text-sm leading-tight font-semibold',
        VARIANT_STYLES[variant],
        className,
      )}
      {...props}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="min-w-0 break-words">{label ?? t(variant)}</span>
    </span>
  );
}
