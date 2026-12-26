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
import { formatNumber } from '@/lib/format';
import {
  computeChecklistReadiness,
  formatResolvedFee,
  getAvailableBirthApplicantRelations,
  getBirthFeeTierForAge,
  isRequirementSatisfied,
  resolveRegistrationFee,
  sanitizeBirthRelation,
} from '@/lib/registration-rules';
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

const AGE_OPTIONS: readonly AgeGroup[] = ['0to45', '46dTo5y', '5yTo18y', '18plus'];

const PLACE_OPTIONS: readonly {
  value: BirthPlace;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: 'hospital', icon: Hospital },
  { value: 'home', icon: Home },
  { value: 'abroad', icon: Globe2 },
];

const RELATION_ICONS: Record<ApplicantRelation, React.ComponentType<{ className?: string }>> = {
  parent: Users,
  guardian: ClipboardCheck,
  self: User,
};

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

  const readiness = React.useMemo(
    () =>
      computeChecklistReadiness(
        plan.mandatoryRequirements,
        plan.supportingDocuments,
        checkedIds,
      ),
    [plan.mandatoryRequirements, plan.supportingDocuments, checkedIds],
  );

  const relationOptions = React.useMemo(
    () => getAvailableBirthApplicantRelations(selection.ageGroup),
    [selection.ageGroup],
  );

  const sampleWord = t('sampleWord');
  const feeDisplay = formatResolvedFee(
    plan.feeRule,
    locale,
    tCommon('free'),
    plan.feeRule.isSampleFee ? sampleWord : undefined,
  );

  const officeScope = selection.location === 'mission' ? 'mission' : 'domestic';

  const update = (patch: Partial<EligibilitySelection>) => {
    const nextAge = patch.ageGroup ?? selection.ageGroup;
    const rawNext: EligibilitySelection = {
      ...selection,
      ...patch,
      relation: sanitizeBirthRelation(nextAge, patch.relation ?? selection.relation),
    };
    if (patch.birthPlace === 'abroad' && selection.location === 'birthplace') {
      rawNext.location = 'mission';
    }
    onSelectionChange(rawNext);
  };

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
        {/* 1. Age Group (4 unambiguous categories separating fee tiers & minor/adult eligibility) */}
        <fieldset className="space-y-2.5">
          <legend className="text-text-primary flex items-center gap-2 text-base font-bold">
            <span className="bg-brand-tint text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums">
              {formatNumber(1, locale)}
            </span>
            <span>{t('qAge')}</span>
          </legend>
          <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 [html[data-large-text=true]_&]:grid-cols-1 sm:gap-2.5 lg:grid-cols-4">
            {AGE_OPTIONS.map((value) => {
              const active = selection.ageGroup === value;
              const tierFee = resolveRegistrationFee(getBirthFeeTierForAge(value), officeScope);
              const badgeFee = formatResolvedFee(
                tierFee,
                locale,
                tCommon('free'),
                tierFee.isSampleFee ? sampleWord : undefined,
              );
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ ageGroup: value })}
                  className={cn(
                    'flex min-h-[58px] min-w-0 cursor-pointer flex-col items-start justify-center gap-0.5 rounded-[var(--radius-md)] border-[1.5px] px-3 py-2.5 text-left break-words transition-colors duration-150 sm:min-h-[64px] sm:px-3.5',
                    active
                      ? 'border-brand-primary bg-brand-tint text-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                      : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
                  )}
                >
                  <span className="text-sm leading-snug font-bold">{t(`age.${value}`)}</span>
                  <span
                    className={cn(
                      'text-[11.5px] font-medium',
                      active
                        ? 'text-text-secondary [html[data-contrast=high]_&]:text-[#080D0B]/90'
                        : 'text-text-secondary',
                    )}
                  >
                    {badgeFee}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 2. Place of Birth */}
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

        {/* 3. Applicant Relationship (separates minor <18 eligibility from adults 18+) */}
        <div className="border-border-subtle border-t pt-5">
          <fieldset className="space-y-2.5">
            <legend className="text-text-primary flex items-center gap-2 text-base font-bold">
              <span className="bg-brand-tint text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums">
                {formatNumber(3, locale)}
              </span>
              <span>{t('qRelation')}</span>
            </legend>
            <div className="grid gap-2 sm:grid-cols-3 sm:gap-2.5">
              {relationOptions.map(({ value, allowed, unavailableReasonKey }) => {
                const Icon = RELATION_ICONS[value];
                const active = selection.relation === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    disabled={!allowed}
                    onClick={() => update({ relation: value })}
                    className={cn(
                      'flex min-h-[50px] items-center gap-2.5 rounded-[var(--radius-md)] border-[1.5px] px-3.5 py-2 text-left text-sm leading-snug font-semibold transition-colors duration-150 sm:min-h-[54px] sm:py-2.5',
                      !allowed
                        ? 'border-border-subtle bg-surface-subtle/60 text-text-muted cursor-not-allowed opacity-75'
                        : active
                          ? 'border-brand-primary bg-brand-tint text-brand-primary cursor-pointer shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                          : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary cursor-pointer',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block">{t(`relation.${value}`)}</span>
                      {!allowed && unavailableReasonKey ? (
                        <span className="text-text-secondary block text-[11px] font-normal">
                          {t(unavailableReasonKey)}
                        </span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* 4. Registration Location (independent from age bracket) */}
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

      {/* Dynamic Personalized Result & Separated Mandatory / Supporting Checklists */}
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

          <div className="border-brand-tint-border bg-brand-tint flex max-w-full items-center gap-3 self-start rounded-[var(--radius-md)] border px-4 py-2.5">
            <div className="min-w-0">
              <p className="text-text-secondary text-[11px] font-semibold tracking-wider uppercase">
                {plan.feeRule.isVerifiedFreeRule ? t('verifiedFreeFeeLabel') : t('sampleFeeLabel')}
              </p>
              <p className="text-brand-primary font-serif text-xl font-bold break-words tabular-nums [html[data-contrast=high]_&]:text-white">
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

        {/* Mandatory Readiness Progress Meter (strictly counts mandatory + active conditional + alternative groups) */}
        <div className="mt-5 space-y-2">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-text-primary min-w-0 font-semibold">
              {t('mandatoryProgressLabel', {
                done: formatNumber(readiness.mandatoryCompleted, locale),
                total: formatNumber(readiness.mandatoryTotal, locale),
              })}
            </span>
            <div className="flex shrink-0 items-center gap-3">
              <span className="text-brand-primary font-bold tabular-nums">
                {formatNumber(readiness.mandatoryPct, locale)}%
              </span>
              {readiness.mandatoryCompleted > 0 || readiness.supportingCompleted > 0 ? (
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
            aria-valuenow={readiness.mandatoryPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <FormalProgressBar percent={readiness.mandatoryPct} className="bg-brand-primary" />
          </div>
        </div>

        {/* Mandatory Requirements List (Single Required, Conditional, & Alternative Groups) */}
        <FormalMount
          variant="fade-up"
          triggerKey={`${selection.ageGroup}-${selection.birthPlace}-${selection.relation}-${selection.location}`}
          staggerSelector="[data-doc-item='true']"
          className="mt-5 space-y-2.5"
        >
          <p className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
            {t('mandatorySectionTitle')}
          </p>
          <ul className="space-y-2.5">
            {plan.mandatoryRequirements.map((req) => {
              const satisfied = isRequirementSatisfied(req, checkedIds);

              if (req.kind === 'alternativeGroup') {
                return (
                  <li
                    key={req.id}
                    data-doc-item="true"
                    className={cn(
                      'rounded-[var(--radius-md)] border p-3.5 transition-colors duration-150 sm:p-4',
                      satisfied
                        ? 'border-success-border bg-success-bg/45'
                        : 'border-border-subtle bg-canvas',
                    )}
                  >
                    <div className="mb-2.5 flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-text-primary text-sm font-bold sm:text-base">
                          {t(`docs.${req.groupTitleKey}`)}
                        </p>
                        <p className="text-text-secondary text-xs sm:text-sm">
                          {t(`docs.${req.groupDescKey}`)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'shrink-0 rounded-[6px] border px-2 py-0.5 text-[11px] font-semibold',
                          satisfied
                            ? 'border-success-border bg-success-bg text-success'
                            : 'border-brand-tint-border bg-brand-tint text-brand-primary',
                        )}
                      >
                        {satisfied ? t('statusReady') : t('statusChooseOne')}
                      </span>
                    </div>
                    <div className="border-border-subtle/80 space-y-2 border-t pt-2.5">
                      {req.options.map((opt) => {
                        const isChecked = checkedIds.includes(opt.id);
                        return (
                          <Checkbox
                            key={opt.id}
                            id={`doc-check-${opt.id}`}
                            checked={isChecked}
                            onCheckedChange={() => onToggleDoc(opt.id)}
                            label={t(`docs.${opt.titleKey}`)}
                            description={t(`docs.${opt.descKey}`)}
                          />
                        );
                      })}
                    </div>
                  </li>
                );
              }

              return (
                <li
                  key={req.id}
                  data-doc-item="true"
                  className={cn(
                    'rounded-[var(--radius-md)] border p-3.5 transition-colors duration-150 sm:p-4',
                    satisfied
                      ? 'border-success-border bg-success-bg/45'
                      : 'border-border-subtle bg-canvas hover:border-brand-primary',
                  )}
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                    <Checkbox
                      id={`doc-check-${req.id}`}
                      checked={satisfied}
                      onCheckedChange={() => onToggleDoc(req.id)}
                      label={t(`docs.${req.titleKey}`)}
                      description={t(`docs.${req.descKey}`)}
                      className="flex-1"
                    />
                    <span
                      className={cn(
                        'ml-9 shrink-0 self-start rounded-[6px] border px-2 py-0.5 text-[11px] font-semibold sm:mt-1 sm:ml-0',
                        satisfied
                          ? 'border-success-border bg-success-bg text-success'
                          : req.category === 'conditional'
                            ? 'border-warning-border bg-warning-bg text-warning'
                            : 'border-brand-tint-border bg-brand-tint text-brand-primary',
                      )}
                    >
                      {satisfied
                        ? t('statusReady')
                        : req.category === 'conditional'
                          ? t('statusConditional')
                          : t('statusEssential')}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </FormalMount>

        {/* Separate Supporting Documents Section (never reduces mandatory readiness %) */}
        {plan.supportingDocuments.length > 0 ? (
          <div className="border-border-subtle mt-5 space-y-2.5 border-t pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-text-secondary text-xs font-bold tracking-wider uppercase">
                {t('supportingSectionTitle')}
              </p>
              <span className="text-text-secondary text-xs tabular-nums">
                {t('supportingCountNote', {
                  done: formatNumber(readiness.supportingCompleted, locale),
                  total: formatNumber(readiness.supportingTotal, locale),
                })}
              </span>
            </div>
            <ul className="space-y-2">
              {plan.supportingDocuments.map((doc) => {
                const isChecked = checkedIds.includes(doc.id);
                return (
                  <li
                    key={doc.id}
                    className={cn(
                      'rounded-[var(--radius-md)] border p-3.5 transition-colors duration-150',
                      isChecked
                        ? 'border-info-border bg-info-bg/45'
                        : 'border-border-subtle bg-surface-subtle/40 hover:border-brand-primary/50',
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
                      <span className="border-info-border bg-info-bg text-info ml-9 shrink-0 self-start rounded-[6px] border px-2 py-0.5 text-[11px] font-semibold sm:mt-1 sm:ml-0">
                        {isChecked ? t('statusReady') : t('statusHelpful')}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        {/* Separate Post-Online Submission Reminder (excluded from pre-application readiness) */}
        <div className="border-border-subtle bg-surface-subtle/50 mt-4 rounded-[var(--radius-md)] border border-dashed p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-text-primary text-sm font-bold">
              {t(`docs.${plan.postSubmissionItem.titleKey}`)}
            </p>
            <span className="border-border-subtle bg-surface text-text-secondary rounded-[6px] border px-2 py-0.5 text-[11px] font-semibold">
              {t('statusAfterOnline')}
            </span>
          </div>
          <p className="text-text-secondary mt-1 text-xs leading-relaxed sm:text-sm">
            {t(`docs.${plan.postSubmissionItem.descKey}`)}
          </p>
        </div>

        {/* Readiness Confirmation Banner (never claims legal approval or guaranteed eligibility) */}
        <div
          className={cn(
            'mt-5 flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-md)] border p-4',
            readiness.allMandatoryReady
              ? 'border-success-border bg-success-bg'
              : 'border-border-subtle bg-surface-subtle/70',
          )}
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className={cn(
                'mt-0.5 h-5 w-5 shrink-0',
                readiness.allMandatoryReady ? 'text-success' : 'text-brand-primary',
              )}
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <p className="text-text-primary text-sm font-bold sm:text-base">
                {readiness.allMandatoryReady ? t('readyBannerTitle') : t('savedLocallyTitle')}
              </p>
              <p className="text-text-secondary text-xs sm:text-sm">
                {readiness.allMandatoryReady ? t('readyBannerBody') : t('savedLocallyBody')}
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
