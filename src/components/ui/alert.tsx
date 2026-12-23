'use client';

import * as React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

const ALERT_STYLES: Record<AlertVariant, string> = {
  info: 'bg-info-bg border-info-border border-l-info text-info',
  success: 'bg-success-bg border-success-border border-l-success text-success',
  warning: 'bg-warning-bg border-warning-border border-l-warning text-warning',
  error: 'bg-error-bg border-error-border border-l-error text-error',
};

const ALERT_ICONS: Record<AlertVariant, React.ComponentType<{ className?: string }>> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
};

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
}

export function Alert({
  variant = 'info',
  title,
  description,
  action,
  children,
  className,
  ...props
}: AlertProps) {
  const Icon = ALERT_ICONS[variant];
  const role = variant === 'error' ? 'alert' : 'status';

  return (
    <div
      role={role}
      className={cn(
        'flex items-start gap-3 rounded-[var(--radius-md)] border border-l-4 p-4',
        ALERT_STYLES[variant],
        className,
      )}
      {...props}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="leading-snug font-semibold text-current">{title}</p>
        {description ? <div className="text-text-primary text-sm">{description}</div> : null}
        {children}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export interface ErrorSummaryItem {
  fieldId: string;
  message: string;
}

export interface ErrorSummaryProps {
  title?: string;
  items: ErrorSummaryItem[];
  className?: string;
}

export function ErrorSummary({ title, items, className }: ErrorSummaryProps) {
  const t = useTranslations('components.errorSummary');
  if (items.length === 0) return null;

  return (
    <div
      role="alert"
      tabIndex={-1}
      className={cn(
        'border-error bg-error-bg text-error scroll-mt-36 rounded-[var(--radius-md)] border-2 p-5',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="space-y-2">
          <h2 className="text-error text-base font-bold">{title ?? t('defaultTitle')}</h2>
          <ul className="list-disc space-y-2 pl-5 text-sm">
            {items.map((item) => (
              <li key={item.fieldId}>
                <a
                  href={`#${item.fieldId}`}
                  className="text-error inline-flex min-h-[24px] items-center py-0.5 leading-snug font-medium underline underline-offset-4 hover:opacity-80"
                >
                  {item.message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
