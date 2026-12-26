'use client';

import * as React from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, ShieldCheck, Volume2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDigits, formatNumber, normalizeAsciiDigits } from '@/lib/format';

export interface ChallengeSpec {
  id: number;
  a: number;
  b: number;
  answer: number;
}

export const ACCESSIBLE_CHALLENGES: readonly ChallengeSpec[] = [
  { id: 0, a: 7, b: 4, answer: 11 },
  { id: 1, a: 8, b: 5, answer: 13 },
  { id: 2, a: 6, b: 3, answer: 9 },
  { id: 3, a: 9, b: 6, answer: 15 },
  { id: 4, a: 5, b: 7, answer: 12 },
] as const;

export interface AccessibleChallengeProps {
  id?: string;
  challengeIndex: number;
  onRefresh: () => void;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  className?: string;
}

/**
 * WCAG 2.2 AA accessible plain-text human verification challenge replacing distorted bitmap CAPTCHAs.
 * Supports screen readers, audio speech readout, refresh, and both Bangla and English digits.
 */
export function AccessibleChallenge({
  id,
  challengeIndex,
  onRefresh,
  value,
  onChange,
  error,
  className,
}: AccessibleChallengeProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ');

  const locale = useLocale() as Locale;
  const t = useTranslations('components.challenge');
  const tCommon = useTranslations('common');

  const spec =
    ACCESSIBLE_CHALLENGES[challengeIndex % ACCESSIBLE_CHALLENGES.length] ??
    ACCESSIBLE_CHALLENGES[0]!;

  const promptText = t('questionPrompt', {
    a: formatNumber(spec.a, locale),
    b: formatNumber(spec.b, locale),
  });

  const handleListen = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(promptText);
      utterance.lang = locale === 'bn' ? 'bn-BD' : 'en-GB';
      window.speechSynthesis.speak(utterance);
    } catch {
      // Gracefully ignore speech errors in unsupported browsers
    }
  };

  const isSolved = !error && value.trim().length > 0 && Number(value) === spec.answer;

  return (
    <div
      className={cn(
        'group/field border-border-subtle bg-canvas/80 overflow-hidden rounded-[12px] border shadow-[var(--shadow-xs)] transition-colors duration-150',
        error ? 'border-error/70' : isSolved ? 'border-success/75' : 'focus-within:border-brand-primary/70',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          'h-[2.5px] w-full transition-colors duration-150',
          error ? 'bg-error' : isSolved ? 'bg-success' : 'bg-brand-primary/70',
        )}
      />

      <div className="p-3.5 sm:p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="bg-brand-tint text-brand-primary flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <label
              htmlFor={inputId}
              className="text-text-primary group-focus-within/field:text-brand-primary text-[15px] font-semibold transition-colors sm:text-base [html[data-contrast=high]_&]:group-focus-within/field:text-white"
            >
              <span>{t('label')}</span>
              <span className="text-error ml-1 text-sm font-bold" aria-hidden="true">
                *
              </span>
              <span className="sr-only"> ({tCommon('required')})</span>
            </label>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleListen}
              className="border-border-subtle bg-surface text-text-primary hover:border-brand-primary hover:bg-brand-tint/40 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-[8px] border px-2.5 text-xs font-semibold transition-colors"
            >
              <Volume2 className="text-brand-primary h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('listen')}</span>
            </button>
            <button
              type="button"
              onClick={onRefresh}
              className="border-border-subtle bg-surface text-text-primary hover:border-brand-primary hover:bg-brand-tint/40 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-[8px] border px-2.5 text-xs font-semibold transition-colors"
            >
              <RefreshCw className="text-brand-primary h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('newQuestion')}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <p
            id={hintId}
            aria-live="polite"
            className="border-brand-tint-border bg-brand-tint/85 text-brand-primary flex min-h-[48px] flex-1 items-center rounded-[10px] border px-3.5 py-2 text-base font-bold [html[data-contrast=high]_&]:text-white"
          >
            {promptText}
          </p>

          <div className="relative flex w-full items-center sm:w-44 sm:shrink-0">
            <input
              id={inputId}
              name={inputId}
              type="text"
              inputMode="numeric"
              required
              value={formatDigits(value, locale)}
              onChange={(e) => {
                const ascii = normalizeAsciiDigits(e.target.value).replace(/\D/g, '').slice(0, 4);
                onChange(ascii);
              }}
              placeholder={t('placeholder')}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              className={cn(
                'bg-surface text-text-primary placeholder:text-text-muted/80 min-h-[48px] w-full rounded-[10px] border-[1.5px] py-2.5 pl-4 font-mono text-base font-bold tabular-nums shadow-[inset_0_1px_2px_rgba(23,43,36,0.04)] transition-[border-color,box-shadow,background-color] duration-150 placeholder:font-sans placeholder:font-normal',
                isSolved ? 'border-success bg-success-bg/25 pr-10' : 'pr-4',
                error
                  ? 'border-error bg-error-bg/35'
                  : !isSolved && 'border-border-strong/85 hover:border-brand-primary/80',
              )}
            />
            {isSolved ? (
              <span
                className="bdris-check-pop text-success pointer-events-none absolute right-3 flex items-center"
                aria-hidden="true"
              >
                <CheckCircle2 className="h-4.5 w-4.5" />
              </span>
            ) : null}
          </div>
        </div>

        {error ? (
          <p
            id={errorId}
            role="alert"
            className="bdris-field-msg text-error mt-2 flex items-start gap-1.5 text-sm font-medium"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
