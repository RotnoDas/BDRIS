'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Baby,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit3,
  FileCheck2,
  FileSearch,
  Hash,
  HeartHandshake,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { AccessibleDateInput } from '@/components/ui/accessible-date-input';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { FormalMount } from '@/components/ui/sovereign-motion';
import { StatusBadge, type StatusBadgeVariant } from '@/components/ui/status-badge';
import { Timeline, type TimelineEntry } from '@/components/ui/timeline';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import {
  lookupVerifiedWorkflowRecord,
  mapLifecycleToStatusChip,
  normalizeApplicationId,
  normalizeIsoDateOnly,
  type DemoLifecycleStatus,
  type TrackApplicationType,
} from '@/lib/demo-workflow-store';
import { setPayHandoff } from '@/lib/ephemeral-handoff';
import { formatDate, formatDigits, formatNumber, normalizeAsciiDigits } from '@/lib/format';

type TrackOutcome =
  | 'ready'
  | 'approved'
  | 'underReview'
  | 'infoRequired'
  | 'resubmitted'
  | 'submitted'
  | 'awaitingFee'
  | 'rejected'
  | 'notFound';

interface TrackLookupResult {
  outcome: TrackOutcome;
  applicationType: TrackApplicationType;
  applicationId: string;
  dobIso: string;
  syncedApplicantName?: string;
  syncedOfficeName?: string;
  syncedFeeBdt?: number;
  syncedLifecycle?: DemoLifecycleStatus;
  syncedReturnReason?: string;
}

interface TrackDemoFixture {
  type: TrackApplicationType;
  id: string;
  dob: string;
  labelKey: 'demoBtnReady' | 'demoBtnReview' | 'demoBtnFee' | 'demoBtnNotFound';
}

const TRACK_DEMO_FIXTURES: readonly TrackDemoFixture[] = [
  {
    type: 'birthNew',
    id: 'BDRIS-2026-BR-10421',
    dob: '2026-11-28',
    labelKey: 'demoBtnReady',
  },
  {
    type: 'birthCorrection',
    id: 'BDRIS-2026-CR-30512',
    dob: '2001-05-14',
    labelKey: 'demoBtnReview',
  },
  {
    type: 'deathNew',
    id: 'BDRIS-2026-DR-20843',
    dob: '1948-03-10',
    labelKey: 'demoBtnFee',
  },
  {
    type: 'birthNew',
    id: 'BDRIS-2026-BR-99991',
    dob: '2001-05-14',
    labelKey: 'demoBtnNotFound',
  },
];

export function TrackApplication() {
  const locale = useLocale() as Locale;
  const t = useTranslations('track');
  const tReg = useTranslations('registrar');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');

  const [applicationType, setApplicationType] = React.useState<TrackApplicationType>('birthNew');
  const [applicationId, setApplicationId] = React.useState('');
  const [dobIso, setDobIso] = React.useState('');
  const [fieldErrors, setFieldErrors] = React.useState<{
    type?: string;
    appId?: string;
    dob?: string;
  }>({});
  const [isTracking, setIsTracking] = React.useState(false);
  const [result, setResult] = React.useState<TrackLookupResult | null>(null);
  const resultRef = React.useRef<HTMLDivElement>(null);
  const timerRef = React.useRef<number | null>(null);
  const lookupSeqRef = React.useRef(0);

  const invalidatePendingLookup = React.useCallback(() => {
    lookupSeqRef.current += 1;
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsTracking(false);
    setResult(null);
  }, []);

  React.useEffect(() => {
    return () => {
      lookupSeqRef.current += 1;
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const typeOptions: readonly {
    value: TrackApplicationType;
    label: string;
    icon: typeof Baby;
  }[] = [
    { value: 'birthNew', label: t('types.birthNew'), icon: Baby },
    { value: 'deathNew', label: t('types.deathNew'), icon: HeartHandshake },
    { value: 'birthCorrection', label: t('types.birthCorrection'), icon: Edit3 },
    { value: 'deathCorrection', label: t('types.deathCorrection'), icon: Edit3 },
    { value: 'reprint', label: t('types.reprint'), icon: Printer },
  ];

  const evaluateLookup = (
    nextType: TrackApplicationType,
    nextId: string,
    nextDob: string,
  ) => {
    const cleanId = normalizeApplicationId(nextId);
    const normDob = normalizeIsoDateOnly(nextDob);
    const errors: { type?: string; appId?: string; dob?: string } = {};

    if (!nextType) errors.type = t('errors.typeRequired');
    if (cleanId.length < 5) errors.appId = t('errors.appIdRequired');
    if (!normDob) errors.dob = t('errors.dobInvalid');

    setFieldErrors(errors);
    if (errors.type || errors.appId || errors.dob || !normDob) {
      invalidatePendingLookup();
      return;
    }

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const seq = ++lookupSeqRef.current;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const finalize = () => {
      if (seq !== lookupSeqRef.current) return;

      const matched = lookupVerifiedWorkflowRecord({
        applicationId: cleanId,
        applicationType: nextType,
        dateIso: normDob,
      });

      if (matched) {
        const mappedOutcome: TrackOutcome =
          matched.status === 'certificateReady' || matched.status === 'collected'
            ? 'ready'
            : matched.status === 'approved'
              ? 'approved'
              : matched.status === 'infoRequired'
                ? 'infoRequired'
                : matched.status === 'resubmitted'
                  ? 'resubmitted'
                  : matched.status === 'rejected'
                    ? 'rejected'
                    : matched.status === 'submitted' && !matched.feePaid && matched.feeBdt > 0
                      ? 'awaitingFee'
                      : matched.status === 'submitted'
                        ? 'submitted'
                        : 'underReview';

        setResult({
          outcome: mappedOutcome,
          applicationType: nextType,
          applicationId: matched.id,
          dobIso: normDob,
          syncedApplicantName:
            locale === 'bn' ? matched.applicantNameBn : matched.applicantNameEn,
          syncedOfficeName: locale === 'bn' ? matched.officeBn : matched.officeEn,
          syncedFeeBdt: matched.feeBdt,
          syncedLifecycle: matched.status,
          syncedReturnReason: matched.returnReason,
        });
      } else {
        setResult({
          outcome: 'notFound',
          applicationType: nextType,
          applicationId: cleanId,
          dobIso: normDob,
        });
      }

      setIsTracking(false);
      window.setTimeout(() => {
        if (seq === lookupSeqRef.current) {
          resultRef.current?.focus();
        }
      }, 30);
    };

    if (prefersReduced) {
      finalize();
    } else {
      setIsTracking(true);
      setResult(null);
      timerRef.current = window.setTimeout(finalize, 220);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    evaluateLookup(applicationType, applicationId, dobIso);
  };

  const fillAndRunDemo = (fixture: TrackDemoFixture) => {
    setApplicationType(fixture.type);
    setApplicationId(fixture.id);
    setDobIso(fixture.dob);
    setFieldErrors({});
    evaluateLookup(fixture.type, fixture.id, fixture.dob);
  };

  const handleReset = () => {
    invalidatePendingLookup();
    setApplicationId('');
    setDobIso('');
    setFieldErrors({});
  };

  const errorSummaryItems: ErrorSummaryItem[] = [
    ...(fieldErrors.type ? [{ fieldId: 'track-type', message: fieldErrors.type }] : []),
    ...(fieldErrors.appId ? [{ fieldId: 'track-app-id', message: fieldErrors.appId }] : []),
    ...(fieldErrors.dob ? [{ fieldId: 'track-dob', message: fieldErrors.dob }] : []),
  ];

  const timelineItems = React.useMemo<TimelineEntry[]>(() => {
    if (!result || result.outcome === 'notFound') return [];

    const d1 = formatDate(new Date(2026, 11, 10), locale);
    const d2 = formatDate(new Date(2026, 11, 12), locale);
    const d3 = formatDate(new Date(2026, 11, 14), locale);
    const d4 = formatDate(new Date(2026, 11, 16), locale);
    const d5 = formatDate(new Date(2026, 11, 17), locale);

    if (result.outcome === 'ready') {
      return [
        {
          id: 'submitted',
          title: t('result.steps.submitted.title'),
          description: t('result.steps.submitted.desc'),
          timestamp: d1,
          state: 'completed',
        },
        {
          id: 'review',
          title: t('result.steps.underReview.title'),
          description: t('result.steps.underReview.desc'),
          timestamp: d2,
          state: 'completed',
        },
        {
          id: 'fee',
          title: t('result.steps.feePaid.title'),
          description: t('result.steps.feePaid.desc'),
          timestamp: d3,
          state: 'completed',
        },
        {
          id: 'approved',
          title: t('result.steps.approved.title'),
          description: t('result.steps.approved.desc'),
          timestamp: d4,
          state: 'completed',
        },
        {
          id: 'ready',
          title: t('result.steps.ready.title'),
          description: t('result.steps.ready.desc'),
          timestamp: d5,
          state: 'completed',
        },
      ];
    }

    if (result.outcome === 'approved') {
      return [
        {
          id: 'submitted',
          title: t('result.steps.submitted.title'),
          description: t('result.steps.submitted.desc'),
          timestamp: d1,
          state: 'completed',
        },
        {
          id: 'review',
          title: t('result.steps.underReview.title'),
          description: t('result.steps.underReview.desc'),
          timestamp: d2,
          state: 'completed',
        },
        {
          id: 'fee',
          title: t('result.steps.feePaid.title'),
          description: t('result.steps.feePaid.desc'),
          timestamp: d3,
          state: 'completed',
        },
        {
          id: 'approved',
          title: t('result.steps.approved.title'),
          description: t('result.steps.approved.desc'),
          timestamp: d4,
          state: 'completed',
        },
        {
          id: 'ready',
          title: t('result.steps.ready.title'),
          description: t('result.steps.ready.desc'),
          state: 'current',
        },
      ];
    }

    if (
      result.outcome === 'underReview' ||
      result.outcome === 'submitted' ||
      result.outcome === 'resubmitted' ||
      result.outcome === 'infoRequired' ||
      result.outcome === 'rejected'
    ) {
      return [
        {
          id: 'submitted',
          title: t('result.steps.submitted.title'),
          description: t('result.steps.submitted.desc'),
          timestamp: d1,
          state: 'completed',
        },
        {
          id: 'review',
          title: t('result.steps.underReview.title'),
          description: result.syncedReturnReason ?? t('result.steps.underReview.desc'),
          timestamp: d2,
          state:
            result.outcome === 'infoRequired' || result.outcome === 'rejected'
              ? 'warning'
              : 'current',
        },
        {
          id: 'fee',
          title: t('result.steps.feePaid.title'),
          description: t('result.steps.feePaid.desc'),
          state: 'pending',
        },
        {
          id: 'approved',
          title: t('result.steps.approved.title'),
          description: t('result.steps.approved.desc'),
          state: 'pending',
        },
        {
          id: 'ready',
          title: t('result.steps.ready.title'),
          description: t('result.steps.ready.desc'),
          state: 'pending',
        },
      ];
    }

    return [
      {
        id: 'submitted',
        title: t('result.steps.submitted.title'),
        description: t('result.steps.submitted.desc'),
        timestamp: d1,
        state: 'completed',
      },
      {
        id: 'review',
        title: t('result.steps.underReview.title'),
        description: t('result.steps.underReview.desc'),
        timestamp: d2,
        state: 'completed',
      },
      {
        id: 'fee',
        title: t('result.steps.feePending.title'),
        description: t('result.steps.feePending.desc'),
        timestamp: d3,
        state: 'warning',
      },
      {
        id: 'approved',
        title: t('result.steps.approved.title'),
        description: t('result.steps.approved.desc'),
        state: 'pending',
      },
      {
        id: 'ready',
        title: t('result.steps.ready.title'),
        description: t('result.steps.ready.desc'),
        state: 'pending',
      },
    ];
  }, [result, locale, t]);

  const statusChipVariant: StatusBadgeVariant = result?.syncedLifecycle
    ? mapLifecycleToStatusChip(result.syncedLifecycle)
    : result?.outcome === 'ready' || result?.outcome === 'approved'
      ? 'approved'
      : result?.outcome === 'underReview' || result?.outcome === 'resubmitted'
        ? 'inReview'
        : result?.outcome === 'infoRequired'
          ? 'escalated'
          : result?.outcome === 'awaitingFee' || result?.outcome === 'submitted'
            ? 'pending'
            : 'rejected';

  const statusChipLabel = result?.syncedLifecycle
    ? tReg(`statuses.${result.syncedLifecycle}`)
    : undefined;

  const outcomeProgressPct =
    result?.outcome === 'ready'
      ? 100
      : result?.outcome === 'approved'
        ? 85
        : result?.outcome === 'awaitingFee'
          ? 55
          : result?.outcome === 'underReview' ||
              result?.outcome === 'resubmitted' ||
              result?.outcome === 'infoRequired'
            ? 40
            : result?.outcome === 'submitted'
              ? 20
              : 0;

  const selectedTypeLabel =
    typeOptions.find((opt) => opt.value === (result?.applicationType ?? applicationType))?.label ??
    '';

  const blueprintSteps = [
    { key: 'submitted', title: t('result.steps.submitted.title'), desc: t('result.steps.submitted.desc') },
    { key: 'underReview', title: t('result.steps.underReview.title'), desc: t('result.steps.underReview.desc') },
    { key: 'feePaid', title: t('result.steps.feePaid.title'), desc: t('result.steps.feePaid.desc') },
    { key: 'approved', title: t('result.steps.approved.title'), desc: t('result.steps.approved.desc') },
    { key: 'ready', title: t('result.steps.ready.title'), desc: t('result.steps.ready.desc') },
  ];

  const isIdReady = normalizeApplicationId(applicationId).length >= 5;
  const isDobReady = Boolean(normalizeIsoDateOnly(dobIso));

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: tNav('track') }]} />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Hero Strip with Extra Bottom Cushion for Overlapping Workspace */}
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

            {/* Compact Live Milestone Strip inside Hero */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              {[
                { icon: FileSearch, label: t('result.steps.submitted.title') },
                { icon: Clock, label: t('result.steps.underReview.title') },
                { icon: FileCheck2, label: t('result.steps.ready.title') },
              ].map(({ icon: PillIcon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C77B]/35 bg-white/10 px-3 py-1.5 text-white/95"
                >
                  <PillIcon className="h-3.5 w-3.5 text-[#E5C77B]" aria-hidden="true" />
                  <span>{label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Elevated Interactive Tracking Workspace */}
      <div className="bdris-container relative z-10 -mt-9 space-y-6">
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Left 5 Cols: Modern Interactive Lookup Console */}
          <div className="no-print space-y-4 lg:col-span-5">
            {errorSummaryItems.length > 0 ? <ErrorSummary items={errorSummaryItems} /> : null}

            <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white">
              <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
              />

              <div className="p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="bg-brand-tint text-brand-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px]">
                      <Search className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="text-text-primary font-serif text-lg font-bold sm:text-xl">
                      {t('formTitle')}
                    </h2>
                  </div>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* Visual Interactive Application Type Selector Chips */}
                  <fieldset id="track-type" className="space-y-2">
                    <legend className="text-text-primary text-[14.5px] font-semibold">
                      {t('typeLabel')}
                      <span className="text-error ml-1 font-bold" aria-hidden="true">
                        *
                      </span>
                    </legend>
                    <div
                      role="radiogroup"
                      aria-label={t('typeLabel')}
                      className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2"
                    >
                      {typeOptions.map(({ value, label, icon: TypeIcon }, idx) => {
                        const active = applicationType === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => {
                              if (applicationType !== value) {
                                invalidatePendingLookup();
                              }
                              setApplicationType(value);
                              if (fieldErrors.type) {
                                setFieldErrors((p) => ({ ...p, type: undefined }));
                              }
                            }}
                            className={cn(
                              'flex min-h-[46px] min-w-0 cursor-pointer items-center gap-2 rounded-[11px] border-[1.5px] px-3 py-2 text-left text-xs leading-snug font-semibold transition-all duration-150 sm:text-[13px]',
                              idx === typeOptions.length - 1 && 'min-[380px]:col-span-2',
                              active
                                ? 'border-brand-primary bg-brand-primary text-on-brand shadow-[0_4px_12px_rgba(0,88,68,0.22)]'
                                : 'border-[#CBE0D8] bg-[#F2F7F5] text-text-primary hover:border-brand-primary hover:bg-surface [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#101916]',
                            )}
                          >
                            <TypeIcon
                              className={cn(
                                'h-4 w-4 shrink-0',
                                active ? 'text-[#F3DFA2]' : 'text-brand-primary',
                              )}
                              aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1 break-words">{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <Input
                    id="track-app-id"
                    name="applicationId"
                    label={t('appIdLabel')}
                    placeholder={t('appIdPlaceholder')}
                    hint={t('appIdHint')}
                    startAddon={<Hash className="h-4 w-4" aria-hidden="true" />}
                    value={formatDigits(applicationId, locale)}
                    onChange={(e) => {
                      invalidatePendingLookup();
                      setApplicationId(normalizeAsciiDigits(e.target.value));
                      if (fieldErrors.appId) setFieldErrors((p) => ({ ...p, appId: undefined }));
                    }}
                    error={fieldErrors.appId}
                    success={isIdReady}
                    required
                    className="font-mono tracking-wide tabular-nums"
                  />

                  <AccessibleDateInput
                    id="track-dob"
                    name="dob"
                    label={t('dobLabel')}
                    value={dobIso}
                    onChange={(next) => {
                      invalidatePendingLookup();
                      setDobIso(next);
                      if (fieldErrors.dob) setFieldErrors((p) => ({ ...p, dob: undefined }));
                    }}
                    error={fieldErrors.dob}
                    required
                  />

                  <div className="flex flex-col gap-2.5 pt-1 min-[420px]:flex-row">
                    <Button
                      type="submit"
                      loading={isTracking}
                      className="min-h-[52px] w-full rounded-[12px] text-base min-[420px]:flex-1"
                    >
                      {!isTracking ? <Search className="h-4.5 w-4.5" aria-hidden="true" /> : null}
                      <span>{isTracking ? tCommon('loading') : t('submitBtn')}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isTracking}
                      onClick={handleReset}
                      className="min-h-[52px] rounded-[12px]"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>{t('resetBtn')}</span>
                    </Button>
                  </div>
                </form>
              </div>

              {/* Integrated Sleek Demo Scenario Dock (No Separate Clunky Box) */}
              <div className="border-border-subtle bg-[#F3F8F6] border-t px-5 py-4 sm:px-6 [html[data-contrast=high]_&]:bg-[#101916]">
                <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-brand-primary [html[data-contrast=high]_&]:text-white">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('demoBoxTitle')}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {TRACK_DEMO_FIXTURES.map((demo) => {
                    const active =
                      result?.applicationId === demo.id &&
                      result?.applicationType === demo.type &&
                      result?.dobIso === demo.dob;
                    return (
                      <button
                        key={demo.id}
                        type="button"
                        disabled={isTracking}
                        onClick={() => fillAndRunDemo(demo)}
                        className={cn(
                          'min-h-[40px] cursor-pointer rounded-[9px] border px-2.5 py-1.5 text-left text-xs font-semibold transition-all duration-150',
                          active
                            ? 'border-brand-primary bg-brand-primary text-on-brand shadow-xs'
                            : 'border-[#C9DED6] bg-surface text-text-primary hover:border-brand-primary hover:bg-brand-tint/40',
                        )}
                      >
                        {t(demo.labelKey)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right 7 Cols: Live Interactive Status Blueprint / Active Tracking Dossier */}
          <div
            ref={resultRef}
            tabIndex={-1}
            aria-live="polite"
            aria-busy={isTracking || undefined}
            className="space-y-5 focus:shadow-none focus:outline-none focus-visible:shadow-none focus-visible:outline-none lg:col-span-7"
          >
            {isTracking ? (
              <FormalMount variant="fade-up" triggerKey="track-loading">
                <div className="border-border-subtle bg-surface rounded-[18px] border p-6 shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)]">
                  <div className="space-y-2 pb-5">
                    <Skeleton variant="text" className="w-1/3" />
                    <Skeleton variant="text" className="h-7 w-1/2" />
                  </div>
                  <div className="space-y-4">
                    <Skeleton className="h-24 w-full rounded-[12px]" />
                    <Skeleton className="h-14 w-full rounded-[10px]" />
                    <Skeleton className="h-14 w-full rounded-[10px]" />
                    <Skeleton className="h-14 w-5/6 rounded-[10px]" />
                  </div>
                </div>
              </FormalMount>
            ) : !result ? (
              <FormalMount variant="fade-up" triggerKey="track-blueprint">
                <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white">
                  {/* Live Form Readiness Header Strip */}
                  <div className="nakshi-pattern border-border-subtle bg-[#EFF7F3] border-b px-5 py-4 sm:px-6 [html[data-contrast=high]_&]:bg-[#101916]">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="bg-brand-primary text-on-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] shadow-xs">
                          <FileSearch className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <h2 className="text-text-primary font-serif text-lg font-bold sm:text-xl">
                            {t('result.timelineHeading')}
                          </h2>
                          <p className="text-text-secondary text-xs sm:text-sm">
                            {t('demoBoxHint')}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Live Input Readiness Indicators */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {[
                        { label: t('typeLabel'), done: Boolean(applicationType) },
                        { label: t('appIdLabel'), done: isIdReady },
                        { label: t('dobLabel'), done: isDobReady },
                      ].map((item) => (
                        <span
                          key={item.label}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors duration-150',
                            item.done
                              ? 'border-success-border bg-success-bg text-success'
                              : 'border-border-subtle bg-surface text-text-secondary',
                          )}
                        >
                          <CheckCircle2
                            className={cn(
                              'h-3.5 w-3.5 shrink-0',
                              item.done ? 'text-success' : 'text-text-muted/60',
                            )}
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Clean 5-Stage Official Journey Preview (Zero Dead Dashed Box!) */}
                  <div className="p-5 sm:p-6">
                    <ol className="relative space-y-3.5">
                      {blueprintSteps.map((step, idx) => (
                        <li
                          key={step.key}
                          className="relative flex items-start gap-3.5 rounded-[12px] border border-[#E0ECE7] bg-[#F7FBF9] p-3.5 transition-colors hover:border-brand-primary/40 [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]"
                        >
                          <span className="border-brand-tint-border bg-surface text-brand-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-serif text-xs font-bold tabular-nums shadow-xs">
                            {formatNumber(idx + 1, locale)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-text-primary text-sm font-bold sm:text-[15px]">
                              {step.title}
                            </p>
                            <p className="text-text-secondary mt-0.5 text-xs leading-relaxed sm:text-sm">
                              {step.desc}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </FormalMount>
            ) : result.outcome === 'notFound' ? (
              <FormalMount variant="fade-up" triggerKey={`track-nf-${result.applicationId}`}>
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
              <FormalMount
                variant="fade-up"
                triggerKey={`track-ok-${result.applicationId}-${result.outcome}`}
                className="space-y-5"
              >
                {result.outcome === 'ready' ? (
                  <Alert
                    variant="success"
                    title={t('result.readyBannerTitle')}
                    description={t('result.readyBannerBody')}
                  />
                ) : result.outcome === 'approved' ? (
                  <Alert
                    variant="success"
                    title={tReg('statuses.approved')}
                    description={tReg('trackSync.approvedDesc')}
                  />
                ) : result.outcome === 'infoRequired' ? (
                  <Alert
                    variant="warning"
                    title={tReg('statuses.infoRequired')}
                    description={result.syncedReturnReason ?? tReg('trackSync.infoRequiredDesc')}
                  />
                ) : result.outcome === 'rejected' ? (
                  <Alert
                    variant="error"
                    title={tReg('statuses.rejected')}
                    description={result.syncedReturnReason ?? tReg('trackSync.rejectedDesc')}
                  />
                ) : result.outcome === 'underReview' ||
                  result.outcome === 'resubmitted' ||
                  result.outcome === 'submitted' ? (
                  <Alert
                    variant="info"
                    title={
                      result.syncedLifecycle
                        ? tReg(`statuses.${result.syncedLifecycle}`)
                        : t('result.reviewBannerTitle')
                    }
                    description={t('result.reviewBannerBody')}
                  />
                ) : (
                  <Alert
                    variant="warning"
                    title={t('result.feeBannerTitle')}
                    description={t('result.feeBannerBody')}
                  />
                )}

                <div className="print-sheet border-brand-tint-border bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white">
                  {/* Sovereign Status Header + Live Progress Bar */}
                  <div className="nakshi-pattern-dark bg-brand-dark px-5 py-4 text-white sm:px-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold tracking-wider text-[#F3DFA2] uppercase">
                          {t('result.summaryTitle')}
                        </p>
                        <p className="mt-0.5 font-mono text-lg font-bold tracking-wide text-white tabular-nums sm:text-xl">
                          {formatDigits(result.applicationId, locale)}
                        </p>
                      </div>
                      <StatusBadge variant={statusChipVariant} label={statusChipLabel} />
                    </div>

                    <div className="mt-3.5 space-y-1">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                        <div
                          className="h-full rounded-full bg-[#E5BE68] transition-all duration-300"
                          style={{ width: `${outcomeProgressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6 p-5 sm:p-6">
                    {/* Crisp 2x2 Official Metadata Tiles */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-[12px] border border-[#DCEAE4] bg-[#F4F9F7] px-3.5 py-2.5 [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]">
                        <p className="text-text-secondary text-xs font-semibold">
                          {t('result.applicantLabel')}
                        </p>
                        <p className="text-text-primary mt-0.5 text-sm font-bold sm:text-base">
                          {result.syncedApplicantName ?? t('result.sampleApplicant')}
                        </p>
                      </div>
                      <div className="rounded-[12px] border border-[#DCEAE4] bg-[#F4F9F7] px-3.5 py-2.5 [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]">
                        <p className="text-text-secondary text-xs font-semibold">
                          {t('result.typeLabel')}
                        </p>
                        <p className="text-text-primary mt-0.5 text-sm font-bold sm:text-base">
                          {selectedTypeLabel}
                        </p>
                      </div>
                      <div className="rounded-[12px] border border-[#DCEAE4] bg-[#F4F9F7] px-3.5 py-2.5 sm:col-span-2 [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]">
                        <p className="text-text-secondary text-xs font-semibold">
                          {t('result.officeLabel')}
                        </p>
                        <p className="text-brand-primary mt-0.5 text-sm font-bold sm:text-base [html[data-contrast=high]_&]:text-white">
                          {result.syncedOfficeName ?? t('result.sampleOffice')}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-text-primary text-base font-bold">
                        {t('result.timelineHeading')}
                      </h3>
                      <Timeline items={timelineItems} />
                    </div>

                    <div className="no-print border-border-subtle flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                      <div className="flex flex-wrap gap-2.5">
                        {result.outcome === 'awaitingFee' ? (
                          <Button asChild size="sm">
                            <Link
                              href="/pay"
                              onClick={() =>
                                setPayHandoff({
                                  appId: result.applicationId,
                                  kind:
                                    result.applicationType === 'deathNew' ||
                                    result.applicationType === 'deathCorrection'
                                      ? 'death'
                                      : 'birth',
                                  fee: result.syncedFeeBdt ?? 25,
                                  mission: false,
                                })
                              }
                            >
                              <CreditCard className="h-4 w-4" aria-hidden="true" />
                              <span>{t('result.payFeeCta')}</span>
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                          </Button>
                        ) : null}
                        <Button variant="outline" size="sm" onClick={() => window.print()}>
                          <Printer className="h-4 w-4" aria-hidden="true" />
                          <span>{t('result.printBtn')}</span>
                        </Button>
                      </div>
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
