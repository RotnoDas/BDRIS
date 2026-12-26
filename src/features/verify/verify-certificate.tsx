'use client';

import * as React from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  Baby,
  CheckCircle2,
  HeartHandshake,
  Lock,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { ACCESSIBLE_CHALLENGES, AccessibleChallenge } from '@/components/ui/accessible-challenge';
import { AccessibleDateInput, parseIsoDate } from '@/components/ui/accessible-date-input';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { Skeleton } from '@/components/ui/skeleton';
import { FormalMount } from '@/components/ui/sovereign-motion';
import { StatusBadge } from '@/components/ui/status-badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDate, formatDigits, normalizeAsciiDigits } from '@/lib/format';

type VerifyTab = 'birth' | 'death';

interface VerificationResult {
  status: 'verified' | 'notFound';
  tab: VerifyTab;
  regNumber: string;
  dateIso: string;
}

export function VerifyCertificate() {
  const searchParams = useSearchParams();
  const locale = useLocale() as Locale;
  const t = useTranslations('verify');
  const tChallenge = useTranslations('components.challenge');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');

  // Read only non-sensitive tab selector from URL; never accept personal numbers or dates via URL params
  const initialTab: VerifyTab = searchParams.get('tab') === 'death' ? 'death' : 'birth';

  const [activeTab, setActiveTab] = React.useState<VerifyTab>(initialTab);
  const [regNumber, setRegNumber] = React.useState('');
  const [dateIso, setDateIso] = React.useState('');
  const [challengeIndex, setChallengeIndex] = React.useState(0);
  const [challengeAnswer, setChallengeAnswer] = React.useState('');
  const [fieldErrors, setFieldErrors] = React.useState<{
    reg?: string;
    date?: string;
    challenge?: string;
  }>({});
  const [isVerifying, setIsVerifying] = React.useState(false);
  const [result, setResult] = React.useState<VerificationResult | null>(null);
  const resultRef = React.useRef<HTMLDivElement>(null);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const activeChallenge =
    ACCESSIBLE_CHALLENGES[challengeIndex % ACCESSIBLE_CHALLENGES.length] ??
    ACCESSIBLE_CHALLENGES[0]!;

  const runVerification = (
    tab: VerifyTab,
    rawReg: string,
    rawDate: string,
    rawAnswer: string,
    expectedAnswer: number,
  ) => {
    const digits = normalizeAsciiDigits(rawReg).replace(/\D/g, '');
    const cleanAnswer = normalizeAsciiDigits(rawAnswer.trim());
    const errors: { reg?: string; date?: string; challenge?: string } = {};

    if (digits.length !== 17) {
      errors.reg = t('errors.regInvalid');
    }
    if (!parseIsoDate(rawDate)) {
      errors.date = t('errors.dateInvalid');
    }
    if (!cleanAnswer) {
      errors.challenge = tChallenge('errorRequired');
    } else if (Number(cleanAnswer) !== expectedAnswer) {
      errors.challenge = tChallenge('errorMismatch');
    }

    setFieldErrors(errors);
    if (errors.reg || errors.date || errors.challenge) {
      setIsVerifying(false);
      setResult(null);
      return;
    }

    if (timerRef.current) window.clearTimeout(timerRef.current);
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const finalize = () => {
      const isVerified = digits.endsWith('1');
      setResult({
        status: isVerified ? 'verified' : 'notFound',
        tab,
        regNumber: digits,
        dateIso: rawDate,
      });
      setIsVerifying(false);
      window.setTimeout(() => {
        resultRef.current?.focus();
      }, 30);
    };

    if (prefersReduced) {
      finalize();
    } else {
      setIsVerifying(true);
      setResult(null);
      timerRef.current = window.setTimeout(finalize, 280);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerification(activeTab, regNumber, dateIso, challengeAnswer, activeChallenge.answer);
  };

  const fillDemo = (verified: boolean) => {
    const sampleReg =
      activeTab === 'birth'
        ? verified
          ? '20012691043201181'
          : '20012691043201185'
        : verified
          ? '20262691088412031'
          : '20262691088412035';
    const sampleDate = activeTab === 'birth' ? '2001-05-14' : '2026-10-08';
    const answerStr = String(activeChallenge.answer);

    setRegNumber(sampleReg);
    setDateIso(sampleDate);
    setChallengeAnswer(answerStr);
    runVerification(activeTab, sampleReg, sampleDate, answerStr, activeChallenge.answer);
  };

  const handleClear = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setIsVerifying(false);
    setRegNumber('');
    setDateIso('');
    setChallengeAnswer('');
    setFieldErrors({});
    setResult(null);
  };

  const errorSummaryItems: ErrorSummaryItem[] = [
    ...(fieldErrors.reg ? [{ fieldId: 'verify-reg-number', message: fieldErrors.reg }] : []),
    ...(fieldErrors.date ? [{ fieldId: 'verify-date', message: fieldErrors.date }] : []),
    ...(fieldErrors.challenge
      ? [{ fieldId: 'verify-challenge', message: fieldErrors.challenge }]
      : []),
  ];

  const groupedRegNumber = React.useMemo(() => {
    if (!result) return '';
    const r = result.regNumber;
    const grouped = `${r.slice(0, 4)} ${r.slice(4, 8)} ${r.slice(8, 12)} ${r.slice(12, 17)}`;
    return formatDigits(grouped, locale);
  }, [result, locale]);

  const parsedResultDate = React.useMemo(() => {
    if (!result) return '';
    const d = parseIsoDate(result.dateIso);
    return d ? formatDate(d, locale) : formatDigits(result.dateIso, locale);
  }, [result, locale]);

  const sampleKey = result?.tab === 'death' ? 'sampleDeath' : 'sampleBirth';

  // Live reactive checklist status while filling form
  const isRegComplete = normalizeAsciiDigits(regNumber).replace(/\D/g, '').length === 17;
  const isDateComplete = Boolean(parseIsoDate(dateIso));
  const isChallengeComplete =
    challengeAnswer.trim().length > 0 && Number(normalizeAsciiDigits(challengeAnswer)) === activeChallenge.answer;
  const liveGroupedPreview = React.useMemo(() => {
    const clean = normalizeAsciiDigits(regNumber).replace(/\D/g, '').padEnd(17, '•');
    return formatDigits(
      `${clean.slice(0, 4)} ${clean.slice(4, 8)} ${clean.slice(8, 12)} ${clean.slice(12, 17)}`,
      locale,
    );
  }, [regNumber, locale]);

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: tNav('verify') }]} />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Verification Header with Overlapping Console Space */}
      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/65 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container pt-7 pb-14 md:pt-9 md:pb-16">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
                <span aria-hidden="true" className="bg-accent-red h-2 w-2 shrink-0 rounded-full" />
                <span>{tCommon('conceptNote')}</span>
              </div>
              <h1 className="heading-display text-white">{t('pageTitle')}</h1>
              <p className="max-w-[62ch] text-sm leading-relaxed text-white/88 sm:text-base">
                {t('pageLead')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C77B]/40 bg-white/10 px-3 py-1.5 text-white/95">
                <ShieldCheck className="h-3.5 w-3.5 text-[#E5C77B]" aria-hidden="true" />
                <span>{t('tabBirth')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C77B]/40 bg-white/10 px-3 py-1.5 text-white/95">
                <Lock className="h-3.5 w-3.5 text-[#E5C77B]" aria-hidden="true" />
                <span>{t('tabDeath')}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Sovereign Verification Console */}
      <div className="bdris-container relative z-10 -mt-9 space-y-6">
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Left 6 Cols: Interactive Verification Form Console */}
          <div className="no-print space-y-4 lg:col-span-6">
            {errorSummaryItems.length > 0 ? <ErrorSummary items={errorSummaryItems} /> : null}

            <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white">
              <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
              />

              <div className="p-5 sm:p-6">
                <Tabs
                  value={activeTab}
                  onValueChange={(val) => {
                    const next = val === 'death' ? 'death' : 'birth';
                    setActiveTab(next);
                    setIsVerifying(false);
                    setResult(null);
                    setFieldErrors({});
                  }}
                >
                  <TabsList variant="underline" className="w-full">
                    <TabsTrigger value="birth" variant="underline" className="flex-1">
                      <Baby className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t('tabBirth')}</span>
                    </TabsTrigger>
                    <TabsTrigger value="death" variant="underline" className="flex-1">
                      <HeartHandshake className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t('tabDeath')}</span>
                    </TabsTrigger>
                  </TabsList>

                  {(['birth', 'death'] as const).map((tabKey) => (
                    <TabsContent key={tabKey} value={tabKey} className="pt-5">
                      <form onSubmit={handleSubmit} noValidate className="space-y-5">
                        <SegmentedNumberInput
                          id="verify-reg-number"
                          mode="ubrn"
                          label={tabKey === 'birth' ? t('brnLabel') : t('drnLabel')}
                          hint={t('regNumberHint')}
                          value={regNumber}
                          onChange={(next) => {
                            setRegNumber(next);
                            if (fieldErrors.reg) {
                              setFieldErrors((p) => ({ ...p, reg: undefined }));
                            }
                          }}
                          error={fieldErrors.reg}
                          required
                        />

                        <AccessibleDateInput
                          id="verify-date"
                          name="verifyDate"
                          label={tabKey === 'birth' ? t('dobLabel') : t('dodLabel')}
                          value={dateIso}
                          onChange={(next) => {
                            setDateIso(next);
                            if (fieldErrors.date) {
                              setFieldErrors((p) => ({ ...p, date: undefined }));
                            }
                          }}
                          error={fieldErrors.date}
                          required
                        />

                        <AccessibleChallenge
                          id="verify-challenge"
                          challengeIndex={challengeIndex}
                          onRefresh={() => {
                            setChallengeIndex((idx) => (idx + 1) % ACCESSIBLE_CHALLENGES.length);
                            setChallengeAnswer('');
                            setFieldErrors((p) => ({ ...p, challenge: undefined }));
                          }}
                          value={challengeAnswer}
                          onChange={(next) => {
                            setChallengeAnswer(next);
                            if (fieldErrors.challenge) {
                              setFieldErrors((p) => ({ ...p, challenge: undefined }));
                            }
                          }}
                          error={fieldErrors.challenge}
                        />

                        <div className="flex flex-col gap-2.5 pt-1 min-[420px]:flex-row">
                          <Button
                            type="submit"
                            loading={isVerifying}
                            className="min-h-[52px] w-full rounded-[12px] text-base min-[420px]:flex-1"
                          >
                            {!isVerifying ? (
                              <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
                            ) : null}
                            <span>{isVerifying ? tCommon('loading') : t('submitBtn')}</span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            disabled={isVerifying}
                            onClick={handleClear}
                            className="min-h-[52px] w-full rounded-[12px] min-[420px]:w-auto"
                          >
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                            <span>{t('clearBtn')}</span>
                          </Button>
                        </div>
                      </form>
                    </TabsContent>
                  ))}
                </Tabs>
              </div>

              {/* Integrated Quick Demo Verification Strip */}
              <div className="border-border-subtle bg-[#F3F8F6] border-t px-5 py-4 sm:px-6 [html[data-contrast=high]_&]:bg-[#101916]">
                <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-brand-primary [html[data-contrast=high]_&]:text-white">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('demoBoxTitle')}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={() => fillDemo(true)}
                    className={cn(
                      'min-h-[40px] cursor-pointer rounded-[9px] border px-3 py-1.5 text-xs font-semibold transition-all duration-150',
                      result?.status === 'verified'
                        ? 'border-brand-primary bg-brand-primary text-on-brand shadow-xs'
                        : 'border-[#C9DED6] bg-surface text-text-primary hover:border-brand-primary hover:bg-brand-tint/40',
                    )}
                  >
                    {t('demoFillVerified')}
                  </button>
                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={() => fillDemo(false)}
                    className={cn(
                      'min-h-[40px] cursor-pointer rounded-[9px] border px-3 py-1.5 text-xs font-semibold transition-all duration-150',
                      result?.status === 'notFound'
                        ? 'border-brand-primary bg-brand-primary text-on-brand shadow-xs'
                        : 'border-[#C9DED6] bg-surface text-text-primary hover:border-brand-primary hover:bg-brand-tint/40',
                    )}
                  >
                    {t('demoFillNotFound')}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right 6 Cols: Live Interactive Certificate Preview / Authentic Sovereign Verified Dossier */}
          <div
            ref={resultRef}
            tabIndex={-1}
            aria-live="polite"
            aria-busy={isVerifying || undefined}
            className="space-y-5 focus:shadow-none focus:outline-none focus-visible:shadow-none focus-visible:outline-none lg:col-span-6"
          >
            {isVerifying ? (
              <FormalMount variant="fade-up" triggerKey="verify-loading">
                <div className="border-border-subtle bg-surface rounded-[18px] border p-6 shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)]">
                  <div className="space-y-2 pb-5">
                    <Skeleton variant="text" className="w-1/3" />
                    <Skeleton variant="text" className="h-7 w-2/3" />
                  </div>
                  <div className="space-y-4">
                    <Skeleton className="h-16 w-full rounded-[12px]" />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Skeleton className="h-14 w-full rounded-[10px]" />
                      <Skeleton className="h-14 w-full rounded-[10px]" />
                      <Skeleton className="h-14 w-full rounded-[10px]" />
                      <Skeleton className="h-14 w-full rounded-[10px]" />
                    </div>
                  </div>
                </div>
              </FormalMount>
            ) : !result ? (
              <FormalMount variant="fade-up" triggerKey="verify-live-blueprint">
                <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white">
                  {/* Miniature Sovereign Certificate Blueprint Header */}
                  <div className="nakshi-pattern-dark bg-brand-dark px-5 py-5 text-white sm:px-6">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E5C77B]/60 bg-white p-1 shadow-xs">
                        <Image
                          src="/brand/bdris-logo.png"
                          alt=""
                          aria-hidden="true"
                          width={44}
                          height={44}
                          className="h-full w-full object-contain"
                        />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-serif text-lg leading-snug font-bold text-white sm:text-xl">
                          {t('result.emptyHeading')}
                        </h2>
                        <p className="mt-0.5 text-xs text-white/80 sm:text-sm">
                          {activeTab === 'birth' ? t('tabBirth') : t('tabDeath')}
                        </p>
                      </div>
                    </div>

                    {/* Live Reactive 17-Digit Certificate Preview Strip */}
                    <div className="mt-4 rounded-[12px] border border-white/15 bg-black/20 px-4 py-3">
                      <p className="text-[11px] font-semibold tracking-wider text-[#F3DFA2] uppercase">
                        {t('result.fields.regNumber')}
                      </p>
                      <p className="mt-0.5 font-mono text-base font-bold tracking-widest text-white tabular-nums sm:text-lg">
                        {liveGroupedPreview}
                      </p>
                    </div>
                  </div>

                  {/* Live 3-Point Verification Readiness Tracker */}
                  <div className="space-y-4 p-5 sm:p-6">
                    <div className="space-y-2.5">
                      {[
                        {
                          label: activeTab === 'birth' ? t('brnLabel') : t('drnLabel'),
                          done: isRegComplete,
                        },
                        {
                          label: activeTab === 'birth' ? t('dobLabel') : t('dodLabel'),
                          done: isDateComplete,
                        },
                        {
                          label: tChallenge('label'),
                          done: isChallengeComplete,
                        },
                      ].map((step) => (
                        <div
                          key={step.label}
                          className={cn(
                            'flex items-center justify-between gap-3 rounded-[12px] border px-3.5 py-3 transition-colors duration-150',
                            step.done
                              ? 'border-success-border bg-success-bg/45'
                              : 'border-[#DCEAE4] bg-[#F6FAF8] [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]',
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <CheckCircle2
                              className={cn(
                                'h-4.5 w-4.5 shrink-0 transition-colors',
                                step.done ? 'text-success' : 'text-text-muted/55',
                              )}
                              aria-hidden="true"
                            />
                            <span
                              className={cn(
                                'text-sm font-semibold',
                                step.done ? 'text-brand-dark [html[data-contrast=high]_&]:text-white' : 'text-text-secondary',
                              )}
                            >
                              {step.label}
                            </span>
                          </div>
                          <span
                            className={cn(
                              'h-2 w-2 shrink-0 rounded-full',
                              step.done ? 'bg-success' : 'bg-border-strong/50',
                            )}
                            aria-hidden="true"
                          />
                        </div>
                      ))}
                    </div>

                    <p className="text-text-secondary text-xs leading-relaxed sm:text-sm">
                      {t('demoBoxHint')}
                    </p>
                  </div>
                </div>
              </FormalMount>
            ) : result.status === 'notFound' ? (
              <FormalMount variant="fade-up" triggerKey={`verify-nf-${result.regNumber}`}>
                <div className="border-error/60 bg-surface rounded-[18px] border p-6 shadow-[0_12px_36px_-10px_rgba(180,35,24,0.1)]">
                  <Alert
                    variant="error"
                    title={t('result.notFoundTitle')}
                    description={t('result.notFoundBody')}
                  />
                  <ul className="text-text-secondary mt-5 list-disc space-y-2 pl-5 text-sm sm:text-base">
                    <li>{t('result.notFoundTip1')}</li>
                    <li>{t('result.notFoundTip2')}</li>
                    <li>{t('result.notFoundTip3')}</li>
                  </ul>
                </div>
              </FormalMount>
            ) : (
              <FormalMount variant="fade-up" triggerKey={`verify-ok-${result.regNumber}`}>
                <div className="print-sheet border-success-border bg-surface overflow-hidden rounded-[18px] border-2 shadow-[0_14px_38px_-10px_rgba(0,88,68,0.18)] [html[data-contrast=high]_&]:border-white">
                  {/* Authentic Sovereign Verified Certificate Header */}
                  <div className="nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#E5BE68]/75 px-5 py-4 text-white sm:px-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E5C77B]/70 bg-white p-0.5 shadow-xs">
                          <Image
                            src="/brand/bdris-logo.png"
                            alt=""
                            aria-hidden="true"
                            width={48}
                            height={48}
                            className="h-full w-full object-contain"
                          />
                        </span>
                        <div>
                          <h2 className="font-serif text-lg leading-snug font-bold text-white sm:text-xl">
                            {result.tab === 'birth'
                              ? t('result.verifiedHeadingBirth')
                              : t('result.verifiedHeadingDeath')}
                          </h2>
                          <p className="text-xs text-white/80 sm:text-sm">
                            {t('result.verifiedSubtitle')}
                          </p>
                        </div>
                      </div>
                      <StatusBadge variant="verified" className="shrink-0" />
                    </div>
                  </div>

                  <div className="space-y-5 p-5 sm:p-6">
                    {/* Prominent Grouped Registration Number Strip */}
                    <div className="border-brand-tint-border bg-[#EDF7F2] rounded-[12px] border px-4 py-3 [html[data-contrast=high]_&]:bg-[#101916]">
                      <p className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                        {t('result.fields.regNumber')}
                      </p>
                      <p className="text-brand-dark mt-0.5 font-mono text-xl font-bold tracking-wider tabular-nums [html[data-contrast=high]_&]:text-white">
                        {groupedRegNumber}
                      </p>
                    </div>

                    {/* Structured Bilingual Identity Tiles */}
                    <div className="grid gap-3 text-sm sm:grid-cols-2">
                      {[
                        { label: t('result.fields.nameBn'), val: t(`result.${sampleKey}.nameBn`), bold: true },
                        { label: t('result.fields.nameEn'), val: t(`result.${sampleKey}.nameEn`), bold: true },
                        {
                          label: result.tab === 'birth' ? t('result.fields.dob') : t('result.fields.dod'),
                          val: parsedResultDate,
                          mono: true,
                        },
                        { label: t('result.fields.gender'), val: t(`result.${sampleKey}.gender`) },
                        { label: t('result.fields.fatherBn'), val: t(`result.${sampleKey}.fatherBn`) },
                        { label: t('result.fields.fatherEn'), val: t(`result.${sampleKey}.fatherEn`) },
                        { label: t('result.fields.motherBn'), val: t(`result.${sampleKey}.motherBn`) },
                        { label: t('result.fields.motherEn'), val: t(`result.${sampleKey}.motherEn`) },
                        {
                          label: t('result.fields.regDate'),
                          val: formatDate(new Date(2026, 9, 20), locale),
                          mono: true,
                        },
                        { label: t('result.fields.nationality'), val: t(`result.${sampleKey}.nationality`) },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="rounded-[10px] border border-[#E2EEE9] bg-[#F7FBF9] px-3 py-2 [html[data-contrast=high]_&]:border-white/25 [html[data-contrast=high]_&]:bg-[#101916]"
                        >
                          <p className="text-text-secondary text-[11.5px] font-semibold">
                            {row.label}
                          </p>
                          <p
                            className={cn(
                              'text-text-primary mt-0.5',
                              row.bold ? 'text-[15px] font-bold' : 'font-medium',
                              row.mono && 'tabular-nums',
                            )}
                          >
                            {row.val}
                          </p>
                        </div>
                      ))}

                      <div className="rounded-[10px] border border-[#E2EEE9] bg-[#F7FBF9] px-3 py-2 sm:col-span-2 [html[data-contrast=high]_&]:border-white/25 [html[data-contrast=high]_&]:bg-[#101916]">
                        <p className="text-text-secondary text-[11.5px] font-semibold">
                          {result.tab === 'birth'
                            ? t('result.fields.placeBirth')
                            : t('result.fields.placeDeath')}
                        </p>
                        <p className="text-text-primary mt-0.5 font-medium">
                          {t(`result.${sampleKey}.place`)}
                        </p>
                      </div>

                      <div className="rounded-[10px] border border-brand-tint-border bg-brand-tint/45 px-3 py-2 sm:col-span-2 [html[data-contrast=high]_&]:border-white/40 [html[data-contrast=high]_&]:bg-[#101916]">
                        <p className="text-text-secondary text-[11.5px] font-semibold">
                          {t('result.fields.office')}
                        </p>
                        <p className="text-brand-primary mt-0.5 font-bold [html[data-contrast=high]_&]:text-white">
                          {t(`result.${sampleKey}.office`)}
                        </p>
                      </div>
                    </div>

                    <div className="no-print border-border-subtle flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                      <Button variant="outline" size="sm" onClick={() => window.print()}>
                        <Printer className="h-4 w-4" aria-hidden="true" />
                        <span>{t('result.printBtn')}</span>
                      </Button>
                      <span className="text-text-secondary text-xs font-medium">
                        {tCommon('conceptNote')}
                      </span>
                    </div>
                  </div>
                </div>
              </FormalMount>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
