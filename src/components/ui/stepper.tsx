'use client';

import * as React from 'react';
import { AlertCircle, Check, ChevronDown } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { FormalMount, FormalProgressBar } from './sovereign-motion';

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
  const [mobileListOpen, setMobileListOpen] = React.useState(false);

  const currentIdx = Math.max(
    0,
    steps.findIndex((s) => s.status === 'current' || s.status === 'error'),
  );
  const currentStep = steps[currentIdx];
  const isCurrentError = currentStep?.status === 'error';
  const progressPct = Math.round(((currentIdx + 1) / Math.max(steps.length, 1)) * 100);

  return (
    <nav aria-label={t('ariaLabel')} className={cn('w-full', className)}>
      {/* Compact mobile progress header with expandable step overview */}
      <div className="border-border-subtle bg-surface rounded-[10px] border px-3 py-2 shadow-[var(--shadow-xs)] md:hidden">
        <button
          type="button"
          aria-expanded={mobileListOpen}
          onClick={() => setMobileListOpen((p) => !p)}
          className="mb-1.5 flex w-full cursor-pointer items-center justify-between gap-2 text-left text-xs sm:text-sm"
        >
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <span className="text-brand-primary font-bold tabular-nums">
              {t('stepOf', {
                current: formatNumber(currentIdx + 1, locale),
                total: formatNumber(steps.length, locale),
              })}
            </span>
            <span className="text-text-primary font-semibold">{currentStep?.label}</span>
          </div>
          <ChevronDown
            className={cn(
              'text-brand-primary h-4 w-4 shrink-0 transition-transform duration-150',
              mobileListOpen && 'rotate-180',
            )}
            aria-hidden="true"
          />
        </button>

        <div
          className="bg-surface-subtle h-1.5 w-full overflow-hidden rounded-full"
          role="progressbar"
          aria-label={t('progressAria')}
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <FormalProgressBar
            percent={progressPct}
            className={isCurrentError ? 'bg-error' : 'bg-brand-primary'}
          />
        </div>

        {mobileListOpen ? (
          <FormalMount variant="fade-down" triggerKey="stepper-mobile-list">
            <ol className="border-border-subtle mt-3 space-y-1.5 border-t pt-3">
            {steps.map((step, index) => {
              const isCompleted = step.status === 'completed';
              const isCurrent = step.status === 'current';
              const isError = step.status === 'error';
              const isClickable = Boolean(onStepClick && (isCompleted || isCurrent));
              const stepNumber = formatNumber(index + 1, locale);

              const content = (
                <>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold tabular-nums',
                      isCompleted && 'border-brand-primary bg-brand-primary text-on-brand',
                      isCurrent && 'border-brand-primary bg-brand-tint text-brand-primary',
                      isError && 'border-error bg-error-bg text-error',
                      step.status === 'upcoming' && 'border-border-strong bg-surface text-text-muted',
                    )}
                  >
                    {isCompleted ? (
                      <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                    ) : isError ? (
                      <AlertCircle className="h-3.5 w-3.5" />
                    ) : (
                      stepNumber
                    )}
                  </span>
                  <span
                    className={cn(
                      'text-sm',
                      isCurrent && 'text-text-primary font-bold',
                      isCompleted && 'text-brand-primary font-medium',
                      isError && 'text-error font-semibold',
                      step.status === 'upcoming' && 'text-text-secondary',
                    )}
                  >
                    {step.label}
                  </span>
                </>
              );

              return (
                <li key={step.id} aria-current={isCurrent ? 'step' : undefined}>
                  {isClickable ? (
                    <button
                      type="button"
                      onClick={() => {
                        onStepClick?.(index);
                        setMobileListOpen(false);
                      }}
                      className="hover:bg-surface-subtle flex min-h-[38px] w-full cursor-pointer items-center gap-2.5 rounded-[6px] px-2 py-1 text-left"
                    >
                      {content}
                    </button>
                  ) : (
                    <div className="flex min-h-[38px] items-center gap-2.5 px-2 py-1">{content}</div>
                  )}
                </li>
              );
            })}
          </ol>
          </FormalMount>
        ) : null}
      </div>

      {/* Horizontal desktop stepper */}
      <ol className="hidden items-start gap-1.5 md:flex">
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
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold tabular-nums transition-[border-color,background-color,box-shadow,transform] duration-200',
                isCompleted &&
                  'border-brand-primary bg-brand-primary text-on-brand shadow-[0_2px_8px_rgba(0,88,68,0.22)] group-hover:scale-105',
                isCurrent &&
                  'border-brand-primary bg-brand-tint text-brand-primary ring-accent-gold-soft/75 scale-105 shadow-[0_2px_10px_rgba(0,88,68,0.16)] ring-4 [html[data-contrast=high]_&]:ring-white',
                isError && 'border-error bg-error-bg text-error ring-error-border/50 ring-4',
                step.status === 'upcoming' && 'border-border-strong/75 bg-surface text-text-secondary',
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
                'block pr-1.5 text-xs leading-snug lg:text-sm',
                isCurrent && 'text-text-primary font-bold',
                isCompleted && 'text-brand-primary font-semibold',
                isError && 'text-error font-semibold',
                step.status === 'upcoming' && 'text-text-secondary font-medium',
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
                            'mx-2 h-[2.5px] flex-1 rounded-full transition-colors duration-300',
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
                            'mx-2 h-[2.5px] flex-1 rounded-full transition-colors duration-300',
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
