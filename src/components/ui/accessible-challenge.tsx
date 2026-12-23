'use client';

import * as React from 'react';
import { AlertCircle, RefreshCw, ShieldCheck, Volume2 } from 'lucide-react';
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

  return (
    <div
      className={cn(
        'border-border-subtle bg-canvas rounded-[var(--radius-md)] border p-4',
        className,
      )}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-brand-primary h-4 w-4" aria-hidden="true" />
          <label htmlFor={inputId} className="text-text-primary text-base font-semibold">
            <span>{t('label')}</span>
            <span className="text-error ml-1 text-sm font-semibold" aria-hidden="true">
              *
            </span>
            <span className="sr-only"> ({tCommon('required')})</span>
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleListen}
            className="border-border-subtle bg-surface text-text-primary hover:border-brand-primary inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-3 text-xs font-semibold transition-colors"
          >
            <Volume2 className="text-brand-primary h-4 w-4" aria-hidden="true" />
            <span>{t('listen')}</span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            className="border-border-subtle bg-surface text-text-primary hover:border-brand-primary inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-3 text-xs font-semibold transition-colors"
          >
            <RefreshCw className="text-brand-primary h-4 w-4" aria-hidden="true" />
            <span>{t('newQuestion')}</span>
          </button>
        </div>
      </div>

      <p
        id={hintId}
        aria-live="polite"
        className="border-brand-tint-border bg-brand-tint text-brand-primary mb-3 rounded-[var(--radius-sm)] border px-3.5 py-2.5 text-base font-semibold [html[data-contrast=high]_&]:text-white"
      >
        {promptText}
      </p>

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
          'bg-surface text-text-primary placeholder:text-text-muted min-h-[48px] w-full max-w-xs rounded-[var(--radius-sm)] border-[1.5px] px-4 py-2.5 font-mono text-base font-semibold tabular-nums placeholder:font-sans placeholder:font-normal',
          error ? 'border-error bg-error-bg/40' : 'border-border-strong hover:border-brand-primary',
        )}
      />

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-error mt-2 flex items-start gap-1.5 text-sm font-medium"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
