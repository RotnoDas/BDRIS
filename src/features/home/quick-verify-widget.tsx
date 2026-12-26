'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Check,
  CheckCircle2,
  FileCheck2,
  FileHeart,
  Loader2,
  Lock,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { AccessibleDateInput, parseIsoDate } from '@/components/ui/accessible-date-input';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { StatusBadge, type StatusBadgeVariant } from '@/components/ui/status-badge';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDigits, formatNumber, normalizeAsciiDigits } from '@/lib/format';
import { isFormalMotionReduced } from '@/lib/gsap';

type ServiceTab = 'birth' | 'death' | 'track';
type TrackOutcome = 'ready' | 'underReview' | 'awaitingFee' | 'notFound';

interface VerifyResultState {
  mode: 'verify';
  status: 'verified' | 'notFound';
  kind: 'birth' | 'death';
}

interface TrackResultState {
  mode: 'track';
  outcome: TrackOutcome;
  applicationType: string;
}

type PanelResult = VerifyResultState | TrackResultState | null;

const TRACK_STAGE_KEYS = ['submitted', 'review', 'fee', 'approved', 'ready'] as const;

function getCompletedStageCount(outcome: TrackOutcome): number {
  if (outcome === 'ready') return 5;
  if (outcome === 'awaitingFee') return 2;
  if (outcome === 'underReview') return 1;
  return 0;
}

/**
 * Lightweight formal civic SVG illustration representing certificate verification & tracking.
 * Purely decorative (aria-hidden), theme-adaptive via design tokens.
 */
function VerificationCivicIllustration({ tab }: { tab: ServiceTab }) {
  return (
    <svg
      viewBox="0 0 220 112"
      fill="none"
      aria-hidden="true"
      className="h-[92px] w-auto shrink-0 sm:h-[104px]"
    >
      {/* Subtle geometric civic backdrop */}
      <rect
        x="10"
        y="10"
        width="136"
        height="92"
        rx="12"
        fill="var(--color-surface)"
        stroke="var(--color-brand-tint-border)"
        strokeWidth="1.5"
      />
      {/* Top document header bar */}
      <rect x="24" y="24" width="58" height="7" rx="3.5" fill="var(--color-brand-primary)" />
      <circle cx="128" cy="27.5" r="4" fill="var(--color-accent-red)" />
      {/* 17-digit / ID bar */}
      <rect
        x="24"
        y="40"
        width="108"
        height="14"
        rx="4"
        fill="var(--color-brand-tint)"
        stroke="var(--color-brand-tint-border)"
        strokeWidth="1"
      />
      <rect x="31" y="45" width="44" height="4" rx="2" fill="var(--color-brand-secondary)" />
      <rect x="82" y="45" width="26" height="4" rx="2" fill="var(--color-accent-gold)" />
      {/* Document body lines */}
      <rect x="24" y="64" width="84" height="5" rx="2.5" fill="var(--color-border-subtle)" />
      <rect x="24" y="75" width="66" height="5" rx="2.5" fill="var(--color-border-subtle)" />
      <rect x="24" y="86" width="46" height="4" rx="2" fill="var(--color-brand-tint-border)" />

      {/* Right Verification Shield / Tracking Emblem */}
      <g transform="translate(132, 20)">
        <path
          d="M36 4L66 16V40C66 59 53 73 36 80C19 73 6 59 6 40V16L36 4Z"
          fill="var(--color-brand-primary)"
          stroke="var(--color-accent-gold-soft)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {tab === 'track' ? (
          <>
            <circle cx="24" cy="42" r="4" fill="var(--color-accent-gold-soft)" />
            <circle cx="36" cy="42" r="4" fill="#FFFFFF" />
            <circle cx="48" cy="42" r="4" fill="#FFFFFF" />
            <path
              d="M28 42H32M40 42H44"
              stroke="var(--color-accent-gold-soft)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <path
            d="M24 42L32.5 50.5L49 33"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </g>
    </svg>
  );
}

export function QuickVerifyWidget() {
  const locale = useLocale() as Locale;
  const t = useTranslations('home.quickVerify');
  const tVerify = useTranslations('verify.result');
  const tTrack = useTranslations('track');

  const [activeTab, setActiveTab] = React.useState<ServiceTab>('birth');
  const [regNumber, setRegNumber] = React.useState('');
  const [applicationType, setApplicationType] = React.useState('birthNew');
  const [applicationId, setApplicationId] = React.useState('');
  const [dateValue, setDateValue] = React.useState('');
  const [errors, setErrors] = React.useState<{
    number?: string;
    appId?: string;
    date?: string;
  }>({});
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<PanelResult>(null);
  const timerRef = React.useRef<number | null>(null);
  const tabRefs = React.useRef<Record<ServiceTab, HTMLButtonElement | null>>({
    birth: null,
    death: null,
    track: null,
  });

  React.useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Reset all sensitive fields & transient states cleanly whenever switching tabs
  const handleTabChange = (next: ServiceTab) => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setActiveTab(next);
    setRegNumber('');
    setApplicationId('');
    setDateValue('');
    setErrors({});
    setIsLoading(false);
    setResult(null);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const order: ServiceTab[] = ['birth', 'death', 'track'];
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % order.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + order.length) % order.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = order.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const targetTab = order[nextIdx]!;
      handleTabChange(targetTab);
      tabRefs.current[targetTab]?.focus();
    }
  };

  const runSimulated = (finish: () => void) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (isFormalMotionReduced()) {
      finish();
      return;
    }
    setIsLoading(true);
    setResult(null);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setIsLoading(false);
      finish();
    }, 220);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === 'track') {
      const cleanId = normalizeAsciiDigits(applicationId.trim());
      const nextErrors: { appId?: string; date?: string } = {};
      if (cleanId.length < 5) nextErrors.appId = t('errorAppId');
      if (!parseIsoDate(dateValue)) nextErrors.date = t('errorDate');

      setErrors(nextErrors);
      if (nextErrors.appId || nextErrors.date) {
        setResult(null);
        return;
      }

      const lastChar = cleanId.slice(-1);
      let outcome: TrackOutcome = 'notFound';
      if (lastChar === '1') outcome = 'ready';
      else if (lastChar === '2') outcome = 'underReview';
      else if (lastChar === '3') outcome = 'awaitingFee';

      runSimulated(() => {
        setResult({
          mode: 'track',
          outcome,
          applicationType,
        });
      });
      return;
    }

    const digits = normalizeAsciiDigits(regNumber).replace(/\D/g, '');
    const nextErrors: { number?: string; date?: string } = {};
    if (digits.length !== 17) nextErrors.number = t('errorNumber');
    if (!parseIsoDate(dateValue)) nextErrors.date = t('errorDate');

    setErrors(nextErrors);
    if (nextErrors.number || nextErrors.date) {
      setResult(null);
      return;
    }

    const isVerified = digits.endsWith('1');
    const kind = activeTab;
    runSimulated(() => {
      setResult({
        mode: 'verify',
        status: isVerified ? 'verified' : 'notFound',
        kind,
      });
    });
  };

  const fillVerifyDemo = () => {
    setErrors({});
    setResult(null);
    setRegNumber(activeTab === 'birth' ? '20012691043201181' : '20262691088412031');
    setDateValue(activeTab === 'birth' ? '2001-05-14' : '2026-10-08');
  };

  const fillTrackDemo = (sampleId: string) => {
    setErrors({});
    setResult(null);
    setApplicationId(sampleId);
    setDateValue('2001-05-14');
  };

  const typeOptions = [
    { value: 'birthNew', label: tTrack('types.birthNew') },
    { value: 'deathNew', label: tTrack('types.deathNew') },
    { value: 'birthCorrection', label: tTrack('types.birthCorrection') },
    { value: 'deathCorrection', label: tTrack('types.deathCorrection') },
    { value: 'reprint', label: tTrack('types.reprint') },
  ];

  const sampleProfile =
    result?.mode === 'verify' && result.kind === 'death' ? 'sampleDeath' : 'sampleBirth';
  const sampleName =
    locale === 'bn' ? tVerify(`${sampleProfile}.nameBn`) : tVerify(`${sampleProfile}.nameEn`);
  const sampleOffice = tVerify(`${sampleProfile}.office`);

  const trackOutcomeMeta: Record<
    Exclude<TrackOutcome, 'notFound'>,
    {
      badgeVariant: StatusBadgeVariant;
      titleKey: string;
      descKey: string;
      nextActionKey: string;
      nextActionHref: string;
      nextActionBtnKey: string;
    }
  > = {
    ready: {
      badgeVariant: 'approved',
      titleKey: 'result.readyBannerTitle',
      descKey: 'result.readyBannerBody',
      nextActionKey: 'trackNextActions.ready',
      nextActionHref: '/print',
      nextActionBtnKey: 'trackNextBtns.ready',
    },
    underReview: {
      badgeVariant: 'inReview',
      titleKey: 'result.reviewBannerTitle',
      descKey: 'result.reviewBannerBody',
      nextActionKey: 'trackNextActions.underReview',
      nextActionHref: '/track',
      nextActionBtnKey: 'trackNextBtns.underReview',
    },
    awaitingFee: {
      badgeVariant: 'pending',
      titleKey: 'result.feeBannerTitle',
      descKey: 'result.feeBannerBody',
      nextActionKey: 'trackNextActions.awaitingFee',
      nextActionHref: '/pay',
      nextActionBtnKey: 'trackNextBtns.awaitingFee',
    },
  };

  const guideTitle =
    activeTab === 'birth'
      ? t('guideTitleBirth')
      : activeTab === 'death'
        ? t('guideTitleDeath')
        : t('guideTitleTrack');
  const guideDesc =
    activeTab === 'birth'
      ? t('guideDescBirth')
      : activeTab === 'death'
        ? t('guideDescDeath')
        : t('guideDescTrack');

  return (
    <section aria-labelledby="quick-verify-heading" className="bdris-container py-4 md:py-6">
      <div className="border-border-subtle bg-surface border-t-brand-primary min-w-0 rounded-[16px] border border-t-4 p-3.5 shadow-[var(--shadow-sm)] sm:p-4">
        {/* Section Header + Three Accessible Service Tabs */}
        <div className="border-border-subtle flex flex-col gap-2.5 border-b pb-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-0.5">
            <span className="text-brand-secondary inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{t('eyebrow')}</span>
            </span>
            <h2
              id="quick-verify-heading"
              className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold md:text-[28px] md:leading-[1.32]"
            >
              {t('title')}
            </h2>
            <p className="text-text-secondary max-w-[66ch] text-sm leading-relaxed sm:text-[15.5px]">
              {t('subtitle')}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={t('tabsAria')}
            className="border-border-subtle bg-surface-subtle grid w-full grid-cols-1 gap-1 rounded-[var(--radius-sm)] border p-1 min-[360px]:grid-cols-3 [html[data-large-text=true]_&]:grid-cols-1 lg:inline-flex lg:w-auto lg:flex-wrap"
          >
            {(
              [
                { id: 'birth', label: t('tabBirth'), icon: FileCheck2 },
                { id: 'death', label: t('tabDeath'), icon: FileHeart },
                { id: 'track', label: t('tabTrack'), icon: Activity },
              ] as const
            ).map(({ id, label, icon: TabIcon }, idx) => {
              const selected = activeTab === id;
              return (
                <button
                  key={id}
                  ref={(node) => {
                    tabRefs.current[id] = node;
                  }}
                  id={`verify-tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="verify-service-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => handleTabChange(id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={cn(
                    'inline-flex min-h-[44px] min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-[6px] px-3 py-2 text-center text-sm leading-snug font-semibold whitespace-normal break-words transition-colors',
                    selected
                      ? 'bg-surface text-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                      : 'text-text-secondary hover:text-text-primary',
                  )}
                >
                  <TabIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Balanced Two-Column Desktop Layout; Mobile Stacks with Form Prioritized First */}
        <div
          id="verify-service-panel"
          role="tabpanel"
          aria-labelledby={`verify-tab-${activeTab}`}
          className="mt-3.5 grid items-stretch gap-3.5 lg:grid-cols-12 lg:gap-5"
        >
          {/* Left on Desktop (5 cols), Compact Privacy Bar on Mobile (< lg): Illustration, Short Guidance & Privacy Notice */}
          <div className="border-brand-tint-border bg-brand-tint/55 order-2 flex min-w-0 flex-col justify-between gap-2.5 rounded-[12px] border p-3 sm:p-4 lg:order-1 lg:col-span-5 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#122920]">
            <div className="hidden space-y-2.5 lg:block">
              <div className="flex justify-start">
                <VerificationCivicIllustration tab={activeTab} />
              </div>

              <div className="space-y-1">
                <h3 className="text-text-primary text-base font-bold">{guideTitle}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">{guideDesc}</p>
              </div>
            </div>

            {/* Privacy & Simulated Demo Reassurance */}
            <div className="border-brand-tint-border bg-surface/90 space-y-1.5 rounded-[10px] border p-3 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#080D0B]">
              <div className="text-brand-primary flex items-center gap-2 text-xs font-bold [html[data-contrast=high]_&]:text-white">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('privacyTitle')}</span>
              </div>
              <p className="text-text-secondary text-xs leading-relaxed">{t('privacyBody')}</p>
              <div className="pt-0.5">
                <Link
                  href={activeTab === 'track' ? '/track' : '/verify'}
                  className="text-brand-primary hover:text-brand-secondary inline-flex items-center gap-1 text-xs font-bold underline-offset-4 hover:underline [html[data-contrast=high]_&]:text-white"
                >
                  <span>{activeTab === 'track' ? t('fullTrackLink') : t('fullVerifyLink')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right on Desktop (7 cols), First on Mobile: Crisp Elevated Form Card */}
          <div className="border-brand-tint-border/80 bg-surface order-1 flex min-w-0 flex-col justify-between rounded-[14px] border p-4 shadow-[0_3px_16px_rgba(0,63,50,0.05)] sm:p-5 lg:order-2 lg:col-span-7">
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {activeTab === 'track' ? (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Select
                      id="home-track-type"
                      name="home-track-type"
                      label={t('appTypeLabel')}
                      value={applicationType}
                      onValueChange={(val) => setApplicationType(val)}
                      options={typeOptions}
                      required
                    />

                    <Input
                      id="home-track-id"
                      name="home-track-id"
                      label={t('appIdLabel')}
                      placeholder={t('appIdPlaceholder')}
                      autoComplete="off"
                      value={applicationId}
                      onChange={(e) => {
                        setApplicationId(e.target.value);
                        if (errors.appId) setErrors((prev) => ({ ...prev, appId: undefined }));
                      }}
                      error={errors.appId}
                      required
                      className="font-mono tabular-nums"
                    />
                  </div>

                  <div className="grid items-start gap-4 sm:grid-cols-12">
                    <AccessibleDateInput
                      id="home-track-dob"
                      name="home-track-dob"
                      label={t('dateLabelBirth')}
                      hint={t('dateExampleHint')}
                      value={dateValue}
                      onChange={(next) => {
                        setDateValue(next);
                        if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                      }}
                      error={errors.date}
                      required
                      className="sm:col-span-7"
                    />

                    <div className="sm:col-span-5">
                      <Button
                        type="submit"
                        disabled={isLoading}
                        className="min-h-[60px] w-full rounded-[14px] text-base"
                      >
                        {isLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Search className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>{isLoading ? t('loadingLabel') : t('trackSubmitBtn')}</span>
                      </Button>
                    </div>
                  </div>

                  {/* Compact Demo Autofill Chips for Tracking */}
                  <div className="border-border-subtle flex flex-wrap items-center gap-1.5 border-t pt-3">
                    <span className="text-text-secondary mr-1 text-xs font-semibold">
                      {t('demoSamplesLabel')}
                    </span>
                    {[
                      { id: 'BDR-2026-0041', labelKey: 'demoReadyChip' },
                      { id: 'BDR-2026-0042', labelKey: 'demoReviewChip' },
                      { id: 'BDR-2026-0043', labelKey: 'demoFeeChip' },
                    ].map((sample) => (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => fillTrackDemo(sample.id)}
                        className="border-brand-tint-border bg-brand-tint text-brand-primary hover:bg-brand-tint-border/60 inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-colors"
                      >
                        {t(sample.labelKey)}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-4">
                    <div>
                      <div className="mb-1.5 flex items-baseline justify-between gap-2">
                        <label
                          htmlFor="quick-verify-number"
                          className="text-text-primary text-sm font-semibold"
                        >
                          {activeTab === 'birth' ? t('numberLabel') : t('numberLabelDeath')}
                          <span className="text-error ml-1" aria-hidden="true">
                            *
                          </span>
                        </label>
                        <span
                          className={cn(
                            'rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums transition-colors',
                            regNumber.length === 17
                              ? 'border-success-border bg-success-bg text-success'
                              : 'border-brand-tint-border bg-brand-tint/60 text-brand-primary',
                          )}
                        >
                          {t('digitCount', { count: formatNumber(regNumber.length, locale) })}
                        </span>
                      </div>
                      <Input
                        id="quick-verify-number"
                        name="quick-verify-number"
                        placeholder={
                          activeTab === 'birth'
                            ? t('numberPlaceholder')
                            : t('numberPlaceholderDeath')
                        }
                        inputMode="numeric"
                        autoComplete="off"
                        value={formatDigits(regNumber, locale)}
                        onChange={(e) => {
                          const ascii = normalizeAsciiDigits(e.target.value)
                            .replace(/\D/g, '')
                            .slice(0, 17);
                          setRegNumber(ascii);
                          if (errors.number) setErrors((prev) => ({ ...prev, number: undefined }));
                        }}
                        error={errors.number}
                        success={regNumber.length === 17}
                        aria-required="true"
                        className="font-mono tracking-wider tabular-nums"
                      />
                    </div>

                    <div className="grid items-start gap-4 sm:grid-cols-12">
                      <AccessibleDateInput
                        id="quick-verify-date"
                        name="quick-verify-date"
                        label={activeTab === 'birth' ? t('dateLabelBirth') : t('dateLabelDeath')}
                        hint={t('dateExampleHint')}
                        value={dateValue}
                        onChange={(next) => {
                          setDateValue(next);
                          if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                        }}
                        error={errors.date}
                        required
                        className="sm:col-span-7"
                      />

                      <div className="sm:col-span-5">
                        <Button
                          type="submit"
                          disabled={isLoading}
                          className="min-h-[60px] w-full rounded-[14px] text-base"
                        >
                          {isLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>{isLoading ? t('loadingLabel') : t('submitBtn')}</span>
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Compact Demo Autofill Helper */}
                  <div className="border-border-subtle flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                    <button
                      type="button"
                      onClick={fillVerifyDemo}
                      className="border-brand-tint-border bg-brand-tint text-brand-primary hover:bg-brand-tint-border/60 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{t('fillDemoBtn')}</span>
                    </button>
                    <span className="text-text-secondary text-xs font-medium">{t('demoBadge')}</span>
                  </div>
                </>
              )}
            </form>

            {/* Accessible Live Result Area (Loading / Success / Error — Clearly Labelled Demo) */}
            <div className="mt-4" aria-live="polite" aria-atomic="true">
              {isLoading ? (
                <div className="border-border-subtle bg-surface flex items-center gap-2.5 rounded-[10px] border px-4 py-3 text-sm font-medium">
                  <Loader2
                    className="text-brand-primary h-4 w-4 shrink-0 animate-spin"
                    aria-hidden="true"
                  />
                  <span className="text-text-secondary">{t('loadingLabel')}</span>
                </div>
              ) : result?.mode === 'verify' ? (
                result.status === 'verified' ? (
                  <Alert
                    variant="success"
                    title={`${t('verifiedTitle')} · ${t('demoBadge')}`}
                    description={
                      <div className="space-y-1.5">
                        <p>{t('verifiedBody', { name: sampleName, office: sampleOffice })}</p>
                        <Link
                          href="/verify"
                          className="text-success inline-flex items-center gap-1 text-xs font-bold underline underline-offset-4"
                        >
                          <span>{t('fullVerifyLink')}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    }
                  />
                ) : (
                  <Alert
                    variant="error"
                    title={t('notFoundTitle')}
                    description={t('notFoundBody')}
                  />
                )
              ) : result?.mode === 'track' ? (
                result.outcome === 'notFound' ? (
                  <Alert
                    variant="error"
                    title={t('trackNotFoundTitle')}
                    description={t('trackNotFoundBody')}
                  />
                ) : (
                  <div className="border-brand-tint-border bg-surface space-y-3 rounded-[10px] border p-4">
                    {/* Distinct Current Status Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-1">
                        <span className="text-text-secondary block text-[11px] font-bold tracking-wider uppercase">
                          {t('trackCurrentStatusLabel')}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge
                            variant={trackOutcomeMeta[result.outcome].badgeVariant}
                            label={tTrack(trackOutcomeMeta[result.outcome].titleKey)}
                          />
                          <span className="border-border-subtle bg-surface-subtle text-text-secondary rounded-full border px-2 py-0.5 text-[11px] font-bold">
                            {t('demoBadge')}
                          </span>
                        </div>
                      </div>
                      <Link
                        href="/track"
                        className="text-brand-primary inline-flex items-center gap-1 text-xs font-bold underline-offset-4 hover:underline"
                      >
                        <span>{t('fullTrackLink')}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>

                    <p className="text-text-secondary text-xs leading-relaxed sm:text-sm">
                      {tTrack(trackOutcomeMeta[result.outcome].descKey)}
                    </p>

                    {/* Distinct "What to Do Now" Action Box */}
                    <div className="border-brand-tint-border bg-brand-tint/45 flex flex-col gap-2.5 rounded-[8px] border p-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 space-y-0.5">
                        <span className="text-brand-primary block text-[11px] font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                          {t('trackNextStepLabel')}
                        </span>
                        <p className="text-text-primary text-xs leading-snug font-semibold sm:text-sm">
                          {t(trackOutcomeMeta[result.outcome].nextActionKey)}
                        </p>
                      </div>
                      <Button asChild size="sm" className="min-h-[40px] shrink-0">
                        <Link href={trackOutcomeMeta[result.outcome].nextActionHref}>
                          <span>{t(trackOutcomeMeta[result.outcome].nextActionBtnKey)}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </Button>
                    </div>

                    {/* Compact 5-Stage Visual Progress Strip */}
                    <ol className="grid grid-cols-2 gap-2 pt-1 min-[380px]:grid-cols-3 sm:grid-cols-5 [html[data-large-text=true]_&]:grid-cols-2">
                      {TRACK_STAGE_KEYS.map((stageKey, idx) => {
                        const completed = idx < getCompletedStageCount(result.outcome);
                        const current = idx === getCompletedStageCount(result.outcome);
                        return (
                          <li key={stageKey} className="flex flex-col items-center gap-1 text-center">
                            <span
                              className={cn(
                                'flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-bold tabular-nums',
                                completed
                                  ? 'border-brand-primary bg-brand-primary text-on-brand'
                                  : current
                                    ? 'border-brand-primary bg-brand-tint text-brand-primary'
                                    : 'border-border-subtle bg-canvas text-text-secondary',
                              )}
                            >
                              {completed ? (
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                formatNumber(idx + 1, locale)
                              )}
                            </span>
                            <span
                              className={cn(
                                'text-[11px] leading-tight font-semibold',
                                completed || current ? 'text-text-primary' : 'text-text-secondary',
                              )}
                            >
                              {t(`trackSteps.${stageKey}`)}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
