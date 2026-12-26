'use client';

import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDigits, formatNumber, formatNumericDate, normalizeAsciiDigits } from '@/lib/format';
import { ErrorMessage, FieldSuccessMessage } from './error-message';

export interface DatePickerProps {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  success?: boolean | string;
  required?: boolean;
  disabled?: boolean;
  value?: Date | null;
  onChange?: (date: Date | null) => void;
  minYear?: number;
  maxYear?: number;
  className?: string;
}

function parseDdMmYyyy(input: string): Date | null {
  const normalized = normalizeAsciiDigits(input.trim());
  const match = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(normalized);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const candidate = new Date(year, month - 1, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return null;
  }
  return candidate;
}

export function DatePicker({
  id,
  label,
  hint,
  error,
  success,
  required,
  disabled,
  value,
  onChange,
  minYear = 1920,
  maxYear = 2030,
  className,
}: DatePickerProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = error ? `${inputId}-error` : undefined;
  const successText = typeof success === 'string' ? success : undefined;
  const successId = !error && successText ? `${inputId}-success` : undefined;
  const describedBy = [hintId, errorId, successId].filter(Boolean).join(' ');

  const locale = useLocale() as Locale;
  const t = useTranslations('components.datePicker');
  const tCommon = useTranslations('common');

  const [internalDate, setInternalDate] = React.useState<Date | null>(value ?? null);
  const selectedDate = value !== undefined ? value : internalDate;

  const [draftText, setDraftText] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);

  const initialCursor = selectedDate ?? new Date(2026, 11, 18);
  const [viewYear, setViewYear] = React.useState(initialCursor.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(initialCursor.getMonth());

  const hasSuccess = !error && Boolean(success);
  const textValue =
    draftText !== null ? draftText : selectedDate ? formatNumericDate(selectedDate, locale) : '';

  const commitDate = (next: Date | null) => {
    if (value === undefined) setInternalDate(next);
    onChange?.(next);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setDraftText(raw);
    if (!raw.trim()) {
      commitDate(null);
      return;
    }
    const parsed = parseDdMmYyyy(raw);
    if (parsed) {
      commitDate(parsed);
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen && selectedDate) {
      setViewYear(selectedDate.getFullYear());
      setViewMonth(selectedDate.getMonth());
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

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();

  const years = React.useMemo(
    () => Array.from({ length: maxYear - minYear + 1 }, (_, i) => maxYear - i),
    [minYear, maxYear],
  );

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
    <div className={cn('group/field flex min-w-0 flex-col gap-1.5', className)}>
      {label ? (
        <label
          htmlFor={inputId}
          className={cn(
            'text-text-primary flex flex-wrap items-baseline gap-1.5 text-[15px] leading-snug font-semibold transition-colors duration-150 sm:text-base',
            error
              ? 'text-error'
              : 'group-focus-within/field:text-brand-primary [html[data-contrast=high]_&]:group-focus-within/field:text-white',
          )}
        >
          <span>{label}</span>
          {required ? (
            <span className="text-error text-sm font-bold" aria-hidden="true">
              *
            </span>
          ) : null}
          {required ? <span className="sr-only">({tCommon('required')})</span> : null}
        </label>
      ) : null}

      <p id={hintId} className="text-text-secondary text-xs leading-relaxed sm:text-sm">
        {hint ?? t('formatHint')}
      </p>

      <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
        <div className="relative flex items-center">
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-2.5 bottom-2.5 left-0.5 z-10 w-[3px] rounded-full opacity-0 transition-opacity duration-150 group-focus-within/field:opacity-100',
              error ? 'bg-error' : 'bg-brand-primary',
            )}
          />
          <input
            id={inputId}
            name={inputId}
            type="text"
            inputMode="numeric"
            value={textValue}
            onChange={handleTextChange}
            onBlur={() => setDraftText(null)}
            disabled={disabled}
            required={required}
            placeholder={t('placeholder')}
            data-filled={selectedDate ? 'true' : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              'bdris-field-well text-text-primary placeholder:text-text-muted/75 min-h-[54px] w-full rounded-[12px] border-[1.5px] py-3 pr-14 pl-4 text-base font-medium tabular-nums',
              'transition-[border-color,box-shadow,background-color] duration-150',
              error && 'border-error bg-error-bg/35',
              hasSuccess && 'border-success bg-success-bg/25',
              disabled && 'bg-surface-subtle text-text-muted cursor-not-allowed opacity-75 shadow-none',
            )}
          />

          <PopoverPrimitive.Trigger asChild>
            <button
              type="button"
              disabled={disabled}
              aria-label={t('openCalendar')}
              className="bg-brand-tint/75 text-brand-primary hover:bg-brand-primary hover:text-on-brand absolute right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-[8px] transition-colors disabled:pointer-events-none disabled:opacity-50"
            >
              <CalendarIcon className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </PopoverPrimitive.Trigger>
        </div>

        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            align="start"
            sideOffset={6}
            className="bdris-popover-motion border-brand-tint-border bg-surface text-text-primary z-50 w-[min(320px,calc(100vw-1rem))] rounded-[14px] border p-4 shadow-[0_14px_34px_rgba(0,63,50,0.16)]"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label={t('prevMonth')}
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
                aria-label={t('nextMonth')}
                className="border-border-subtle hover:bg-surface-subtle flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] border"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="text-text-secondary mb-1 grid grid-cols-7 gap-1 text-center text-xs font-semibold">
              {weekdayLabels.map((wd) => (
                <div key={wd} className="py-1">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDayOffset }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const isSelected =
                  selectedDate !== null &&
                  selectedDate.getFullYear() === viewYear &&
                  selectedDate.getMonth() === viewMonth &&
                  selectedDate.getDate() === day;

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      const next = new Date(viewYear, viewMonth, day);
                      commitDate(next);
                      setDraftText(null);
                      setOpen(false);
                    }}
                    aria-pressed={isSelected}
                    className={cn(
                      'flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] text-sm font-medium tabular-nums transition-colors',
                      isSelected
                        ? 'bg-brand-primary text-on-brand font-bold'
                        : 'hover:bg-brand-tint hover:text-brand-primary',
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
                  commitDate(today);
                  setViewYear(today.getFullYear());
                  setViewMonth(today.getMonth());
                  setDraftText(null);
                  setOpen(false);
                }}
                className="text-brand-primary cursor-pointer text-sm font-semibold hover:underline"
              >
                {t('today')}
              </button>
              <button
                type="button"
                onClick={() => {
                  commitDate(null);
                  setDraftText(null);
                  setOpen(false);
                }}
                className="text-text-secondary hover:text-text-primary cursor-pointer text-sm font-medium hover:underline"
              >
                {t('clear')}
              </button>
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>

      <ErrorMessage id={errorId} message={error} />
      {!error && successText ? <FieldSuccessMessage id={successId} message={successText} /> : null}
    </div>
  );
}
