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
  { key: 'verify', href: '/verify', icon: ShieldCheck },
  { key: 'track', href: '/track', icon: FileSearch, featured: true },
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
      {/* 1. COMPACT SOVEREIGN BANGLADESHI HERO BANNER — Preserved Jamdani Dark-Emerald Background + Approved Certificate Illustration */}
      <section
        ref={heroRef}
        className="nakshi-pattern-dark bg-brand-dark relative border-b-4 border-[#B8892B]/60 text-white [html[data-contrast=high]_&]:border-white"
      >
        <div className="bdris-container relative py-3.5 sm:py-5 lg:py-6">
          <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] md:gap-6 lg:grid-cols-[minmax(0,1.16fr)_minmax(0,0.84fr)] lg:gap-8 xl:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
            {/* Left Side: Balanced Editorial Headline, Search & Prioritized Actions */}
            <div className="relative z-20 min-w-0 max-w-full space-y-2.5 sm:space-y-3.5">
              {/* Commanding Editorial Headline & Clear Citizen Subtitle */}
              <div data-hero-item="true" className="min-w-0 space-y-1 sm:space-y-1.5">
                <h1 className="font-serif text-[1.55rem] leading-[1.24] font-bold tracking-tight break-words text-balance text-white min-[360px]:text-[1.72rem] sm:text-[2.3rem] lg:text-[2.7rem] xl:text-[2.9rem] [html[lang=en]_&]:text-[1.55rem] [html[lang=en]_&]:leading-[1.15] [html[lang=en]_&]:tracking-[-0.02em] min-[360px]:[html[lang=en]_&]:text-[1.7rem] sm:[html[lang=en]_&]:text-[2.3rem] lg:[html[lang=en]_&]:text-[2.65rem] [html[data-large-text=true]_&]:text-[clamp(1.35rem,7vw,2.4rem)]">
                  {t('hero.title')}
                </h1>
                <p className="max-w-[58ch] text-[14px] leading-snug text-pretty text-white/90 sm:text-[16px] sm:leading-relaxed">
                  {t('hero.subtitle')}
                </p>
              </div>

              {/* Intelligent Service Search + Situation-Based Discovery */}
              <div data-hero-item="true" className="min-w-0">
                <HeroServiceSearch />
              </div>

              {/* Prioritized Primary & Secondary Actions (Compact single row on mobile & desktop, avoids duplicating 6 quick tiles) */}
              <div data-hero-item="true" className="space-y-1.5">
                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5 [html[data-large-text=true]_&]:grid-cols-1">
                  <Link
                    href="/services/birth/apply"
                    className="group inline-flex min-h-[44px] max-w-full items-center justify-center gap-1.5 rounded-[10px] bg-white px-3 py-2 text-center text-[13px] font-bold text-[#003E30] shadow-[0_8px_20px_-8px_rgba(0,20,14,0.52)] ring-1 ring-white/80 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#EFF7F4] sm:min-h-[48px] sm:gap-2 sm:px-4 sm:text-[14.5px] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]"
                  >
                    <Baby className="text-brand-primary h-4 w-4 shrink-0 [html[data-contrast=high]_&]:text-[#080D0B]" aria-hidden="true" />
                    <span className="min-w-0 break-words">{t('hero.primaryCta')}</span>
                    <ArrowRight
                      className="hidden h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 sm:inline-block"
                      aria-hidden="true"
                    />
                  </Link>

                  <Link
                    href="/verify"
                    className="group inline-flex min-h-[44px] max-w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#E5C77B]/60 bg-[#002D22]/80 px-3 py-2 text-center text-[13px] font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:border-[#E5C77B] hover:bg-[#00281E] sm:min-h-[48px] sm:px-4 sm:text-[14.5px]"
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#E5C77B]" aria-hidden="true" />
                    <span className="min-w-0 break-words">{t('hero.secondaryCta')}</span>
                  </Link>

                  <Link
                    href="/services/death/apply"
                    className="group hidden min-h-[48px] max-w-full items-center justify-center gap-1.5 rounded-[10px] border border-white/35 bg-white/12 px-4 py-2 text-center text-[14.5px] font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:border-white/75 hover:bg-white/20 sm:inline-flex"
                  >
                    <HeartHandshake className="h-4 w-4 shrink-0 text-[#E5C77B]" aria-hidden="true" />
                    <span className="min-w-0 break-words">{t('hero.deathCta')}</span>
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
                  <Link
                    href="/track"
                    className="group inline-flex min-h-[34px] max-w-full items-center gap-1.5 font-semibold text-[#F3DFA2] underline-offset-4 transition-colors hover:text-white hover:underline [html[data-contrast=high]_&]:text-white"
                  >
                    <FileSearch className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 break-words">{t('hero.tertiaryCta')}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    href="/services/death/apply"
                    className="inline-flex min-h-[34px] items-center gap-1 font-semibold text-white/90 underline-offset-4 hover:text-white hover:underline sm:hidden"
                  >
                    <span>{t('hero.deathCta')}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Center (Desktop/Tablet) / Compact ~15% Scaled Illustration (Mobile) */}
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
                sizes="(min-width: 1280px) 560px, (min-width: 1024px) 44vw, (min-width: 768px) 38vw, 180px"
                className="h-auto w-full max-w-[155px] object-contain opacity-[0.96] min-[360px]:max-w-[175px] sm:max-w-[235px] md:max-w-[540px] lg:max-w-[580px]"
              />
            </div>
          </div>

          {/* Compact Sovereign Statutory Info Strip */}
          <div className="mt-3 grid grid-cols-1 gap-x-3 gap-y-1.5 border-t border-white/15 pt-2 min-[360px]:grid-cols-2 lg:mt-4 lg:grid-cols-4 lg:pt-3 [html[data-large-text=true]_&]:grid-cols-1 sm:[html[data-large-text=true]_&]:grid-cols-2">
            {[
              { key: 'free45', icon: Receipt },
              { key: 'legal19', icon: FileCheck2 },
              { key: 'instantVerify', icon: ShieldCheck },
              { key: 'helpline333', icon: Phone },
            ].map(({ key, icon: PillarIcon }) => (
              <div key={key} data-hero-pillar="true" className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#E5C77B]">
                  <PillarIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 leading-tight">
                  <p className="text-xs font-bold text-white sm:text-[13px]">
                    {t(`hero.pillars.${key}.title`)}
                  </p>
                  <p className="hidden text-xs text-white/85 sm:block">
                    {t(`hero.pillars.${key}.sub`)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. QUICK CITIZEN SERVICES — Desktop 3×2 Grid / Mobile Compact 2×3 Tile Grid */}
      <section aria-labelledby="quick-actions-heading" className="bdris-container py-3.5 md:py-5">
        <div className="mb-2.5 flex flex-wrap items-end justify-between gap-2">
          <div className="space-y-0.5">
            <h2
              id="quick-actions-heading"
              className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold md:text-[28px] md:leading-[1.32]"
            >
              {t('hero.taskHeading')}
            </h2>
            <p className="text-text-secondary text-sm leading-relaxed sm:text-[15.5px]">
              {t('hero.taskSubtitle')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 [html[data-large-text=true]_&]:grid-cols-1 sm:gap-3 lg:grid-cols-3 lg:gap-3.5">
          {QUICK_TASKS.map(({ key, href, pickerAction: action, icon: Icon, featured }) => {
            const cardClass =
              'group border-border-subtle bg-surface hover:border-brand-primary flex min-h-[78px] min-w-0 w-full cursor-pointer flex-col justify-between gap-1.5 rounded-[14px] border p-2.5 text-left shadow-[var(--shadow-xs)] transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:shadow-[var(--shadow-sm)] sm:min-h-[96px] sm:gap-2 sm:p-3.5';
            const content = (
              <>
                <div className="flex w-full items-start justify-between gap-2">
                  <span className="border-brand-tint-border bg-brand-tint/90 text-brand-primary group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border transition-colors duration-150 sm:h-11 sm:w-11">
                    <Icon className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
                  </span>
                  {featured ? (
                    <span className="border-brand-tint-border bg-brand-tint/85 text-brand-primary hidden rounded-full border px-2.5 py-0.5 text-xs font-semibold sm:inline-flex">
                      {t(`hero.tasks.${key}.meta`)}
                    </span>
                  ) : (
                    <ArrowRight
                      className="text-brand-primary/75 group-hover:text-brand-primary mt-1 h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  )}
                  {featured ? (
                    <ArrowRight
                      className="text-brand-primary/75 group-hover:text-brand-primary mt-1 h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 sm:hidden"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>

                <div className="min-w-0 space-y-0.5">
                  <h3 className="text-text-primary group-hover:text-brand-primary flex items-center justify-between gap-1.5 text-[15px] leading-snug font-bold break-words transition-colors sm:text-[17px]">
                    <span>{t(`hero.tasks.${key}.title`)}</span>
                    {featured ? (
                      <ArrowRight
                        className="text-brand-primary hidden h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 sm:inline-block"
                        aria-hidden="true"
                      />
                    ) : null}
                  </h3>
                  {featured ? (
                    <span className="text-brand-primary block text-xs font-semibold sm:hidden">
                      {t(`hero.tasks.${key}.meta`)}
                    </span>
                  ) : null}
                  <p className="text-text-secondary hidden line-clamp-2 text-sm leading-relaxed sm:block">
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
