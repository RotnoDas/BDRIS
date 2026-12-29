'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Baby,
  CheckCircle2,
  FileText,
  Globe2,
  HeartHandshake,
  Home,
  Hospital,
  Info,
  MapPin,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import {
  formatResolvedFee,
  resolveBirthEligibilityPlan,
  resolveDeathEligibilityPlan,
  type BirthAgeCategory,
  type BirthPlaceCategory,
  type DeathDelayCategory,
  type DeathPlaceCategory,
  type DocumentRequirementNode,
  type RegistrationOfficeScope,
} from '@/lib/registration-rules';
import { buildBirthApplyHref, buildDeathApplyHref } from '@/lib/registration-assistant';
import { Button } from './button';

export interface FeeDocumentFinderProps {
  className?: string;
}

const BIRTH_AGE_TABS: readonly BirthAgeCategory[] = ['0to45', '46dTo5y', '5yTo18y', '18plus'];
const DEATH_DELAY_TABS: readonly DeathDelayCategory[] = ['0to45', '46dTo5y', 'over5y'];

/**
 * Centralized Fee & Document Finder backed directly by `resolveBirthEligibilityPlan`
 * and `resolveDeathEligibilityPlan` so Birth and Death requirements, hospital vs home
 * evidence, alternative groups, and optional supporting items stay 100% consistent
 * with the Homepage preview, Birth Assistant, Death Guide, and Registration Wizards.
 */
export function FeeDocumentFinder({ className }: FeeDocumentFinderProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations('feeFinder');
  const tBirth = useTranslations('birthService.guide');
  const tDeath = useTranslations('deathService.guide');
  const tCommon = useTranslations('common');

  const [service, setService] = React.useState<'birth' | 'death'>('birth');
  const [scope, setScope] = React.useState<RegistrationOfficeScope>('domestic');
  const [birthAge, setBirthAge] = React.useState<BirthAgeCategory>('0to45');
  const [deathDelay, setDeathDelay] = React.useState<DeathDelayCategory>('0to45');
  const [place, setPlace] = React.useState<BirthPlaceCategory & DeathPlaceCategory>('hospital');

  const birthPlan = React.useMemo(
    () =>
      resolveBirthEligibilityPlan({
        ageGroup: birthAge,
        birthPlace: place,
        relation: birthAge === '18plus' ? 'self' : 'parent',
        location: scope === 'mission' ? 'mission' : place === 'abroad' ? 'permanent' : 'birthplace',
      }),
    [birthAge, place, scope],
  );

  const deathPlan = React.useMemo(
    () =>
      resolveDeathEligibilityPlan({
        delay: deathDelay,
        place,
        scope,
      }),
    [deathDelay, place, scope],
  );

  const activePlan = service === 'birth' ? birthPlan : deathPlan;
  const feeDisplay = formatResolvedFee(
    activePlan.feeRule,
    locale,
    tCommon('free'),
    activePlan.feeRule.isSampleFee ? tCommon('demoBadge') : undefined,
  );

  const translateDocTitle = (key: string) =>
    service === 'birth' ? tBirth(`docs.${key}`) : tDeath(`docs.${key}`);

  const renderRequirement = (req: DocumentRequirementNode) => {
    if (req.kind === 'alternativeGroup') {
      return (
        <li
          key={req.id}
          className="border-border-subtle bg-canvas rounded-[10px] border p-3 text-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-text-primary font-bold">
              {translateDocTitle(req.groupTitleKey)}
            </span>
            <span className="border-brand-tint-border bg-brand-tint text-brand-primary rounded-full border px-2 py-0.5 text-[11px] font-bold">
              {tBirth('statusChooseOne')}
            </span>
          </div>
          <ul className="mt-1.5 space-y-1 pl-1">
            {req.options.map((opt) => (
              <li key={opt.id} className="text-text-secondary flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="text-success mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{translateDocTitle(opt.titleKey)}</span>
              </li>
            ))}
          </ul>
        </li>
      );
    }

    return (
      <li
        key={req.id}
        className="text-text-primary flex items-start justify-between gap-2 text-sm sm:text-base"
      >
        <span className="flex items-start gap-2.5">
          <CheckCircle2 className="text-success mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{translateDocTitle(req.titleKey)}</span>
        </span>
        <span
          className={cn(
            'mt-0.5 shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-bold',
            req.category === 'conditional'
              ? 'border-warning-border bg-warning-bg text-warning'
              : 'border-brand-tint-border bg-brand-tint text-brand-primary',
          )}
        >
          {req.category === 'conditional' ? tBirth('statusConditional') : tBirth('statusEssential')}
        </span>
      </li>
    );
  };

  const applyHref =
    service === 'birth'
      ? buildBirthApplyHref({
          ageGroup: birthAge,
          birthLocation: place,
          registrationOffice: scope === 'mission' ? 'mission' : undefined,
        })
      : buildDeathApplyHref({
          delay: deathDelay,
          officeType: scope === 'mission' ? 'mission' : undefined,
        });

  const serviceGuideHref =
    service === 'birth'
      ? `/services/birth?age=${birthAge}${scope === 'mission' ? '&loc=mission' : ''}#eligibility-guide`
      : '/services/death';

  return (
    <div
      className={cn(
        'border-border-subtle bg-surface space-y-5 rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-xs)] sm:p-6',
        className,
      )}
    >
      {/* Controls Row: Service | Office Scope | Place | Age/Delay */}
      <div className="grid gap-4 md:grid-cols-3">
        <fieldset className="space-y-1.5">
          <legend className="text-text-primary text-xs font-bold tracking-wide uppercase">
            {t('preview.serviceLabel')}
          </legend>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'birth', icon: Baby },
                { id: 'death', icon: HeartHandshake },
              ] as const
            ).map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={service === id}
                onClick={() => setService(id)}
                className={cn(
                  'inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-[9px] border px-2.5 text-xs font-bold transition-colors sm:text-sm',
                  service === id
                    ? 'border-brand-primary bg-brand-primary text-on-brand'
                    : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t(`preview.services.${id}`)}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-1.5">
          <legend className="text-text-primary text-xs font-bold tracking-wide uppercase">
            {t('preview.locationLabel')}
          </legend>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'domestic', icon: MapPin },
                { id: 'mission', icon: Globe2 },
              ] as const
            ).map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={scope === id}
                onClick={() => setScope(id)}
                className={cn(
                  'inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-[9px] border px-2.5 text-xs font-bold transition-colors sm:text-sm',
                  scope === id
                    ? 'border-brand-primary bg-brand-primary text-on-brand'
                    : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t(`preview.locations.${id}`)}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-1.5">
          <legend className="text-text-primary text-xs font-bold tracking-wide uppercase">
            {service === 'birth' ? tBirth('qBirthPlace') : tDeath('placeLabel')}
          </legend>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'hospital', icon: Hospital },
                { id: 'home', icon: Home },
                { id: 'abroad', icon: Globe2 },
              ] as const
            ).map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={place === id}
                onClick={() => setPlace(id)}
                className={cn(
                  'inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1 rounded-[9px] border px-2 text-xs font-bold transition-colors',
                  place === id
                    ? 'border-brand-primary bg-brand-tint text-brand-primary'
                    : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {service === 'birth' ? tBirth(`place.${id}`) : tDeath(`places.${id}`)}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Period / Age Selector */}
      <fieldset className="border-border-subtle space-y-2 border-t pt-4">
        <legend className="text-text-primary text-xs font-bold tracking-wide uppercase">
          {service === 'birth' ? t('preview.periodLabelBirth') : t('preview.periodLabelDeath')}
        </legend>
        {service === 'birth' ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {BIRTH_AGE_TABS.map((opt) => (
              <button
                key={opt}
                type="button"
                aria-pressed={birthAge === opt}
                onClick={() => setBirthAge(opt)}
                className={cn(
                  'min-h-[42px] cursor-pointer rounded-[9px] border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm',
                  birthAge === opt
                    ? 'border-brand-primary bg-brand-tint text-brand-primary'
                    : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
                )}
              >
                {t(`preview.birthAges.${opt}`)}
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {DEATH_DELAY_TABS.map((opt) => (
              <button
                key={opt}
                type="button"
                aria-pressed={deathDelay === opt}
                onClick={() => setDeathDelay(opt)}
                className={cn(
                  'min-h-[42px] cursor-pointer rounded-[9px] border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm',
                  deathDelay === opt
                    ? 'border-brand-primary bg-brand-tint text-brand-primary'
                    : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
                )}
              >
                {t(`preview.periods.${opt}`)}
              </button>
            ))}
          </div>
        )}
      </fieldset>

      {/* Consistent Structured Evidence Output + Fee Card */}
      <div className="border-border-subtle grid gap-6 border-t pt-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-start gap-2">
            <FileText className="text-brand-primary mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <h3 className="text-text-primary text-base font-bold sm:text-lg">
              {tBirth('mandatorySectionTitle')}
            </h3>
          </div>
          <ul className="space-y-2.5">
            {activePlan.mandatoryRequirements.map(renderRequirement)}
          </ul>

          {activePlan.supportingDocuments.length > 0 ? (
            <div className="border-info-border bg-info-bg/45 space-y-2 rounded-[10px] border p-3.5">
              <p className="text-info text-xs font-bold tracking-wider uppercase">
                {tBirth('categories.supporting')} ({tBirth('statusHelpful')})
              </p>
              <ul className="space-y-1.5 text-sm">
                {activePlan.supportingDocuments.map((doc) => (
                  <li key={doc.id} className="text-text-primary flex items-start gap-2">
                    <Info className="text-info mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{translateDocTitle(doc.titleKey)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="border-border-subtle bg-canvas rounded-[10px] border border-dashed p-3 text-xs sm:text-sm">
            <span className="text-text-secondary font-bold uppercase">
              {tBirth('categories.postSubmission')}:
            </span>{' '}
            <span className="text-text-primary font-medium">
              {translateDocTitle(activePlan.postSubmissionItem.titleKey)}
            </span>
          </div>
        </div>

        <div className="border-brand-tint-border bg-brand-tint flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border p-5 lg:col-span-5">
          <div className="space-y-2">
            <span className="text-brand-primary text-xs font-bold tracking-wider uppercase">
              {activePlan.feeRule.isVerifiedFreeRule
                ? t('preview.verifiedFreeHeading')
                : t('feeHeading')}
            </span>
            <p className="text-brand-primary font-serif text-3xl font-bold tabular-nums [html[data-contrast=high]_&]:text-white">
              {feeDisplay}
            </p>
            <p className="text-text-primary text-sm">{t(`preview.offices.${scope}`)}</p>
          </div>

          <div className="border-brand-tint-border space-y-3 border-t pt-4">
            <p className="text-text-secondary flex items-start gap-2 text-xs leading-relaxed">
              <Info className="text-brand-primary mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('feeDisclaimer')}</span>
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Button asChild size="sm" className="w-full sm:w-auto">
                <Link href={applyHref}>
                  <span>{t('applyCta')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                <Link href={serviceGuideHref}>{t('preview.fullChecklistCta')}</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
