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

    const innerRef = React.useRef<HTMLTextAreaElement | null>(null);
    const setRefs = React.useCallback(
      (node: HTMLTextAreaElement | null) => {
        innerRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    const [internalLength, setInternalLength] = React.useState<number>(() =>
      typeof defaultValue === 'string' ? defaultValue.length : 0,
    );
    const charCount = typeof value === 'string' ? value.length : internalLength;
    const ratio = maxLength ? Math.min(100, Math.round((charCount / maxLength) * 100)) : 0;
    const isFilled = charCount > 0;

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInternalLength(e.target.value.length);
      onChange?.(e);
    };

    return (
      <div className={cn('group/field flex min-w-0 flex-col gap-1.5', containerClassName)}>
        <div
          data-filled={isFilled ? 'true' : undefined}
          data-invalid={error ? 'true' : undefined}
          data-disabled={disabled ? 'true' : undefined}
          onClick={() => {
            if (!disabled) innerRef.current?.focus();
          }}
          className={cn(
            'bdris-inset-pod relative flex w-full flex-col overflow-hidden rounded-[14px] border-[1.5px] px-3.5 pt-2.5 pb-2.5',
            !disabled && 'cursor-text',
            disabled && 'bg-surface-subtle cursor-not-allowed opacity-75 shadow-none',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-3 bottom-3 left-0 w-[3.5px] rounded-r-full opacity-0 transition-opacity duration-150 group-focus-within/field:opacity-100',
              error ? 'bg-error' : 'bg-brand-primary',
            )}
          />

          <div className="mb-1 flex items-center justify-between gap-2">
            {label ? (
              <label
                htmlFor={textareaId}
                className={cn(
                  'flex items-center gap-1 text-[12px] leading-snug font-bold tracking-[0.01em] transition-colors duration-150',
                  error
                    ? 'text-error'
                    : 'text-[#435E54] group-focus-within/field:text-brand-primary [html[data-contrast=high]_&]:text-white',
                )}
              >
                <span>{label}</span>
                {required ? (
                  <span className="text-error text-xs leading-none font-bold" aria-hidden="true">
                    *
                  </span>
                ) : null}
                {required ? <span className="sr-only">({tCommon('required')})</span> : null}
              </label>
            ) : (
              <span />
            )}

            {showCount && maxLength ? (
              <span
                className={cn(
                  'rounded-full border px-2 py-0.5 text-[11px] font-bold tabular-nums',
                  ratio >= 95
                    ? 'border-warning-border bg-warning-bg text-warning'
                    : 'border-brand-tint-border bg-surface text-text-secondary',
                )}
              >
                {formatNumber(charCount, locale)} / {formatNumber(maxLength, locale)}
              </span>
            ) : null}
          </div>

          <textarea
            ref={setRefs}
            id={textareaId}
            name={props.name ?? textareaId}
            data-focus-ring="parent"
            required={required}
            disabled={disabled}
            maxLength={maxLength}
            value={value}
            defaultValue={defaultValue}
            onChange={handleChange}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              'text-text-primary placeholder:text-text-muted/65 min-h-[96px] w-full resize-y border-0 bg-transparent p-0 text-[15.5px] leading-[1.6] font-medium outline-none focus:outline-none sm:text-base',
              disabled && 'text-text-muted cursor-not-allowed',
              className,
            )}
            {...props}
          />

          {showCount && maxLength ? (
            <div
              className="bg-border-subtle/50 absolute right-0 bottom-0 left-0 h-[2.5px]"
              aria-hidden="true"
            >
              <div
                className={cn(
                  'h-full transition-all duration-150',
                  ratio >= 95 ? 'bg-warning' : 'bg-brand-primary',
                )}
                style={{ width: `${ratio}%` }}
              />
            </div>
          ) : null}
        </div>

        {hint && !error ? (
          <p id={hintId} className="text-text-secondary px-1 text-xs leading-relaxed">
            {hint}
          </p>
        ) : null}

        <ErrorMessage id={errorId} message={error} className="px-1" />
        {!error && successText ? (
          <FieldSuccessMessage id={successId} message={successText} className="px-1" />
        ) : null}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
