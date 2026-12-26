'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Baby,
  FileCheck2,
  FilePenLine,
  FileSearch,
  HeartHandshake,
  Phone,
  Printer,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  ServiceTypePickerDialog,
  type GenericServiceAction,
} from '@/components/ui/service-type-picker';
import type { Locale } from '@/i18n/config';
import { GSAP_EASE, gsap, isFormalMotionReduced, useGSAP } from '@/lib/gsap';
import { ApplicationPrepSection } from './application-prep-section';
import { HeroServiceSearch } from './hero-service-search';
import { FaqAndSupportSection, NoticesAndResourcesSection } from './notices-faq-support';
import { QuickVerifyWidget } from './quick-verify-widget';
import { AllServicesSection, HowItWorksSection } from './services-and-process';

interface QuickTaskConfig {
  key: 'birthApply' | 'deathApply' | 'verify' | 'track' | 'correction' | 'reprint';
  href?: string;
  pickerAction?: GenericServiceAction;
  icon: React.ComponentType<{ className?: string }>;
  featured?: boolean;
}

const QUICK_TASKS: readonly QuickTaskConfig[] = [
  { key: 'birthApply', href: '/services/birth/apply', icon: Baby, featured: true },
  { key: 'deathApply', href: '/services/death/apply', icon: HeartHandshake },
  { key: 'verify', href: '/verify', icon: ShieldCheck, featured: true },
  { key: 'track', href: '/track', icon: FileSearch },
  { key: 'correction', pickerAction: 'correction', icon: FilePenLine },
  { key: 'reprint', pickerAction: 'reprint', icon: Printer },
] as const;

export function HomeLanding() {
  const locale = useLocale() as Locale;
  const t = useTranslations('home');
  const heroRef = React.useRef<HTMLElement>(null);
  const [pickerAction, setPickerAction] = React.useState<GenericServiceAction | null>(null);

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

  return (
    <div>
      {/* 1. SPACIOUS SOVEREIGN BANGLADESHI HERO BANNER — Preserved Jamdani Dark-Emerald Background + Transparent Foreground Illustration */}
      <section
        ref={heroRef}
        className="nakshi-pattern-dark bg-brand-dark relative border-b-4 border-[#B8892B]/60 text-white [html[data-contrast=high]_&]:border-white"
      >
        <div className="bdris-container relative py-9 sm:py-13 lg:py-15">
          <div className="grid grid-cols-1 items-center gap-7 md:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] md:gap-6 lg:grid-cols-[minmax(0,1.14fr)_minmax(0,0.86fr)] lg:gap-8 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] xl:gap-10">
            {/* Left Side: Modern Sovereign Editorial Stack (Balanced across Bangla & English) */}
            <div className="relative z-20 min-w-0 max-w-full space-y-5 sm:space-y-6">
              {/* Elevated Sovereign Institutional Kicker Pill */}
              <div data-hero-item="true" className="min-w-0">
                <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#E5C77B]/35 bg-[#002D22]/75 py-1 pr-3 pl-1.5 text-[11px] font-semibold tracking-wide text-[#F3DFA2] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:gap-2.5 sm:py-1.5 sm:pr-4 sm:pl-2 sm:text-[13px] [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white [html[data-large-text=true]_&]:rounded-[12px] [html[data-large-text=true]_&]:py-1.5">
                  <span
                    aria-hidden="true"
                    className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#C82035]/20 ring-1 ring-[#C82035]/65 sm:h-5 sm:w-5"
                  >
                    <span className="bg-accent-red h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2" />
                  </span>
                  <span className="min-w-0 truncate [html[data-large-text=true]_&]:whitespace-normal">
                    {t('hero.badge')}
                  </span>
                </p>
              </div>

              {/* Commanding Editorial Headline & Calm Subtitle */}
              <div data-hero-item="true" className="min-w-0 space-y-3">
                <h1 className="font-serif text-[1.75rem] leading-[1.3] font-bold tracking-tight break-words text-balance text-white min-[360px]:text-[2rem] sm:text-[2.625rem] lg:text-[2.9rem] xl:text-[3.05rem] [html[lang=en]_&]:text-[1.75rem] [html[lang=en]_&]:leading-[1.16] [html[lang=en]_&]:tracking-[-0.02em] min-[360px]:[html[lang=en]_&]:text-[1.95rem] sm:[html[lang=en]_&]:text-[2.5rem] lg:[html[lang=en]_&]:text-[2.75rem] [html[data-large-text=true]_&]:text-[clamp(1.35rem,7vw,2.4rem)]">
                  {t('hero.title')}
                </h1>
                <p className="max-w-[60ch] text-[15.5px] leading-relaxed text-pretty text-white/90 sm:text-[17px]">
                  {t('hero.subtitle')}
                </p>
              </div>

              {/* Modern Flagship Intelligent Service Search + Popular Pills */}
              <div data-hero-item="true" className="min-w-0 pt-0.5">
                <HeroServiceSearch />
              </div>

              {/* Refined Primary & Secondary Action Row + Inline Track Action */}
              <div
                data-hero-item="true"
                className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5 [html[data-large-text=true]_&]:flex-col [html[data-large-text=true]_&]:items-stretch"
              >
                <Link
                  href="/services/birth/apply"
                  className="group inline-flex min-h-[52px] max-w-full items-center justify-center gap-2 rounded-[10px] bg-white px-4 py-2.5 text-center text-[14.5px] font-bold text-[#003E30] shadow-[0_10px_24px_-8px_rgba(0,20,14,0.58)] ring-1 ring-white/80 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EFF7F4] sm:px-4.5 sm:text-[15px] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]"
                >
                  <span className="bg-brand-tint text-brand-primary flex h-7 w-7 shrink-0 items-center justify-center rounded-full">
                    <Baby className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 break-words">{t('hero.primaryCta')}</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href="/verify"
                  className="group inline-flex min-h-[52px] max-w-full items-center justify-center gap-2 rounded-[10px] border border-[#E5C77B]/55 bg-[#002D22]/75 px-4 py-2.5 text-center text-[14.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E5C77B] hover:bg-[#00281E] sm:px-4.5 sm:text-[15px]"
                >
                  <ShieldCheck className="h-[18px] w-[18px] shrink-0 text-[#E5C77B]" aria-hidden="true" />
                  <span className="min-w-0 break-words">{t('hero.secondaryCta')}</span>
                </Link>

                <Link
                  href="/track"
                  className="group inline-flex min-h-[44px] max-w-full items-center justify-center gap-1.5 px-1.5 text-center text-sm font-semibold text-[#F3DFA2] underline-offset-4 transition-colors hover:text-white hover:underline [html[data-contrast=high]_&]:text-white"
                >
                  <span className="min-w-0 break-words">{t('hero.tertiaryCta')}</span>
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
              className="pointer-events-none relative z-10 flex min-w-0 items-center justify-center select-none md:justify-end"
            >
              <Image
                data-hero-illustration="true"
                src="/brand/hero-civic-illustration.webp"
                alt=""
                width={1360}
                height={680}
                priority
                sizes="(min-width: 1280px) 600px, (min-width: 1024px) 46vw, (min-width: 768px) 38vw, 310px"
                className="h-auto w-full max-w-[280px] object-contain opacity-[0.96] min-[360px]:max-w-[310px] sm:max-w-[360px] md:max-w-[680px]"
              />
            </div>
          </div>

          {/* Airy Sovereign Statutory Pillars Strip (Stacks cleanly at 320px and enlarged text) */}
          <div className="mt-9 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-white/15 pt-6 min-[360px]:grid-cols-2 lg:mt-11 lg:grid-cols-4 [html[data-large-text=true]_&]:grid-cols-1 sm:[html[data-large-text=true]_&]:grid-cols-2">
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

      {/* 3. QUICK CITIZEN SERVICES — Uniform, Balanced 6-Tile Bento Grid */}
      <section aria-labelledby="quick-actions-heading" className="bdris-container py-8 md:py-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="quick-actions-heading"
              className="text-text-primary font-serif text-[24px] leading-[1.38] font-bold md:text-[30px] md:leading-[1.34]"
            >
              {t('hero.taskHeading')}
            </h2>
            <p className="text-text-secondary text-sm leading-relaxed sm:text-base">
              {t('hero.taskSubtitle')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5 lg:grid-cols-3 lg:gap-4">
          {QUICK_TASKS.map(({ key, href, pickerAction: action, icon: Icon }) => {
            const cardClass =
              'group border-border-subtle bg-surface hover:border-brand-primary flex min-h-[112px] w-full cursor-pointer flex-col justify-between gap-3 rounded-[14px] border p-4 text-left shadow-[var(--shadow-xs)] transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:shadow-[var(--shadow-sm)] sm:p-4.5';
            const content = (
              <>
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="border-brand-tint-border bg-brand-tint text-brand-primary group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border transition-colors duration-150">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="border-brand-tint-border bg-brand-tint/60 text-brand-primary rounded-full border px-2.5 py-0.5 text-[11px] font-semibold">
                    {t(`hero.tasks.${key}.meta`)}
                  </span>
                </div>

                <div className="min-w-0 space-y-1">
                  <h3 className="text-text-primary group-hover:text-brand-primary flex items-center justify-between gap-2 text-[16px] leading-snug font-bold transition-colors sm:text-[18px]">
                    <span>{t(`hero.tasks.${key}.title`)}</span>
                    <ArrowRight
                      className="text-brand-primary h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </h3>
                  <p className="text-text-secondary line-clamp-2 text-xs leading-relaxed sm:text-sm">
                    {t(`hero.tasks.${key}.desc`)}
                  </p>
                </div>
              </>
            );

            if (action) {
              return (
                <button
                  key={key}
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => setPickerAction(action)}
                  className={cardClass}
                >
                  {content}
                </button>
              );
            }

            return (
              <Link key={key} href={href ?? '/services'} className={cardClass}>
                {content}
              </Link>
            );
          })}
        </div>

        <ServiceTypePickerDialog
          action={pickerAction}
          onOpenChange={(open) => {
            if (!open) setPickerAction(null);
          }}
        />
      </section>

      {/* 4. APPLICATION PREPARATION — Compact Interactive Document Checklist & Sample Fee Finder */}
      <ApplicationPrepSection />

      {/* 5. VERIFICATION & TRACKING HUB */}
      <QuickVerifyWidget />

      {/* 6. ALL CITIZEN SERVICES — 4 Accessible Category Tabs + Compact 2-Col List */}
      <AllServicesSection />

      {/* 7. REGISTRATION PROCESS — Soft Mint Band + 3 Horizontal Connected Steps / Mobile Timeline */}
      <HowItWorksSection />

      {/* 8. NOTICES (60%) & IMPORTANT RESOURCES (40%) */}
      <NoticesAndResourcesSection />

      {/* 9. FREQUENTLY ASKED QUESTIONS & 10. CITIZEN SUPPORT */}
      <FaqAndSupportSection />
    </div>
  );
}
