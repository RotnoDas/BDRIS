'use client';

import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { AlertCircle, Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDigits, formatNumber, normalizeAsciiDigits } from '@/lib/format';

export interface AccessibleDateInputProps {
  id?: string;
  name?: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  /** Canonical ISO date string YYYY-MM-DD (ASCII) */
  value?: string;
  onChange?: (isoDate: string) => void;
  minYear?: number;
  maxYear?: number;
  className?: string;
}

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseIsoDate(iso: string): Date | null {
  const clean = normalizeAsciiDigits(iso.trim());
  const match = ISO_DATE_RE.exec(clean);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

export function toIsoString(date: Date): string {
  const y = String(date.getFullYear()).padStart(4, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Accessible YYYY-MM-DD date input with synchronized bilingual calendar popover.
 * Accepts both Bangla (০-৯) and ASCII (0-9) digits while emitting strict ASCII YYYY-MM-DD.
 */
export function AccessibleDateInput({
  id,
  name,
  label,
  hint,
  error,
  required,
  disabled,
  value = '',
  onChange,
  minYear = 1920,
  maxYear = 2026,
  className,
}: AccessibleDateInputProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const locale = useLocale() as Locale;
  const t = useTranslations('components.isoDate');
  const tCal = useTranslations('components.datePicker');
  const tCommon = useTranslations('common');

  const resolvedHint = hint === undefined ? t('formatHint') : hint;
  const hintId = resolvedHint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const parsedValue = React.useMemo(() => parseIsoDate(value), [value]);
  const [open, setOpen] = React.useState(false);
  const [viewYear, setViewYear] = React.useState(() => parsedValue?.getFullYear() ?? 2001);
  const [viewMonth, setViewMonth] = React.useState(() => parsedValue?.getMonth() ?? 0);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen && parsedValue) {
      setViewYear(parsedValue.getFullYear());
      setViewMonth(parsedValue.getMonth());
    }
  };

  const monthLabel = React.useMemo(
    () =>
      new Intl.DateTimeFormat(locale === 'bn' ? 'bn-BD' : 'en-GB', {
        month: 'long',
      }).format(new Date(viewYear, viewMonth, 1)),
    [locale, viewYear, viewMonth],
  );

  const weekdayLabels = React.useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale === 'bn' ? 'bn-BD' : 'en-GB', {
      weekday: 'short',
    });
    return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2026, 11, 13 + i)));
  }, [locale]);

  const years = React.useMemo(
    () => Array.from({ length: maxYear - minYear + 1 }, (_, i) => maxYear - i),
    [minYear, maxYear],
  );

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => Math.max(minYear, y - 1));
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => Math.min(maxYear, y + 1));
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={inputId} className="text-text-primary text-base font-semibold">
        <span>{label}</span>
        {required ? (
          <span className="text-error ml-1 text-sm font-semibold" aria-hidden="true">
            *
          </span>
        ) : null}
        {required ? <span className="sr-only"> ({tCommon('required')})</span> : null}
      </label>

      {resolvedHint ? (
        <p id={hintId} className="text-text-muted text-sm">
          {resolvedHint}
        </p>
      ) : null}

      <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
        <div className="relative flex items-center">
          <input
            id={inputId}
            name={name ?? inputId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            disabled={disabled}
            required={required}
            value={formatDigits(value, locale)}
            onChange={(e) => {
              const ascii = normalizeAsciiDigits(e.target.value)
                .replace(/[^\d-]/g, '')
                .slice(0, 10);
              onChange?.(ascii);
            }}
            placeholder={t('placeholder')}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              'bg-surface text-text-primary placeholder:text-text-muted min-h-[48px] w-full rounded-[var(--radius-sm)] border-[1.5px] py-2.5 pr-14 pl-4 font-mono text-base tabular-nums placeholder:font-sans',
              'transition-colors duration-150',
              error
                ? 'border-error bg-error-bg/40'
                : 'border-border-strong hover:border-brand-primary',
              disabled && 'bg-surface-subtle text-text-muted cursor-not-allowed opacity-75',
            )}
          />

          <PopoverPrimitive.Trigger asChild>
            <button
              type="button"
              disabled={disabled}
              aria-label={tCal('openCalendar')}
              className="text-brand-primary hover:bg-brand-tint absolute right-1.5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-[6px] disabled:pointer-events-none disabled:opacity-50"
            >
              <CalendarIcon className="h-5 w-5" aria-hidden="true" />
            </button>
          </PopoverPrimitive.Trigger>
        </div>

        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            align="start"
            sideOffset={6}
            className="border-border-subtle bg-surface text-text-primary z-50 w-[min(320px,calc(100vw-1rem))] rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-md)]"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label={tCal('prevMonth')}
                className="border-border-subtle hover:bg-surface-subtle flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] border"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold">{monthLabel}</span>
                <select
                  id={`${inputId}-year`}
                  name={`${inputId}-year`}
                  aria-label={monthLabel}
                  value={viewYear}
                  onChange={(e) => setViewYear(Number(e.target.value))}
                  className="border-border-subtle bg-canvas text-text-primary rounded border px-1.5 py-1 text-xs font-medium"
                >
                  {years.map((yr) => (
                    <option key={yr} value={yr}>
                      {formatDigits(String(yr), locale)}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                aria-label={tCal('nextMonth')}
                className="border-border-subtle hover:bg-surface-subtle flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] border"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="text-text-muted mb-1 grid grid-cols-7 gap-1 text-center text-xs font-semibold">
              {weekdayLabels.map((wd) => (
                <div key={wd} className="py-1">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDayOffset }).map((_, i) => (
                <div key={`e-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const isSelected =
                  parsedValue !== null &&
                  parsedValue.getFullYear() === viewYear &&
                  parsedValue.getMonth() === viewMonth &&
                  parsedValue.getDate() === day;

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      const next = new Date(viewYear, viewMonth, day);
                      onChange?.(toIsoString(next));
                      setOpen(false);
                    }}
                    aria-pressed={isSelected}
                    className={cn(
                      'flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] text-sm font-medium tabular-nums transition-colors',
                      isSelected
                        ? 'bg-brand-primary text-on-brand font-bold'
                        : 'hover:bg-brand-tint hover:text-brand-dark [[data-contrast=high]_&]:hover:text-brand-primary',
                    )}
                  >
                    {formatNumber(day, locale)}
                  </button>
                );
              })}
            </div>

            <div className="border-border-subtle mt-3 flex items-center justify-between border-t pt-3">
              <button
                type="button"
                onClick={() => {
                  const today = new Date(2026, 11, 18);
                  onChange?.(toIsoString(today));
                  setViewYear(today.getFullYear());
                  setViewMonth(today.getMonth());
                  setOpen(false);
                }}
                className="text-brand-primary cursor-pointer text-sm font-semibold hover:underline"
              >
                {tCal('today')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange?.('');
                  setOpen(false);
                }}
                className="text-text-muted hover:text-text-primary cursor-pointer text-sm font-medium hover:underline"
              >
                {tCal('clear')}
              </button>
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>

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
    </div>
  );
}
