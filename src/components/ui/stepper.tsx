'use client';

import * as React from 'react';
import { AlertCircle, Check } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

export type StepStatus = 'completed' | 'current' | 'upcoming' | 'error';

export interface StepItem {
  id: string;
  label: string;
  status: StepStatus;
}

export interface StepperProps {
  steps: StepItem[];
  onStepClick?: (index: number) => void;
  className?: string;
}

export function Stepper({ steps, onStepClick, className }: StepperProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations('components.stepper');

  const currentIdx = Math.max(
    0,
    steps.findIndex((s) => s.status === 'current'),
  );
  const currentStep = steps[currentIdx];
  const progressPct = Math.round(((currentIdx + 1) / Math.max(steps.length, 1)) * 100);

  return (
    <nav aria-label={t('ariaLabel')} className={cn('w-full', className)}>
      {/* Compact mobile progress header */}
      <div className="border-border-subtle bg-surface rounded-[var(--radius-md)] border p-4 md:hidden">
        <div className="mb-2 flex items-center justify-between gap-2 text-sm">
          <span className="text-brand-primary font-semibold">
            {t('stepOf', {
              current: formatNumber(currentIdx + 1, locale),
              total: formatNumber(steps.length, locale),
            })}
          </span>
          <span className="text-text-primary font-semibold">{currentStep?.label}</span>
        </div>
        <div
          className="bg-surface-subtle h-2 w-full overflow-hidden rounded-full"
          role="progressbar"
          aria-label={t('progressAria')}
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="bg-brand-primary h-full rounded-full transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Horizontal desktop stepper */}
      <ol className="hidden items-start gap-2 md:flex">
        {steps.map((step, index) => {
          const isCompleted = step.status === 'completed';
          const isCurrent = step.status === 'current';
          const isError = step.status === 'error';
          const isClickable = Boolean(onStepClick && (isCompleted || isCurrent));
          const stepNumber = formatNumber(index + 1, locale);

          const circle = (
            <span
              aria-hidden="true"
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold tabular-nums transition-colors',
                isCompleted && 'border-brand-primary bg-brand-primary text-on-brand',
                isCurrent &&
                  'border-brand-primary bg-brand-tint text-brand-dark [[data-contrast=high]_&]:text-brand-primary',
                isError && 'border-error bg-error-bg text-error',
                step.status === 'upcoming' && 'border-border-strong bg-surface text-text-muted',
              )}
            >
              {isCompleted ? (
                <Check className="h-4 w-4 stroke-[2.75]" />
              ) : isError ? (
                <AlertCircle className="h-4 w-4" />
              ) : (
                stepNumber
              )}
            </span>
          );

          const labelSpan = (
            <span
              className={cn(
                'block pr-2 text-sm leading-snug',
                isCurrent && 'text-text-primary font-bold',
                isCompleted &&
                  'text-brand-dark [[data-contrast=high]_&]:text-brand-primary font-semibold',
                isError && 'text-error font-semibold',
                step.status === 'upcoming' && 'text-text-muted font-medium',
              )}
            >
              {step.label}
              <span className="sr-only">
                {' '}
                ({stepNumber} — {t(step.status)})
              </span>
            </span>
          );

          return (
            <li
              key={step.id}
              aria-current={isCurrent ? 'step' : undefined}
              className="flex min-w-0 flex-1 items-start"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                {isClickable ? (
                  <button
                    type="button"
                    onClick={() => onStepClick?.(index)}
                    className="group flex w-full cursor-pointer flex-col gap-2 rounded-[var(--radius-sm)] text-left"
                  >
                    <div className="flex w-full items-center">
                      {circle}
                      {index < steps.length - 1 ? (
                        <div
                          aria-hidden="true"
                          className={cn(
                            'mx-2 h-0.5 flex-1 rounded-full',
                            isCompleted ? 'bg-brand-primary' : 'bg-border-subtle',
                          )}
                        />
                      ) : null}
                    </div>
                    {labelSpan}
                  </button>
                ) : (
                  <>
                    <div className="flex items-center">
                      {circle}
                      {index < steps.length - 1 ? (
                        <div
                          aria-hidden="true"
                          className={cn(
                            'mx-2 h-0.5 flex-1 rounded-full',
                            isCompleted ? 'bg-brand-primary' : 'bg-border-subtle',
                          )}
                        />
                      ) : null}
                    </div>
                    {labelSpan}
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
