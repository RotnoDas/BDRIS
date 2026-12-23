'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Baby,
  BarChart3,
  Bell,
  BookOpen,
  ClipboardList,
  FileCheck2,
  FilePenLine,
  FileSearch,
  FileText,
  HeartHandshake,
  HelpCircle,
  Phone,
  Printer,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CivicIllustration, type CivicIllustrationName } from '@/components/ui/civic-illustration';
import { CountUpStat } from '@/components/ui/count-up-stat';
import { FeeDocumentFinder } from '@/components/ui/fee-document-finder';
import {
  FormalMount,
  FormalProgressBar,
  FormalReveal,
  FormalStagger,
  FormalStaggerItem,
} from '@/components/ui/sovereign-motion';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDate, formatNumber } from '@/lib/format';
import { GSAP_EASE, gsap, isFormalMotionReduced, useGSAP } from '@/lib/gsap';
import { HeroServiceSearch } from './hero-service-search';
import { QuickVerifyWidget } from './quick-verify-widget';

interface QuickTaskConfig {
  key: 'birthApply' | 'deathApply' | 'verify' | 'track' | 'correction' | 'reprint';
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  featured?: boolean;
}

const QUICK_TASKS: readonly QuickTaskConfig[] = [
  { key: 'birthApply', href: '/services/birth/apply', icon: Baby, featured: true },
  { key: 'deathApply', href: '/services/death/apply', icon: HeartHandshake },
  { key: 'verify', href: '/verify', icon: ShieldCheck, featured: true },
  { key: 'track', href: '/track', icon: FileSearch },
  { key: 'correction', href: '/services/birth/correction', icon: FilePenLine },
  { key: 'reprint', href: '/services/birth/reprint', icon: Printer },
] as const;

interface ServiceCategoryConfig {
  key: 'birth' | 'death' | 'certificate' | 'management';
  icon: React.ComponentType<{ className?: string }>;
  links: readonly { key: string; href: string }[];
}

const SERVICE_CATEGORIES: readonly ServiceCategoryConfig[] = [
  {
    key: 'birth',
    icon: Baby,
    links: [
      { key: 'overview', href: '/services/birth' },
      { key: 'apply', href: '/services/birth/apply' },
      { key: 'correction', href: '/services/birth/correction' },
      { key: 'fees', href: '/guides/fees-documents' },
    ],
  },
  {
    key: 'death',
    icon: HeartHandshake,
    links: [
      { key: 'overview', href: '/services/death' },
      { key: 'apply', href: '/services/death/apply' },
      { key: 'correction', href: '/services/death/correction' },
      { key: 'reprint', href: '/services/death/reprint' },
    ],
  },
  {
    key: 'certificate',
    icon: Award,
    links: [
      { key: 'verify', href: '/verify' },
      { key: 'search', href: '/services/birth/search' },
      { key: 'reprint', href: '/services/birth/reprint' },
      { key: 'cancel', href: '/services/birth/cancel' },
    ],
  },
  {
    key: 'management',
    icon: ClipboardList,
    links: [
      { key: 'track', href: '/track' },
      { key: 'print', href: '/print' },
      { key: 'pay', href: '/pay' },
      { key: 'dashboard', href: '/dashboard' },
    ],
  },
] as const;

interface HowStepConfig {
  key: 'apply' | 'verify' | 'collect';
  illustration: CivicIllustrationName;
}

const HOW_STEPS: readonly HowStepConfig[] = [
  { key: 'apply', illustration: 'how-apply' },
  { key: 'verify', illustration: 'how-office' },
  { key: 'collect', illustration: 'how-collect' },
] as const;

type NoticeFilter = 'all' | 'policy' | 'correction' | 'advisory';

const NOTICES = [
  { key: 'n1', category: 'correction' as const, iso: '2026-12-12', href: '/laws' },
  { key: 'n2', category: 'policy' as const, iso: '2026-12-05', href: '/laws' },
  { key: 'n3', category: 'advisory' as const, iso: '2026-11-28', href: '/guides/faq#phone-limit' },
  { key: 'n4', category: 'policy' as const, iso: '2026-11-15', href: '/guides/fees-documents' },
] as const;

const STAT_BREAKDOWN = [
  { key: 'b0_45', pct: 48 },
  { key: 'b46_5y', pct: 27 },
  { key: 'b5plus', pct: 19 },
  { key: 'abroad', pct: 6 },
] as const;

const SUPPORT_RESOURCES = [
  { key: 'documents', href: '/guides/fees-documents', icon: FileText },
  { key: 'fees', href: '/guides/fees-documents', icon: Receipt },
  { key: 'guidelines', href: '/guides/process', icon: BookOpen },
  { key: 'faq', href: '/guides/faq', icon: HelpCircle },
] as const;

export function HomeLanding() {
  const locale = useLocale() as Locale;
  const t = useTranslations('home');
  const [noticeFilter, setNoticeFilter] = React.useState<NoticeFilter>('all');
  const heroRef = React.useRef<HTMLElement>(null);

  // Formal GSAP Hero entrance timeline (keeps H1 visible for instant LCP, settles watermark & pillars)
  useGSAP(
    () => {
      const heroEl = heroRef.current;
      if (!heroEl || isFormalMotionReduced()) return;

      const illustration = heroEl.querySelector('[data-hero-illustration="true"]');
      const leftItems = heroEl.querySelectorAll('[data-hero-item="true"]');
      const pillars = heroEl.querySelectorAll('[data-hero-pillar="true"]');

      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE } });
      if (leftItems.length > 0) {
        tl.fromTo(
          leftItems,
          { opacity: 0.94, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.055,
            clearProps: 'transform,opacity',
          },
          0,
        );
      }
      if (illustration) {
        tl.fromTo(
          illustration,
          { opacity: 0.85, y: 10, scale: 0.985 },
          {
            opacity: 0.96,
            y: 0,
            scale: 1,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          0.04,
        );
      }
      if (pillars.length > 0) {
        tl.fromTo(
          pillars,
          { opacity: 0.85, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.06,
            clearProps: 'transform,opacity',
          },
          0.12,
        );
      }
    },
    { scope: heroRef, dependencies: [locale] },
  );

  const visibleNotices = React.useMemo(
    () =>
      noticeFilter === 'all' ? NOTICES : NOTICES.filter((item) => item.category === noticeFilter),
    [noticeFilter],
  );

  return (
    <div className="pb-12">
      {/* 1. SPACIOUS SOVEREIGN BANGLADESHI HERO BANNER — Preserved Jamdani Dark-Emerald Background + Transparent Foreground Illustration */}
      <section
        ref={heroRef}
        className="nakshi-pattern-dark bg-brand-dark relative border-b-4 border-[#B8892B]/60 text-white [html[data-contrast=high]_&]:border-white"
      >
        <div className="bdris-container relative py-9 sm:py-13 lg:py-15">
          <div className="grid items-center gap-7 md:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] md:gap-6 lg:grid-cols-[minmax(0,1.14fr)_minmax(0,0.86fr)] lg:gap-8 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] xl:gap-10">
            {/* Left Side: Modern Sovereign Editorial Stack (Balanced across Bangla & English) */}
            <div className="relative z-20 space-y-5 sm:space-y-6">
              {/* Elevated Sovereign Institutional Kicker Pill */}
              <div data-hero-item="true">
                <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#E5C77B]/35 bg-[#002D22]/75 py-1 pr-3 pl-1.5 text-[11px] font-semibold tracking-wide text-[#F3DFA2] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:gap-2.5 sm:py-1.5 sm:pr-4 sm:pl-2 sm:text-[13px] [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white">
                  <span
                    aria-hidden="true"
                    className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#C82035]/20 ring-1 ring-[#C82035]/65 sm:h-5 sm:w-5"
                  >
                    <span className="bg-accent-red h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2" />
                  </span>
                  <span className="truncate">{t('hero.badge')}</span>
                </p>
              </div>

              {/* Commanding Editorial Headline & Calm Subtitle */}
              <div data-hero-item="true" className="space-y-3">
                <h1 className="font-serif text-[2rem] leading-[1.3] font-bold tracking-tight text-balance text-white sm:text-[2.625rem] lg:text-[2.9rem] xl:text-[3.05rem] [html[lang=en]_&]:text-[1.95rem] [html[lang=en]_&]:leading-[1.15] [html[lang=en]_&]:tracking-[-0.02em] sm:[html[lang=en]_&]:text-[2.5rem] lg:[html[lang=en]_&]:text-[2.75rem]">
                  {t('hero.title')}
                </h1>
                <p className="max-w-[60ch] text-[15.5px] leading-relaxed text-pretty text-white/90 sm:text-[17px]">
                  {t('hero.subtitle')}
                </p>
              </div>

              {/* Modern Flagship Intelligent Service Search + Popular Pills */}
              <div data-hero-item="true" className="pt-0.5">
                <HeroServiceSearch />
              </div>

              {/* Refined Primary & Secondary Action Row + Inline Track Action */}
              <div
                data-hero-item="true"
                className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5"
              >
                <Link
                  href="/services/birth/apply"
                  className="group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[10px] bg-white px-4 py-2.5 text-[14.5px] font-bold whitespace-nowrap text-[#003E30] shadow-[0_10px_24px_-8px_rgba(0,20,14,0.58)] ring-1 ring-white/80 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EFF7F4] sm:px-4.5 sm:text-[15px] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]"
                >
                  <span className="bg-brand-tint text-brand-primary flex h-7 w-7 shrink-0 items-center justify-center rounded-full">
                    <Baby className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>{t('hero.primaryCta')}</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href="/verify"
                  className="group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[10px] border border-[#E5C77B]/55 bg-[#002D22]/75 px-4 py-2.5 text-[14.5px] font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E5C77B] hover:bg-[#00281E] sm:px-4.5 sm:text-[15px]"
                >
                  <ShieldCheck className="h-[18px] w-[18px] shrink-0 text-[#E5C77B]" aria-hidden="true" />
                  <span>{t('hero.secondaryCta')}</span>
                </Link>

                <Link
                  href="/track"
                  className="group inline-flex min-h-[44px] items-center justify-center gap-1.5 px-1.5 text-sm font-semibold whitespace-nowrap text-[#F3DFA2] underline-offset-4 transition-colors hover:text-white hover:underline [html[data-contrast=high]_&]:text-white"
                >
                  <span>{t('hero.tertiaryCta')}</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            {/* Right Center (Desktop/Tablet) / Below Actions & Above Pillars (Mobile): Integrated Transparent Foreground Illustration */}
            <div
              aria-hidden="true"
              className="pointer-events-none relative z-10 flex items-center justify-center select-none md:justify-end"
            >
              <Image
                data-hero-illustration="true"
                src="/brand/hero-civic-illustration.webp"
                alt=""
                width={1360}
                height={680}
                priority
                sizes="(min-width: 1280px) 600px, (min-width: 1024px) 46vw, (min-width: 768px) 38vw, 310px"
                className="h-auto w-full max-w-[310px] object-contain opacity-[0.96] sm:max-w-[360px] md:max-w-[680px]"
              />
            </div>
          </div>

          {/* Airy Sovereign Statutory Pillars Strip (Calm, Uncramped, GSAP Staggered) */}
          <div className="mt-9 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/15 pt-6 lg:mt-11 lg:grid-cols-4">
            {[
              { key: 'free45', icon: Receipt },
              { key: 'legal19', icon: FileCheck2 },
              { key: 'instantVerify', icon: ShieldCheck },
              { key: 'helpline333', icon: Phone },
            ].map(({ key, icon: PillarIcon }) => (
              <div key={key} data-hero-pillar="true" className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#E5C77B]">
                  <PillarIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 leading-snug">
                  <p className="text-xs font-bold text-white sm:text-sm">
                    {t(`hero.pillars.${key}.title`)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/75 sm:text-xs">
                    {t(`hero.pillars.${key}.sub`)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. QUICK SERVICE ACTIONS — Compact 2-Col Mobile Grid + 3x2 Desktop Cards */}
      <section aria-labelledby="quick-actions-heading" className="bdris-container pt-8 pb-3 md:pt-10">
        <FormalReveal className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 id="quick-actions-heading" className="heading-section text-text-primary">
              {t('hero.taskHeading')}
            </h2>
            <p className="text-text-secondary text-sm sm:text-base">{t('hero.taskSubtitle')}</p>
          </div>
        </FormalReveal>

        <FormalStagger className="grid grid-cols-2 gap-3 sm:gap-3.5 lg:grid-cols-3 lg:gap-4">
          {QUICK_TASKS.map(({ key, href, icon: Icon, featured }) => (
            <FormalStaggerItem key={key} className="h-full">
              <Link
                href={href}
                className={cn(
                  'group border-border-subtle bg-surface hover:border-brand-primary flex h-full flex-col gap-3 rounded-[var(--radius-lg)] border p-3.5 shadow-[var(--shadow-xs)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-sm)] sm:p-5',
                  featured && 'border-t-brand-primary border-t-[3px]',
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] transition-colors duration-150 sm:h-11 sm:w-11',
                      featured
                        ? 'bg-brand-primary text-on-brand group-hover:bg-brand-dark'
                        : 'bg-brand-tint text-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand',
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="text-brand-secondary hidden text-xs font-semibold sm:inline">
                    {t(`hero.tasks.${key}.meta`)}
                  </span>
                  <ArrowRight
                    className="text-brand-primary h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 sm:hidden"
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="text-text-primary group-hover:text-brand-primary flex items-center justify-between gap-2 text-sm leading-snug font-bold sm:text-lg">
                    <span>{t(`hero.tasks.${key}.title`)}</span>
                    <ArrowRight
                      className="text-brand-primary hidden h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 sm:inline-block"
                      aria-hidden="true"
                    />
                  </h3>
                  <p className="text-text-secondary line-clamp-2 text-xs leading-relaxed sm:line-clamp-none sm:text-sm">
                    {t(`hero.tasks.${key}.desc`)}
                  </p>
                </div>
              </Link>
            </FormalStaggerItem>
          ))}
        </FormalStagger>
      </section>

      {/* INLINE QUICK-VERIFY WIDGET */}
      <QuickVerifyWidget />

      {/* 3. ALL SERVICES — Collapsible Accordion on Mobile (< md) + Open 2x2 Directory on Desktop */}
      <section
        aria-labelledby="all-services-heading"
        className="border-border-subtle bg-surface mt-4 border-y py-8 md:py-12"
      >
        <div className="bdris-container space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-1">
              <h2 id="all-services-heading" className="heading-section text-text-primary">
                {t('allServices.title')}
              </h2>
              <p className="text-text-secondary text-sm sm:text-base">
                {t('allServices.subtitle')}
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/services">
                <span>{t('allServices.viewAllBtn')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {/* Mobile Compact Accordion Directory (saves ~1,100px mobile scroll while keeping all 16 links 1 tap away) */}
          <div className="border-border-subtle bg-canvas rounded-[var(--radius-lg)] border px-4 md:hidden">
            <Accordion type="single" collapsible defaultValue="birth">
              {SERVICE_CATEGORIES.map(({ key, icon: Icon, links }) => (
                <AccordionItem key={key} value={key}>
                  <AccordionTrigger className="py-3.5">
                    <span className="flex items-center gap-2.5">
                      <span className="bg-brand-tint text-brand-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-bold">
                        {t(`allServices.categories.${key}.title`)}
                      </span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pt-0 pb-3">
                    <ul className="border-border-subtle bg-surface divide-border-subtle divide-y rounded-[var(--radius-md)] border">
                      {links.map((item) => (
                        <li key={item.key}>
                          <Link
                            href={item.href}
                            className="text-text-primary hover:bg-brand-tint/45 hover:text-brand-primary flex min-h-[44px] items-center justify-between gap-2 px-3.5 py-2 text-sm font-semibold"
                          >
                            <span>{t(`allServices.categories.${key}.items.${item.key}`)}</span>
                            <ArrowRight
                              className="text-brand-primary h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* Desktop 2x2 Structured Directory */}
          <FormalStagger className="hidden gap-5 md:grid md:grid-cols-2" stagger={0.055}>
            {SERVICE_CATEGORIES.map(({ key, icon: Icon, links }) => (
              <FormalStaggerItem key={key} className="h-full">
                <div className="border-border-subtle bg-canvas flex h-full flex-col rounded-[var(--radius-lg)] border p-5 lg:p-6">
                  <div className="mb-4 flex items-start gap-3.5">
                    <div className="bg-brand-tint text-brand-primary border-brand-tint-border flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="heading-card text-text-primary">
                        {t(`allServices.categories.${key}.title`)}
                      </h3>
                      <p className="text-text-secondary text-sm">
                        {t(`allServices.categories.${key}.desc`)}
                      </p>
                    </div>
                  </div>

                  <ul className="border-border-subtle bg-surface divide-border-subtle divide-y rounded-[var(--radius-md)] border">
                    {links.map((item) => (
                      <li key={item.key}>
                        <Link
                          href={item.href}
                          className="group text-text-primary hover:bg-brand-tint/45 hover:text-brand-primary flex min-h-[46px] items-center justify-between gap-3 px-4 py-2.5 text-sm font-semibold transition-colors sm:text-base"
                        >
                          <span>{t(`allServices.categories.${key}.items.${item.key}`)}</span>
                          <ArrowRight
                            className="text-brand-primary h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </FormalStaggerItem>
            ))}
          </FormalStagger>
        </div>
      </section>

      {/* 4. HOW IT WORKS — Compact Mobile Horizontal Cards + Illustrated 3-Col Desktop Journey */}
      <section aria-labelledby="how-it-works-heading" className="bdris-container py-8 md:py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-1">
            <h2 id="how-it-works-heading" className="heading-section text-text-primary">
              {t('howItWorks.title')}
            </h2>
            <p className="text-text-secondary text-sm sm:text-base">{t('howItWorks.subtitle')}</p>
          </div>
          <Link
            href="/guides/process"
            className="text-brand-primary hover:text-brand-secondary inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
          >
            <span>{t('howItWorks.guideLink')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <FormalStagger stagger={0.085}>
          <ol className="relative grid gap-3.5 md:grid-cols-3 md:gap-5">
            {HOW_STEPS.map(({ key, illustration }, index) => (
              <li
                key={key}
                data-gsap-stagger-item="true"
                className="border-border-subtle bg-surface relative flex items-start gap-3.5 rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-xs)] md:flex-col md:gap-0 md:p-5"
              >
              <div className="flex shrink-0 items-center gap-3 md:mb-4 md:w-full">
                <span className="bg-brand-primary text-on-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums">
                  {formatNumber(index + 1, locale)}
                </span>
                <span className="text-brand-secondary hidden text-xs font-bold tracking-wider uppercase md:inline">
                  {t('howItWorks.stepPrefix')} {formatNumber(index + 1, locale)}
                </span>
                {index < HOW_STEPS.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="bg-border-subtle hidden h-px flex-1 md:block"
                  />
                ) : null}
              </div>

              <div className="border-border-subtle bg-canvas mb-4 hidden w-full items-center justify-center rounded-[var(--radius-md)] border p-3.5 md:flex">
                <CivicIllustration name={illustration} className="h-18" />
              </div>

              <div className="min-w-0 flex-1">
                <span className="text-brand-secondary block text-[11px] font-bold tracking-wider uppercase md:hidden">
                  {t('howItWorks.stepPrefix')} {formatNumber(index + 1, locale)}
                </span>
                <h3 className="heading-card text-text-primary mt-0.5 md:mt-0">
                  {t(`howItWorks.steps.${key}.title`)}
                </h3>
                <p className="text-text-secondary mt-1 text-xs leading-relaxed sm:text-sm md:mt-1.5">
                  {t(`howItWorks.steps.${key}.desc`)}
                </p>
              </div>
            </li>
          ))}
        </ol>
        </FormalStagger>
      </section>

      {/* 5. IMPORTANT NOTICES — Accessible Category Filter + Interactive Detail Cue */}
      <section
        aria-labelledby="notices-heading"
        className="border-border-subtle bg-surface border-y py-8 md:py-12"
      >
        <div className="bdris-container space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-1">
              <div className="text-brand-secondary flex items-center gap-2 text-xs font-bold tracking-wider uppercase">
                <Bell className="h-4 w-4" aria-hidden="true" />
                <span>{t('notices.eyebrow')}</span>
              </div>
              <h2 id="notices-heading" className="heading-section text-text-primary">
                {t('notices.title')}
              </h2>
              <p className="text-text-secondary text-sm sm:text-base">{t('notices.subtitle')}</p>
            </div>

            <Button asChild variant="outline" size="sm">
              <Link href="/laws">
                <span>{t('notices.viewAll')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {/* Interactive Notice Category Filter */}
          <div
            role="group"
            aria-label={t('notices.title')}
            className="flex flex-wrap items-center gap-2"
          >
            {(['all', 'policy', 'correction', 'advisory'] as const).map((cat) => {
              const active = noticeFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setNoticeFilter(cat)}
                  className={cn(
                    'min-h-[38px] cursor-pointer rounded-[var(--radius-sm)] border px-3.5 py-1.5 text-sm font-semibold transition-all duration-150',
                    active
                      ? 'border-brand-primary bg-brand-primary text-on-brand shadow-[var(--shadow-xs)]'
                      : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
                  )}
                >
                  {t(`notices.filters.${cat}`)}
                </button>
              );
            })}
          </div>

          <FormalMount
            variant="fade-up"
            triggerKey={noticeFilter}
            staggerSelector="[data-notice-card='true']"
            className="grid gap-3.5 md:grid-cols-2 md:gap-4"
          >
            {visibleNotices.map(({ key, iso, href }) => {
              const [y, mMonth, d] = iso.split('-').map(Number);
              const dateObj = new Date(y ?? 2026, (mMonth ?? 1) - 1, d ?? 1);
              return (
                <Link
                  key={key}
                  href={href}
                  data-notice-card="true"
                  className="group border-border-subtle border-l-brand-primary bg-canvas hover:border-brand-primary flex flex-col justify-between gap-3 rounded-[var(--radius-md)] border border-l-4 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[var(--shadow-xs)] sm:p-5"
                >
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="border-brand-tint-border bg-brand-tint text-brand-primary rounded-[6px] border px-2.5 py-0.5 text-xs font-bold">
                        {t(`notices.items.${key}.tag`)}
                      </span>
                      <time
                        dateTime={iso}
                        className="text-text-secondary text-xs font-medium tabular-nums"
                      >
                        {formatDate(dateObj, locale)}
                      </time>
                    </div>
                    <h3 className="text-text-primary group-hover:text-brand-primary text-base leading-snug font-bold">
                      {t(`notices.items.${key}.title`)}
                    </h3>
                    <p className="text-text-secondary mt-1.5 text-xs leading-relaxed sm:text-sm">
                      {t(`notices.items.${key}.desc`)}
                    </p>
                  </div>
                  <span className="text-brand-primary inline-flex items-center gap-1 text-xs font-semibold">
                    <span>{t('notices.readDetails')}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              );
            })}
          </FormalMount>
        </div>
      </section>

      {/* 6. INFORMATION AND STATISTICS — Crisp 2x2 Mobile KPI Grid + Distribution */}
      <section aria-labelledby="stats-heading" className="bdris-container py-8 md:py-12">
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-1">
              <p className="text-brand-secondary inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                <span>{t('stats.sampleLabel')}</span>
              </p>
              <h2 id="stats-heading" className="heading-section text-text-primary">
                {t('stats.title')}
              </h2>
              <p className="text-text-secondary text-sm sm:text-base">{t('stats.subtitle')}</p>
            </div>

            <Button asChild variant="outline" size="sm">
              <Link href="/laws/statistics">
                <span>{t('stats.fullReportCta')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <CountUpStat
              value={locale === 'bn' ? 21.4 : 214}
              suffix={t('stats.birthTotalSuffix')}
              label={t('stats.birthTotalLabel')}
              sublabel={t('stats.birthTotalSub')}
            />
            <CountUpStat
              value={locale === 'bn' ? 38.6 : 3.9}
              suffix={t('stats.deathTotalSuffix')}
              label={t('stats.deathTotalLabel')}
              sublabel={t('stats.deathTotalSub')}
            />
            <CountUpStat
              value={5528}
              suffix={t('stats.officesSuffix')}
              label={t('stats.officesLabel')}
              sublabel={t('stats.officesSub')}
            />
            <CountUpStat
              value={locale === 'bn' ? 14.2 : 1.4}
              suffix={t('stats.verificationsSuffix')}
              label={t('stats.verificationsLabel')}
              sublabel={t('stats.verificationsSub')}
            />
          </div>

          {/* Restrained Accessible Bar Distribution (Zero heavy JS / instant paint) */}
          <Card>
            <CardHeader>
              <CardTitle>{t('stats.breakdownTitle')}</CardTitle>
              <p className="text-text-secondary text-sm">{t('stats.breakdownDesc')}</p>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              {STAT_BREAKDOWN.map(({ key, pct }) => (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="text-text-primary font-medium">
                      {t(`stats.breakdown.${key}`)}
                    </span>
                    <span className="text-brand-primary font-bold tabular-nums">
                      {formatNumber(pct, locale)}%
                    </span>
                  </div>
                  <div
                    className="bg-surface-subtle h-2.5 w-full overflow-hidden rounded-full"
                    role="progressbar"
                    aria-label={t(`stats.breakdown.${key}`)}
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <FormalProgressBar
                      percent={pct}
                      scrollTriggered
                      className="bg-brand-primary"
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 7. HELP AND SUPPORT — Documents & Fees + FAQs + Guidelines + Helpline */}
      <section
        aria-labelledby="support-heading"
        className="border-border-subtle bg-surface border-t py-8 md:py-12"
      >
        <div className="bdris-container space-y-8">
          <div className="max-w-2xl space-y-1.5">
            <h2 id="support-heading" className="heading-section text-text-primary">
              {t('support.title')}
            </h2>
            <p className="text-text-secondary text-sm sm:text-base">{t('support.subtitle')}</p>
          </div>

          {/* Interactive Required Documents & Fees Finder */}
          <FeeDocumentFinder />

          {/* FAQs + Support Resources + 16152 Helpline */}
          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Left 7 Cols: Frequently Asked Questions */}
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="heading-card text-text-primary">{t('faq.title')}</h3>
                <Link
                  href="/guides/faq"
                  className="text-brand-primary hover:text-brand-secondary inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline"
                >
                  <span>{t('faq.allFaqLink')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <Card>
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
            </div>

            {/* Right 5 Cols: Essential Guides + 16152 Citizen Helpline */}
            <div className="space-y-4 lg:col-span-5">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>{t('support.resourcesTitle')}</CardTitle>
                </CardHeader>
                <CardContent className="divide-border-subtle divide-y pt-0">
                  {SUPPORT_RESOURCES.map(({ key, href, icon: Icon }) => (
                    <Link
                      key={key}
                      href={href}
                      className="group flex items-start gap-3 py-2.5 first:pt-1 last:pb-0"
                    >
                      <span className="bg-brand-tint text-brand-primary mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="text-text-primary group-hover:text-brand-primary block text-sm font-semibold sm:text-base">
                          {t(`support.resources.${key}.title`)}
                        </span>
                        <span className="text-text-secondary block text-xs sm:text-sm">
                          {t(`support.resources.${key}.desc`)}
                        </span>
                      </span>
                      <ArrowRight
                        className="text-brand-primary mt-1 h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </CardContent>
              </Card>

              <Card accentTop>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-brand-tint text-brand-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)]">
                      <Phone className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <CardTitle>{t('faq.helpCardTitle')}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3.5">
                  <p className="text-text-secondary text-sm leading-relaxed">
                    {t('faq.helpCardBody')}
                  </p>

                  <div className="border-brand-tint-border bg-brand-tint rounded-[var(--radius-md)] border px-4 py-3">
                    <p className="text-brand-primary font-serif text-2xl font-bold tabular-nums sm:text-3xl [html[data-contrast=high]_&]:text-white">
                      {t('faq.helplineNumber')}
                    </p>
                    <p className="text-text-secondary mt-0.5 text-xs font-medium sm:text-sm">
                      {t('faq.helplineHours')}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                    <Button asChild size="sm" className="w-full sm:w-auto">
                      <Link href="/help">
                        <span>{t('faq.helpCta')}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                      <Link href="/laws">{t('notices.viewAll')}</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
