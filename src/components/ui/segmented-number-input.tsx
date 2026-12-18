'use client';

import * as React from 'react';
import { AlertCircle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDigits, formatNumber, normalizeAsciiDigits } from '@/lib/format';

export interface SegmentedNumberInputProps {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  mode: 'ubrn' | 'otp';
  value?: string;
  defaultValue?: string;
  onChange?: (asciiValue: string) => void;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

const UBRN_RANGES: readonly (readonly [number, number])[] = [
  [0, 4],
  [4, 8],
  [8, 12],
  [12, 17],
] as const;

export function SegmentedNumberInput({
  id,
  label,
  hint,
  error,
  mode,
  value,
  defaultValue = '',
  onChange,
  required,
  disabled,
  className,
}: SegmentedNumberInputProps) {
  const generatedId = React.useId();
  const baseId = id ?? generatedId;
  const hintId = hint ? `${baseId}-hint` : undefined;
  const errorId = error ? `${baseId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const locale = useLocale() as Locale;
  const t = useTranslations('components.segmentedInput');
  const tCommon = useTranslations('common');

  const maxLength = mode === 'ubrn' ? 17 : 6;
  const [internalVal, setInternalVal] = React.useState(() =>
    normalizeAsciiDigits(defaultValue).replace(/\D/g, '').slice(0, maxLength),
  );

  const asciiVal =
    value !== undefined
      ? normalizeAsciiDigits(value).replace(/\D/g, '').slice(0, maxLength)
      : internalVal;

  const commit = (next: string) => {
    const clean = normalizeAsciiDigits(next).replace(/\D/g, '').slice(0, maxLength);
    if (value === undefined) setInternalVal(clean);
    onChange?.(clean);
  };

  const otpRefs = React.useRef<Array<HTMLInputElement | null>>([]);
  const ubrnRefs = React.useRef<Array<HTMLInputElement | null>>([]);

  // Slice UBRN into 4-4-4-5 chunks
  const ubrnChunks = React.useMemo(
    () => UBRN_RANGES.map(([start, end]) => asciiVal.slice(start, end)),
    [asciiVal],
  );

  const handleUbrnGroupChange = (groupIndex: number, rawInput: string) => {
    const clean = normalizeAsciiDigits(rawInput).replace(/\D/g, '');
    const range = UBRN_RANGES[groupIndex]!;
    const expectedLen = range[1] - range[0];
    // If pasted full number, spread across entire 17 digits
    if (clean.length > expectedLen) {
      commit(clean);
      const lastRef = ubrnRefs.current[UBRN_RANGES.length - 1];
      lastRef?.focus();
      return;
    }
    const nextChunks = [...ubrnChunks];
    nextChunks[groupIndex] = clean.slice(0, expectedLen);
    commit(nextChunks.join(''));
    if (clean.length === expectedLen && groupIndex < UBRN_RANGES.length - 1) {
      ubrnRefs.current[groupIndex + 1]?.focus();
    }
  };

  const handleUbrnKeyDown = (groupIndex: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !ubrnChunks[groupIndex] && groupIndex > 0) {
      ubrnRefs.current[groupIndex - 1]?.focus();
    }
  };

  const handleOtpChange = (digitIndex: number, rawInput: string) => {
    const clean = normalizeAsciiDigits(rawInput).replace(/\D/g, '');
    if (clean.length > 1) {
      commit(clean);
      const focusIdx = Math.min(clean.length - 1, maxLength - 1);
      otpRefs.current[focusIdx]?.focus();
      return;
    }
    const chars = asciiVal.padEnd(maxLength, ' ').split('');
    chars[digitIndex] = clean || ' ';
    const joined = chars.join('').replace(/\s+$/g, '').replace(/\s/g, '');
    commit(joined);
    if (clean && digitIndex < maxLength - 1) {
      otpRefs.current[digitIndex + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (digitIndex: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !asciiVal[digitIndex] && digitIndex > 0) {
      otpRefs.current[digitIndex - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && digitIndex > 0) {
      e.preventDefault();
      otpRefs.current[digitIndex - 1]?.focus();
    } else if (e.key === 'ArrowRight' && digitIndex < maxLength - 1) {
      e.preventDefault();
      otpRefs.current[digitIndex + 1]?.focus();
    }
  };

  return (
    <fieldset className={cn('flex flex-col gap-1.5', className)} aria-describedby={describedBy}>
      {label ? (
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <legend className="text-text-primary text-base font-semibold">
            <span>{label}</span>
            {required ? (
              <span className="text-error ml-1 text-sm font-semibold" aria-hidden="true">
                *
              </span>
            ) : null}
            {required ? <span className="sr-only"> ({tCommon('required')})</span> : null}
          </legend>
          <span
            aria-live="polite"
            className={cn(
              'shrink-0 text-sm font-medium tabular-nums',
              asciiVal.length === maxLength ? 'text-success' : 'text-text-muted',
            )}
          >
            {t('digitCounter', {
              count: formatNumber(asciiVal.length, locale),
              total: formatNumber(maxLength, locale),
            })}
          </span>
        </div>
      ) : null}

      {hint ? (
        <p id={hintId} className="text-text-muted text-sm">
          {hint}
        </p>
      ) : null}

      {mode === 'ubrn' ? (
        <div
          className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_1fr_1.28fr]"
          role="group"
          aria-label={t('ubrnAria')}
        >
          {UBRN_RANGES.map(([start, end], idx) => {
            const groupLen = end - start;
            const fieldId = idx === 0 ? baseId : `${baseId}-g${idx}`;
            return (
              <input
                key={idx}
                id={fieldId}
                name={fieldId}
                ref={(el) => {
                  ubrnRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                disabled={disabled}
                value={formatDigits(ubrnChunks[idx] ?? '', locale)}
                onChange={(e) => handleUbrnGroupChange(idx, e.target.value)}
                onKeyDown={(e) => handleUbrnKeyDown(idx, e)}
                placeholder={formatDigits('0'.repeat(groupLen), locale)}
                aria-label={`${t('ubrnAria')} (${formatNumber(idx + 1, locale)}/${formatNumber(4, locale)})`}
                aria-invalid={error ? true : undefined}
                className={cn(
                  'bg-surface text-text-primary placeholder:text-text-muted/60 min-h-[48px] w-full min-w-0 rounded-[var(--radius-sm)] border-[1.5px] px-2 py-2.5 text-center font-mono text-sm font-semibold tracking-normal tabular-nums xl:px-3 xl:text-base xl:tracking-wider',
                  error
                    ? 'border-error bg-error-bg/40'
                    : 'border-border-strong hover:border-brand-primary',
                  disabled && 'bg-surface-subtle text-text-muted cursor-not-allowed opacity-75',
                )}
              />
            );
          })}
        </div>
      ) : (
        <div
          className="grid max-w-[336px] grid-cols-6 gap-1.5 sm:gap-2"
          role="group"
          aria-label={t('otpAria')}
        >
          {Array.from({ length: maxLength }, (_, idx) => {
            const digitId = idx === 0 ? baseId : `${baseId}-d${idx}`;
            return (
              <input
                key={idx}
                id={digitId}
                name={digitId}
                ref={(el) => {
                  otpRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                disabled={disabled}
                value={formatDigits(asciiVal[idx] ?? '', locale)}
                onChange={(e) => handleOtpChange(idx, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                aria-label={t('digitLabel', { index: formatNumber(idx + 1, locale) })}
                aria-invalid={error ? true : undefined}
                className={cn(
                  'bg-surface text-text-primary h-12 w-full min-w-0 rounded-[var(--radius-sm)] border-[1.5px] text-center font-mono text-lg font-bold tabular-nums',
                  error
                    ? 'border-error bg-error-bg/40'
                    : 'border-border-strong hover:border-brand-primary',
                  disabled && 'bg-surface-subtle text-text-muted cursor-not-allowed opacity-75',
                )}
              />
            );
          })}
        </div>
      )}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-error flex items-start gap-1.5 text-sm font-medium"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </fieldset>
  );
}
