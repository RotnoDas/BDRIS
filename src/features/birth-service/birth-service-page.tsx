'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowRight,
  Award,
  Baby,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileCheck2,
  FilePenLine,
  FileSearch,
  FileText,
  FileX2,
  Phone,
  Printer,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Locale } from '@/i18n/config';
import { formatNumber } from '@/lib/format';
import {
  computeChecklistReadiness,
  formatResolvedFee,
  type AlternativeDocumentRequirement,
  type SingleDocumentRequirement,
} from '@/lib/registration-rules';
import {
  acceptExampleSelections,
  buildBirthApplyHref,
  createBirthAssistantState,
  deriveBirthAssistantView,
  resetBirthAssistantState,
  selectBirthAssistantField,
  type BirthAssistantConfirmedMap,
  type BirthAssistantField,
  type BirthAssistantState,
  type BirthAssistantValues,
} from '@/lib/registration-assistant';
import {
  downloadPrintableChecklist,
  type PrintableChecklistGroup,
} from './checklist-export';
import {
  useBirthDocumentChecklist,
  useHasBirthDraft,
} from './eligibility-data';
import { BirthAssistantQuestions, BirthDocumentChecklist } from './smart-eligibility-guide';

const QUICK_OVERVIEW_TILES = [
  { key: 'fee', icon: CreditCard },
  { key: 'formTime', icon: Clock },
  { key: 'office', icon: Building2 },
  { key: 'collection', icon: Award },
] as const;

const DETAILED_OVERVIEW_ITEMS = [
  { key: 'whoCanApply', icon: Users, demoTag: false },
  { key: 'requiredDocs', icon: FileText, demoTag: false },
  { key: 'fees', icon: CreditCard, demoTag: true },
  { key: 'processingTime', icon: Clock, demoTag: true },
  { key: 'whereToSubmit', icon: Building2, demoTag: false },
  { key: 'howToCollect', icon: Award, demoTag: false },
] as const;

const PROCESS_STEPS = [
  { key: 'prepare', icon: FileText },
  { key: 'submit', icon: Baby },
  { key: 'verify', icon: Building2 },
  { key: 'fee', icon: CreditCard },
  { key: 'collect', icon: Award },
] as const;

const RELATED_SERVICES = [
  { key: 'correction', href: '/services/birth/correction', icon: FilePenLine },
  { key: 'reprint', href: '/services/birth/reprint', icon: Printer },
  { key: 'verify', href: '/verify', icon: ShieldCheck },
  { key: 'track', href: '/track', icon: FileSearch },
  { key: 'print', href: '/print', icon: FileCheck2 },
  { key: 'cancel', href: '/services/birth/cancel', icon: FileX2 },
] as const;

export function BirthServicePage({
  incomingSelections = {},
}: {
  incomingSelections?: BirthAssistantConfirmedMap;
} = {}) {
  const locale = useLocale() as Locale;
  const t = useTranslations('birthService');
  const tHeader = useTranslations('header');
  const tCommon = useTranslations('common');

  // Strict 3-state model: INITIAL (example only) -> PARTIAL (confirmed subset) -> COMPLETE (all 4 confirmed)
  const [assistantState, setAssistantState] = React.useState<BirthAssistantState>(() =>
    createBirthAssistantState(incomingSelections),
  );
  const [mobileStep, setMobileStep] = React.useState(() => {
    if (incomingSelections.ageGroup && !incomingSelections.birthLocation) return 1;
    return 0;
  });
  const { checkedIds, toggleDoc, resetChecklist, deviceMode } = useBirthDocumentChecklist();
  const hasSavedDraft = useHasBirthDraft();
  const [liveStatus, setLiveStatus] = React.useState('');

  const view = React.useMemo(() => deriveBirthAssistantView(assistantState), [assistantState]);
  const { mode, plan } = view;
  const displayValues =
    mode === 'initial' ? assistantState.exampleValues : assistantState.confirmed;

  const readiness = React.useMemo(
    () =>
      computeChecklistReadiness(
        plan.mandatoryRequirements,
        plan.supportingDocuments,
        checkedIds,
      ),
    [plan.mandatoryRequirements, plan.supportingDocuments, checkedIds],
  );
  const completedCount = readiness.mandatoryCompleted;
  const totalMandatory = readiness.mandatoryTotal;
  const remainingMandatory = Math.max(0, totalMandatory - completedCount);
  const progressPct = readiness.mandatoryPct;

  const feeDisplay = view.feeRule
    ? formatResolvedFee(
        view.feeRule,
        locale,
        tCommon('free'),
        view.feeRule.isSampleFee ? t('guide.sampleWord') : undefined,
      )
    : assistantState.confirmed.ageGroup
      ? t('summary.feePendingOffice')
      : t('summary.feePendingAge');

  const officeDisplay = view.officeKey
    ? t(`summary.officeType.${view.officeKey}`)
    : t('summary.officePending');

  const applyHref = React.useMemo(
    () => buildBirthApplyHref(assistantState.confirmed),
    [assistantState.confirmed],
  );

  const nextActionText =
    mode === 'initial'
      ? t('summary.nextActionInitial')
      : mode === 'partial'
        ? t('summary.nextActionPartial', {
            remaining: formatNumber(view.remainingCount, locale),
          })
        : readiness.allMandatoryReady
          ? t('summary.nextActionReady')
          : t('summary.nextActionRemaining', {
              count: formatNumber(remainingMandatory, locale),
            });

  const handleJumpToAssistant = () => {
    const heading = document.getElementById('eligibility-guide-heading');
    if (heading) {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      heading.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      window.setTimeout(() => {
        heading.focus({ preventScroll: true });
      }, reduced ? 0 : 260);
    }
  };

  const handleJumpToChecklist = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const section = document.getElementById('birth-document-checklist');
    const heading = document.getElementById('birth-checklist-heading');
    if (section) {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      section.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      window.setTimeout(() => {
        heading?.focus({ preventScroll: true });
      }, reduced ? 0 : 260);
    }
  };

  const handleSelectField = React.useCallback(
    <K extends BirthAssistantField>(field: K, value: BirthAssistantValues[K]) => {
      setAssistantState((prev) => {
        const next = selectBirthAssistantField(prev, field, value);
        const nextView = deriveBirthAssistantView(next);
        const nextFee = nextView.feeRule
          ? formatResolvedFee(
              nextView.feeRule,
              locale,
              tCommon('free'),
              nextView.feeRule.isSampleFee ? t('guide.sampleWord') : undefined,
            )
          : t('summary.feePendingOffice');
        setLiveStatus(
          t('summary.liveAnnouncement', {
            fee: nextFee,
            count: formatNumber(nextView.plan.mandatoryRequirements.length, locale),
          }),
        );
        return next;
      });
    },
    [locale, t, tCommon],
  );

  const handleAcceptExample = React.useCallback(() => {
    setAssistantState((prev) => {
      const next = acceptExampleSelections(prev);
      const nextView = deriveBirthAssistantView(next);
      const nextFee = nextView.feeRule
        ? formatResolvedFee(
            nextView.feeRule,
            locale,
            tCommon('free'),
            nextView.feeRule.isSampleFee ? t('guide.sampleWord') : undefined,
          )
        : tCommon('free');
      setLiveStatus(
        t('summary.liveAnnouncement', {
          fee: nextFee,
          count: formatNumber(nextView.plan.mandatoryRequirements.length, locale),
        }),
      );
      return next;
    });
  }, [locale, t, tCommon]);

  const handleResetAll = () => {
    setAssistantState(resetBirthAssistantState());
    resetChecklist();
    setMobileStep(0);
    setLiveStatus(t('guide.resetAllAnnouncement'));
  };

  const buildChecklistGroups = React.useCallback((): PrintableChecklistGroup[] => {
    const coreDocs = plan.mandatoryRequirements.filter(
      (r): r is SingleDocumentRequirement => r.kind === 'single' && r.category === 'required',
    );
    const altGroups = plan.mandatoryRequirements.filter(
      (r): r is AlternativeDocumentRequirement => r.kind === 'alternativeGroup',
    );
    const condDocs = plan.mandatoryRequirements.filter(
      (r): r is SingleDocumentRequirement => r.kind === 'single' && r.category === 'conditional',
    );

    return [
      {
        heading: t('guide.categories.required'),
        items: coreDocs.map((d) => ({
          title: t(`guide.docs.${d.titleKey}`),
          desc: t(`guide.docs.${d.descKey}`),
          checked: checkedIds.includes(d.id),
        })),
      },
      {
        heading: t('guide.categories.alternative'),
        items: altGroups.flatMap((g) =>
          g.options.map((o) => ({
            title: `${t(`guide.docs.${g.groupTitleKey}`)} — ${t(`guide.docs.${o.titleKey}`)}`,
            desc: t(`guide.docs.${o.descKey}`),
            checked: checkedIds.includes(o.id),
          })),
        ),
      },
      {
        heading: t('guide.categories.conditional'),
        items: condDocs.map((d) => ({
          title: t(`guide.docs.${d.titleKey}`),
          desc: t(`guide.docs.${d.descKey}`),
          checked: checkedIds.includes(d.id),
        })),
      },
      {
        heading: t('guide.categories.supporting'),
        items: plan.supportingDocuments.map((d) => ({
          title: t(`guide.docs.${d.titleKey}`),
          desc: t(`guide.docs.${d.descKey}`),
          checked: checkedIds.includes(d.id),
        })),
      },
      {
        heading: t('guide.categories.postSubmission'),
        items: [
          {
            title: t(`guide.docs.${plan.postSubmissionItem.titleKey}`),
            desc: t(`guide.docs.${plan.postSubmissionItem.descKey}`),
            checked: false,
          },
        ],
      },
    ];
  }, [plan, checkedIds, t]);

  const handlePrintChecklist = () => {
    if (typeof window !== 'undefined') window.print();
  };

  const handleDownloadChecklist = () => {
    downloadPrintableChecklist({
      locale,
      portalTitle: tHeader('brandTitle'),
      sheetTitle: t('printSheet.title'),
      generatedLabel: t('printSheet.noPersonalDataNote'),
      conditionsHeading: t('summary.title'),
      conditions: [
        {
          label: t('summary.ageLabel'),
          value: displayValues.ageGroup
            ? t(`guide.age.${displayValues.ageGroup}`)
            : t('summary.notSelectedYet'),
        },
        {
          label: t('summary.birthPlaceLabel'),
          value: displayValues.birthLocation
            ? t(`guide.place.${displayValues.birthLocation}`)
            : t('summary.notSelectedYet'),
        },
        {
          label: t('summary.applicantLabel'),
          value: displayValues.applicantRelationship
            ? t(`guide.relation.${displayValues.applicantRelationship}`)
            : t('summary.notSelectedYet'),
        },
        { label: t('summary.officeLabel'), value: officeDisplay },
        { label: t('summary.feeLabel'), value: feeDisplay },
      ],
      readinessLabel: t('summary.docsProgressLabel'),
      readinessSummary: `${formatNumber(completedCount, locale)} / ${formatNumber(totalMandatory, locale)} (${formatNumber(progressPct, locale)}%)`,
      nextStepHeading: t('summary.nextActionLabel'),
      nextStepText: nextActionText,
      groups: buildChecklistGroups(),
      disclaimer: t('guide.demoDisclaimer'),
      printBtnLabel: t('guide.printChecklistBtn'),
    });
  };

  const printableGroups = React.useMemo(() => buildChecklistGroups(), [buildChecklistGroups]);

  return (
    <>
      {/* Polite screen-reader summary announcement without interrupting navigation */}
      <p className="sr-only" role="status" aria-live="polite">
        {liveStatus}
      </p>

      {/* SCREEN INTERFACE (hidden cleanly when printing the personalized A4 checklist) */}
      <div className="no-print pb-6">
        {/* 01. BREADCRUMB: হোম > জন্ম নিবন্ধন */}
        <div className="border-border-subtle bg-surface border-b">
          <div className="bdris-container">
            <Breadcrumb
              items={[
                { label: tCommon('home'), href: '/' },
                { label: t('breadcrumbLabel') },
              ]}
            />
          </div>
        </div>

        {/* 02. COMPACT SERVICE INTRODUCTION HERO */}
        <section className="nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/60 text-white [html[data-contrast=high]_&]:border-white">
          <div className="bdris-container py-4 md:py-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
              <div className="min-w-0 max-w-2xl space-y-1.5">
                <h1 className="font-serif text-[25px] leading-[1.28] font-bold break-words text-white sm:text-[32px] lg:text-[38px]">
                  {t('hero.title')}
                </h1>
                <p className="text-sm leading-relaxed text-white/90 sm:text-base">
                  {t('hero.subtitle')}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center lg:shrink-0 [html[data-large-text=true]_&]:grid-cols-1">
                <Link
                  href={applyHref}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-white px-4 py-2 text-xs font-bold text-[#003E30] shadow-[var(--shadow-sm)] transition-colors hover:bg-[#EAF4F0] sm:min-h-[48px] sm:px-5 sm:text-base [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]"
                >
                  <Baby className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('hero.primaryCta')}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>

                <Link
                  href="/track"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border-[1.5px] border-white/70 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-white hover:bg-white/20 sm:min-h-[48px] sm:px-4 sm:text-base"
                >
                  <FileSearch className="h-4 w-4 shrink-0 text-[#E5C77B]" aria-hidden="true" />
                  <span>{t('hero.trackCta')}</span>
                </Link>
              </div>
            </div>

            {/* Compact Quick-Jump Strip: Documents/Fee Assistant, Application Process, Registration Offices + Draft Resume */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/15 pt-2 text-xs font-semibold sm:mt-3.5 sm:pt-2.5 sm:text-sm">
              <button
                type="button"
                onClick={handleJumpToAssistant}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-[#F3DFA2] underline-offset-4 hover:text-white hover:underline [html[data-contrast=high]_&]:text-white"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('hero.secondaryCta')}</span>
              </button>
              <a
                href="#process-timeline-heading"
                className="inline-flex min-h-[36px] items-center gap-1.5 text-white/90 underline-offset-4 hover:text-white hover:underline"
              >
                <span>{t('hero.quickLinks.process')}</span>
              </a>
              <Link
                href="/help#office-finder"
                className="inline-flex min-h-[36px] items-center gap-1.5 text-white/90 underline-offset-4 hover:text-white hover:underline"
              >
                <span>{t('hero.quickLinks.offices')}</span>
              </Link>
              {hasSavedDraft ? (
                <Link
                  href="/services/birth/apply"
                  className="inline-flex min-h-[36px] items-center gap-1.5 font-bold text-[#F3DFA2] underline-offset-4 hover:text-white hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('hero.resumeDraftBanner')}</span>
                </Link>
              ) : null}
            </div>
          </div>
        </section>

        {/* 03. SERVICE OVERVIEW — 4 Compact Informational Tiles (Zero Invented Processing Times) */}
        <section
          aria-label={t('overviewTiles.regionAria')}
          className="border-border-subtle bg-surface border-b"
        >
          <div className="bdris-container py-2.5 md:py-3">
            <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 [html[data-large-text=true]_&]:grid-cols-1 lg:grid-cols-4 lg:gap-3">
              {QUICK_OVERVIEW_TILES.map(({ key, icon: Icon }) => (
                <div
                  key={key}
                  className="border-border-subtle bg-canvas/70 flex min-w-0 items-start gap-2 rounded-[10px] border px-2.5 py-2"
                >
                  <span className="bg-brand-tint text-brand-primary mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-text-secondary text-xs font-semibold">
                      {t(`overviewTiles.${key}.label`)}
                    </p>
                    <p className="text-text-primary text-xs leading-snug font-bold break-words sm:text-sm">
                      {t(`overviewTiles.${key}.value`)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* MAIN CONTENT WORKSPACE */}
        <div className="bdris-container mt-3 space-y-4 md:mt-5 md:space-y-5">
          {/* 04. SIGNATURE PERSONALIZED REGISTRATION ASSISTANT — Balanced Equal-Height 2-Col Row (ZERO Empty Right Void!) */}
          <section
            id="eligibility-guide"
            aria-labelledby="eligibility-guide-heading"
            className="scroll-mt-20 space-y-3"
          >
            <div className="space-y-0.5">
              <p className="text-brand-secondary text-xs font-bold tracking-wider uppercase">
                {t('guide.eyebrow')}
              </p>
              <h2
                id="eligibility-guide-heading"
                tabIndex={-1}
                className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold outline-none focus-visible:underline md:text-[26px] md:leading-[1.32]"
              >
                {t('guide.title')}
              </h2>
              <p className="text-text-secondary max-w-[65ch] text-sm sm:text-[15.5px]">
                {t('guide.subtitle')}
              </p>
            </div>

            <div className="grid items-stretch gap-3.5 lg:grid-cols-12 lg:gap-5">
              {/* Left ~58%: Guided 4-Question Selection Panel */}
              <div id="birth-assistant-questions" className="min-w-0 lg:col-span-7">
                <BirthAssistantQuestions
                  confirmed={assistantState.confirmed}
                  invalidations={assistantState.lastInvalidations}
                  onSelectField={handleSelectField}
                  onResetAll={handleResetAll}
                  mobileStep={mobileStep}
                  onMobileStepChange={setMobileStep}
                />
              </div>

              {/* Right ~42%: Single Authoritative 3-State Result Summary (Initial / Partial / Complete) */}
              <aside aria-label={t('summary.ariaLabel')} className="min-w-0 lg:col-span-5">
                <Card accentTop variant="elevated" className="flex h-full flex-col justify-between">
                  <CardHeader className="pb-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        data-assistant-mode={mode}
                        className={
                          mode === 'complete'
                            ? 'border-success-border bg-success-bg text-success inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold'
                            : mode === 'partial'
                              ? 'border-info-border bg-info-bg text-info inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold'
                              : 'border-warning-border bg-warning-bg text-warning inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold'
                        }
                      >
                        {mode === 'complete'
                          ? t('summary.confirmedBadge')
                          : mode === 'partial'
                            ? t('summary.partialBadge', {
                                done: formatNumber(view.confirmedCount, locale),
                                total: formatNumber(view.totalCount, locale),
                              })
                            : t('summary.preliminaryBadge')}
                      </span>
                      {mode === 'initial' ? (
                        <button
                          type="button"
                          onClick={handleAcceptExample}
                          className="text-brand-primary cursor-pointer text-xs font-bold underline underline-offset-4 hover:opacity-80"
                        >
                          {t('summary.confirmDefaultBtn')}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleJumpToAssistant}
                          className="text-brand-primary cursor-pointer text-xs font-bold underline underline-offset-4 hover:opacity-80"
                        >
                          {t('summary.editSelectionBtn')}
                        </button>
                      )}
                    </div>
                    <CardTitle as="h3" className="pt-1 text-base sm:text-lg">
                      {mode === 'complete'
                        ? t('summary.title')
                        : mode === 'partial'
                          ? t('summary.partialTitle')
                          : t('summary.preliminaryTitle')}
                    </CardTitle>
                    {mode === 'initial' ? (
                      <p className="text-text-secondary text-xs leading-relaxed">
                        {t('summary.preliminaryNote')}
                      </p>
                    ) : mode === 'partial' ? (
                      <p className="text-text-secondary text-xs leading-relaxed font-medium">
                        {view.isIncomingAgeAndOfficePartial
                          ? t('summary.incomingAgeOfficeNote')
                          : t('summary.partialProgressNote', {
                              done: formatNumber(view.confirmedCount, locale),
                              total: formatNumber(view.totalCount, locale),
                              remaining: formatNumber(view.remainingCount, locale),
                            })}
                      </p>
                    ) : null}
                  </CardHeader>

                  <CardContent className="flex flex-1 flex-col justify-between space-y-3">
                    {/* Compact 2-Col Metadata Grid + Fee (Displays ONLY confirmed values in partial/complete) */}
                    <dl className="border-border-subtle bg-canvas grid grid-cols-2 gap-x-3 gap-y-2 rounded-[var(--radius-md)] border p-3 text-xs sm:text-sm">
                      <div className="min-w-0">
                        <dt className="text-text-secondary text-xs font-medium">
                          {t('summary.ageLabel')}
                        </dt>
                        <dd
                          className={
                            displayValues.ageGroup
                              ? 'text-text-primary font-bold'
                              : 'text-text-muted font-medium italic'
                          }
                        >
                          {displayValues.ageGroup
                            ? t(`guide.age.${displayValues.ageGroup}`)
                            : t('summary.notSelectedYet')}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-text-secondary text-xs font-medium">
                          {t('summary.birthPlaceLabel')}
                        </dt>
                        <dd
                          className={
                            displayValues.birthLocation
                              ? 'text-text-primary font-bold'
                              : 'text-text-muted font-medium italic'
                          }
                        >
                          {displayValues.birthLocation
                            ? t(`guide.place.${displayValues.birthLocation}`)
                            : t('summary.notSelectedYet')}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-text-secondary text-xs font-medium">
                          {t('summary.applicantLabel')}
                        </dt>
                        <dd
                          className={
                            displayValues.applicantRelationship
                              ? 'text-text-primary font-bold'
                              : 'text-text-muted font-medium italic'
                          }
                        >
                          {displayValues.applicantRelationship
                            ? t(`guide.relation.${displayValues.applicantRelationship}`)
                            : t('summary.notSelectedYet')}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-text-secondary text-xs font-medium">
                          {t('summary.feeLabel')}
                        </dt>
                        <dd
                          className={
                            view.feeRule
                              ? 'text-brand-primary font-serif text-base font-bold tabular-nums [html[data-contrast=high]_&]:text-white'
                              : 'text-text-secondary text-xs leading-snug font-semibold'
                          }
                        >
                          {feeDisplay}
                        </dd>
                      </div>
                      <div className="border-border-subtle col-span-2 border-t pt-2">
                        <dt className="text-text-secondary text-xs font-medium">
                          {t('summary.officeLabel')}
                        </dt>
                        <dd
                          className={
                            view.officeKey
                              ? 'text-text-primary text-xs font-bold sm:text-sm'
                              : 'text-text-muted text-xs font-medium italic sm:text-sm'
                          }
                        >
                          {officeDisplay}
                        </dd>
                      </div>
                    </dl>

                    {/* Readiness Progress Meter (Single Instance across Page) */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-text-secondary">
                          {t('guide.readyRatioLabel', {
                            done: formatNumber(completedCount, locale),
                            total: formatNumber(totalMandatory, locale),
                          })}
                        </span>
                        <span className="text-brand-primary font-bold tabular-nums">
                          {formatNumber(progressPct, locale)}%
                        </span>
                      </div>
                      <div
                        className="bg-surface-subtle h-2 w-full overflow-hidden rounded-full"
                        role="progressbar"
                        aria-label={t('guide.progressAria')}
                        aria-valuenow={progressPct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className="bg-brand-primary h-full rounded-full transition-all duration-200"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Actionable "এখন আপনার করণীয়" Box */}
                    <div className="border-brand-tint-border bg-brand-tint/55 rounded-[10px] border p-2.5">
                      <p className="text-brand-primary text-xs font-bold tracking-wide uppercase [html[data-contrast=high]_&]:text-white">
                        {t('summary.nextActionLabel')}
                      </p>
                      <p className="text-text-primary mt-0.5 text-xs leading-relaxed font-semibold sm:text-sm">
                        {nextActionText}
                      </p>
                    </div>

                    {/* Contextual Checklist Jump Anchor (Visible once personalized requirements exist; never blocks CTA) */}
                    {mode === 'partial' || mode === 'complete' ? (
                      <a
                        href="#birth-document-checklist"
                        onClick={handleJumpToChecklist}
                        data-checklist-jump-link="true"
                        className="border-brand-tint-border bg-surface text-brand-primary hover:border-brand-primary hover:bg-brand-tint/60 flex min-h-[40px] items-center justify-between gap-2 rounded-[9px] border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm"
                      >
                        <span className="inline-flex items-center gap-2">
                          <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{t('summary.viewChecklistLink')}</span>
                        </span>
                        <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </a>
                    ) : null}

                    {/* Single Authoritative Action Set: Apply (with confirmed context), Print, Download, Start Over */}
                    <div className="space-y-2">
                      <Button asChild size="sm" className="min-h-[46px] w-full text-sm sm:text-base">
                        <Link href={applyHref}>
                          <span>{t('hero.primaryCta')}</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </Button>

                      <div className="grid grid-cols-3 gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handlePrintChecklist}
                          className="min-h-[40px] w-full px-2 text-xs"
                        >
                          <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{t('guide.printShortBtn')}</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleDownloadChecklist}
                          className="min-h-[40px] w-full px-2 text-xs"
                        >
                          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{t('guide.downloadShortBtn')}</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleResetAll}
                          className="min-h-[40px] w-full px-2 text-xs"
                        >
                          <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{t('guide.resetShortBtn')}</span>
                        </Button>
                      </div>
                    </div>

                    <p className="text-text-secondary text-xs leading-relaxed">
                      {t('summary.demoNote')}
                    </p>
                  </CardContent>
                </Card>
              </aside>
            </div>
          </section>

          {/* 05. FULL-WIDTH BALANCED DOCUMENT READINESS CHECKLIST (Directly Underneath Assistant) */}
          <BirthDocumentChecklist
            mode={mode}
            remainingCount={view.remainingCount}
            deviceMode={deviceMode}
            plan={plan}
            checkedIds={checkedIds}
            onToggleDoc={toggleDoc}
            onResetChecklist={resetChecklist}
          />

          {/* 06. APPLICATION JOURNEY — Connected Horizontal Desktop Timeline / Vertical Mobile Timeline */}
          <section
            aria-labelledby="process-timeline-heading"
            className="border-border-subtle space-y-2.5 border-t pt-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="min-w-0 space-y-0.5">
                <p className="text-brand-secondary text-xs font-bold tracking-wider uppercase">
                  {t('process.eyebrow')}
                </p>
                <h2
                  id="process-timeline-heading"
                  className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold md:text-[26px]"
                >
                  {t('process.title')}
                </h2>
              </div>
              <Link
                href="/guides/process"
                className="text-brand-primary hover:text-brand-secondary inline-flex min-h-[44px] shrink-0 items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline"
              >
                <span>{t('process.fullGuideLink')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="border-border-subtle bg-surface rounded-[14px] border p-3.5 shadow-[var(--shadow-xs)] sm:p-4">
              <ol className="relative grid grid-cols-1 gap-2.5 lg:grid-cols-5 lg:gap-4">
                {/* Desktop horizontal connecting rail */}
                <span
                  aria-hidden="true"
                  className="border-brand-primary/35 pointer-events-none absolute top-5 right-[10%] left-[10%] hidden border-t-2 border-dashed lg:block"
                />
                {PROCESS_STEPS.map(({ key, icon: Icon }, idx) => (
                  <li
                    key={key}
                    className="relative flex items-start gap-3 lg:flex-col lg:items-start lg:gap-2"
                  >
                    {/* Mobile vertical connecting rail */}
                    {idx < PROCESS_STEPS.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className="border-brand-primary/35 pointer-events-none absolute top-8 bottom-[-12px] left-[15px] border-l-2 border-dashed lg:hidden"
                      />
                    ) : null}

                    <div className="relative z-10 flex shrink-0 items-center gap-2">
                      <span className="bg-brand-primary text-on-brand ring-brand-tint flex h-8 w-8 items-center justify-center rounded-full font-serif text-xs font-bold tabular-nums ring-2 lg:h-10 lg:w-10 lg:text-sm lg:ring-4">
                        {formatNumber(idx + 1, locale)}
                      </span>
                      <span className="bg-brand-tint text-brand-primary hidden h-7 w-7 items-center justify-center rounded-[6px] lg:flex">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <h3 className="text-text-primary text-sm leading-snug font-bold sm:text-[15px]">
                        {t(`process.steps.${key}.title`)}
                      </h3>
                      <p className="text-text-secondary text-xs leading-relaxed sm:text-[13.5px]">
                        {t(`process.steps.${key}.desc`)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              {/* Explicit distinction between application guidance and live status tracking */}
              <div className="border-border-subtle mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-xs sm:text-sm">
                <p className="text-text-secondary">{t('process.trackDistinctionNote')}</p>
                <Link
                  href="/track"
                  className="text-brand-primary hover:text-brand-secondary inline-flex items-center gap-1 font-bold underline-offset-4 hover:underline"
                >
                  <span>{t('process.trackDistinctionLink')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          {/* 07. DETAILED SERVICE INFORMATION (6 Core Topics Moved Below Assistant as Accessible Compact 2-Column Accordion) */}
          <section
            aria-labelledby="service-overview-heading"
            className="border-border-subtle space-y-2 border-t pt-4"
          >
            <div className="space-y-0.5">
              <p className="text-brand-secondary text-xs font-bold tracking-wider uppercase">
                {t('overview.eyebrow')}
              </p>
              <h2
                id="service-overview-heading"
                className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold md:text-[26px]"
              >
                {t('overview.title')}
              </h2>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {[DETAILED_OVERVIEW_ITEMS.slice(0, 3), DETAILED_OVERVIEW_ITEMS.slice(3)].map(
                (group, colIdx) => (
                  <div
                    key={colIdx}
                    className="border-border-subtle bg-surface rounded-[var(--radius-lg)] border px-4 py-0.5 shadow-[var(--shadow-xs)]"
                  >
                    <Accordion type="single" collapsible>
                      {group.map(({ key, icon: Icon, demoTag }) => (
                        <AccordionItem key={key} value={key}>
                          <AccordionTrigger className="py-2.5">
                            <span className="flex items-center gap-2.5 text-left">
                              <span className="bg-brand-tint text-brand-primary flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px]">
                                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                              <span className="text-sm font-bold">
                                {t(`overview.items.${key}.title`)}
                              </span>
                            </span>
                          </AccordionTrigger>
                          <AccordionContent className="space-y-1.5 pb-2.5 text-sm leading-relaxed">
                            <p>{t(`overview.items.${key}.body`)}</p>
                            {demoTag ? (
                              <p className="text-brand-secondary text-xs font-semibold">
                                {t('overview.demoInlineNote')}
                              </p>
                            ) : null}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </div>
                ),
              )}
            </div>
          </section>

          {/* 08. RELATED SERVICES (All 6 Consistent Compact Tiles — Distinct Reprint vs Print Copy) */}
          <section
            aria-labelledby="related-services-heading"
            className="border-border-subtle space-y-2.5 border-t pt-4"
          >
            <div className="space-y-0.5">
              <p className="text-brand-secondary text-xs font-bold tracking-wider uppercase">
                {t('related.eyebrow')}
              </p>
              <h2
                id="related-services-heading"
                className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold md:text-[26px]"
              >
                {t('related.title')}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 [html[data-large-text=true]_&]:grid-cols-1 sm:gap-3 lg:grid-cols-3">
              {RELATED_SERVICES.map(({ key, href, icon: Icon }) => (
                <Link
                  key={key}
                  href={href}
                  className="group border-border-subtle bg-surface hover:border-brand-primary flex min-w-0 items-center gap-2.5 rounded-[12px] border p-2.5 shadow-[var(--shadow-xs)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[var(--shadow-sm)] sm:items-start sm:gap-3 sm:p-3.5"
                >
                  <span className="bg-brand-tint text-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] transition-colors sm:h-10 sm:w-10">
                    <Icon className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h3 className="text-text-primary group-hover:text-brand-primary flex items-center justify-between gap-1 text-xs leading-snug font-bold sm:text-[15px]">
                      <span className="break-words">{t(`related.items.${key}.title`)}</span>
                      <ArrowRight
                        className="text-brand-primary h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 sm:h-4 sm:w-4"
                        aria-hidden="true"
                      />
                    </h3>
                    <p className="text-text-secondary hidden line-clamp-2 text-xs leading-relaxed sm:block sm:text-sm">
                      {t(`related.items.${key}.desc`)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* 09. FAQ AND CONTEXTUAL SUPPORT */}
          <section
            aria-labelledby="birth-faq-heading"
            className="border-border-subtle space-y-2.5 border-t pt-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="min-w-0 space-y-0.5">
                <p className="text-brand-secondary text-xs font-bold tracking-wider uppercase">
                  {t('faq.eyebrow')}
                </p>
                <h2
                  id="birth-faq-heading"
                  className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold md:text-[26px]"
                >
                  {t('faq.title')}
                </h2>
              </div>
              <Link
                href="/guides/faq"
                className="text-brand-primary hover:text-brand-secondary inline-flex min-h-[40px] shrink-0 items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline"
              >
                <span>{t('faq.allFaqLink')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid items-start gap-3.5 lg:grid-cols-12 lg:gap-5">
              <Card className="lg:col-span-7">
                <CardContent className="px-4 py-1 sm:px-5">
                  <Accordion type="single" collapsible>
                    {(['1', '2', '3', '4', '5', '6'] as const).map((n) => (
                      <AccordionItem key={n} value={`q${n}`}>
                        <AccordionTrigger className="py-2.5">{t(`faq.q${n}`)}</AccordionTrigger>
                        <AccordionContent className="pb-2.5">{t(`faq.a${n}`)}</AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>

              <div className="border-brand-tint-border bg-brand-tint/65 flex flex-col justify-between gap-3 rounded-[var(--radius-lg)] border p-3.5 sm:p-4 lg:col-span-5">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="bg-surface text-brand-primary border-brand-tint-border flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border">
                      <Phone className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <h3 className="text-text-primary text-base font-bold">{t('support.title')}</h3>
                  </div>
                  <p className="text-text-secondary text-sm leading-relaxed">{t('support.body')}</p>
                  <a
                    href="tel:333"
                    className="border-brand-tint-border bg-surface text-brand-primary block rounded-[var(--radius-md)] border px-3.5 py-2.5 text-sm font-bold tabular-nums hover:underline [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white"
                  >
                    {t('support.helplineLine')}
                  </a>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm">
                    <Link href="/help">
                      <span>{t('support.contactBtn')}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/laws">{t('support.lawsBtn')}</Link>
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* DEDICATED PRINT-ONLY A4 CHECKLIST SHEET (Clean Bengali & English Typography, Zero Personal IDs) */}
      <article className="print-only print-sheet mx-auto max-w-[780px] p-4 text-black">
        <header className="border-b-2 border-[#005844] pb-3">
          <p className="text-xs font-bold tracking-wide text-[#005844] uppercase">
            {tHeader('brandTitle')} · {tHeader('brandSubtitle')}
          </p>
          <h1 className="mt-1 font-serif text-xl font-bold text-[#003F32]">
            {t('printSheet.title')}
          </h1>
          <p className="mt-0.5 text-xs text-neutral-700">{t('printSheet.noPersonalDataNote')}</p>
        </header>

        <dl className="mt-4 grid grid-cols-2 gap-3 rounded border border-neutral-300 bg-neutral-50 p-3 text-xs">
          <div>
            <dt className="font-semibold text-neutral-600">{t('summary.ageLabel')}</dt>
            <dd className="font-bold">
              {displayValues.ageGroup
                ? t(`guide.age.${displayValues.ageGroup}`)
                : t('summary.notSelectedYet')}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-neutral-600">{t('summary.birthPlaceLabel')}</dt>
            <dd className="font-bold">
              {displayValues.birthLocation
                ? t(`guide.place.${displayValues.birthLocation}`)
                : t('summary.notSelectedYet')}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-neutral-600">{t('summary.applicantLabel')}</dt>
            <dd className="font-bold">
              {displayValues.applicantRelationship
                ? t(`guide.relation.${displayValues.applicantRelationship}`)
                : t('summary.notSelectedYet')}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-neutral-600">{t('summary.officeLabel')}</dt>
            <dd className="font-bold">{officeDisplay}</dd>
          </div>
          <div>
            <dt className="font-semibold text-neutral-600">{t('summary.feeLabel')}</dt>
            <dd className="font-bold">{feeDisplay}</dd>
          </div>
          <div>
            <dt className="font-semibold text-neutral-600">{t('summary.docsProgressLabel')}</dt>
            <dd className="font-bold">
              {formatNumber(completedCount, locale)} / {formatNumber(totalMandatory, locale)} (
              {formatNumber(progressPct, locale)}%)
            </dd>
          </div>
        </dl>

        <div className="mt-3 rounded border border-[#005844]/40 bg-[#EAF5F0] p-3 text-xs">
          <strong className="block text-[#005844]">{t('summary.nextActionLabel')}:</strong>
          <span>{nextActionText}</span>
        </div>

        <div className="mt-4 space-y-3">
          {printableGroups
            .filter((g) => g.items.length > 0)
            .map((group) => (
              <section key={group.heading} className="space-y-1.5">
                <h2 className="border-b border-neutral-300 pb-1 text-xs font-bold text-[#005844] uppercase">
                  {group.heading}
                </h2>
                <ul className="space-y-1 text-xs">
                  {group.items.map((item) => (
                    <li key={item.title} className="flex items-start gap-2">
                      <span aria-hidden="true" className="font-mono">
                        {item.checked ? '[x]' : '[ ]'}
                      </span>
                      <div>
                        <strong className="block">{item.title}</strong>
                        <span className="text-neutral-700">{item.desc}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>

        <footer className="mt-4 border-t border-neutral-300 pt-2 text-[10.5px] text-neutral-700">
          {t('guide.demoDisclaimer')}
        </footer>
      </article>
    </>
  );
}
