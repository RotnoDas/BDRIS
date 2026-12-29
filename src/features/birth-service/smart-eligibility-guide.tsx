'use client';

import * as React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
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
import { FormalProgressBar } from '@/components/ui/sovereign-motion';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import type { DevicePrivacyMode } from '@/lib/device-privacy';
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
import type {
  BirthAssistantConfirmedMap,
  BirthAssistantField,
  BirthAssistantInvalidationReason,
  BirthAssistantMode,
  BirthAssistantValues,
} from '@/lib/registration-assistant';
import {
  type AgeGroup,
  type ApplicantRelation,
  type BirthPlace,
  type EligibilityPlan,
  type RegistrationLocation,
} from './eligibility-data';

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

export interface BirthAssistantQuestionsProps {
  confirmed: BirthAssistantConfirmedMap;
  invalidations: readonly BirthAssistantInvalidationReason[];
  onSelectField: <K extends BirthAssistantField>(field: K, value: BirthAssistantValues[K]) => void;
  onResetAll: () => void;
  mobileStep: number;
  onMobileStepChange: (step: number) => void;
}

/**
 * Interactive 4-Question Radio-Card Panel (Desktop: all 4 questions side-by-side with Summary;
 * Mobile: compact progressive disclosure 1 question at a time with tappable answer pills).
 * Only explicitly confirmed fields render as selected — unconfirmed answers stay unselected!
 */
export function BirthAssistantQuestions({
  confirmed,
  invalidations,
  onSelectField,
  onResetAll,
  mobileStep,
  onMobileStepChange,
}: BirthAssistantQuestionsProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations('birthService.guide');
  const tSummary = useTranslations('birthService.summary');
  const tCommon = useTranslations('common');

  const relationOptions = React.useMemo(
    () =>
      confirmed.ageGroup
        ? getAvailableBirthApplicantRelations(confirmed.ageGroup)
        : [
            { value: 'parent' as const, allowed: true },
            { value: 'guardian' as const, allowed: true },
            { value: 'self' as const, allowed: true },
          ],
    [confirmed.ageGroup],
  );

  const sampleWord = t('sampleWord');
  const confirmedOfficeScope =
    confirmed.registrationOffice === 'mission'
      ? 'mission'
      : confirmed.registrationOffice
        ? 'domestic'
        : null;

  const renderAgeQuestion = () => (
    <fieldset className="space-y-2">
      <legend className="text-text-primary flex items-center gap-2 text-sm font-bold sm:text-base">
        <span className="bg-brand-tint text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums">
          {formatNumber(1, locale)}
        </span>
        <span>{t('qAge')}</span>
      </legend>
      <div
        role="radiogroup"
        aria-label={t('qAge')}
        className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 [html[data-large-text=true]_&]:grid-cols-1"
      >
        {AGE_OPTIONS.map((value) => {
          const active = confirmed.ageGroup === value;
          const feeTier = getBirthFeeTierForAge(value);
          // Show exact verified free badge for 0–45d always; show fee badge for post-45d only when office scope is established
          const tierFee =
            feeTier === '0to45'
              ? resolveRegistrationFee('0to45', 'domestic')
              : confirmedOfficeScope
                ? resolveRegistrationFee(feeTier, confirmedOfficeScope)
                : null;
          const badgeFee = tierFee
            ? formatResolvedFee(
                tierFee,
                locale,
                tCommon('free'),
                tierFee.isSampleFee ? sampleWord : undefined,
              )
            : null;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelectField('ageGroup', value)}
              className={cn(
                'flex min-h-[50px] min-w-0 cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-md)] border-[1.5px] px-3 py-1.5 text-left break-words transition-colors duration-150',
                active
                  ? 'border-brand-primary bg-brand-tint text-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                  : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
              )}
            >
              <span className="min-w-0">
                <span className="block text-sm leading-snug font-bold">{t(`age.${value}`)}</span>
                {badgeFee ? (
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
                ) : null}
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
    <fieldset className="space-y-2">
      <legend className="text-text-primary flex items-center gap-2 text-sm font-bold sm:text-base">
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
          const active = confirmed.birthLocation === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelectField('birthLocation', value)}
              className={cn(
                'flex min-h-[46px] min-w-0 cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-md)] border-[1.5px] px-3 py-1.5 text-left text-sm leading-snug font-semibold transition-colors duration-150',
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
    <fieldset className="space-y-2">
      <legend className="text-text-primary flex items-center gap-2 text-sm font-bold sm:text-base">
        <span className="bg-brand-tint text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums">
          {formatNumber(3, locale)}
        </span>
        <span>{t('qRelation')}</span>
      </legend>
      {invalidations.includes('selfInvalidatedForMinor') ? (
        <p
          role="status"
          className="border-warning-border bg-warning-bg text-warning rounded-[8px] border px-2.5 py-1.5 text-xs font-semibold"
        >
          {tSummary('invalidationSelfMinor')}
        </p>
      ) : null}
      <div
        role="radiogroup"
        aria-label={t('qRelation')}
        className="grid grid-cols-1 gap-2 sm:grid-cols-3 [html[data-large-text=true]_&]:grid-cols-1"
      >
        {relationOptions.map(({ value, allowed, unavailableReasonKey }) => {
          const Icon = RELATION_ICONS[value];
          const active = confirmed.applicantRelationship === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={!allowed}
              onClick={() => onSelectField('applicantRelationship', value)}
              className={cn(
                'flex min-h-[48px] min-w-0 items-center justify-between gap-2 rounded-[var(--radius-md)] border-[1.5px] px-3 py-1.5 text-left text-sm leading-snug font-semibold transition-colors duration-150',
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
    <fieldset className="space-y-2">
      <legend className="text-text-primary flex items-center gap-2 text-sm font-bold sm:text-base">
        <span className="bg-brand-tint text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums">
          {formatNumber(4, locale)}
        </span>
        <span>{t('qLocation')}</span>
      </legend>
      <p className="text-text-secondary text-xs leading-relaxed">{t('locationDistinctionNote')}</p>
      {invalidations.includes('birthplaceOfficeInvalidForAbroad') ? (
        <p
          role="status"
          className="border-warning-border bg-warning-bg text-warning rounded-[8px] border px-2.5 py-1.5 text-xs font-semibold"
        >
          {tSummary('invalidationBirthplaceAbroad')}
        </p>
      ) : null}
      <div
        role="radiogroup"
        aria-label={t('qLocation')}
        className="grid grid-cols-1 gap-2 sm:grid-cols-3 [html[data-large-text=true]_&]:grid-cols-1"
      >
        {LOCATION_OPTIONS.map(({ value, icon: Icon }) => {
          const unavailable = confirmed.birthLocation === 'abroad' && value === 'birthplace';
          const active = confirmed.registrationOffice === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={unavailable}
              onClick={() => onSelectField('registrationOffice', value)}
              className={cn(
                'flex min-h-[48px] min-w-0 items-center justify-between gap-2 rounded-[var(--radius-md)] border-[1.5px] px-3 py-1.5 text-left text-sm leading-snug font-semibold transition-colors duration-150',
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
    confirmed.ageGroup ? t(`age.${confirmed.ageGroup}`) : tSummary('notSelectedYet'),
    confirmed.birthLocation ? t(`place.${confirmed.birthLocation}`) : tSummary('notSelectedYet'),
    confirmed.applicantRelationship
      ? t(`relation.${confirmed.applicantRelationship}`)
      : tSummary('notSelectedYet'),
    confirmed.registrationOffice
      ? t(`location.${confirmed.registrationOffice}`)
      : tSummary('notSelectedYet'),
  ];

  return (
    <>
      {/* MOBILE PROGRESSIVE DISCLOSURE GUIDED ASSISTANT (< md) */}
      <div className="border-border-subtle bg-surface space-y-3 rounded-[var(--radius-lg)] border p-3.5 shadow-[var(--shadow-xs)] md:hidden">
        <div className="space-y-2">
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
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('startOverBtn')}</span>
            </button>
          </div>
          <div className="bg-surface-subtle h-1.5 w-full overflow-hidden rounded-full">
            <FormalProgressBar
              percent={((mobileStep + 1) / 4) * 100}
              className="bg-brand-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5 [html[data-large-text=true]_&]:grid-cols-1">
            {QUESTION_STEP_KEYS.map((stepKey, idx) => {
              const isCurrent = mobileStep === idx;
              return (
                <button
                  key={stepKey}
                  type="button"
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => onMobileStepChange(idx)}
                  className={cn(
                    'flex min-h-[46px] min-w-0 cursor-pointer flex-col justify-center rounded-[8px] border px-2.5 py-1 text-left transition-colors',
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
                  <span className="text-text-primary truncate text-xs font-bold">
                    {mobileAnswerValues[idx]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-border-subtle border-t pt-3">
          {mobileStep === 0
            ? renderAgeQuestion()
            : mobileStep === 1
              ? renderPlaceQuestion()
              : mobileStep === 2
                ? renderRelationQuestion()
                : renderLocationQuestion()}
        </div>

        <div className="border-border-subtle flex items-center justify-between gap-2 border-t pt-2.5">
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
      <div className="border-border-subtle bg-surface hidden h-full space-y-3 rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-xs)] md:block">
        {renderAgeQuestion()}
        <div className="border-border-subtle border-t pt-3">{renderPlaceQuestion()}</div>
        <div className="border-border-subtle border-t pt-3">{renderRelationQuestion()}</div>
        <div className="border-border-subtle border-t pt-3">{renderLocationQuestion()}</div>
      </div>
    </>
  );
}

export interface BirthDocumentChecklistProps {
  mode: BirthAssistantMode;
  remainingCount: number;
  deviceMode?: DevicePrivacyMode;
  plan: EligibilityPlan;
  checkedIds: readonly string[];
  onToggleDoc: (id: string) => void;
  onResetChecklist: () => void;
}

/**
 * Full-Width Balanced Document Readiness Checklist (rendered directly underneath Questions + Summary
 * so desktop has ZERO empty right-side void and mobile has ZERO duplicated fee/action blocks!).
 */
export function BirthDocumentChecklist({
  mode,
  remainingCount,
  deviceMode = 'personal',
  plan,
  checkedIds,
  onToggleDoc,
  onResetChecklist,
}: BirthDocumentChecklistProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations('birthService.guide');
  const tSummary = useTranslations('birthService.summary');

  const readiness = React.useMemo(
    () =>
      computeChecklistReadiness(
        plan.mandatoryRequirements,
        plan.supportingDocuments,
        checkedIds,
      ),
    [plan.mandatoryRequirements, plan.supportingDocuments, checkedIds],
  );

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
          'rounded-[var(--radius-md)] border p-2.5 transition-colors duration-150 sm:p-3',
          isChecked
            ? badgeTone === 'supporting'
              ? 'border-info-border bg-info-bg/45'
              : 'border-success-border bg-success-bg/45'
            : badgeTone === 'supporting'
              ? 'border-border-subtle bg-surface-subtle/40 hover:border-brand-primary/50'
              : 'border-border-subtle bg-canvas hover:border-brand-primary',
        )}
      >
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2.5">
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
              'ml-9 shrink-0 self-start rounded-[6px] border px-2 py-0.5 text-xs font-semibold sm:mt-0.5 sm:ml-0',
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
      id="birth-document-checklist"
      aria-labelledby="birth-checklist-heading"
      className="border-brand-tint-border bg-surface scroll-mt-24 rounded-[var(--radius-lg)] border-2 p-3.5 shadow-[var(--shadow-sm)] sm:p-4"
    >
      {/* Compact Header Row (No duplicate fee pill — fee lives cleanly in Personalized Summary above) */}
      <div className="border-border-subtle flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
        <div className="min-w-0 space-y-0.5">
          <h3
            id="birth-checklist-heading"
            tabIndex={-1}
            className="text-text-primary font-serif text-lg font-bold outline-none focus-visible:underline sm:text-xl"
          >
            {t('checklistTitle')}
          </h3>
          <p className="text-text-secondary text-xs sm:text-sm">
            {deviceMode === 'shared' ? t('checklistHintShared') : t('checklistHint')}
          </p>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <span className="border-brand-tint-border bg-brand-tint text-brand-primary rounded-full border px-3 py-1 text-xs font-bold tabular-nums">
            {t('readyRatioLabel', {
              done: formatNumber(readiness.mandatoryCompleted, locale),
              total: formatNumber(readiness.mandatoryTotal, locale),
            })}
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

      {/* Context Banner when showing Initial Example or Partial Confirmed List */}
      {mode !== 'complete' ? (
        <div
          role="status"
          className="border-warning-border bg-warning-bg/75 text-text-primary mt-3 flex items-start gap-2 rounded-[10px] border px-3 py-2 text-xs leading-relaxed font-medium"
        >
          <Info className="text-warning mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {mode === 'initial'
              ? tSummary('checklistExampleNotice')
              : tSummary('checklistPartialNotice', {
                  remaining: formatNumber(remainingCount, locale),
                })}
          </span>
        </div>
      ) : null}

      {/* Balanced Full-Width 2-Column Checklist Grid on Desktop (7 cols Mandatory + 5 cols Supporting, Guidance & Readiness) */}
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-12 lg:gap-5">
        {/* Left 7 Cols: Required, Alternative & Conditional Mandatory Documents */}
        <div className="min-w-0 space-y-3.5 lg:col-span-7">
          {coreRequiredDocs.length > 0 ? (
            <div className="space-y-1.5">
              <h4 className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                {t('categories.required')}
              </h4>
              <ul className="space-y-2">
                {coreRequiredDocs.map((doc) =>
                  renderSingleChecklistRow(doc, t('statusEssential'), 'required'),
                )}
              </ul>
            </div>
          ) : null}

          {alternativeGroups.length > 0 ? (
            <div className="space-y-1.5">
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
                        'rounded-[var(--radius-md)] border p-3 transition-colors duration-150',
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
                            'shrink-0 rounded-[6px] border px-2 py-0.5 text-xs font-semibold',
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

          {conditionalDocs.length > 0 ? (
            <div className="space-y-1.5">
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
        </div>

        {/* Right 5 Cols: Supporting Docs, Post-Submission, Policy Notes & Readiness Confirmation */}
        <div className="min-w-0 space-y-3 lg:col-span-5">
          {/* Dynamic Readiness Status Callout (No duplicated Print/Download/Apply buttons!) */}
          <div
            className={cn(
              'rounded-[var(--radius-md)] border p-3.5',
              readiness.allMandatoryReady
                ? 'border-success-border bg-success-bg'
                : 'border-border-subtle bg-surface-subtle/70',
            )}
          >
            <div className="flex items-start gap-2">
              <CheckCircle2
                className={cn(
                  'mt-0.5 h-5 w-5 shrink-0',
                  readiness.allMandatoryReady ? 'text-success' : 'text-brand-primary',
                )}
                aria-hidden="true"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="text-text-primary text-sm font-bold">
                  {readiness.allMandatoryReady
                    ? t('allReadyHeadline')
                    : t('remainingHeadline', { count: formatNumber(remainingMandatory, locale) })}
                </p>
                <p className="text-text-secondary text-xs leading-relaxed">
                  {readiness.allMandatoryReady
                    ? t('readyBannerBody')
                    : deviceMode === 'shared'
                      ? t('savedSharedBody')
                      : t('savedLocallyBody')}
                </p>
              </div>
            </div>
          </div>

          {plan.supportingDocuments.length > 0 ? (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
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

          <div className="border-border-subtle bg-surface-subtle/50 rounded-[var(--radius-md)] border border-dashed p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-text-secondary text-xs font-bold tracking-wider uppercase">
                {t('categories.postSubmission')}
              </h4>
              <span className="border-border-subtle bg-surface text-text-secondary rounded-[6px] border px-2 py-0.5 text-xs font-semibold">
                {t('statusAfterOnline')}
              </span>
            </div>
            <p className="text-text-primary mt-1 text-sm font-bold">
              {t(`docs.${plan.postSubmissionItem.titleKey}`)}
            </p>
            <p className="text-text-secondary mt-0.5 text-xs leading-relaxed">
              {t(`docs.${plan.postSubmissionItem.descKey}`)}
            </p>
          </div>

          <div className="border-info-border bg-info-bg/70 rounded-[var(--radius-md)] border p-3">
            <div className="flex items-start gap-2">
              <Info className="text-info mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <ul className="text-text-primary space-y-1 text-xs leading-relaxed">
                {plan.advisoryKeys.map((key) => (
                  <li key={key}>{t(`advisories.${key}`)}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
