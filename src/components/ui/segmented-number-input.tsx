'use client';

import * as React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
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

  const isComplete = !error && asciiVal.length === maxLength;
  const fillPct = Math.round((asciiVal.length / maxLength) * 100);

  return (
    <fieldset
      className={cn('group/field flex min-w-0 max-w-full flex-col gap-1.5', className)}
      aria-describedby={describedBy}
    >
      {label ? (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <legend
            className={cn(
              'text-text-primary min-w-0 text-[14.5px] leading-snug font-semibold break-words transition-colors duration-150 sm:text-[15px]',
              error
                ? 'text-error'
                : 'group-focus-within/field:text-brand-primary [html[data-contrast=high]_&]:group-focus-within/field:text-white',
            )}
          >
            <span>{label}</span>
            {required ? (
              <span className="text-error ml-1 text-sm font-bold" aria-hidden="true">
                *
              </span>
            ) : null}
            {required ? <span className="sr-only"> ({tCommon('required')})</span> : null}
          </legend>
          <span
            aria-live="polite"
            className={cn(
              'inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums transition-colors duration-150',
              isComplete
                ? 'border-success-border bg-success-bg text-success'
                : error
                  ? 'border-error-border bg-error-bg text-error'
                  : 'border-brand-tint-border bg-brand-tint/60 text-brand-primary [html[data-contrast=high]_&]:text-white',
            )}
          >
            {isComplete ? (
              <CheckCircle2 className="bdris-check-pop h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : null}
            <span>
              {t('digitCounter', {
                count: formatNumber(asciiVal.length, locale),
                total: formatNumber(maxLength, locale),
              })}
            </span>
          </span>
        </div>
      ) : null}

      {/* Recessed Sovereign Digital Verification Pad */}
      <div
        className={cn(
          'relative overflow-hidden rounded-[14px] border p-2.5 transition-colors duration-150 sm:p-3',
          error
            ? 'border-error-border bg-error-bg/25'
            : isComplete
              ? 'border-success-border bg-success-bg/25'
              : 'border-[#C6DBD3] bg-[#EDF5F1]/85 group-focus-within/field:border-brand-primary/55 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#101916]',
        )}
      >
        {mode === 'ubrn' ? (
          <div
            className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_1fr_1.28fr]"
            role="group"
            aria-label={t('ubrnAria')}
          >
            {UBRN_RANGES.map(([start, end], idx) => {
              const groupLen = end - start;
              const fieldId = idx === 0 ? baseId : `${baseId}-g${idx}`;
              const chunk = ubrnChunks[idx] ?? '';
              const chunkFilled = chunk.length === groupLen;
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
                  value={formatDigits(chunk, locale)}
                  onChange={(e) => handleUbrnGroupChange(idx, e.target.value)}
                  onKeyDown={(e) => handleUbrnKeyDown(idx, e)}
                  placeholder={formatDigits('0'.repeat(groupLen), locale)}
                  aria-label={`${t('ubrnAria')} (${formatNumber(idx + 1, locale)}/${formatNumber(4, locale)})`}
                  aria-invalid={error ? true : undefined}
                  className={cn(
                    'bg-surface text-text-primary placeholder:text-text-muted/45 min-h-[52px] w-full min-w-0 rounded-[10px] border-[1.5px] px-2 py-2.5 text-center font-mono text-sm font-bold tracking-normal tabular-nums shadow-[0_2px_6px_rgba(0,63,50,0.06)] transition-[border-color,box-shadow,background-color] duration-150 xl:px-3 xl:text-base xl:tracking-wider',
                    error
                      ? 'border-error bg-surface'
                      : isComplete
                        ? 'border-success text-brand-dark [html[data-contrast=high]_&]:text-white'
                        : chunkFilled
                          ? 'border-brand-primary/70 text-brand-dark [html[data-contrast=high]_&]:text-white'
                          : 'border-[#C8DCD4] hover:border-brand-primary/80',
                    disabled && 'bg-surface-subtle text-text-muted cursor-not-allowed opacity-75 shadow-none',
                  )}
                />
              );
            })}
          </div>
        ) : (
          <div
            className="grid max-w-[368px] grid-cols-6 gap-1.5 sm:gap-2"
            role="group"
            aria-label={t('otpAria')}
          >
            {Array.from({ length: maxLength }, (_, idx) => {
              const digitId = idx === 0 ? baseId : `${baseId}-d${idx}`;
              const hasDigit = Boolean(asciiVal[idx]);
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
                    'bg-surface text-text-primary h-[54px] w-full min-w-0 rounded-[10px] border-[1.5px] text-center font-mono text-xl font-bold tabular-nums shadow-[0_2px_6px_rgba(0,63,50,0.07)] transition-[border-color,box-shadow,background-color] duration-150',
                    idx === 3 && 'sm:ml-1',
                    error
                      ? 'border-error'
                      : isComplete
                        ? 'border-success text-brand-dark [html[data-contrast=high]_&]:text-white'
                        : hasDigit
                          ? 'border-brand-primary text-brand-primary [html[data-contrast=high]_&]:text-white'
                          : 'border-[#C8DCD4] hover:border-brand-primary/80',
                    disabled && 'bg-surface-subtle text-text-muted cursor-not-allowed opacity-75 shadow-none',
                  )}
                />
              );
            })}
          </div>
        )}

        {/* Live Bottom Completion Hairline */}
        <div className="bg-border-subtle/60 absolute right-0 bottom-0 left-0 h-[3px]" aria-hidden="true">
          <div
            className={cn(
              'h-full transition-all duration-200',
              error ? 'bg-error' : isComplete ? 'bg-success' : 'bg-brand-primary',
            )}
            style={{ width: `${fillPct}%` }}
          />
        </div>
      </div>

      {hint && !error ? (
        <p id={hintId} className="text-text-secondary text-xs leading-relaxed">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="bdris-field-msg text-error flex items-start gap-1.5 text-sm font-medium"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </fieldset>
  );
}
