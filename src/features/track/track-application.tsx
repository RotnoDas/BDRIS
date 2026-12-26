'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, CreditCard, FileSearch, Printer, RotateCcw, Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { AccessibleDateInput, parseIsoDate } from '@/components/ui/accessible-date-input';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { FormalMount } from '@/components/ui/sovereign-motion';
import { StatusBadge, type StatusBadgeVariant } from '@/components/ui/status-badge';
import { Timeline, type TimelineEntry } from '@/components/ui/timeline';
import type { Locale } from '@/i18n/config';
import { setPayHandoff } from '@/lib/ephemeral-handoff';
import { formatDate, formatDigits, normalizeAsciiDigits } from '@/lib/format';

type TrackOutcome = 'ready' | 'underReview' | 'awaitingFee' | 'notFound';

interface TrackLookupResult {
  outcome: TrackOutcome;
  applicationType: string;
  applicationId: string;
  dobIso: string;
}

export function TrackApplication() {
  const locale = useLocale() as Locale;
  const t = useTranslations('track');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');

  const [applicationType, setApplicationType] = React.useState('birthNew');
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

  React.useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const typeOptions = [
    { value: 'birthNew', label: t('types.birthNew') },
    { value: 'deathNew', label: t('types.deathNew') },
    { value: 'birthCorrection', label: t('types.birthCorrection') },
    { value: 'deathCorrection', label: t('types.deathCorrection') },
    { value: 'reprint', label: t('types.reprint') },
  ];

  const evaluateLookup = (nextType: string, nextId: string, nextDob: string) => {
    const cleanId = normalizeAsciiDigits(nextId.trim());
    const errors: { type?: string; appId?: string; dob?: string } = {};

    if (!nextType) errors.type = t('errors.typeRequired');
    if (cleanId.length < 5) errors.appId = t('errors.appIdRequired');
    if (!parseIsoDate(nextDob)) errors.dob = t('errors.dobInvalid');

    setFieldErrors(errors);
    if (errors.type || errors.appId || errors.dob) {
      setIsTracking(false);
      setResult(null);
      return;
    }

    if (timerRef.current) window.clearTimeout(timerRef.current);
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const finalize = () => {
      const lastChar = cleanId.slice(-1);
      let outcome: TrackOutcome = 'notFound';
      if (lastChar === '1') outcome = 'ready';
      else if (lastChar === '2') outcome = 'underReview';
      else if (lastChar === '3') outcome = 'awaitingFee';

      setResult({
        outcome,
        applicationType: nextType,
        applicationId: cleanId,
        dobIso: nextDob,
      });
      setIsTracking(false);
      window.setTimeout(() => {
        resultRef.current?.focus();
      }, 30);
    };

    if (prefersReduced) {
      finalize();
    } else {
      setIsTracking(true);
      setResult(null);
      timerRef.current = window.setTimeout(finalize, 260);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    evaluateLookup(applicationType, applicationId, dobIso);
  };

  const fillAndRunDemo = (sampleId: string) => {
    const sampleDob = '2001-05-14';
    setApplicationId(sampleId);
    setDobIso(sampleDob);
    evaluateLookup(applicationType, sampleId, sampleDob);
  };

  const handleReset = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setIsTracking(false);
    setApplicationId('');
    setDobIso('');
    setFieldErrors({});
    setResult(null);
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

    if (result.outcome === 'underReview') {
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
          state: 'current',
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

  const statusChipVariant: StatusBadgeVariant =
    result?.outcome === 'ready'
      ? 'approved'
      : result?.outcome === 'underReview'
        ? 'inReview'
        : result?.outcome === 'awaitingFee'
          ? 'pending'
          : 'rejected';

  const selectedTypeLabel =
    typeOptions.find((opt) => opt.value === (result?.applicationType ?? applicationType))?.label ??
    '';

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: tNav('track') }]} />
        </div>
      </div>

      {/* Sovereign Service Header */}
      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-4 border-[#B8892B]/55 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container py-8 md:py-10">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-[6px] border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
              <span aria-hidden="true" className="bg-accent-red h-2 w-2 shrink-0 rounded-full" />
              <span>{tCommon('conceptNote')}</span>
            </div>
            <h1 className="heading-display text-white">{t('pageTitle')}</h1>
            <p className="max-w-[65ch] text-base leading-relaxed text-white/90">{t('pageLead')}</p>
          </div>
        </div>
      </section>

      <div className="bdris-container mt-8 space-y-8">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left 5 cols: Lookup Form */}
          <div className="no-print space-y-6 lg:col-span-5">
            {errorSummaryItems.length > 0 ? <ErrorSummary items={errorSummaryItems} /> : null}

            <Card accentTop variant="elevated">
              <CardHeader>
                <CardTitle as="h2">{t('formTitle')}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <Select
                    id="track-type"
                    name="applicationType"
                    label={t('typeLabel')}
                    options={typeOptions}
                    value={applicationType}
                    onValueChange={(val) => {
                      setApplicationType(val);
                      if (fieldErrors.type) setFieldErrors((p) => ({ ...p, type: undefined }));
                    }}
                    error={fieldErrors.type}
                    required
                  />

                  <Input
                    id="track-app-id"
                    name="applicationId"
                    label={t('appIdLabel')}
                    placeholder={t('appIdPlaceholder')}
                    hint={t('appIdHint')}
                    value={formatDigits(applicationId, locale)}
                    onChange={(e) => {
                      setApplicationId(normalizeAsciiDigits(e.target.value));
                      if (fieldErrors.appId) setFieldErrors((p) => ({ ...p, appId: undefined }));
                    }}
                    error={fieldErrors.appId}
                    required
                    className="font-mono tabular-nums"
                  />

                  <AccessibleDateInput
                    id="track-dob"
                    name="dob"
                    label={t('dobLabel')}
                    value={dobIso}
                    onChange={(next) => {
                      setDobIso(next);
                      if (fieldErrors.dob) setFieldErrors((p) => ({ ...p, dob: undefined }));
                    }}
                    error={fieldErrors.dob}
                    required
                  />

                  <div className="flex flex-wrap gap-3 pt-1">
                    <Button type="submit" loading={isTracking} className="flex-1">
                      {!isTracking ? <Search className="h-4 w-4" aria-hidden="true" /> : null}
                      <span>{isTracking ? tCommon('loading') : t('submitBtn')}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isTracking}
                      onClick={handleReset}
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>{t('resetBtn')}</span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Demo Rule Testing Shortcuts */}
            <Card variant="tinted">
              <CardHeader className="pb-2">
                <CardTitle as="h2" className="text-base">
                  {t('demoBoxTitle')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-text-secondary text-sm">{t('demoBoxHint')}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button
                    size="sm"
                    variant={result?.outcome === 'ready' ? 'primary' : 'outline'}
                    disabled={isTracking}
                    onClick={() => fillAndRunDemo('BDRIS-2026-10421')}
                  >
                    {t('demoBtnReady')}
                  </Button>
                  <Button
                    size="sm"
                    variant={result?.outcome === 'underReview' ? 'primary' : 'outline'}
                    disabled={isTracking}
                    onClick={() => fillAndRunDemo('BDRIS-2026-10422')}
                  >
                    {t('demoBtnReview')}
                  </Button>
                  <Button
                    size="sm"
                    variant={result?.outcome === 'awaitingFee' ? 'primary' : 'outline'}
                    disabled={isTracking}
                    onClick={() => fillAndRunDemo('BDRIS-2026-10423')}
                  >
                    {t('demoBtnFee')}
                  </Button>
                  <Button
                    size="sm"
                    variant={result?.outcome === 'notFound' ? 'primary' : 'outline'}
                    disabled={isTracking}
                    onClick={() => fillAndRunDemo('BDRIS-2026-10429')}
                  >
                    {t('demoBtnNotFound')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right 7 cols: Status Result & Timeline */}
          <div
            ref={resultRef}
            tabIndex={-1}
            aria-live="polite"
            aria-busy={isTracking || undefined}
            className="space-y-6 rounded-[var(--radius-lg)] focus:shadow-none focus:outline-none focus-visible:shadow-none focus-visible:outline-none lg:col-span-7"
          >
            {isTracking ? (
              <FormalMount variant="fade-up" triggerKey="track-loading">
                <Card accentTop>
                  <CardHeader className="space-y-2">
                    <Skeleton variant="text" className="w-1/3" />
                    <Skeleton variant="text" className="h-6 w-1/2" />
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <Skeleton className="h-24 w-full" />
                    <div className="space-y-3">
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-5/6" />
                    </div>
                  </CardContent>
                </Card>
              </FormalMount>
            ) : !result ? (
              <FormalMount variant="fade-up" triggerKey="track-empty">
                <Card className="bg-surface border-dashed">
                  <CardContent className="space-y-3 p-8">
                    <div className="bg-brand-tint text-brand-primary flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)]">
                      <FileSearch className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h2 className="text-text-primary font-serif text-xl font-bold">
                      {t('result.timelineHeading')}
                    </h2>
                    <p className="text-text-secondary max-w-[60ch] text-sm sm:text-base">
                      {t('demoBoxHint')}
                    </p>
                  </CardContent>
                </Card>
              </FormalMount>
            ) : result.outcome === 'notFound' ? (
              <FormalMount variant="fade-up" triggerKey={`track-nf-${result.applicationId}`}>
                <Card className="border-error/60">
                  <CardContent className="space-y-5 p-6">
                    <Alert
                      variant="error"
                      title={t('result.notFoundTitle')}
                      description={t('result.notFoundBody')}
                    />
                    <ul className="text-text-secondary list-disc space-y-2 pl-5 text-sm sm:text-base">
                      <li>{t('result.notFoundTip1')}</li>
                      <li>{t('result.notFoundTip2')}</li>
                      <li>{t('result.notFoundTip3')}</li>
                    </ul>
                  </CardContent>
                </Card>
              </FormalMount>
            ) : (
              <FormalMount
                variant="fade-up"
                triggerKey={`track-ok-${result.applicationId}-${result.outcome}`}
                className="space-y-6"
              >
                {result.outcome === 'ready' ? (
                  <Alert
                    variant="success"
                    title={t('result.readyBannerTitle')}
                    description={t('result.readyBannerBody')}
                  />
                ) : result.outcome === 'underReview' ? (
                  <Alert
                    variant="info"
                    title={t('result.reviewBannerTitle')}
                    description={t('result.reviewBannerBody')}
                  />
                ) : (
                  <Alert
                    variant="warning"
                    title={t('result.feeBannerTitle')}
                    description={t('result.feeBannerBody')}
                  />
                )}

                <Card accentTop className="print-sheet shadow-[var(--shadow-sm)]">
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle as="h2">{t('result.summaryTitle')}</CardTitle>
                      <StatusBadge variant={statusChipVariant} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="border-border-subtle bg-canvas grid gap-4 rounded-[var(--radius-md)] border p-4 sm:grid-cols-2">
                      <div>
                        <p className="text-text-secondary text-xs font-semibold tracking-wider uppercase">
                          {t('result.applicantLabel')}
                        </p>
                        <p className="text-text-primary mt-0.5 font-semibold">
                          {t('result.sampleApplicant')}
                        </p>
                      </div>
                      <div>
                        <p className="text-text-secondary text-xs font-semibold tracking-wider uppercase">
                          {t('result.appIdLabel')}
                        </p>
                        <p className="text-brand-primary mt-0.5 font-mono font-bold tabular-nums">
                          {formatDigits(result.applicationId, locale)}
                        </p>
                      </div>
                      <div>
                        <p className="text-text-secondary text-xs font-semibold tracking-wider uppercase">
                          {t('result.typeLabel')}
                        </p>
                        <p className="text-text-primary mt-0.5 font-medium">{selectedTypeLabel}</p>
                      </div>
                      <div>
                        <p className="text-text-secondary text-xs font-semibold tracking-wider uppercase">
                          {t('result.officeLabel')}
                        </p>
                        <p className="text-text-primary mt-0.5 font-medium">
                          {t('result.sampleOffice')}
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
                                  fee: 25,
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
                  </CardContent>
                </Card>
              </FormalMount>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
