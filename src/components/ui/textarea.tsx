'use client';

import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { ErrorMessage, FieldSuccessMessage } from './error-message';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  success?: boolean | string;
  showCount?: boolean;
  containerClassName?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      id,
      label,
      hint,
      error,
      success,
      required,
      disabled,
      maxLength,
      showCount = false,
      value,
      defaultValue,
      onChange,
      className,
      containerClassName,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const textareaId = id ?? generatedId;
    const hintId = hint ? `${textareaId}-hint` : undefined;
    const errorId = error ? `${textareaId}-error` : undefined;
    const successText = typeof success === 'string' ? success : undefined;
    const successId = !error && successText ? `${textareaId}-success` : undefined;
    const describedBy = [hintId, errorId, successId].filter(Boolean).join(' ') || undefined;
    const locale = useLocale() as Locale;
    const tCommon = useTranslations('common');

    const [internalLength, setInternalLength] = React.useState<number>(() =>
      typeof defaultValue === 'string' ? defaultValue.length : 0,
    );
    const charCount = typeof value === 'string' ? value.length : internalLength;
    const hasSuccess = !error && Boolean(success);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInternalLength(e.target.value.length);
      onChange?.(e);
    };

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label ? (
          <label
            htmlFor={textareaId}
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

        <textarea
          ref={ref}
          id={textareaId}
          name={props.name ?? textareaId}
          required={required}
          disabled={disabled}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'bg-surface text-text-primary placeholder:text-text-muted min-h-[112px] w-full rounded-[var(--radius-sm)] border-[1.5px] px-4 py-3 text-base',
            'transition-colors duration-150',
            error
              ? 'border-error bg-error-bg/40'
              : hasSuccess
                ? 'border-success bg-success-bg/30'
                : 'border-border-strong hover:border-brand-primary',
            disabled && 'bg-surface-subtle text-text-muted cursor-not-allowed opacity-75',
            className,
          )}
          {...props}
        />

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <ErrorMessage id={errorId} message={error} />
            {!error && successText ? (
              <FieldSuccessMessage id={successId} message={successText} />
            ) : null}
          </div>
          {showCount && maxLength ? (
            <span className="text-text-secondary shrink-0 text-sm tabular-nums">
              {formatNumber(charCount, locale)} / {formatNumber(maxLength, locale)}
            </span>
          ) : null}
        </div>
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
