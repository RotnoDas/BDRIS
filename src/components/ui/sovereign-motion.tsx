'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { usePreferences } from '@/features/accessibility/preferences-provider';
import { cn } from '@/lib/cn';
import {
  GSAP_DURATION,
  GSAP_EASE,
  ScrollTrigger,
  gsap,
  isFormalMotionReduced,
  useGSAP,
} from '@/lib/gsap';

/**
 * Global GSAP + Lenis Sovereign Motion Provider:
 * - Runs Lenis smooth scrolling synced frame-for-frame with GSAP ticker & ScrollTrigger
 * - Automatically disables smooth scroll when OS prefers-reduced-motion or the Accessibility
 *   Ribbon's "অ্যানিমেশন বন্ধ" (reduceMotion) toggle is enabled
 * - Preserves native inner scroll inside modals, drawers, and autocomplete listboxes
 */
export function SovereignMotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale, reduceMotion } = usePreferences();
  const lenisRef = React.useRef<Lenis | null>(null);

  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (reduceMotion || isFormalMotionReduced()) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return undefined;
    }

    const lenis = new Lenis({
      lerp: 0.1,
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.35,
      prevent: (node) =>
        Boolean(
          node.closest(
            '[role="dialog"], [role="listbox"], [data-lenis-prevent], .overflow-y-auto',
          ),
        ),
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onScrollToEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<{ top?: number; duration?: number }>).detail;
      lenis.scrollTo(detail?.top ?? 0, { duration: detail?.duration ?? 0.65 });
    };
    window.addEventListener('bdris:scroll-to', onScrollToEvent);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener('bdris:scroll-to', onScrollToEvent);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduceMotion]);

  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (!window.location.hash) {
      lenisRef.current?.scrollTo(0, { immediate: true });
    }
    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 320);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [pathname, locale, reduceMotion]);

  return <>{children}</>;
}

/**
 * RouteTransition (GSAP):
 * Subtle 260ms institutional vertical settle on every page route change across all 39 routes.
 * Starts at opacity 0.95 (never 0) so first-paint SSR/LCP stays instant, and clears transform
 * on completion so sticky elements inside pages work seamlessly.
 */
export function RouteTransition({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const containerRef = React.useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = containerRef.current;
      if (!el || isFormalMotionReduced()) return;
      gsap.fromTo(
        el,
        { opacity: 0.94, y: 7 },
        {
          opacity: 1,
          y: 0,
          duration: 0.26,
          ease: GSAP_EASE,
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: containerRef, dependencies: [pathname] },
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

/**
 * FormalReveal (GSAP ScrollTrigger):
 * Authoritative 14px upward scroll reveal with zero bounce. Always clears transform after settling.
 */
export function FormalReveal({
  children,
  className,
  delay = 0,
  y = 14,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || isFormalMotionReduced()) return;
      gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration: GSAP_DURATION.reveal,
          delay,
          ease: GSAP_EASE,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 96%',
            once: true,
          },
        },
      );
    },
    { scope: ref, dependencies: [delay, y] },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * FormalStagger + FormalStaggerItem (GSAP ScrollTrigger):
 * Crisp institutional staggered reveal for grids, service cards, checklists, and directories.
 */
export function FormalStagger({
  children,
  className,
  stagger = 0.055,
  y = 14,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  y?: number;
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = containerRef.current;
      if (!el || isFormalMotionReduced()) return;
      const items = el.querySelectorAll('[data-gsap-stagger-item="true"]');
      if (items.length === 0) return;

      gsap.fromTo(
        items,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          stagger,
          ease: GSAP_EASE,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 96%',
            once: true,
          },
        },
      );
    },
    { scope: containerRef, dependencies: [stagger, y] },
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

export function FormalStaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div data-gsap-stagger-item="true" className={cn(className)}>
      {children}
    </div>
  );
}

export type FormalMountVariant =
  | 'fade-up'
  | 'fade-down'
  | 'slide-next'
  | 'slide-prev'
  | 'modal'
  | 'mini-bar'
  | 'height'
  | 'scale-in';

/**
 * FormalMount (GSAP):
 * Universal crisp GSAP entrance transition for dropdowns, ribbons, modals, wizard steps,
 * tab panels, notices, and verification/tracking result cards.
 */
export function FormalMount({
  children,
  variant = 'fade-up',
  triggerKey,
  className,
  staggerSelector,
}: {
  children: React.ReactNode;
  variant?: FormalMountVariant;
  triggerKey?: string | number;
  className?: string;
  staggerSelector?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || isFormalMotionReduced()) return;

      if (variant === 'height') {
        gsap.fromTo(
          el,
          { height: 0, opacity: 0, overflow: 'hidden' },
          {
            height: 'auto',
            opacity: 1,
            duration: 0.32,
            ease: GSAP_EASE,
            clearProps: 'height,overflow,opacity',
          },
        );
      } else {
        const fromMap: Record<Exclude<FormalMountVariant, 'height'>, gsap.TweenVars> = {
          'fade-up': { opacity: 0, y: 10 },
          'fade-down': { opacity: 0, y: -10 },
          'slide-next': { opacity: 0, x: 20 },
          'slide-prev': { opacity: 0, x: -20 },
          modal: { opacity: 0, y: -8, scale: 0.985 },
          'mini-bar': { opacity: 0, y: 18, scale: 0.98 },
          'scale-in': { opacity: 0, scale: 0.88 },
        };

        gsap.fromTo(el, fromMap[variant], {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          duration: variant === 'modal' ? 0.22 : GSAP_DURATION.panel,
          ease: GSAP_EASE,
          clearProps: 'transform,opacity',
        });
      }

      if (staggerSelector) {
        const targets = el.querySelectorAll(staggerSelector);
        if (targets.length > 0) {
          gsap.fromTo(
            targets,
            { opacity: 0, y: 8 },
            {
              opacity: 1,
              y: 0,
              duration: 0.28,
              stagger: 0.03,
              delay: 0.04,
              ease: GSAP_EASE,
              clearProps: 'transform,opacity',
            },
          );
        }
      }
    },
    { scope: ref, dependencies: [variant, triggerKey, staggerSelector] },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * FormalProgressBar (GSAP):
 * Smooth horizontal GPU-composited scaleX fill bar (scroll-triggered or reactive percentage).
 */
export function FormalProgressBar({
  percent,
  scrollTriggered = false,
  className,
}: {
  percent: number;
  scrollTriggered?: boolean;
  className?: string;
}) {
  const barRef = React.useRef<HTMLDivElement>(null);
  const clamped = Math.max(0, Math.min(100, percent));

  useGSAP(
    () => {
      const el = barRef.current;
      if (!el) return;
      if (isFormalMotionReduced()) {
        gsap.set(el, { scaleX: clamped / 100 });
        return;
      }

      if (scrollTriggered) {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          {
            scaleX: clamped / 100,
            duration: GSAP_DURATION.bar,
            ease: GSAP_EASE,
            scrollTrigger: {
              trigger: el,
              start: 'top 94%',
              once: true,
            },
          },
        );
      } else {
        gsap.to(el, {
          scaleX: clamped / 100,
          duration: 0.32,
          ease: GSAP_EASE,
        });
      }
    },
    { scope: barRef, dependencies: [clamped, scrollTriggered] },
  );

  return (
    <div
      ref={barRef}
      className={cn('h-full w-full origin-left rounded-full', className)}
      style={{ transform: scrollTriggered ? undefined : `scaleX(${clamped / 100})` }}
    />
  );
}

/**
 * useAnimatedPresence:
 * React-19 strict-lint-safe GSAP enter/exit mount controller.
 * Keeps panels, ribbons, mega menus, and Radix Dialog portals mounted strictly during
 * their GSAP exit animation and unmounts cleanly in `onComplete` (or immediately when
 * reduced motion is enabled).
 */
export function useAnimatedPresence(open: boolean) {
  const [exiting, setExiting] = React.useState(false);
  const [prevOpen, setPrevOpen] = React.useState(open);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setExiting(false);
    } else if (typeof window !== 'undefined' && !isFormalMotionReduced()) {
      setExiting(true);
    } else {
      setExiting(false);
    }
  }

  const finishExit = React.useCallback(() => {
    setExiting(false);
  }, []);

  return {
    mounted: open || exiting,
    isExiting: !open && exiting,
    finishExit,
  };
}

/**
 * MastheadUpperVeil (GSAP ScrollTrigger):
 * Gives the stacked non-sticky upper government masthead layers (Official Strip, Utility Bar)
 * a dignified, continuous depth-recede veil as the citizen scrolls down into the docked navbar.
 * Uses GPU-only opacity/transform with zero layout shift so Lenis scroll geometry stays exact.
 */
export function MastheadUpperVeil({
  children,
  className,
  endScroll = 150,
}: {
  children: React.ReactNode;
  className?: string;
  endScroll?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { reduceMotion } = usePreferences();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (reduceMotion || isFormalMotionReduced()) {
        gsap.set(el, { clearProps: 'transform,opacity' });
        return;
      }

      gsap.fromTo(
        el,
        { opacity: 1, y: 0, scale: 1 },
        {
          opacity: 0.92,
          y: 10,
          scale: 0.996,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: `+=${endScroll}`,
            scrub: 0.22,
          },
        },
      );
    },
    { scope: ref, dependencies: [reduceMotion, endScroll] },
  );

  return (
    <div ref={ref} data-masthead-veil="true" className={cn('relative z-10 origin-top will-change-transform', className)}>
      {children}
    </div>
  );
}

/**
 * ScrollProgressHairline (GSAP ScrollTrigger):
 * Subtle 2px national emerald-to-gold reading progress accent along the docked sticky nav bar.
 */
export function ScrollProgressHairline({ visible }: { visible: boolean }) {
  const barRef = React.useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { reduceMotion } = usePreferences();

  useGSAP(
    () => {
      const el = barRef.current;
      if (!el) return;
      if (reduceMotion || isFormalMotionReduced()) {
        gsap.set(el, { scaleX: 0 });
        return;
      }

      gsap.fromTo(
        el,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'max',
            scrub: 0.15,
          },
        },
      );
    },
    { scope: barRef, dependencies: [pathname, reduceMotion] },
  );

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden transition-opacity duration-200',
        visible ? 'opacity-100' : 'opacity-0',
      )}
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B] [html[data-contrast=high]_&]:bg-white [html[data-contrast=high]_&]:bg-none"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}
