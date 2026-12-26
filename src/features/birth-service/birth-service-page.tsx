'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Baby,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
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
import { FormalStagger, FormalStaggerItem } from '@/components/ui/sovereign-motion';
import type { Locale } from '@/i18n/config';
import { formatNumber } from '@/lib/format';
import { computeChecklistReadiness, formatResolvedFee } from '@/lib/registration-rules';
import {
  computeEligibilityPlan,
  DEFAULT_ELIGIBILITY,
  type EligibilitySelection,
  useBirthDocumentChecklist,
  useHasBirthDraft,
} from './eligibility-data';
import { SmartEligibilityGuide } from './smart-eligibility-guide';

const OVERVIEW_ITEMS = [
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
  { key: 'track', href: '/track', icon: FileSearch },
  { key: 'correction', href: '/services/birth/correction', icon: FilePenLine },
  { key: 'reprint', href: '/services/birth/reprint', icon: Printer },
  { key: 'verify', href: '/verify', icon: ShieldCheck },
  { key: 'print', href: '/print', icon: FileCheck2 },
  { key: 'cancel', href: '/services/birth/cancel', icon: FileX2 },
] as const;

export function BirthServicePage() {
  const locale = useLocale() as Locale;
  const t = useTranslations('birthService');
  const tCommon = useTranslations('common');

  const [selection, setSelection] = React.useState<EligibilitySelection>(DEFAULT_ELIGIBILITY);
  const { checkedIds, toggleDoc, resetChecklist } = useBirthDocumentChecklist();
  const hasSavedDraft = useHasBirthDraft();
  const [heroVisible, setHeroVisible] = React.useState(true);
  const [footerVisible, setFooterVisible] = React.useState(false);
  const [hasScrolled, setHasScrolled] = React.useState(false);
  const showMobileDock = hasScrolled && !heroVisible && !footerVisible;
  const heroRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const onScroll = () => {
      setHasScrolled(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    if (typeof IntersectionObserver === 'undefined') {
      return () => window.removeEventListener('scroll', onScroll);
    }
    const heroEl = heroRef.current;
    const footerEl = document.querySelector('footer');

    const observers: IntersectionObserver[] = [];

    if (heroEl) {
      const heroObs = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) setHeroVisible(entry.isIntersecting);
        },
        { threshold: 0.05 },
      );
      heroObs.observe(heroEl);
      observers.push(heroObs);
    }

    if (footerEl) {
      const footerObs = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) setFooterVisible(entry.isIntersecting);
        },
        { threshold: 0.02 },
      );
      footerObs.observe(footerEl);
      observers.push(footerObs);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      for (const obs of observers) obs.disconnect();
    };
  }, []);

  const plan = React.useMemo(() => computeEligibilityPlan(selection), [selection]);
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
  const progressPct = readiness.mandatoryPct;
  const feeDisplay = formatResolvedFee(
    plan.feeRule,
    locale,
    tCommon('free'),
    plan.feeRule.isSampleFee ? t('guide.sampleWord') : undefined,
  );

  return (
    <div className="pb-16">
      {/* 1. BREADCRUMB BAR: হোম > জন্ম নিবন্ধন */}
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

      {/* 2. SOVEREIGN SERVICE INTRODUCTION HERO */}
      <section
        ref={heroRef}
        className="nakshi-pattern-dark bg-brand-dark border-b-4 border-[#B8892B]/55 text-white [html[data-contrast=high]_&]:border-white"
      >
        <div className="bdris-container py-7 md:py-10">
          <div className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
            {/* Left 8 cols: Clear Bengali Introduction + Prominent CTA */}
            <div className="min-w-0 space-y-3.5 lg:col-span-8">
              {/* Restrained institutional civic kicker (zero generic SaaS pill-box wrap on mobile) */}
              <p className="flex items-center gap-2.5 text-xs font-semibold tracking-wide text-[#E5C77B] sm:text-sm [html[data-contrast=high]_&]:text-white">
                <span aria-hidden="true" className="bg-accent-red h-4 w-1 shrink-0 rounded-full" />
                <span>{t('hero.eyebrow')}</span>
              </p>

              <h1 className="heading-hero text-white">{t('hero.title')}</h1>

              <p className="max-w-[60ch] text-base leading-relaxed text-white/90 sm:text-lg">
                {t('hero.subtitle')}
              </p>

              {/* Prominent Primary CTA + Secondary Checklist Jump */}
              <div className="flex flex-col gap-3 pt-1.5 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/services/birth/apply"
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-white px-6 py-3 text-base font-bold text-[#003E30] shadow-[var(--shadow-sm)] transition-colors hover:bg-[#EAF4F0] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]"
                >
                  <Baby className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{t('hero.primaryCta')}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>

                <a
                  href="#eligibility-guide"
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-[var(--radius-sm)] border-[1.5px] border-white/65 bg-white/5 px-5 py-3 text-base font-semibold text-white transition-colors hover:border-white hover:bg-white/15"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{t('hero.secondaryCta')}</span>
                </a>
              </div>

              <p className="flex items-start gap-2 pt-1 text-xs leading-relaxed text-white/80 sm:items-center sm:text-sm">
                <FileCheck2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#E5C77B] sm:mt-0"
                  aria-hidden="true"
                />
                <span>{t('hero.legalNote')}</span>
              </p>
            </div>

            {/* Right 4 cols (Desktop): Sovereign Statutory Entitlement Panel (distinct from interactive Sticky Sidebar below) */}
            <div className="hidden lg:col-span-4 lg:block">
              <div className="rounded-[var(--radius-lg)] border border-[#E5C77B]/40 bg-[#002E24]/80 p-5 text-white shadow-[var(--shadow-md)] [html[data-contrast=high]_&]:border-2 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#101916]">
                <div className="flex items-center gap-3 border-b border-white/15 pb-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E5C77B]/50 bg-white p-0.5">
                    <Image
                      src="/brand/bdris-logo.png"
                      alt=""
                      aria-hidden="true"
                      width={44}
                      height={44}
                      className="h-full w-full object-contain"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="font-serif text-sm font-bold text-white">
                      {t('hero.statutoryTitle')}
                    </p>
                    <p className="text-xs text-white/75">{t('hero.statutorySubtitle')}</p>
                  </div>
                </div>

                <ul className="mt-3.5 space-y-2.5 text-sm">
                  {(['freeWindow', 'bilingual', 'section18'] as const).map((itemKey) => (
                    <li key={itemKey} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#E5C77B]"
                        aria-hidden="true"
                      />
                      <span className="leading-snug text-white/95">
                        {t(`hero.statutoryItems.${itemKey}`)}
                      </span>
                    </li>
                  ))}
                </ul>

                {hasSavedDraft ? (
                  <Link
                    href="/services/birth/apply"
                    className="mt-4 flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[#E5C77B]/50 bg-white/10 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/20"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {t('hero.resumeDraftBanner')}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DEDICATED MOBILE QUICK-METRICS STRIP (< lg only) */}
      <div className="border-border-subtle bg-surface border-b lg:hidden">
        <div className="bdris-container grid grid-cols-1 divide-y divide-[var(--color-border-subtle)] py-3 text-center min-[360px]:grid-cols-3 min-[360px]:divide-x min-[360px]:divide-y-0 [html[data-large-text=true]_&]:grid-cols-1 [html[data-large-text=true]_&]:divide-x-0 [html[data-large-text=true]_&]:divide-y">
          <div className="px-1.5 py-1.5 min-[360px]:py-0 [html[data-large-text=true]_&]:py-1.5">
            <p className="text-brand-primary text-sm font-bold break-words">{t('hero.glanceFeeVal')}</p>
            <p className="text-text-secondary text-[11px]">{t('hero.mobileFeeSub')}</p>
          </div>
          <div className="px-1.5 py-1.5 min-[360px]:py-0 [html[data-large-text=true]_&]:py-1.5">
            <p className="text-text-primary text-sm font-bold break-words">{t('hero.glanceOnlineVal')}</p>
            <p className="text-text-secondary text-[11px]">{t('hero.mobileOnlineSub')}</p>
          </div>
          <div className="px-1.5 py-1.5 min-[360px]:py-0 [html[data-large-text=true]_&]:py-1.5">
            <p className="text-text-primary text-sm font-bold break-words">{t('hero.mobileOfficeVal')}</p>
            <p className="text-text-secondary text-[11px]">{t('hero.mobileOfficeSub')}</p>
          </div>
        </div>

        {hasSavedDraft ? (
          <div className="border-border-subtle border-t px-4 py-2.5">
            <Link
              href="/services/birth/apply"
              className="border-info-border bg-info-bg text-info flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-xs font-bold"
            >
              <span className="inline-flex items-center gap-1.5">
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {t('hero.resumeDraftBanner')}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </div>

      {/* MAIN TWO-COLUMN DESKTOP WORKSPACE — Scoped to Overview + Interactive Smart Guide */}
      <div className="bdris-container mt-7 space-y-10 md:mt-9 md:space-y-12">
        <div className="grid items-start gap-7 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN (8 cols): Service Overview + Interactive Smart Eligibility Guide */}
          <div className="min-w-0 space-y-10 lg:col-span-8">
            {/* 3. SERVICE OVERVIEW (6 Structured Topics — Grid on Desktop, Collapsible Accordion on Mobile) */}
            <section aria-labelledby="service-overview-heading" className="space-y-5">
              <div className="space-y-1.5">
                <p className="text-brand-secondary text-xs font-bold tracking-wider uppercase">
                  {t('overview.eyebrow')}
                </p>
                <h2 id="service-overview-heading" className="heading-section text-text-primary">
                  {t('overview.title')}
                </h2>
                <p className="text-text-secondary max-w-[65ch] text-sm sm:text-base">
                  {t('overview.subtitle')}
                </p>
              </div>

              {/* Mobile Collapsible Service Overview (< md) */}
              <div className="border-border-subtle bg-surface rounded-[var(--radius-lg)] border px-4 shadow-[var(--shadow-xs)] md:hidden">
                <Accordion type="single" collapsible defaultValue="whoCanApply">
                  {OVERVIEW_ITEMS.map(({ key, icon: Icon, demoTag }) => (
                    <AccordionItem key={key} value={key}>
                      <AccordionTrigger className="py-3.5">
                        <span className="flex items-center gap-2.5">
                          <span className="bg-brand-tint text-brand-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px]">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="text-sm font-bold">{t(`overview.items.${key}.title`)}</span>
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="space-y-2 text-sm leading-relaxed">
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

              {/* Desktop / Tablet Structured 2x3 Cards (>= md) — clean single-line headings without redundant demo badge crowding */}
              <FormalStagger className="hidden gap-4 md:grid md:grid-cols-2" stagger={0.045}>
                {OVERVIEW_ITEMS.map(({ key, icon: Icon }) => (
                  <FormalStaggerItem key={key} className="h-full">
                    <Card className="flex h-full flex-col">
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-2.5">
                          <span className="bg-brand-tint text-brand-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)]">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <CardTitle className="text-base leading-snug">
                            {t(`overview.items.${key}.title`)}
                          </CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent className="text-text-secondary text-sm leading-relaxed">
                        {t(`overview.items.${key}.body`)}
                      </CardContent>
                    </Card>
                  </FormalStaggerItem>
                ))}
              </FormalStagger>
            </section>

            {/* 4. SMART ELIGIBILITY AND DOCUMENT GUIDE */}
            <SmartEligibilityGuide
              selection={selection}
              onSelectionChange={setSelection}
              plan={plan}
              checkedIds={checkedIds}
              onToggleDoc={toggleDoc}
              onResetChecklist={resetChecklist}
            />
          </div>

          {/* 8. DESKTOP STICKY SERVICE SUMMARY PANEL (4 cols, aligned strictly alongside Overview + Live Guide) */}
          <aside
            aria-label={t('summary.ariaLabel')}
            className="hidden lg:sticky lg:top-16 lg:col-span-4 lg:block"
          >
            <Card accentTop variant="elevated">
              <CardHeader className="pb-3">
                <p className="text-brand-secondary text-xs font-bold tracking-wider uppercase">
                  {t('summary.eyebrow')}
                </p>
                <CardTitle as="h2" className="text-lg">
                  {t('summary.title')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Live Synced Configuration from Smart Guide */}
                <dl className="border-border-subtle bg-canvas divide-border-subtle divide-y rounded-[var(--radius-md)] border px-3.5 text-sm">
                  <div className="flex items-baseline justify-between gap-2 py-2.5">
                    <dt className="text-text-secondary shrink-0">{t('summary.ageLabel')}</dt>
                    <dd className="text-text-primary text-right font-semibold">
                      {t(`guide.age.${selection.ageGroup}`)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 py-2.5">
                    <dt className="text-text-secondary shrink-0">{t('summary.locationLabel')}</dt>
                    <dd className="text-text-primary text-right font-semibold">
                      {t(`guide.location.${selection.location}`)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 py-2.5">
                    <dt className="text-text-secondary shrink-0">{t('summary.feeLabel')}</dt>
                    <dd className="text-brand-primary font-serif text-lg font-bold tabular-nums [html[data-contrast=high]_&]:text-white">
                      {feeDisplay}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 py-2.5">
                    <dt className="text-text-secondary shrink-0">{t('summary.officeLabel')}</dt>
                    <dd className="text-text-primary text-right text-xs font-medium">
                      {t(`summary.officeType.${plan.officeKey}`)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 py-2.5">
                    <dt className="text-text-secondary shrink-0">{t('summary.timeLabel')}</dt>
                    <dd className="text-text-primary text-right text-xs font-medium">
                      {t(`summary.processing.${plan.processingKey}`)}
                    </dd>
                  </div>
                </dl>

                {/* Live Document Readiness Meter */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-text-secondary">{t('summary.docsProgressLabel')}</span>
                    <span className="text-brand-primary tabular-nums">
                      {formatNumber(completedCount, locale)} /{' '}
                      {formatNumber(totalMandatory, locale)} (
                      {formatNumber(progressPct, locale)}%)
                    </span>
                  </div>
                  <div className="bg-surface-subtle h-2 w-full overflow-hidden rounded-full">
                    <div
                      className="bg-brand-primary h-full rounded-full transition-all duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Primary Action CTA */}
                <div className="space-y-2.5 pt-1">
                  <Button asChild size="sm" className="w-full text-sm">
                    <Link href="/services/birth/apply">
                      <span>{t('hero.primaryCta')}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>

                  <div className="grid grid-cols-2 gap-2">
                    <Button asChild variant="outline" size="sm" className="w-full">
                      <Link href="/track">{t('summary.trackBtn')}</Link>
                    </Button>
                    <Button asChild variant="outline" size="sm" className="w-full">
                      <Link href="/verify">{t('summary.verifyBtn')}</Link>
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

        {/* 5. APPLICATION PROCESS — Direct Unboxed 5-Step Journey (eliminates cramped card-in-card wrapper) */}
        <section
          aria-labelledby="process-timeline-heading"
          className="border-border-subtle space-y-5 border-t pt-9 md:pt-11"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 space-y-1">
              <p className="text-brand-secondary text-xs font-bold tracking-wider uppercase">
                {t('process.eyebrow')}
              </p>
              <h2 id="process-timeline-heading" className="heading-section text-text-primary">
                {t('process.title')}
              </h2>
              <p className="text-text-secondary max-w-[65ch] text-sm sm:text-base">
                {t('process.subtitle')}
              </p>
            </div>
            <Link
              href="/guides/process"
              className="text-brand-primary hover:text-brand-secondary inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
            >
              <span>{t('process.fullGuideLink')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ol className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 xl:gap-4">
            {PROCESS_STEPS.map(({ key, icon: Icon }, idx) => (
              <li
                key={key}
                className="border-border-subtle bg-surface border-t-brand-primary relative flex flex-col rounded-[var(--radius-md)] border border-t-[3px] p-4 shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:border-white/80"
              >
                <div className="mb-2.5 flex items-center gap-2.5">
                  <span className="bg-brand-primary text-on-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-[var(--shadow-xs)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="text-brand-secondary block text-xs font-bold tracking-wider uppercase tabular-nums">
                      {t('process.stepPrefix')} {formatNumber(idx + 1, locale)}
                    </span>
                    <span className="text-text-secondary block text-[11px] font-medium">
                      {t(`process.steps.${key}.mode`)}
                    </span>
                  </div>
                </div>
                <h3 className="text-text-primary mt-0.5 text-base font-bold">
                  {t(`process.steps.${key}.title`)}
                </h3>
                <p className="text-text-secondary mt-1.5 text-xs leading-relaxed sm:text-sm">
                  {t(`process.steps.${key}.desc`)}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* 6. RELATED SERVICES — Strict Top-Aligned Baselines + Compact 2-Col Mobile Grid */}
        <section
          aria-labelledby="related-services-heading"
          className="border-border-subtle space-y-5 border-t pt-9 md:pt-11"
        >
          <div className="space-y-1">
            <p className="text-brand-secondary text-xs font-bold tracking-wider uppercase">
              {t('related.eyebrow')}
            </p>
            <h2 id="related-services-heading" className="heading-section text-text-primary">
              {t('related.title')}
            </h2>
            <p className="text-text-secondary text-sm sm:text-base">{t('related.subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 [html[data-large-text=true]_&]:grid-cols-1 sm:gap-4 lg:grid-cols-3">
            {RELATED_SERVICES.map(({ key, href, icon: Icon }) => (
              <Link
                key={key}
                href={href}
                className="group border-border-subtle bg-surface hover:border-brand-primary flex min-w-0 flex-col gap-3 rounded-[var(--radius-md)] border p-3.5 shadow-[var(--shadow-xs)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-sm)] sm:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="bg-brand-tint text-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] transition-colors sm:h-10 sm:w-10">
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="text-brand-primary mt-1 h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
                <div className="space-y-1">
                  <h3 className="text-text-primary group-hover:text-brand-primary text-sm leading-snug font-bold sm:text-base">
                    {t(`related.items.${key}.title`)}
                  </h3>
                  <p className="text-text-secondary text-xs leading-relaxed sm:text-sm">
                    {t(`related.items.${key}.desc`)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 7. FAQ AND CONTEXTUAL SUPPORT — Balanced Full-Width 7 + 5 Split */}
        <section
          aria-labelledby="birth-faq-heading"
          className="border-border-subtle space-y-5 border-t pt-12"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 space-y-1.5">
              <p className="text-brand-secondary text-xs font-bold tracking-wider uppercase">
                {t('faq.eyebrow')}
              </p>
              <h2 id="birth-faq-heading" className="heading-section text-text-primary">
                {t('faq.title')}
              </h2>
            </div>
            <Link
              href="/guides/faq"
              className="text-brand-primary hover:text-brand-secondary inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
            >
              <span>{t('faq.allFaqLink')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardContent className="p-5 sm:p-6">
                <Accordion type="single" collapsible defaultValue="q1">
                  {(['1', '2', '3', '4', '5', '6'] as const).map((n) => (
                    <AccordionItem key={n} value={`q${n}`}>
                      <AccordionTrigger>{t(`faq.q${n}`)}</AccordionTrigger>
                      <AccordionContent>{t(`faq.a${n}`)}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>

            {/* Single Authoritative Contextual Support Card (zero duplicate sidebar help card!) */}
            <div className="border-brand-tint-border bg-brand-tint/65 flex flex-col justify-between gap-5 rounded-[var(--radius-lg)] border p-5 sm:p-6 lg:col-span-5">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="bg-surface text-brand-primary border-brand-tint-border flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-text-primary text-base font-bold sm:text-lg">
                    {t('support.title')}
                  </h3>
                </div>
                <p className="text-text-secondary text-sm leading-relaxed">{t('support.body')}</p>
                <p className="border-brand-tint-border bg-surface text-brand-primary rounded-[var(--radius-md)] border px-4 py-3 text-sm font-bold tabular-nums [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white">
                  {t('support.helplineLine')}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                <Button asChild size="sm" className="w-full sm:w-auto">
                  <Link href="/help">
                    <span>{t('support.contactBtn')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                  <Link href="/laws">{t('support.lawsBtn')}</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 9. SCROLL-TRIGGERED MOBILE CTA DOCK (< md ONLY; appears ONLY after Hero scrolls out of view so it NEVER covers Hero CTA or Overview headings!) */}
      {showMobileDock ? (
        <div
          role="region"
          data-birth-mobile-dock="true"
          aria-label={t('mobileDock.ariaLabel')}
          className="no-print border-border-subtle bg-surface fixed inset-x-0 bottom-0 z-30 border-t px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,56,43,0.12)] animate-[bdris-step-enter_200ms_cubic-bezier(0.2,0,0,1)] md:hidden"
        >
          <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <p className="text-brand-primary truncate text-sm font-bold tabular-nums">
                {feeDisplay} · {t(`guide.age.${selection.ageGroup}`)}
              </p>
              <p className="text-text-secondary truncate text-xs tabular-nums">
                {t('mobileDock.docsCount', {
                  done: formatNumber(completedCount, locale),
                  total: formatNumber(totalMandatory, locale),
                })}
              </p>
            </div>
            <Button asChild size="sm" className="shrink-0">
              <Link href="/services/birth/apply">
                <span>{t('mobileDock.applyBtn')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
