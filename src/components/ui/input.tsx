'use client';

import * as React from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { ErrorMessage, FieldSuccessMessage } from './error-message';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  success?: boolean | string;
  loading?: boolean;
  startAddon?: React.ReactNode;
  endAddon?: React.ReactNode;
  containerClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      label,
      hint,
      error,
      success,
      loading = false,
      required,
      disabled,
      startAddon,
      endAddon,
      className,
      containerClassName,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;
    const successText = typeof success === 'string' ? success : undefined;
    const successId = !error && successText ? `${inputId}-success` : undefined;
    const describedBy = [hintId, errorId, successId].filter(Boolean).join(' ') || undefined;
    const tCommon = useTranslations('common');

    const hasSuccess = !error && Boolean(success);
    const showEndStatus = !endAddon && (loading || hasSuccess);

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label ? (
          <label
            htmlFor={inputId}
            className="text-text-primary flex flex-wrap items-baseline gap-1.5 text-base font-semibold"
          >
            <span>{label}</span>
            {required ? (
              <span className="text-error text-sm font-semibold" aria-hidden="true">
                *
              </span>
            ) : null}
            {required ? <span className="sr-only">({tCommon('required')})</span> : null}
          </label>
        ) : null}

        {hint ? (
          <p id={hintId} className="text-text-secondary text-sm">
            {hint}
          </p>
        ) : null}

        <div className="relative flex items-center">
          {startAddon ? (
            <span className="text-text-muted pointer-events-none absolute left-3.5">
              {startAddon}
            </span>
          ) : null}

          <input
            ref={ref}
            id={inputId}
            name={props.name ?? inputId}
            required={required}
            disabled={disabled || loading}
            aria-invalid={error ? true : undefined}
            aria-busy={loading || undefined}
            aria-describedby={describedBy}
            className={cn(
              'bg-surface text-text-primary placeholder:text-text-muted min-h-[48px] w-full rounded-[var(--radius-sm)] border-[1.5px] px-4 py-2.5 text-base',
              'transition-colors duration-150',
              error
                ? 'border-error bg-error-bg/40'
                : hasSuccess
                  ? 'border-success bg-success-bg/30'
                  : 'border-border-strong hover:border-brand-primary',
              (disabled || loading) && 'bg-surface-subtle text-text-muted cursor-not-allowed opacity-75',
              startAddon && 'pl-11',
              (endAddon || showEndStatus) && 'pr-11',
              className,
            )}
            {...props}
          />

          {endAddon ? (
            <span className="text-text-muted absolute right-3 flex items-center">{endAddon}</span>
          ) : loading ? (
            <span className="text-brand-primary pointer-events-none absolute right-3.5 flex items-center">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            </span>
          ) : hasSuccess ? (
            <span className="text-success pointer-events-none absolute right-3.5 flex items-center">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
          ) : null}
        </div>

        <ErrorMessage id={errorId} message={error} />
        {!error && successText ? <FieldSuccessMessage id={successId} message={successText} /> : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
