'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Globe2,
  Home,
  Hospital,
  Info,
  RotateCcw,
  User,
  Users,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FormalMount, FormalProgressBar } from '@/components/ui/sovereign-motion';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatFeeBDT, formatNumber } from '@/lib/format';
import {
  type AgeGroup,
  type ApplicantRelation,
  type BirthPlace,
  type EligibilityPlan,
  type EligibilitySelection,
  type RegistrationLocation,
} from './eligibility-data';

export interface SmartEligibilityGuideProps {
  selection: EligibilitySelection;
  onSelectionChange: (next: EligibilitySelection) => void;
  plan: EligibilityPlan;
  checkedIds: readonly string[];
  onToggleDoc: (id: string) => void;
  onResetChecklist: () => void;
}

const AGE_OPTIONS: readonly { value: AgeGroup; badgeKey: string }[] = [
  { value: '0to45', badgeKey: 'freeTag' },
  { value: '46dTo5y', badgeKey: 'fee25Tag' },
  { value: 'over5y', badgeKey: 'fee50Tag' },
];

const PLACE_OPTIONS: readonly {
  value: BirthPlace;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: 'hospital', icon: Hospital },
  { value: 'home', icon: Home },
  { value: 'abroad', icon: Globe2 },
];

const RELATION_OPTIONS: readonly {
  value: ApplicantRelation;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: 'parent', icon: Users },
  { value: 'self', icon: User },
  { value: 'guardian', icon: ClipboardCheck },
];

const LOCATION_OPTIONS: readonly {
  value: RegistrationLocation;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: 'birthplace', icon: Building2 },
  { value: 'permanent', icon: Home },
  { value: 'mission', icon: Globe2 },
];

export function SmartEligibilityGuide({
  selection,
  onSelectionChange,
  plan,
  checkedIds,
  onToggleDoc,
  onResetChecklist,
}: SmartEligibilityGuideProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations('birthService.guide');
  const tCommon = useTranslations('common');

  const essentialDocs = plan.documents.filter((d) => d.requirement === 'essential');
  const completedCount = plan.documents.filter((d) => checkedIds.includes(d.id)).length;
  const completedEssential = essentialDocs.filter((d) => checkedIds.includes(d.id)).length;
  const progressPct = Math.round((completedCount / Math.max(plan.documents.length, 1)) * 100);
  const allEssentialReady =
    essentialDocs.length > 0 && completedEssential === essentialDocs.length;

  const feeDisplay =
    plan.feeBdt === null
      ? t('missionFeeSample')
      : formatFeeBDT(plan.feeBdt, locale, tCommon('free'));

  const update = (patch: Partial<EligibilitySelection>) => {
    const next = { ...selection, ...patch };
    // Smart convenience: minors (0–45d or 46d–5y) cannot apply as 'self'; auto-switch to 'parent'
    if (patch.ageGroup && patch.ageGroup !== 'over5y' && next.relation === 'self') {
      next.relation = 'parent';
    }
    // Smart convenience: if citizen selects Born Abroad and hasn't explicitly switched away, suggest Mission
    if (patch.birthPlace === 'abroad' && selection.location === 'birthplace') {
      next.location = 'mission';
    }
    onSelectionChange(next);
  };

  const isMinor = selection.ageGroup !== 'over5y';

  return (
    <section
      id="eligibility-guide"
      aria-labelledby="eligibility-guide-heading"
      className="scroll-mt-28 space-y-6"
    >
      <div className="space-y-1.5">
        <p className="text-brand-secondary text-xs font-bold tracking-wider uppercase">
          {t('eyebrow')}
        </p>
        <h2 id="eligibility-guide-heading" className="heading-section text-text-primary">
          {t('title')}
        </h2>
        <p className="text-text-secondary max-w-[65ch] text-sm sm:text-base">{t('subtitle')}</p>
      </div>

      {/* Interactive 4-Question Selector Panel */}
      <div className="border-border-subtle bg-surface space-y-5 rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-xs)] sm:p-6">
        {/* 1. Age Group */}
        <fieldset className="space-y-2.5">
          <legend className="text-text-primary flex items-center gap-2 text-base font-bold">
            <span className="bg-brand-tint text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums">
              {formatNumber(1, locale)}
            </span>
            <span>{t('qAge')}</span>
          </legend>
          <div className="grid gap-2 sm:grid-cols-3 sm:gap-2.5">
            {AGE_OPTIONS.map(({ value, badgeKey }) => {
              const active = selection.ageGroup === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ ageGroup: value })}
                  className={cn(
                    'flex min-h-[54px] cursor-pointer flex-col items-start justify-center gap-0.5 rounded-[var(--radius-md)] border-[1.5px] px-3.5 py-2.5 text-left transition-colors duration-150 sm:min-h-[60px] sm:px-4 sm:py-3',
                    active
                      ? 'border-brand-primary bg-brand-tint text-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                      : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
                  )}
                >
                  <span className="text-sm font-bold sm:text-base">{t(`age.${value}`)}</span>
                  <span
                    className={cn(
                      'text-xs font-medium',
                      active
                        ? 'text-text-secondary [html[data-contrast=high]_&]:text-[#080D0B]/90'
                        : 'text-text-secondary',
                    )}
                  >
                    {t(`age.${badgeKey}`)}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 2. Place of Birth — wrapper div holds border-t so HTML fieldset never strikes through <legend> */}
        <div className="border-border-subtle border-t pt-5">
          <fieldset className="space-y-2.5">
            <legend className="text-text-primary flex items-center gap-2 text-base font-bold">
              <span className="bg-brand-tint text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums">
                {formatNumber(2, locale)}
              </span>
              <span>{t('qBirthPlace')}</span>
            </legend>
            <div className="grid gap-2 sm:grid-cols-3 sm:gap-2.5">
              {PLACE_OPTIONS.map(({ value, icon: Icon }) => {
                const active = selection.birthPlace === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update({ birthPlace: value })}
                    className={cn(
                      'flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] border-[1.5px] px-3.5 py-2 text-left text-sm leading-snug font-semibold transition-colors duration-150 sm:min-h-[52px] sm:py-2.5',
                      active
                        ? 'border-brand-primary bg-brand-tint text-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                        : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t(`place.${value}`)}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* 3. Applicant Relationship — disables impossible 'Self' choice for minors (0–5 years) */}
        <div className="border-border-subtle border-t pt-5">
          <fieldset className="space-y-2.5">
            <legend className="text-text-primary flex items-center gap-2 text-base font-bold">
              <span className="bg-brand-tint text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums">
                {formatNumber(3, locale)}
              </span>
              <span>{t('qRelation')}</span>
            </legend>
            <div className="grid gap-2 sm:grid-cols-3 sm:gap-2.5">
              {RELATION_OPTIONS.map(({ value, icon: Icon }) => {
                const active = selection.relation === value;
                const disabledSelf = value === 'self' && isMinor;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    disabled={disabledSelf}
                    onClick={() => update({ relation: value })}
                    className={cn(
                      'flex min-h-[48px] items-center gap-2.5 rounded-[var(--radius-md)] border-[1.5px] px-3.5 py-2 text-left text-sm leading-snug font-semibold transition-colors duration-150 sm:min-h-[52px] sm:py-2.5',
                      disabledSelf
                        ? 'border-border-subtle bg-surface-subtle/60 text-text-muted cursor-not-allowed opacity-70'
                        : active
                          ? 'border-brand-primary bg-brand-tint text-brand-primary cursor-pointer shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                          : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary cursor-pointer',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block">{t(`relation.${value}`)}</span>
                      {disabledSelf ? (
                        <span className="text-text-secondary block text-[11px] font-normal">
                          {t('selfAdultsOnly')}
                        </span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* 4. Registration Location */}
        <div className="border-border-subtle border-t pt-5">
          <fieldset className="space-y-2.5">
            <legend className="text-text-primary flex items-center gap-2 text-base font-bold">
              <span className="bg-brand-tint text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums">
                {formatNumber(4, locale)}
              </span>
              <span>{t('qLocation')}</span>
            </legend>
            <div className="grid gap-2 sm:grid-cols-3 sm:gap-2.5">
              {LOCATION_OPTIONS.map(({ value, icon: Icon }) => {
                const active = selection.location === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update({ location: value })}
                    className={cn(
                      'flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] border-[1.5px] px-3.5 py-2 text-left text-sm leading-snug font-semibold transition-colors duration-150 sm:min-h-[52px] sm:py-2.5',
                      active
                        ? 'border-brand-primary bg-brand-tint text-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                        : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t(`location.${value}`)}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      </div>

      {/* Dynamic Personalized Result & Interactive Touch-Friendly Checklist */}
      <div
        aria-live="polite"
        className="border-brand-tint-border bg-surface rounded-[var(--radius-lg)] border-2 p-5 shadow-[var(--shadow-sm)] sm:p-6"
      >
        {/* Result Summary Header */}
        <div className="border-border-subtle flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="heading-card text-text-primary">{t('checklistTitle')}</h3>
            <p className="text-text-secondary text-sm">{t('checklistHint')}</p>
          </div>

          <div className="border-brand-tint-border bg-brand-tint flex shrink-0 items-center gap-3 self-start rounded-[var(--radius-md)] border px-4 py-2.5">
            <div>
              <p className="text-text-secondary text-[11px] font-semibold tracking-wider uppercase whitespace-nowrap">
                {t('sampleFeeLabel')}
              </p>
              <p className="text-brand-primary font-serif text-xl font-bold tabular-nums whitespace-nowrap [html[data-contrast=high]_&]:text-white">
                {feeDisplay}
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Contextual Policy Guidance */}
        <div className="border-info-border bg-info-bg/70 mt-4 rounded-[var(--radius-md)] border p-4">
          <div className="flex items-start gap-2.5">
            <Info className="text-info mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <ul className="text-text-primary space-y-1.5 text-sm">
              {plan.advisoryKeys.map((key) => (
                <li key={key}>{t(`advisories.${key}`)}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Progress Meter */}
        <div className="mt-5 space-y-2">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-text-primary min-w-0 font-semibold">
              {t('progressLabel', {
                done: formatNumber(completedCount, locale),
                total: formatNumber(plan.documents.length, locale),
              })}
            </span>
            <div className="flex shrink-0 items-center gap-3">
              <span className="text-brand-primary font-bold tabular-nums">
                {formatNumber(progressPct, locale)}%
              </span>
              {completedCount > 0 ? (
                <button
                  type="button"
                  onClick={onResetChecklist}
                  className="text-text-secondary hover:text-brand-primary inline-flex cursor-pointer items-center gap-1 text-xs font-semibold underline-offset-4 hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('resetBtn')}</span>
                </button>
              ) : null}
            </div>
          </div>
          <div
            className="bg-surface-subtle h-2.5 w-full overflow-hidden rounded-full"
            role="progressbar"
            aria-label={t('progressAria')}
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <FormalProgressBar percent={progressPct} className="bg-brand-primary" />
          </div>
        </div>

        {/* Checkable Document List (52px+ Touch Targets, GSAP Smooth Stagger) */}
        <FormalMount
          variant="fade-up"
          triggerKey={`${selection.ageGroup}-${selection.birthPlace}-${selection.location}`}
          staggerSelector="[data-doc-item='true']"
          className="mt-5"
        >
          <ul className="space-y-2.5">
            {plan.documents.map((doc) => {
              const isChecked = checkedIds.includes(doc.id);
              return (
                <li
                  key={doc.id}
                  data-doc-item="true"
                className={cn(
                  'rounded-[var(--radius-md)] border p-3.5 transition-colors duration-150 sm:p-4',
                  isChecked
                    ? 'border-success-border bg-success-bg/45'
                    : 'border-border-subtle bg-canvas hover:border-brand-primary',
                )}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                  <Checkbox
                    id={`doc-check-${doc.id}`}
                    checked={isChecked}
                    onCheckedChange={() => onToggleDoc(doc.id)}
                    label={t(`docs.${doc.titleKey}`)}
                    description={t(`docs.${doc.descKey}`)}
                    className="flex-1"
                  />
                  <span
                    className={cn(
                      'ml-9 self-start shrink-0 rounded-[6px] border px-2 py-0.5 text-[11px] font-semibold sm:mt-1 sm:ml-0',
                      isChecked
                        ? 'border-success-border bg-success-bg text-success'
                        : doc.requirement === 'essential'
                          ? 'border-brand-tint-border bg-brand-tint text-brand-primary'
                          : doc.requirement === 'helpful'
                            ? 'border-info-border bg-info-bg text-info'
                            : 'border-border-subtle bg-surface text-text-secondary',
                    )}
                  >
                    {isChecked
                      ? t('statusReady')
                      : doc.requirement === 'essential'
                        ? t('statusEssential')
                        : doc.requirement === 'helpful'
                          ? t('statusHelpful')
                          : t('statusAfterOnline')}
                  </span>
                </div>
                </li>
              );
            })}
          </ul>
        </FormalMount>

        {/* Separate Post-Online Submission Reminder (keeps pre-application progress 100% reachable) */}
        <div className="border-border-subtle bg-surface-subtle/50 mt-4 rounded-[var(--radius-md)] border border-dashed p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-text-primary text-sm font-bold">
              {t(`docs.${plan.postOnlineDoc.titleKey}`)}
            </p>
            <span className="border-border-subtle bg-surface text-text-secondary rounded-[6px] border px-2 py-0.5 text-[11px] font-semibold">
              {t('statusAfterOnline')}
            </span>
          </div>
          <p className="text-text-secondary mt-1 text-xs leading-relaxed sm:text-sm">
            {t(`docs.${plan.postOnlineDoc.descKey}`)}
          </p>
        </div>

        {/* Readiness Confirmation Banner + Direct Start CTA */}
        <div
          className={cn(
            'mt-5 flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-md)] border p-4',
            allEssentialReady
              ? 'border-success-border bg-success-bg'
              : 'border-border-subtle bg-surface-subtle/70',
          )}
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className={cn(
                'mt-0.5 h-5 w-5 shrink-0',
                allEssentialReady ? 'text-success' : 'text-brand-primary',
              )}
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <p className="text-text-primary text-sm font-bold sm:text-base">
                {allEssentialReady ? t('readyBannerTitle') : t('savedLocallyTitle')}
              </p>
              <p className="text-text-secondary text-xs sm:text-sm">
                {allEssentialReady ? t('readyBannerBody') : t('savedLocallyBody')}
              </p>
            </div>
          </div>

          <Button asChild size="sm" className="w-full sm:w-auto">
            <Link href="/services/birth/apply">
              <span>{t('startApplyBtn')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <p className="text-text-secondary mt-3 text-xs leading-relaxed">{t('demoDisclaimer')}</p>
      </div>
    </section>
  );
}
