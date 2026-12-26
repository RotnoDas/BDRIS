'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Globe, LayoutDashboard, LogIn } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePreferences } from '@/features/accessibility/preferences-provider';
import { UniversalAccessIcon } from '@/features/accessibility/universal-access-icon';
import { cn } from '@/lib/cn';
import { useDemoSession } from '@/lib/demo-auth';
import { formatNumber } from '@/lib/format';
import { GSAP_EASE, gsap, isFormalMotionReduced } from '@/lib/gsap';

export function OfficialStrip() {
  const t = useTranslations('officialStrip');
  const tUtility = useTranslations('utilityBar');
  const session = useDemoSession();
  const {
    locale,
    setLocale,
    reduceMotion,
    fontSizePx,
    activeA11yCount,
    a11yPanelOpen,
    setA11yPanelOpen,
  } = usePreferences();

  const trackRef = React.useRef<HTMLDivElement>(null);
  const thumbRef = React.useRef<HTMLSpanElement>(null);
  const bnBtnRef = React.useRef<HTMLButtonElement>(null);
  const enBtnRef = React.useRef<HTMLButtonElement>(null);
  const globeRef = React.useRef<SVGSVGElement>(null);
  const titleRef = React.useRef<HTMLDivElement>(null);
  const prevGeomRef = React.useRef<{ x: number; width: number } | null>(null);
  const prevLocaleRef = React.useRef(locale);
  const localeRef = React.useRef(locale);

  // Smooth GSAP sliding pill + rotating globe + gentle official title cross-fade on language change
  React.useLayoutEffect(() => {
    localeRef.current = locale;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    const targetBtn = locale === 'bn' ? bnBtnRef.current : enBtnRef.current;
    if (!track || !thumb || !targetBtn) return;

    const nextX = targetBtn.offsetLeft;
    const nextW = targetBtn.offsetWidth;
    track.dataset.thumbReady = 'true';

    const localeChanged = prevLocaleRef.current !== locale;
    const prev = prevGeomRef.current;
    prevLocaleRef.current = locale;
    prevGeomRef.current = { x: nextX, width: nextW };

    gsap.killTweensOf(thumb);

    if (localeChanged && prev && !reduceMotion && !isFormalMotionReduced()) {
      // Pin thumb at previous button immediately, then launch GSAP glide on the next paint frame
      // so the full 380ms slide plays visibly after the full-page i18n text commit finishes.
      gsap.set(thumb, { x: prev.x, width: prev.width, opacity: 1 });
      const raf = window.requestAnimationFrame(() => {
        const liveTarget = localeRef.current === 'bn' ? bnBtnRef.current : enBtnRef.current;
        const targetX = liveTarget ? liveTarget.offsetLeft : nextX;
        const targetW = liveTarget ? liveTarget.offsetWidth : nextW;
        prevGeomRef.current = { x: targetX, width: targetW };

        gsap.to(thumb, {
          x: targetX,
          width: targetW,
          opacity: 1,
          duration: 0.38,
          ease: GSAP_EASE,
        });

        if (globeRef.current) {
          gsap.killTweensOf(globeRef.current);
          gsap.fromTo(
            globeRef.current,
            { rotate: 0, scale: 0.86 },
            {
              rotate: locale === 'en' ? 180 : -180,
              scale: 1,
              duration: 0.45,
              ease: GSAP_EASE,
              clearProps: 'transform',
            },
          );
        }

        if (titleRef.current) {
          gsap.killTweensOf(titleRef.current);
          gsap.fromTo(
            titleRef.current,
            { opacity: 0.45, y: 3 },
            {
              opacity: 1,
              y: 0,
              duration: 0.28,
              ease: GSAP_EASE,
              clearProps: 'transform,opacity',
            },
          );
        }
      });
      return () => window.cancelAnimationFrame(raf);
    } else {
      gsap.set(thumb, { x: nextX, width: nextW, opacity: 1 });
    }
    return undefined;
  }, [locale, reduceMotion, fontSizePx]);

  // Keep sliding pill aligned cleanly on viewport resizes, font loads, or 13-step font size changes
  React.useEffect(() => {
    const syncThumb = () => {
      const thumb = thumbRef.current;
      const targetBtn = localeRef.current === 'bn' ? bnBtnRef.current : enBtnRef.current;
      if (!thumb || !targetBtn) return;
      const x = targetBtn.offsetLeft;
      const width = targetBtn.offsetWidth;
      prevGeomRef.current = { x, width };
      gsap.killTweensOf(thumb);
      gsap.set(thumb, { x, width, opacity: 1 });
    };

    window.addEventListener('resize', syncThumb, { passive: true });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && trackRef.current) {
      ro = new ResizeObserver(syncThumb);
      ro.observe(trackRef.current);
      if (bnBtnRef.current) ro.observe(bnBtnRef.current);
      if (enBtnRef.current) ro.observe(enBtnRef.current);
    }
    return () => {
      window.removeEventListener('resize', syncThumb);
      ro?.disconnect();
    };
  }, []);

  return (
    <div
      role="region"
      aria-label={t('text')}
      className="no-print bg-brand-dark border-b border-white/15 text-white [html[data-contrast=high]_&]:border-white"
    >
      {/* Crisp full-width emerald top hairline; red accent bar anchors directly over the language switcher */}
      <div
        className="h-[3px] w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#005844] [html[data-contrast=high]_&]:bg-white [html[data-contrast=high]_&]:bg-none"
        aria-hidden="true"
      />

      <div className="bdris-container">
        <div className="flex min-h-[38px] flex-wrap items-stretch justify-between gap-x-2 gap-y-1 text-xs md:min-h-[40px] md:gap-x-3">
          {/* Left: Official Government Seal + Republic & Office Title + Restrained Prototype Indicator */}
          <div className="flex min-w-0 flex-1 items-center gap-2 py-1 sm:gap-2.5 [html[data-large-text=true]_&]:basis-full">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white p-[1px] shadow-[var(--shadow-xs)] sm:h-[26px] sm:w-[26px]">
              <Image
                src="/brand/bd-gov-seal.webp"
                alt={t('sealAlt')}
                width={26}
                height={26}
                sizes="26px"
                loading="eager"
                className="h-full w-full rounded-full object-contain"
              />
            </span>

            <div ref={titleRef} className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5">
              {/* Mobile (< md): concise primary government title */}
              <span className="text-xs leading-snug font-semibold break-words text-white md:hidden">
                {t('mobileText')}
              </span>

              {/* Desktop (>= md): Government · Office & Division */}
              <p className="hidden min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-xs leading-snug text-white md:flex lg:text-[12.5px]">
                <span className="font-semibold text-white">{t('govName')}</span>
                <span aria-hidden="true" className="shrink-0 text-white/55">
                  ·
                </span>
                <span className="min-w-0 font-normal break-words text-white/90">
                  {t('agencyName')}
                </span>
              </p>

              {/* Small restrained prototype indicator */}
              <span className="hidden rounded-full border border-[#E5C77B]/45 bg-white/10 px-2 py-0.5 text-[10.5px] leading-none font-semibold text-[#F3DFA2] min-[390px]:inline-flex [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white">
                {t('prototypeTag')}
              </span>
            </div>
          </div>

          {/* Right: Desktop Merged Utility Controls (Accessibility + Login) + GSAP Sliding Bilingual Switcher */}
          <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Desktop Accessibility Trigger (merged from UtilityBar into compact 40px top bar) */}
            <button
              type="button"
              data-a11y-trigger="utility"
              onClick={() => setA11yPanelOpen(!a11yPanelOpen)}
              aria-expanded={a11yPanelOpen}
              aria-controls="bdris-a11y-ribbon"
              className={cn(
                'hidden min-h-[28px] cursor-pointer items-center gap-1.5 rounded-full border py-0.5 pr-2.5 pl-1 text-[11.5px] font-bold transition-colors md:inline-flex',
                a11yPanelOpen
                  ? 'border-[#E5C77B] bg-[#E5C77B] text-[#003E30]'
                  : activeA11yCount > 0
                    ? 'border-[#E5C77B]/80 bg-white/15 text-[#F3DFA2]'
                    : 'border-white/25 bg-white/10 text-white hover:border-white/55 hover:bg-white/20',
              )}
            >
              <UniversalAccessIcon
                variant={a11yPanelOpen ? 'filled' : 'inverted'}
                className="h-5 w-5"
              />
              <span>{tUtility('accessibilityShort')}</span>
              {activeA11yCount > 0 ? (
                <span
                  className={cn(
                    'inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums',
                    a11yPanelOpen ? 'bg-[#003E30] text-white' : 'bg-[#E5C77B] text-[#003E30]',
                  )}
                >
                  {formatNumber(activeA11yCount, locale)}
                </span>
              ) : null}
            </button>

            {/* Desktop Login / My Applications Link */}
            <Link
              href={session ? '/dashboard' : '/login'}
              className="hidden min-h-[28px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 text-[11.5px] font-semibold text-white transition-colors hover:border-white/55 hover:bg-white/20 md:inline-flex"
            >
              {session ? (
                <LayoutDashboard className="h-3.5 w-3.5 shrink-0 text-[#E5C77B]" aria-hidden="true" />
              ) : (
                <LogIn className="h-3.5 w-3.5 shrink-0 text-[#E5C77B]" aria-hidden="true" />
              )}
              <span>{session ? tUtility('myApplications') : tUtility('login')}</span>
            </Link>

            {/* GSAP Animated Sliding Segmented Bilingual Switcher (বাংলা | English) with Pixel-Locked National Red Stripe */}
            <div className="relative flex max-w-full shrink-0 items-center py-1">
              <span
                aria-hidden="true"
                data-lang-red-bar="true"
                className="pointer-events-none absolute -top-[3px] inset-x-0 z-20 h-[3px] bg-[var(--color-accent-red)] [html[data-contrast=high]_&]:bg-[#FF6B6B]"
              />
              <div
                ref={trackRef}
                data-thumb-ready="false"
                role="group"
                aria-label={tUtility('languageLabel')}
                className="group/lang relative inline-flex max-w-full items-center gap-0.5 rounded-full border border-white/25 bg-[#00281F]/85 p-0.5 shadow-inner [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-black"
              >
                {/* GSAP Sliding Active Pill Indicator */}
                <span
                  ref={thumbRef}
                  data-lang-thumb="true"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0.5 bottom-0.5 left-0 z-0 rounded-full bg-white opacity-0 shadow-[0_2px_8px_rgba(0,0,0,0.28)] will-change-transform [html[data-contrast=high]_&]:bg-brand-primary"
                />

                <Globe
                  ref={globeRef}
                  className="relative z-10 mr-1 ml-2 hidden h-3.5 w-3.5 shrink-0 text-[#E5C77B] sm:block [html[data-contrast=high]_&]:text-white"
                  aria-hidden="true"
                />
                <button
                  ref={bnBtnRef}
                  type="button"
                  lang="bn"
                  aria-pressed={locale === 'bn'}
                  onClick={() => setLocale('bn')}
                  className={cn(
                    'relative z-10 inline-flex min-h-[26px] cursor-pointer items-center justify-center rounded-full px-2.5 text-xs transition-colors duration-200 sm:min-h-[28px] sm:px-3',
                    locale === 'bn'
                      ? 'font-bold text-[#003E30] group-data-[thumb-ready=false]/lang:bg-white [html[data-contrast=high]_&]:text-[#080D0B] [html[data-contrast=high]_&]:group-data-[thumb-ready=false]/lang:bg-brand-primary'
                      : 'font-medium text-white/85 hover:text-white',
                  )}
                >
                  {tUtility('switchToBangla')}
                </button>
                <button
                  ref={enBtnRef}
                  type="button"
                  lang="en"
                  aria-pressed={locale === 'en'}
                  onClick={() => setLocale('en')}
                  className={cn(
                    'relative z-10 inline-flex min-h-[26px] cursor-pointer items-center justify-center rounded-full px-2.5 text-xs transition-colors duration-200 sm:min-h-[28px] sm:px-3',
                    locale === 'en'
                      ? 'font-bold text-[#003E30] group-data-[thumb-ready=false]/lang:bg-white [html[data-contrast=high]_&]:text-[#080D0B] [html[data-contrast=high]_&]:group-data-[thumb-ready=false]/lang:bg-brand-primary'
                      : 'font-medium text-white/85 hover:text-white',
                  )}
                >
                  <span className="sm:hidden" aria-hidden="true">
                    EN
                  </span>
                  <span className="sr-only sm:not-sr-only">{tUtility('switchToEnglish')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
