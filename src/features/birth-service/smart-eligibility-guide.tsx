'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Globe2,
  Home,
  Hospital,
  Info,
  Printer,
  RotateCcw,
  User,
  Users,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FormalProgressBar } from '@/components/ui/sovereign-motion';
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
  type AlternativeDocumentRequirement,
  type SingleDocumentRequirement,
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
  onPatchSelection: (patch: Partial<EligibilitySelection>) => void;
  plan: EligibilityPlan;
  checkedIds: readonly string[];
  onToggleDoc: (id: string) => void;
  onResetChecklist: () => void;
  onResetAll: () => void;
  onPrintChecklist: () => void;
  onDownloadChecklist: () => void;
  mobileStep: number;
  onMobileStepChange: (step: number) => void;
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

const QUESTION_STEP_KEYS = ['stepAge', 'stepPlace', 'stepRelation', 'stepLocation'] as const;

export function SmartEligibilityGuide({
  selection,
  onPatchSelection,
  plan,
  checkedIds,
  onToggleDoc,
  onResetChecklist,
  onResetAll,
  onPrintChecklist,
  onDownloadChecklist,
  mobileStep,
  onMobileStepChange,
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

  // Delegate patch through functional setState in parent so rapid/batched radio clicks never drop state
  const update = (patch: Partial<EligibilitySelection>) => {
    onPatchSelection(patch);
  };

  // Organize checklist items cleanly into all 5 required citizen categories
  const coreRequiredDocs = plan.mandatoryRequirements.filter(
    (r): r is SingleDocumentRequirement => r.kind === 'single' && r.category === 'required',
  );
  const alternativeGroups = plan.mandatoryRequirements.filter(
    (r): r is AlternativeDocumentRequirement => r.kind === 'alternativeGroup',
  );
  const conditionalDocs = plan.mandatoryRequirements.filter(
    (r): r is SingleDocumentRequirement => r.kind === 'single' && r.category === 'conditional',
  );
  const remainingMandatory = Math.max(0, readiness.mandatoryTotal - readiness.mandatoryCompleted);

  // Reusable question block renderer (supports desktop full view & mobile progressive disclosure)
  const renderAgeQuestion = () => (
    <fieldset className="space-y-2.5">
      <legend className="text-text-primary flex items-center gap-2 text-base font-bold">
        <span className="bg-brand-tint text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums">
          {formatNumber(1, locale)}
        </span>
        <span>{t('qAge')}</span>
      </legend>
      <div
        role="radiogroup"
        aria-label={t('qAge')}
        className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 [html[data-large-text=true]_&]:grid-cols-1 xl:grid-cols-4"
      >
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
              role="radio"
              aria-checked={active}
              onClick={() => update({ ageGroup: value })}
              className={cn(
                'flex min-h-[54px] min-w-0 cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-md)] border-[1.5px] px-3 py-2 text-left break-words transition-colors duration-150',
                active
                  ? 'border-brand-primary bg-brand-tint text-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                  : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
              )}
            >
              <span className="min-w-0">
                <span className="block text-sm leading-snug font-bold">{t(`age.${value}`)}</span>
                <span
                  className={cn(
                    'block text-xs font-medium',
                    active
                      ? 'text-text-secondary [html[data-contrast=high]_&]:text-[#080D0B]/90'
                      : 'text-text-secondary',
                  )}
                >
                  {badgeFee}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                  active
                    ? 'border-brand-primary bg-brand-primary text-on-brand'
                    : 'border-border-strong/60 bg-surface',
                )}
              >
                {active ? <Check className="h-3 w-3" /> : null}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );

  const renderPlaceQuestion = () => (
    <fieldset className="space-y-2.5">
      <legend className="text-text-primary flex items-center gap-2 text-base font-bold">
        <span className="bg-brand-tint text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums">
          {formatNumber(2, locale)}
        </span>
        <span>{t('qBirthPlace')}</span>
      </legend>
      <div
        role="radiogroup"
        aria-label={t('qBirthPlace')}
        className="grid grid-cols-1 gap-2 sm:grid-cols-3 [html[data-large-text=true]_&]:grid-cols-1"
      >
        {PLACE_OPTIONS.map(({ value, icon: Icon }) => {
          const active = selection.birthPlace === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => update({ birthPlace: value })}
              className={cn(
                'flex min-h-[48px] min-w-0 cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-md)] border-[1.5px] px-3 py-2 text-left text-sm leading-snug font-semibold transition-colors duration-150',
                active
                  ? 'border-brand-primary bg-brand-tint text-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                  : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="break-words">{t(`place.${value}`)}</span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2',
                  active
                    ? 'border-brand-primary bg-brand-primary text-on-brand'
                    : 'border-border-strong/60 bg-surface',
                )}
              >
                {active ? <Check className="h-2.5 w-2.5" /> : null}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );

  const renderRelationQuestion = () => (
    <fieldset className="space-y-2.5">
      <legend className="text-text-primary flex items-center gap-2 text-base font-bold">
        <span className="bg-brand-tint text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums">
          {formatNumber(3, locale)}
        </span>
        <span>{t('qRelation')}</span>
      </legend>
      <div
        role="radiogroup"
        aria-label={t('qRelation')}
        className="grid grid-cols-1 gap-2 sm:grid-cols-3 [html[data-large-text=true]_&]:grid-cols-1"
      >
        {relationOptions.map(({ value, allowed, unavailableReasonKey }) => {
          const Icon = RELATION_ICONS[value];
          const active = selection.relation === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={!allowed}
              onClick={() => update({ relation: value })}
              className={cn(
                'flex min-h-[50px] min-w-0 items-center justify-between gap-2 rounded-[var(--radius-md)] border-[1.5px] px-3 py-2 text-left text-sm leading-snug font-semibold transition-colors duration-150',
                !allowed
                  ? 'border-border-subtle bg-surface-subtle/60 text-text-muted cursor-not-allowed opacity-75'
                  : active
                    ? 'border-brand-primary bg-brand-tint text-brand-primary cursor-pointer shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                    : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary cursor-pointer',
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block break-words">{t(`relation.${value}`)}</span>
                  {!allowed && unavailableReasonKey ? (
                    <span className="text-text-secondary block text-xs font-normal">
                      {t(unavailableReasonKey)}
                    </span>
                  ) : null}
                </span>
              </span>
              {allowed ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2',
                    active
                      ? 'border-brand-primary bg-brand-primary text-on-brand'
                      : 'border-border-strong/60 bg-surface',
                  )}
                >
                  {active ? <Check className="h-2.5 w-2.5" /> : null}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );

  const renderLocationQuestion = () => (
    <fieldset className="space-y-2.5">
      <legend className="text-text-primary flex items-center gap-2 text-base font-bold">
        <span className="bg-brand-tint text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums">
          {formatNumber(4, locale)}
        </span>
        <span>{t('qLocation')}</span>
      </legend>
      <p className="text-text-secondary text-xs leading-relaxed">{t('locationDistinctionNote')}</p>
      <div
        role="radiogroup"
        aria-label={t('qLocation')}
        className="grid grid-cols-1 gap-2 sm:grid-cols-3 [html[data-large-text=true]_&]:grid-cols-1"
      >
        {LOCATION_OPTIONS.map(({ value, icon: Icon }) => {
          const unavailable = selection.birthPlace === 'abroad' && value === 'birthplace';
          const active = selection.location === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={unavailable}
              onClick={() => update({ location: value })}
              className={cn(
                'flex min-h-[50px] min-w-0 items-center justify-between gap-2 rounded-[var(--radius-md)] border-[1.5px] px-3 py-2 text-left text-sm leading-snug font-semibold transition-colors duration-150',
                unavailable
                  ? 'border-border-subtle bg-surface-subtle/60 text-text-muted cursor-not-allowed opacity-75'
                  : active
                    ? 'border-brand-primary bg-brand-tint text-brand-primary cursor-pointer shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                    : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary cursor-pointer',
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block break-words">{t(`location.${value}`)}</span>
                  {unavailable ? (
                    <span className="text-text-secondary block text-xs font-normal">
                      {t('abroadBirthplaceUnavailable')}
                    </span>
                  ) : null}
                </span>
              </span>
              {!unavailable ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2',
                    active
                      ? 'border-brand-primary bg-brand-primary text-on-brand'
                      : 'border-border-strong/60 bg-surface',
                  )}
                >
                  {active ? <Check className="h-2.5 w-2.5" /> : null}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );

  const mobileAnswerValues = [
    t(`age.${selection.ageGroup}`),
    t(`place.${selection.birthPlace}`),
    t(`relation.${selection.relation}`),
    t(`location.${selection.location}`),
  ];

  const renderSingleChecklistRow = (
    doc: SingleDocumentRequirement,
    badgeLabel: string,
    badgeTone: 'required' | 'conditional' | 'supporting',
  ) => {
    const isChecked = checkedIds.includes(doc.id);
    return (
      <li
        key={doc.id}
        className={cn(
          'rounded-[var(--radius-md)] border p-3 transition-colors duration-150 sm:p-3.5',
          isChecked
            ? badgeTone === 'supporting'
              ? 'border-info-border bg-info-bg/45'
              : 'border-success-border bg-success-bg/45'
            : badgeTone === 'supporting'
              ? 'border-border-subtle bg-surface-subtle/40 hover:border-brand-primary/50'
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
            className="min-w-0 flex-1"
          />
          <span
            className={cn(
              'ml-9 shrink-0 self-start rounded-[6px] border px-2.5 py-0.5 text-xs font-semibold sm:mt-0.5 sm:ml-0',
              isChecked
                ? 'border-success-border bg-success-bg text-success'
                : badgeTone === 'conditional'
                  ? 'border-warning-border bg-warning-bg text-warning'
                  : badgeTone === 'supporting'
                    ? 'border-info-border bg-info-bg text-info'
                    : 'border-brand-tint-border bg-brand-tint text-brand-primary',
            )}
          >
            {isChecked ? t('statusReady') : badgeLabel}
          </span>
        </div>
      </li>
    );
  };

  return (
    <section
      id="eligibility-guide"
      aria-labelledby="eligibility-guide-heading"
      className="scroll-mt-20 space-y-5"
    >
      {/* Assistant Section Header (focusable for secondary hero jump CTA) */}
      <div className="space-y-1">
        <p className="text-brand-secondary text-xs font-bold tracking-wider uppercase">
          {t('eyebrow')}
        </p>
        <h2
          id="eligibility-guide-heading"
          tabIndex={-1}
          className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold outline-none focus-visible:underline md:text-[28px] md:leading-[1.32]"
        >
          {t('title')}
        </h2>
        <p className="text-text-secondary max-w-[65ch] text-sm sm:text-[15.5px]">{t('subtitle')}</p>
      </div>

      {/* MOBILE PROGRESSIVE DISCLOSURE GUIDED ASSISTANT (< md) */}
      <div className="border-border-subtle bg-surface space-y-4 rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-xs)] md:hidden">
        {/* Progress Indicator + Quick Revisit Chips */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span className="text-brand-primary tabular-nums">
              {t('mobileStepProgress', {
                current: formatNumber(mobileStep + 1, locale),
                total: formatNumber(4, locale),
              })}
            </span>
            <button
              type="button"
              onClick={onResetAll}
              className="text-text-secondary hover:text-brand-primary inline-flex cursor-pointer items-center gap-1 text-xs font-semibold underline-offset-4 hover:underline"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{t('startOverBtn')}</span>
            </button>
          </div>
          <div className="bg-surface-subtle h-1.5 w-full overflow-hidden rounded-full">
            <FormalProgressBar
              percent={((mobileStep + 1) / 4) * 100}
              className="bg-brand-primary"
            />
          </div>

          {/* Tappable Selected Answers Strip (Readable >= 12px high-contrast labels, edit in 1 tap) */}
          <div className="grid grid-cols-2 gap-2 [html[data-large-text=true]_&]:grid-cols-1">
            {QUESTION_STEP_KEYS.map((stepKey, idx) => {
              const isCurrent = mobileStep === idx;
              return (
                <button
                  key={stepKey}
                  type="button"
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => onMobileStepChange(idx)}
                  className={cn(
                    'flex min-h-[48px] min-w-0 cursor-pointer flex-col justify-center rounded-[8px] border px-3 py-1.5 text-left transition-colors',
                    isCurrent
                      ? 'border-brand-primary bg-brand-tint text-brand-primary shadow-[var(--shadow-xs)]'
                      : 'border-border-subtle bg-canvas text-text-secondary hover:border-brand-primary/60',
                  )}
                >
                  <span
                    className={cn(
                      'text-xs font-semibold',
                      isCurrent ? 'text-brand-primary' : 'text-text-secondary',
                    )}
                  >
                    {formatNumber(idx + 1, locale)}. {t(`mobileSteps.${stepKey}`)}
                  </span>
                  <span className="text-text-primary truncate text-xs font-bold sm:text-sm">
                    {mobileAnswerValues[idx]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Mobile Question */}
        <div className="border-border-subtle border-t pt-3.5">
          {mobileStep === 0
            ? renderAgeQuestion()
            : mobileStep === 1
              ? renderPlaceQuestion()
              : mobileStep === 2
                ? renderRelationQuestion()
                : renderLocationQuestion()}
        </div>

        {/* Guided Previous / Next Navigation */}
        <div className="border-border-subtle flex items-center justify-between gap-2 border-t pt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={mobileStep === 0}
            onClick={() => onMobileStepChange(Math.max(0, mobileStep - 1))}
            className="min-h-[42px]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('mobilePrevBtn')}</span>
          </Button>

          {mobileStep < 3 ? (
            <Button
              type="button"
              size="sm"
              onClick={() => onMobileStepChange(Math.min(3, mobileStep + 1))}
              className="min-h-[42px]"
            >
              <span>{t('mobileNextBtn')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <a
              href="#birth-document-checklist"
              className="bg-brand-primary text-on-brand hover:bg-brand-dark inline-flex min-h-[42px] items-center gap-1.5 rounded-[var(--radius-sm)] px-4 text-sm font-bold transition-colors"
            >
              <span>{t('mobileViewChecklistBtn')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {/* DESKTOP ALL-4-QUESTIONS RADIO-CARD PANEL (>= md) */}
      <div className="border-border-subtle bg-surface hidden space-y-3.5 rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-xs)] md:block">
        {renderAgeQuestion()}
        <div className="border-border-subtle border-t pt-3.5">{renderPlaceQuestion()}</div>
        <div className="border-border-subtle border-t pt-3.5">{renderRelationQuestion()}</div>
        <div className="border-border-subtle border-t pt-3.5">{renderLocationQuestion()}</div>
      </div>

      {/* 05. PERSONAL DOCUMENT READINESS CHECKLIST (Organized into 5 Clear Categories) */}
      <div
        id="birth-document-checklist"
        className="border-brand-tint-border bg-surface scroll-mt-20 rounded-[var(--radius-lg)] border-2 p-4 shadow-[var(--shadow-sm)] sm:p-5"
      >
        {/* Checklist Header + Fee Pill */}
        <div className="border-border-subtle flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-0.5">
            <h3 className="text-text-primary font-serif text-lg font-bold sm:text-xl">
              {t('checklistTitle')}
            </h3>
            <p className="text-text-secondary text-xs sm:text-sm">{t('checklistHint')}</p>
          </div>

          <div className="border-brand-tint-border bg-brand-tint flex max-w-full items-center gap-3 self-start rounded-[var(--radius-md)] border px-3.5 py-2">
            <div className="min-w-0">
              <p className="text-text-secondary text-xs font-semibold tracking-wide uppercase">
                {plan.feeRule.isVerifiedFreeRule ? t('verifiedFreeFeeLabel') : t('sampleFeeLabel')}
              </p>
              <p className="text-brand-primary font-serif text-lg font-bold break-words tabular-nums sm:text-xl [html[data-contrast=high]_&]:text-white">
                {feeDisplay}
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Contextual Policy Guidance */}
        <div className="border-info-border bg-info-bg/70 mt-3.5 rounded-[var(--radius-md)] border p-3.5">
          <div className="flex items-start gap-2">
            <Info className="text-info mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <ul className="text-text-primary space-y-1 text-xs leading-relaxed sm:text-sm">
              {plan.advisoryKeys.map((key) => (
                <li key={key}>{t(`advisories.${key}`)}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Mandatory Readiness Progress Meter (Completed, Remaining, Percentage) */}
        <div className="mt-4 space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <span className="text-text-primary font-semibold">
              {t('readyRatioLabel', {
                done: formatNumber(readiness.mandatoryCompleted, locale),
                total: formatNumber(readiness.mandatoryTotal, locale),
              })}
              {remainingMandatory > 0 ? (
                <span className="text-text-secondary ml-2 text-xs font-medium">
                  ({t('remainingCount', { count: formatNumber(remainingMandatory, locale) })})
                </span>
              ) : null}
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

        {/* CATEGORY 1: আবশ্যক কাগজপত্র (Core Required) */}
        {coreRequiredDocs.length > 0 ? (
          <div className="mt-3.5 space-y-1.5">
            <h4 className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
              {t('categories.required')}
            </h4>
            <ul className="space-y-1.5">
              {coreRequiredDocs.map((doc) =>
                renderSingleChecklistRow(doc, t('statusEssential'), 'required'),
              )}
            </ul>
          </div>
        ) : null}

        {/* CATEGORY 2: যেকোনো একটি গ্রহণযোগ্য দলিল (Alternative Accepted Documents) */}
        {alternativeGroups.length > 0 ? (
          <div className="mt-4 space-y-2">
            <h4 className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
              {t('categories.alternative')}
            </h4>
            <ul className="space-y-2">
              {alternativeGroups.map((req) => {
                const satisfied = isRequirementSatisfied(req, checkedIds);
                return (
                  <li
                    key={req.id}
                    className={cn(
                      'rounded-[var(--radius-md)] border p-3 transition-colors duration-150 sm:p-3.5',
                      satisfied
                        ? 'border-success-border bg-success-bg/45'
                        : 'border-border-subtle bg-canvas',
                    )}
                  >
                    <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-text-primary text-sm font-bold">
                          {t(`docs.${req.groupTitleKey}`)}
                        </p>
                        <p className="text-text-secondary text-xs">
                          {t(`docs.${req.groupDescKey}`)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'shrink-0 rounded-[6px] border px-2.5 py-0.5 text-xs font-semibold',
                          satisfied
                            ? 'border-success-border bg-success-bg text-success'
                            : 'border-brand-tint-border bg-brand-tint text-brand-primary',
                        )}
                      >
                        {satisfied ? t('statusReady') : t('statusChooseOne')}
                      </span>
                    </div>
                    <div className="border-border-subtle/80 space-y-2 border-t pt-2">
                      {req.options.map((opt) => (
                        <Checkbox
                          key={opt.id}
                          id={`doc-check-${opt.id}`}
                          checked={checkedIds.includes(opt.id)}
                          onCheckedChange={() => onToggleDoc(opt.id)}
                          label={t(`docs.${opt.titleKey}`)}
                          description={t(`docs.${opt.descKey}`)}
                        />
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        {/* CATEGORY 3: প্রযোজ্য ক্ষেত্রে প্রয়োজনীয় (Conditional Required) */}
        {conditionalDocs.length > 0 ? (
          <div className="mt-4 space-y-2">
            <h4 className="text-warning text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
              {t('categories.conditional')}
            </h4>
            <ul className="space-y-2">
              {conditionalDocs.map((doc) =>
                renderSingleChecklistRow(doc, t('statusConditional'), 'conditional'),
              )}
            </ul>
          </div>
        ) : null}

        {/* CATEGORY 4: সহায়ক কাগজপত্র (Optional Supporting — Never Reduces Readiness %) */}
        {plan.supportingDocuments.length > 0 ? (
          <div className="border-border-subtle mt-4 space-y-2 border-t pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-text-secondary text-xs font-bold tracking-wider uppercase">
                {t('categories.supporting')}
              </h4>
              <span className="text-text-secondary text-xs tabular-nums">
                {t('supportingCountNote', {
                  done: formatNumber(readiness.supportingCompleted, locale),
                  total: formatNumber(readiness.supportingTotal, locale),
                })}
              </span>
            </div>
            <ul className="space-y-2">
              {plan.supportingDocuments.map((doc) =>
                renderSingleChecklistRow(doc, t('statusHelpful'), 'supporting'),
              )}
            </ul>
          </div>
        ) : null}

        {/* CATEGORY 5: আবেদন জমার পর প্রয়োজনীয় (Post-Submission — Excluded from Readiness) */}
        <div className="border-border-subtle bg-surface-subtle/50 mt-4 rounded-[var(--radius-md)] border border-dashed p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-text-secondary text-xs font-bold tracking-wider uppercase">
              {t('categories.postSubmission')}
            </h4>
            <span className="border-border-subtle bg-surface text-text-secondary rounded-[6px] border px-2.5 py-0.5 text-xs font-semibold">
              {t('statusAfterOnline')}
            </span>
          </div>
          <p className="text-text-primary mt-1.5 text-sm font-bold">
            {t(`docs.${plan.postSubmissionItem.titleKey}`)}
          </p>
          <p className="text-text-secondary mt-0.5 text-xs leading-relaxed">
            {t(`docs.${plan.postSubmissionItem.descKey}`)}
          </p>
        </div>

        {/* Readiness Status Banner (Never implies legal approval) + Print/Download/Apply Controls */}
        <div
          className={cn(
            'mt-4 space-y-3 rounded-[var(--radius-md)] border p-4',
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
                {readiness.allMandatoryReady
                  ? t('allReadyHeadline')
                  : t('remainingHeadline', { count: formatNumber(remainingMandatory, locale) })}
              </p>
              <p className="text-text-secondary text-xs leading-relaxed sm:text-sm">
                {readiness.allMandatoryReady ? t('readyBannerBody') : t('savedLocallyBody')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button asChild size="sm" className="min-h-[42px]">
              <Link href="/services/birth/apply">
                <span>{t('startApplyBtn')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onPrintChecklist}
              className="min-h-[42px]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{t('printChecklistBtn')}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onDownloadChecklist}
              className="min-h-[42px]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t('downloadChecklistBtn')}</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onResetAll}
              className="min-h-[42px]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t('startOverBtn')}</span>
            </Button>
          </div>
        </div>

        <p className="text-text-secondary mt-3 text-xs leading-relaxed">{t('demoDisclaimer')}</p>
      </div>
    </section>
  );
}
