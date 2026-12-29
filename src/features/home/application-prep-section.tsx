'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Baby,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Globe2,
  HeartHandshake,
  Info,
  MapPin,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import {
  formatResolvedFee,
  getBirthFeeTierForAge,
  resolveRegistrationFee,
  type BirthAgeCategory,
  type RegistrationFeeTier,
  type RegistrationOfficeScope,
} from '@/lib/registration-rules';
import { buildBirthApplyHref, buildDeathApplyHref } from '@/lib/registration-assistant';

type PreviewServiceType = 'birth' | 'death';
const BIRTH_AGE_OPTIONS: readonly BirthAgeCategory[] = [
  '0to45',
  '46dTo5y',
  '5yTo18y',
  '18plus',
] as const;
const DEATH_PERIOD_OPTIONS: readonly RegistrationFeeTier[] = ['0to45', '46dTo5y', 'over5y'] as const;

export const ApplicationPrepSection = React.memo(function ApplicationPrepSection() {
  const locale = useLocale() as Locale;
  const tSection = useTranslations('home.feeSection');
  const t = useTranslations('feeFinder');
  const tCommon = useTranslations('common');

  const [serviceType, setServiceType] = React.useState<PreviewServiceType>('birth');
  const [locationScope, setLocationScope] = React.useState<RegistrationOfficeScope>('domestic');
  const [birthAge, setBirthAge] = React.useState<BirthAgeCategory>('0to45');
  const [deathPeriod, setDeathPeriod] = React.useState<RegistrationFeeTier>('0to45');
  const [hasUserInteracted, setHasUserInteracted] = React.useState(false);

  const resolvedTier: RegistrationFeeTier =
    serviceType === 'birth' ? getBirthFeeTierForAge(birthAge) : deathPeriod;

  const feeRule = React.useMemo(
    () => resolveRegistrationFee(resolvedTier, locationScope),
    [resolvedTier, locationScope],
  );

  const feeDisplay = formatResolvedFee(
    feeRule,
    locale,
    tCommon('free'),
    feeRule.isSampleFee ? tCommon('demoBadge') : undefined,
  );

  const summaryDocKeys =
    serviceType === 'death'
      ? (['death1', 'death2', 'death3'] as const)
      : locationScope === 'mission'
        ? (['abroad1', 'abroad2', 'abroad3'] as const)
        : birthAge === '0to45'
          ? (['b0to45_1', 'b0to45_2', 'b0to45_3'] as const)
          : birthAge === '46dTo5y'
            ? (['b46d_1', 'b46d_2', 'b46d_3'] as const)
            : (['bOver5_1', 'bOver5_2', 'bOver5_3'] as const);

  // Preserve valid homepage deep links without assuming birthplace vs permanent for domestic
  // and without sending unconfirmed example defaults when user has not interacted yet.
  const checklistHref = React.useMemo(() => {
    if (serviceType === 'death') return '/services/death';
    if (!hasUserInteracted) return '/services/birth#eligibility-guide';
    const sp = new URLSearchParams();
    sp.set('age', birthAge);
    if (locationScope === 'mission') {
      sp.set('loc', 'mission');
    }
    return `/services/birth?${sp.toString()}#eligibility-guide`;
  }, [serviceType, hasUserInteracted, birthAge, locationScope]);

  const applyHref = React.useMemo(() => {
    if (!hasUserInteracted) {
      return serviceType === 'death' ? '/services/death/apply' : '/services/birth/apply';
    }
    if (serviceType === 'death') {
      return buildDeathApplyHref({
        delay: deathPeriod,
        officeType: locationScope === 'mission' ? 'mission' : undefined,
      });
    }
    return buildBirthApplyHref({
      ageGroup: birthAge,
      registrationOffice: locationScope === 'mission' ? 'mission' : undefined,
    });
  }, [hasUserInteracted, serviceType, deathPeriod, birthAge, locationScope]);

  return (
    <section
      aria-labelledby="application-prep-heading"
      className="border-border-subtle bg-surface border-y py-4 md:py-6"
    >
      <div className="bdris-container space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-2xl space-y-0.5">
            <span className="text-brand-secondary inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('documentsHeading')}</span>
            </span>
            <h2
              id="application-prep-heading"
              className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold md:text-[28px] md:leading-[1.32]"
            >
              {tSection('title')}
            </h2>
            <p className="text-text-secondary text-sm leading-relaxed sm:text-[15.5px]">
              {tSection('subtitle')}
            </p>
          </div>

          <Link
            href="/guides/fees-documents"
            className="text-brand-primary hover:text-brand-secondary inline-flex min-h-[40px] items-center gap-1 text-sm font-bold underline-offset-4 hover:underline"
          >
            <span>{t('allFeesCta')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Compact Two-Column Fee & Document Preview Workspace */}
        <div className="grid items-stretch gap-3 lg:grid-cols-12 lg:gap-4">
          {/* Left 5 Cols: Separated 3-Dimension Selector (Service, Location, Period) */}
          <div className="border-border-subtle bg-canvas/70 flex min-w-0 flex-col justify-between gap-2.5 rounded-[14px] border p-3 sm:p-4 lg:col-span-5">
            {/* 1. Service Type */}
            <fieldset className="space-y-1.5">
              <legend className="text-text-primary text-xs font-bold tracking-wide uppercase">
                {t('preview.serviceLabel')}
              </legend>
              <div className="grid grid-cols-1 gap-1.5 min-[340px]:grid-cols-2 [html[data-large-text=true]_&]:grid-cols-1">
                {(
                  [
                    { id: 'birth', icon: Baby },
                    { id: 'death', icon: HeartHandshake },
                  ] as const
                ).map(({ id, icon: Icon }) => {
                  const active = serviceType === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setServiceType(id);
                        setHasUserInteracted(true);
                      }}
                      className={cn(
                        'inline-flex min-h-[44px] min-w-0 cursor-pointer items-center justify-center gap-2 rounded-[9px] border px-3 py-1.5 text-sm font-semibold transition-colors',
                        active
                          ? 'border-brand-primary bg-brand-primary text-on-brand shadow-[var(--shadow-xs)]'
                          : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary hover:text-brand-primary',
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="break-words">{t(`preview.services.${id}`)}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* 2. Domestic or Overseas Location */}
            <fieldset className="space-y-1.5">
              <legend className="text-text-primary text-xs font-bold tracking-wide uppercase">
                {t('preview.locationLabel')}
              </legend>
              <div className="grid grid-cols-1 gap-1.5 min-[340px]:grid-cols-2 [html[data-large-text=true]_&]:grid-cols-1">
                {(
                  [
                    { id: 'domestic', icon: MapPin },
                    { id: 'mission', icon: Globe2 },
                  ] as const
                ).map(({ id, icon: Icon }) => {
                  const active = locationScope === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setLocationScope(id);
                        setHasUserInteracted(true);
                      }}
                      className={cn(
                        'inline-flex min-h-[44px] min-w-0 cursor-pointer items-center justify-center gap-2 rounded-[9px] border px-3 py-1.5 text-sm font-semibold transition-colors',
                        active
                          ? 'border-brand-primary bg-brand-primary text-on-brand shadow-[var(--shadow-xs)]'
                          : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary hover:text-brand-primary',
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="break-words">{t(`preview.locations.${id}`)}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* 3. Applicable Registration Period (4 Birth Age Groups distinguish minors 5–18 from adults 18+) */}
            <fieldset className="space-y-1.5">
              <legend className="text-text-primary text-xs font-bold tracking-wide uppercase">
                {serviceType === 'death'
                  ? t('preview.periodLabelDeath')
                  : t('preview.periodLabelBirth')}
              </legend>
              {serviceType === 'birth' ? (
                <div className="grid grid-cols-1 gap-1.5 min-[340px]:grid-cols-2 [html[data-large-text=true]_&]:grid-cols-1">
                  {BIRTH_AGE_OPTIONS.map((ageOpt) => {
                    const active = birthAge === ageOpt;
                    return (
                      <button
                        key={ageOpt}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setBirthAge(ageOpt);
                          setHasUserInteracted(true);
                        }}
                        className={cn(
                          'inline-flex min-h-[44px] min-w-0 cursor-pointer items-center justify-center rounded-[9px] border px-2.5 py-1.5 text-center text-xs leading-snug font-semibold break-words transition-colors sm:text-sm',
                          active
                            ? 'border-brand-primary bg-brand-tint text-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                            : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary',
                        )}
                      >
                        {t(`preview.birthAges.${ageOpt}`)}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-1.5 min-[360px]:grid-cols-3 [html[data-large-text=true]_&]:grid-cols-1">
                  {DEATH_PERIOD_OPTIONS.map((p) => {
                    const active = deathPeriod === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setDeathPeriod(p);
                          setHasUserInteracted(true);
                        }}
                        className={cn(
                          'inline-flex min-h-[44px] min-w-0 cursor-pointer items-center justify-center rounded-[9px] border px-2.5 py-1.5 text-center text-xs leading-snug font-semibold break-words transition-colors sm:text-sm',
                          active
                            ? 'border-brand-primary bg-brand-tint text-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                            : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary',
                        )}
                      >
                        {t(`preview.periods.${p}`)}
                      </button>
                    );
                  })}
                </div>
              )}
            </fieldset>
          </div>

          {/* Right 7 Cols: Concise Result Card (Fee + Essential Docs + Office Type + Next Actions) */}
          <div
            aria-live="polite"
            className="border-brand-tint-border bg-brand-tint/45 flex min-w-0 flex-col justify-between gap-2.5 rounded-[14px] border p-3 sm:p-4 lg:col-span-7 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#122920]"
          >
            {/* Top Row: Applicable Fee + Relevant Office */}
            <div className="border-brand-tint-border grid gap-2.5 border-b pb-2.5 sm:grid-cols-2">
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                    {feeRule.isVerifiedFreeRule ? t('preview.verifiedFreeHeading') : t('feeHeading')}
                  </span>
                  <span
                    className={cn(
                      'rounded-full border px-2 py-0.5 text-[11px] font-bold',
                      hasUserInteracted
                        ? 'border-success-border bg-success-bg text-success'
                        : 'border-warning-border bg-warning-bg text-warning',
                    )}
                  >
                    {hasUserInteracted ? t('preview.selectedBadge') : t('preview.sampleBadge')}
                  </span>
                </div>
                <p className="text-brand-primary font-serif text-2xl font-bold break-words tabular-nums sm:text-[26px] [html[data-contrast=high]_&]:text-white">
                  {feeDisplay}
                </p>
              </div>

              <div className="border-brand-tint-border bg-surface/85 flex min-w-0 items-start gap-2.5 rounded-[10px] border p-3 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#080D0B]">
                <Building2
                  className="text-brand-primary mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="text-text-secondary block text-xs font-bold uppercase">
                    {t('preview.officeHeading')}
                  </span>
                  <p className="text-text-primary text-xs leading-snug font-semibold sm:text-sm">
                    {t(`preview.offices.${locationScope}`)}
                  </p>
                </div>
              </div>
            </div>

            {/* Middle: Essential Document Summary (Concise — Full Checklist on Inner Page) */}
            <div className="space-y-2">
              <p className="text-text-primary flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase">
                <FileText className="text-brand-primary h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('preview.docsSummaryHeading')}</span>
              </p>
              <ul className="space-y-1.5 text-sm">
                {summaryDocKeys.map((dk) => (
                  <li key={dk} className="text-text-primary flex items-start gap-2 leading-snug">
                    <CheckCircle2
                      className="text-brand-primary mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 break-words">{t(`preview.docs.${dk}`)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer: Disclaimer + Primary Full Checklist CTA + Direct Apply CTA */}
            <div className="border-brand-tint-border space-y-3 border-t pt-3">
              <p className="text-text-secondary flex items-start gap-1.5 text-xs leading-relaxed">
                <Info
                  className="text-brand-primary mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{t('feeDisclaimer')}</span>
              </p>
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                <Button asChild size="sm" className="min-h-[44px] flex-1">
                  <Link href={checklistHref}>
                    <span>{t('preview.fullChecklistCta')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="min-h-[44px]">
                  <Link href={applyHref}>{t('applyCta')}</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
