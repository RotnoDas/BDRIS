'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  Activity,
  ArrowRight,
  Baby,
  BookOpen,
  Calculator,
  ChevronDown,
  ClipboardList,
  Compass,
  Copy,
  FileHeart,
  FilePenLine,
  FileSearch,
  FileX2,
  Headphones,
  LayoutDashboard,
  LayoutGrid,
  LogIn,
  Menu,
  Palette,
  Phone,
  Printer,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  FormalMount,
  ScrollProgressHairline,
  useAnimatedPresence,
} from '@/components/ui/sovereign-motion';
import {
  DEFAULT_FONT_PX,
  MAX_FONT_PX,
  MIN_FONT_PX,
  usePreferences,
} from '@/features/accessibility/preferences-provider';
import { UniversalAccessIcon } from '@/features/accessibility/universal-access-icon';
import { cn } from '@/lib/cn';
import { useDemoSession } from '@/lib/demo-auth';
import { formatDigits, formatNumber } from '@/lib/format';
import { GSAP_EASE, gsap, isFormalMotionReduced, useGSAP } from '@/lib/gsap';
import {
  PRIMARY_NAV_ITEMS,
  SERVICES_MEGA_MENU,
  type NavIconKey,
  type NavLinkItem,
} from '@/lib/navigation';

export interface SiteHeaderProps {
  onOpenSearch: () => void;
}

type MegaCategoryTab = 'all' | 'birth' | 'death' | 'tools';

const NAV_ICONS: Record<NavIconKey, React.ComponentType<{ className?: string }>> = {
  services: LayoutGrid,
  track: Activity,
  verify: ShieldCheck,
  guides: BookOpen,
  laws: Scale,
  help: Headphones,
  birthOverview: Compass,
  birthApply: Baby,
  deathOverview: ClipboardList,
  deathApply: FileHeart,
  correction: FilePenLine,
  reprint: Copy,
  search: FileSearch,
  cancel: FileX2,
  print: Printer,
  fees: Calculator,
  designSystem: Palette,
};

const MEGA_COLUMN_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  birth: Baby,
  death: FileHeart,
  tools: Compass,
};

/**
 * Hydration-safe snapshot of locally saved birth/death wizard drafts so the mega menu
 * can surface a live "Resume Draft" indicator without any effect-driven setState.
 */
function subscribeDraftPresence(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const onChange = () => callback();
  window.addEventListener('storage', onChange);
  window.addEventListener('focus', onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener('focus', onChange);
  };
}

function getDraftPresenceSnapshot(): string {
  if (typeof window === 'undefined') return '00';
  try {
    const hasBirth = Boolean(window.localStorage.getItem('bdris.draft.birth.v1'));
    const hasDeath = Boolean(window.localStorage.getItem('bdris.draft.death.v1'));
    return `${hasBirth ? '1' : '0'}${hasDeath ? '1' : '0'}`;
  } catch {
    return '00';
  }
}

function getDraftPresenceServerSnapshot(): string {
  return '00';
}

export function SiteHeader({ onOpenSearch }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations();
  const session = useDemoSession();
  const {
    locale,
    reduceMotion,
    fontSizePx,
    fontSizePercent,
    decreaseTextScale,
    resetTextScale,
    increaseTextScale,
    activeA11yCount,
    a11yPanelOpen,
    setA11yPanelOpen,
  } = usePreferences();

  const [megaOpen, setMegaOpen] = React.useState(false);
  const [megaTab, setMegaTab] = React.useState<MegaCategoryTab>('all');
  const [megaQuery, setMegaQuery] = React.useState('');
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isMobileScrolled, setIsMobileScrolled] = React.useState(false);

  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = React.useState(true);

  const headerRef = React.useRef<HTMLElement>(null);
  const navRef = React.useRef<HTMLElement>(null);
  const navTrackRef = React.useRef<HTMLDivElement>(null);
  const activePillRef = React.useRef<HTMLSpanElement>(null);
  const hoverPillRef = React.useRef<HTMLSpanElement>(null);
  const navItemRefs = React.useRef<Record<string, HTMLElement | null>>({});
  const prevActiveNavIdRef = React.useRef<string | null>(null);
  const servicesBtnRef = React.useRef<HTMLButtonElement>(null);
  const stickyCrestRef = React.useRef<HTMLDivElement>(null);
  const megaPanelRef = React.useRef<HTMLDivElement>(null);
  const megaBackdropRef = React.useRef<HTMLDivElement>(null);
  const mobileOverlayRef = React.useRef<HTMLDivElement>(null);
  const mobileDrawerRef = React.useRef<HTMLDivElement>(null);
  const hoverOpenTimerRef = React.useRef<number | null>(null);
  const hoverCloseTimerRef = React.useRef<number | null>(null);

  const showStickyCrest = pathname !== '/' || isScrolled;
  const crestPresence = useAnimatedPresence(showStickyCrest);
  const megaPresence = useAnimatedPresence(megaOpen);
  const mobilePresence = useAnimatedPresence(mobileOpen);

  // Determine which primary nav item currently owns the Sovereign Emerald Capsule
  const activeNavId = React.useMemo(() => {
    if (megaOpen) return 'services';
    const matched = PRIMARY_NAV_ITEMS.find(
      (item) =>
        pathname === item.href || (item.href !== '/' && pathname.startsWith(`${item.href}/`)),
    );
    return matched?.id ?? null;
  }, [megaOpen, pathname]);

  const activeNavIdRef = React.useRef<string | null>(activeNavId);

  // GSAP Liquid-Gliding Active Capsule Pill across Desktop Primary Nav items
  React.useLayoutEffect(() => {
    activeNavIdRef.current = activeNavId;
    const track = navTrackRef.current;
    const pill = activePillRef.current;
    if (!track || !pill) return;

    const targetEl = activeNavId ? navItemRefs.current[activeNavId] : null;
    const prevId = prevActiveNavIdRef.current;
    prevActiveNavIdRef.current = activeNavId;

    gsap.killTweensOf(pill);

    if (!targetEl) {
      if (prevId && !reduceMotion && !isFormalMotionReduced()) {
        gsap.to(pill, { opacity: 0, scale: 0.92, duration: 0.2, ease: 'power2.in' });
      } else {
        gsap.set(pill, { opacity: 0 });
      }
      return;
    }

    track.dataset.pillReady = 'true';
    const x = targetEl.offsetLeft;
    const width = targetEl.offsetWidth;
    const height = targetEl.offsetHeight;
    const top = targetEl.offsetTop;

    if (prevId && prevId !== activeNavId && !reduceMotion && !isFormalMotionReduced()) {
      gsap.to(pill, {
        x,
        y: top,
        width,
        height,
        opacity: 1,
        scale: 1,
        duration: 0.34,
        ease: GSAP_EASE,
      });
    } else if (!prevId && !reduceMotion && !isFormalMotionReduced()) {
      gsap.fromTo(
        pill,
        { x, y: top, width, height, opacity: 0, scale: 0.92 },
        { x, y: top, width, height, opacity: 1, scale: 1, duration: 0.28, ease: GSAP_EASE },
      );
    } else {
      gsap.set(pill, { x, y: top, width, height, opacity: 1, scale: 1 });
    }
  }, [activeNavId, locale, fontSizePx, reduceMotion]);

  // Keep active capsule pill mathematically synced on resize or font size change
  React.useEffect(() => {
    const syncActivePill = () => {
      const pill = activePillRef.current;
      const id = activeNavIdRef.current;
      const targetEl = id ? navItemRefs.current[id] : null;
      if (!pill || !targetEl) return;
      gsap.killTweensOf(pill);
      gsap.set(pill, {
        x: targetEl.offsetLeft,
        y: targetEl.offsetTop,
        width: targetEl.offsetWidth,
        height: targetEl.offsetHeight,
        opacity: 1,
        scale: 1,
      });
    };

    window.addEventListener('resize', syncActivePill, { passive: true });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && navTrackRef.current) {
      ro = new ResizeObserver(syncActivePill);
      ro.observe(navTrackRef.current);
    }
    return () => {
      window.removeEventListener('resize', syncActivePill);
      ro?.disconnect();
    };
  }, []);

  const moveHoverPillTo = React.useCallback(
    (id: string) => {
      const pill = hoverPillRef.current;
      const targetEl = navItemRefs.current[id];
      if (!pill || !targetEl || id === activeNavIdRef.current) {
        if (pill) {
          gsap.to(pill, { opacity: 0, duration: 0.16, ease: 'power2.out', overwrite: 'auto' });
        }
        return;
      }
      const x = targetEl.offsetLeft;
      const y = targetEl.offsetTop;
      const width = targetEl.offsetWidth;
      const height = targetEl.offsetHeight;

      if (reduceMotion || isFormalMotionReduced()) {
        gsap.set(pill, { x, y, width, height, opacity: 1 });
        return;
      }

      const currentOpacity = Number(gsap.getProperty(pill, 'opacity'));
      if (currentOpacity < 0.05) {
        gsap.fromTo(
          pill,
          { x, y, width, height, opacity: 0, scale: 0.96 },
          { x, y, width, height, opacity: 1, scale: 1, duration: 0.2, ease: GSAP_EASE, overwrite: 'auto' },
        );
      } else {
        gsap.to(pill, {
          x,
          y,
          width,
          height,
          opacity: 1,
          scale: 1,
          duration: 0.24,
          ease: GSAP_EASE,
          overwrite: 'auto',
        });
      }
    },
    [reduceMotion],
  );

  const clearHoverPill = React.useCallback(() => {
    const pill = hoverPillRef.current;
    if (!pill) return;
    gsap.to(pill, { opacity: 0, duration: 0.18, ease: 'power2.out', overwrite: 'auto' });
  }, []);

  const draftSnapshot = React.useSyncExternalStore(
    subscribeDraftPresence,
    getDraftPresenceSnapshot,
    getDraftPresenceServerSnapshot,
  );
  const hasBirthDraft = draftSnapshot[0] === '1';
  const hasDeathDraft = draftSnapshot[1] === '1';
  const hasAnyDraft = hasBirthDraft || hasDeathDraft;

  // Scroll elevation & compact logo anchor in sticky desktop nav bar + mobile header
  React.useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 125);
      setIsMobileScrolled(y > 76);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Desktop brand header subtle GSAP scroll veil as user scrolls into the sticky primary nav
  useGSAP(
    () => {
      const el = headerRef.current;
      if (!el) return;
      if (reduceMotion || isFormalMotionReduced()) {
        gsap.set(el, { clearProps: 'transform,opacity' });
        return;
      }
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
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
              start: 'top+=30 top',
              end: 'top+=175 top',
              scrub: 0.22,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: headerRef, dependencies: [reduceMotion] },
  );

  // Sticky BDRIS mini crest smooth GSAP slide-in & slide-out
  useGSAP(
    () => {
      const el = stickyCrestRef.current;
      if (!el || !crestPresence.mounted) return;
      gsap.killTweensOf(el);

      if (showStickyCrest) {
        if (isFormalMotionReduced()) {
          gsap.set(el, { width: 42, opacity: 1, x: 0, scale: 1 });
          return;
        }
        gsap.fromTo(
          el,
          { width: 0, opacity: 0, x: -10, scale: 0.85 },
          {
            width: 42,
            opacity: 1,
            x: 0,
            scale: 1,
            duration: 0.32,
            ease: GSAP_EASE,
            clearProps: 'transform',
          },
        );
      } else if (crestPresence.isExiting) {
        gsap.to(el, {
          width: 0,
          opacity: 0,
          x: -10,
          scale: 0.85,
          duration: 0.22,
          ease: 'power2.in',
          onComplete: crestPresence.finishExit,
        });
      }
    },
    { dependencies: [showStickyCrest, crestPresence.mounted, crestPresence.isExiting] },
  );

  // "সেবাসমূহ" Mega Menu smooth GSAP Open & Close animation (curtain reveal + backdrop veil + column stagger)
  useGSAP(
    () => {
      const panel = megaPanelRef.current;
      const backdrop = megaBackdropRef.current;
      if (!panel || !megaPresence.mounted) return;

      gsap.killTweensOf([panel, backdrop].filter(Boolean));
      const cols = panel.querySelectorAll('[data-mega-col="true"], [data-mega-bar="true"]');
      gsap.killTweensOf(cols);

      if (megaOpen) {
        if (isFormalMotionReduced()) {
          gsap.set(panel, { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' });
          if (backdrop) gsap.set(backdrop, { opacity: 1 });
          if (cols.length > 0) gsap.set(cols, { opacity: 1, y: 0 });
          return;
        }

        const tl = gsap.timeline();
        if (backdrop) {
          tl.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: 'power2.out' }, 0);
        }
        tl.fromTo(
          panel,
          { opacity: 0, y: -12, clipPath: 'inset(0% 0% 10% 0%)' },
          {
            opacity: 1,
            y: 0,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.3,
            ease: GSAP_EASE,
            clearProps: 'transform,clipPath',
          },
          0,
        );
        if (cols.length > 0) {
          tl.fromTo(
            cols,
            { opacity: 0, y: 10 },
            {
              opacity: 1,
              y: 0,
              duration: 0.26,
              stagger: 0.04,
              ease: GSAP_EASE,
              clearProps: 'transform,opacity',
            },
            0.05,
          );
        }
      } else if (megaPresence.isExiting) {
        const tl = gsap.timeline({
          onComplete: megaPresence.finishExit,
        });
        tl.to(
          panel,
          {
            opacity: 0,
            y: -10,
            clipPath: 'inset(0% 0% 8% 0%)',
            duration: 0.2,
            ease: 'power2.in',
          },
          0,
        );
        if (backdrop) {
          tl.to(backdrop, { opacity: 0, duration: 0.18, ease: 'power2.in' }, 0);
        }
      }
    },
    { dependencies: [megaOpen, megaPresence.mounted, megaPresence.isExiting] },
  );

  // Mobile Navigation Drawer smooth GSAP Open & Close animation
  useGSAP(
    () => {
      const drawer = mobileDrawerRef.current;
      const overlay = mobileOverlayRef.current;
      if (!drawer || !mobilePresence.mounted) return;

      gsap.killTweensOf([drawer, overlay].filter(Boolean));

      if (mobileOpen) {
        if (isFormalMotionReduced()) {
          gsap.set(drawer, { xPercent: 0, opacity: 1 });
          if (overlay) gsap.set(overlay, { opacity: 1 });
          return;
        }
        if (overlay) {
          gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'power2.out' });
        }
        gsap.fromTo(
          drawer,
          { xPercent: 100, opacity: 0.88 },
          {
            xPercent: 0,
            opacity: 1,
            duration: 0.3,
            ease: GSAP_EASE,
            clearProps: 'transform',
          },
        );
      } else if (mobilePresence.isExiting) {
        const tl = gsap.timeline({ onComplete: mobilePresence.finishExit });
        tl.to(
          drawer,
          {
            xPercent: 100,
            opacity: 0.88,
            duration: 0.22,
            ease: 'power2.in',
          },
          0,
        );
        if (overlay) {
          tl.to(overlay, { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0);
        }
      }
    },
    { dependencies: [mobileOpen, mobilePresence.mounted, mobilePresence.isExiting] },
  );

  const clearHoverTimers = React.useCallback(() => {
    if (hoverOpenTimerRef.current) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => () => clearHoverTimers(), [clearHoverTimers]);

  const closeMega = React.useCallback(() => {
    clearHoverTimers();
    setMegaOpen(false);
  }, [clearHoverTimers]);

  // Dismiss mega menu on Escape or outside click
  React.useEffect(() => {
    if (!megaOpen) return undefined;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMega();
        servicesBtnRef.current?.focus();
      }
    };
    const handlePointer = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        closeMega();
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handlePointer);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handlePointer);
    };
  }, [megaOpen, closeMega]);

  const handleServicesMouseEnter = () => {
    clearHoverTimers();
    if (!megaOpen) {
      hoverOpenTimerRef.current = window.setTimeout(() => {
        setMegaOpen(true);
      }, 130);
    }
  };

  const handleMegaAreaMouseLeave = () => {
    clearHoverTimers();
    // Never auto-close while the user is actively typing in the mega menu filter or quick-verify input
    const activeTag = document.activeElement?.tagName;
    if (
      activeTag === 'INPUT' &&
      navRef.current?.contains(document.activeElement)
    ) {
      return;
    }
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setMegaOpen(false);
    }, 240);
  };

  // Pre-compute filtered columns & flat list for live mega-menu search
  const normalizedQuery = megaQuery.trim().toLowerCase();
  const totalServiceCount = React.useMemo(
    () => SERVICES_MEGA_MENU.reduce((acc, col) => acc + col.items.length, 0),
    [],
  );

  const visibleColumns = React.useMemo(() => {
    const tabFiltered =
      megaTab === 'all'
        ? SERVICES_MEGA_MENU
        : SERVICES_MEGA_MENU.filter((col) => col.id === megaTab);

    if (!normalizedQuery) return tabFiltered;

    return tabFiltered
      .map((col) => ({
        ...col,
        items: col.items.filter((item) => {
          const title = t(item.labelKey).toLowerCase();
          const desc = item.descriptionKey ? t(item.descriptionKey).toLowerCase() : '';
          const kw = (item.keywords ?? '').toLowerCase();
          return (
            title.includes(normalizedQuery) ||
            desc.includes(normalizedQuery) ||
            kw.includes(normalizedQuery)
          );
        }),
      }))
      .filter((col) => col.items.length > 0);
  }, [megaTab, normalizedQuery, t]);

  const matchedServiceCount = React.useMemo(
    () => visibleColumns.reduce((acc, col) => acc + col.items.length, 0),
    [visibleColumns],
  );

  const handleFilterKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && visibleColumns[0]?.items[0]) {
      e.preventDefault();
      const firstHref = visibleColumns[0].items[0].href;
      closeMega();
      router.push(firstHref);
    }
  };

  const renderServiceCard = (sub: NavLinkItem, compact: boolean) => {
    const Icon = NAV_ICONS[sub.iconKey] ?? Compass;
    const isCurrent = pathname === sub.href;
    const isDraftSaved =
      (sub.draftStorageKey === 'bdris.draft.birth.v1' && hasBirthDraft) ||
      (sub.draftStorageKey === 'bdris.draft.death.v1' && hasDeathDraft);

    return (
      <Link
        key={sub.id}
        href={sub.href}
        onClick={closeMega}
        aria-current={isCurrent ? 'page' : undefined}
        className={cn(
          'group flex items-start gap-3 rounded-[var(--radius-md)] border p-2.5 transition-all duration-150',
          isCurrent
            ? 'border-brand-primary bg-brand-tint/75 shadow-[var(--shadow-xs)]'
            : 'border-transparent bg-transparent hover:border-brand-primary/35 hover:bg-brand-tint/50',
          !compact && 'border-border-subtle bg-canvas/60 p-3.5 hover:bg-brand-tint/55',
        )}
      >
        <span
          className={cn(
            'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border transition-colors duration-150',
            isCurrent
              ? 'border-brand-primary bg-brand-primary text-on-brand'
              : 'border-brand-tint-border bg-brand-tint/75 text-brand-primary group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand',
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-text-primary group-hover:text-brand-primary text-[13.5px] leading-snug font-bold transition-colors">
              {t(sub.labelKey)}
            </span>

            <div className="flex shrink-0 items-center gap-1">
              {isDraftSaved ? (
                <span className="rounded-full border border-[#D97706]/35 bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-bold text-[#78350F]">
                  {t('megaMenu.draftSavedBadge')}
                </span>
              ) : sub.isFree45 ? (
                <span className="border-brand-primary/25 bg-brand-tint text-brand-primary rounded-full border px-1.5 py-0.5 text-[10px] font-bold">
                  {t('megaMenu.free45Badge')}
                </span>
              ) : sub.badgeType === 'officeAssisted' ? (
                <span className="border-border-subtle bg-surface-subtle text-text-secondary rounded-full border px-1.5 py-0.5 text-[10px] font-semibold">
                  {t('status.officeAssisted')}
                </span>
              ) : null}
              <ArrowRight
                className="text-brand-primary h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100"
                aria-hidden="true"
              />
            </div>
          </div>

          {sub.descriptionKey ? (
            <p className="text-text-secondary mt-0.5 line-clamp-2 text-xs leading-relaxed">
              {t(sub.descriptionKey)}
            </p>
          ) : null}
        </div>
      </Link>
    );
  };

  const megaTabs: { id: MegaCategoryTab; count: number }[] = [
    { id: 'all', count: totalServiceCount },
    { id: 'birth', count: SERVICES_MEGA_MENU[0]?.items.length ?? 6 },
    { id: 'death', count: SERVICES_MEGA_MENU[1]?.items.length ?? 6 },
    { id: 'tools', count: SERVICES_MEGA_MENU[2]?.items.length ?? 4 },
  ];

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          'no-print border-border-subtle sticky top-0 z-40 border-b transition-[background-color,box-shadow,border-color] duration-250 lg:static lg:z-20 lg:bg-surface lg:shadow-none',
          isMobileScrolled
            ? 'bg-surface/95 border-brand-primary/25 shadow-[0_10px_28px_-12px_rgba(0,48,36,0.22)] backdrop-blur-md lg:border-border-subtle lg:backdrop-blur-none'
            : 'bg-surface shadow-[var(--shadow-xs)]',
        )}
      >
        {/* Mobile docked civic accent stripe when upper Official Strip scrolls past */}
        <div
          aria-hidden="true"
          className={cn(
            'civic-accent-stripe origin-left transition-transform duration-300 ease-out lg:hidden',
            isMobileScrolled ? 'h-[2.5px] scale-x-100' : 'h-0 scale-x-0',
          )}
        />
        {/* Top brand bar — wraps gracefully at 320px and 200% site font zoom */}
        <div
          className={cn(
            'bdris-container flex flex-wrap items-center justify-between gap-2 transition-[padding] duration-250 sm:gap-4 sm:py-2.5',
            isMobileScrolled ? 'py-1.5' : 'py-2',
          )}
        >
          <Link
            href="/"
            className="group flex min-w-[168px] flex-1 items-center gap-2 rounded-[var(--radius-sm)] sm:gap-3.5 [html[data-large-text=true]_&]:basis-full"
          >
            <span className="border-border-subtle flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-white p-0.5 shadow-[var(--shadow-xs)] min-[360px]:h-10 min-[360px]:w-10 sm:h-12 sm:w-12">
              <Image
                src="/brand/bdris-logo.png"
                alt={t('header.emblemAlt')}
                width={48}
                height={48}
                loading="eager"
                sizes="(min-width: 640px) 48px, 40px"
                className="h-full w-full object-contain"
              />
            </span>
            <div className="min-w-0 flex-1">
              <span className="text-brand-primary group-hover:text-brand-secondary block font-serif text-[14px] leading-snug font-bold min-[360px]:text-[15px] sm:text-xl [html[data-contrast=high]_&]:text-white">
                {t('header.brandTitle')}
              </span>
              <span className="text-text-secondary hidden text-xs font-medium sm:block sm:text-sm">
                {t('header.brandSubtitle')}
              </span>
            </div>
          </Link>

          <div className="flex max-w-full shrink-0 flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Desktop Quick Text Size (merged cleanly into the ~72px portal brand bar) */}
            <div
              className="hidden items-center gap-1 xl:inline-flex"
              role="group"
              aria-label={t('utilityBar.textSizeLabel')}
            >
              <button
                type="button"
                onClick={decreaseTextScale}
                disabled={fontSizePx <= MIN_FONT_PX}
                className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-[6px] border px-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span aria-hidden="true">{t('utilityBar.textDecrease')}</span>
                <span className="sr-only">{t('utilityBar.textDecreaseAria')}</span>
              </button>
              <button
                type="button"
                onClick={resetTextScale}
                aria-pressed={fontSizePx === DEFAULT_FONT_PX}
                className={cn(
                  'inline-flex min-h-[34px] min-w-[40px] cursor-pointer items-center justify-center rounded-[6px] border px-2 text-xs font-bold tabular-nums transition-colors',
                  fontSizePx === DEFAULT_FONT_PX
                    ? 'border-brand-primary bg-brand-tint text-brand-primary'
                    : 'border-brand-primary/45 bg-brand-tint/60 text-brand-primary hover:border-brand-primary',
                )}
              >
                <span aria-hidden="true">
                  {fontSizePx === DEFAULT_FONT_PX
                    ? t('utilityBar.textReset')
                    : formatDigits(fontSizePercent, locale)}
                </span>
                <span className="sr-only">{t('utilityBar.textResetAria')}</span>
              </button>
              <button
                type="button"
                onClick={increaseTextScale}
                disabled={fontSizePx >= MAX_FONT_PX}
                className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-[6px] border px-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span aria-hidden="true">{t('utilityBar.textIncrease')}</span>
                <span className="sr-only">{t('utilityBar.textIncreaseAria')}</span>
              </button>
            </div>

            {/* Desktop Official 333 Helpline Card */}
            <Link
              href="/help"
              className="border-border-subtle bg-canvas hover:border-brand-primary hidden items-center gap-2.5 rounded-[var(--radius-sm)] border px-3 py-1.5 transition-colors lg:inline-flex"
            >
              <span className="bg-brand-tint text-brand-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
                <Phone className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="leading-tight">
                <span className="text-text-secondary block text-[11px] font-medium">
                  {t('header.helplineLabel')}
                </span>
                <span className="text-brand-primary block font-serif text-sm font-bold tabular-nums [html[data-contrast=high]_&]:text-white">
                  {t('header.helplineNumber')}
                </span>
              </span>
            </Link>

            {/* Mobile Header Accessibility Trigger (< md — guarantees header a11y access even if FAB is hidden) */}
            <button
              type="button"
              data-a11y-trigger="utility"
              onClick={() => setA11yPanelOpen(!a11yPanelOpen)}
              aria-expanded={a11yPanelOpen}
              aria-controls="bdris-a11y-ribbon"
              aria-label={t('utilityBar.accessibilityShort')}
              className={cn(
                'relative inline-flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border transition-colors md:hidden',
                a11yPanelOpen
                  ? 'border-brand-primary bg-brand-primary text-on-brand'
                  : activeA11yCount > 0
                    ? 'border-brand-primary bg-brand-tint text-brand-primary'
                    : 'border-border-subtle bg-canvas text-brand-primary hover:border-brand-primary',
              )}
            >
              <UniversalAccessIcon
                variant={a11yPanelOpen ? 'inverted' : 'filled'}
                className="h-6 w-6"
              />
              {activeA11yCount > 0 ? (
                <span
                  aria-hidden="true"
                  className="bg-accent-gold-soft text-brand-dark absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums"
                >
                  {formatNumber(activeA11yCount, locale)}
                </span>
              ) : null}
            </button>

            {/* Mobile & Tablet Search icon (< lg) */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={t('header.searchButtonAria')}
              className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary inline-flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border transition-colors lg:hidden"
            >
              <Search className="h-4.5 w-4.5" aria-hidden="true" />
            </button>

            {/* Mobile Navigation Drawer */}
            <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
              <DialogPrimitive.Trigger asChild>
                <button
                  type="button"
                  aria-label={t('common.openMenu')}
                  className="border-brand-primary bg-brand-tint text-brand-primary hover:bg-brand-tint-border/50 inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border-[1.5px] px-2.5 text-sm font-bold transition-colors sm:px-3 lg:hidden"
                >
                  <Menu className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>{t('header.menuLabel')}</span>
                </button>
              </DialogPrimitive.Trigger>

              {mobilePresence.mounted ? (
                <DialogPrimitive.Portal forceMount>
                  <DialogPrimitive.Overlay
                    ref={mobileOverlayRef}
                    forceMount
                    className={cn(
                      'fixed inset-0 z-50 bg-[#081A14]/60 backdrop-blur-[2px]',
                      mobilePresence.isExiting && 'pointer-events-none',
                    )}
                  />
                  <DialogPrimitive.Content
                    ref={mobileDrawerRef}
                    forceMount
                    className={cn(
                      'border-border-subtle bg-surface text-text-primary fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l shadow-[var(--shadow-dock)] outline-none',
                      mobilePresence.isExiting && 'pointer-events-none',
                    )}
                  >
                  <div className="border-border-subtle bg-surface-subtle/60 flex items-center justify-between gap-3 border-b px-5 py-4">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Image
                        src="/brand/bdris-logo.png"
                        alt=""
                        aria-hidden="true"
                        width={36}
                        height={36}
                        className="h-9 w-9 shrink-0 rounded-full bg-white object-contain p-0.5"
                      />
                      <DialogPrimitive.Title className="text-brand-primary truncate font-serif text-base font-bold [html[data-contrast=high]_&]:text-white">
                        {t('header.brandTitle')}
                      </DialogPrimitive.Title>
                    </div>
                    <DialogPrimitive.Description className="sr-only">
                      {t('header.primaryNavAria')}
                    </DialogPrimitive.Description>
                    <DialogPrimitive.Close
                      aria-label={t('common.closeMenu')}
                      className="border-border-subtle bg-surface text-text-primary hover:bg-surface-subtle flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </DialogPrimitive.Close>
                  </div>

                  {/* Drawer Search Trigger */}
                  <div className="border-border-subtle border-b px-4 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        window.setTimeout(() => onOpenSearch(), 80);
                      }}
                      className="border-border-strong bg-canvas text-text-secondary hover:border-brand-primary flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border px-3.5 text-sm font-medium"
                    >
                      <Search className="text-brand-primary h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{t('header.searchPlaceholder')}</span>
                    </button>
                  </div>

                  <nav
                    aria-label={t('header.primaryNavAria')}
                    className="flex-1 overflow-y-auto px-4 py-4"
                  >
                    <ul className="space-y-1">
                      {PRIMARY_NAV_ITEMS.map((item) => {
                        const ItemIcon = NAV_ICONS[item.iconKey] ?? Compass;

                        if (item.id === 'services') {
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                aria-expanded={mobileServicesOpen}
                                onClick={() => setMobileServicesOpen((p) => !p)}
                                className="text-brand-primary bg-brand-tint/50 hover:bg-brand-tint flex min-h-[48px] w-full cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 text-base font-bold"
                              >
                                <span className="flex items-center gap-2.5">
                                  <ItemIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                  <span>{t(item.labelKey)}</span>
                                </span>
                                <ChevronDown
                                  className={cn(
                                    'h-5 w-5 transition-transform duration-150',
                                    mobileServicesOpen && 'rotate-180',
                                  )}
                                  aria-hidden="true"
                                />
                              </button>
                              {mobileServicesOpen ? (
                                <div className="border-brand-tint-border mt-1.5 space-y-4 border-l-2 pl-3">
                                  {SERVICES_MEGA_MENU.map((col) => (
                                    <div key={col.id} className="space-y-1">
                                      <p className="text-brand-primary px-2 pt-2 text-xs font-bold tracking-wider uppercase">
                                        {t(col.titleKey)}
                                      </p>
                                      {col.items.map((sub) => {
                                        const SubIcon = NAV_ICONS[sub.iconKey] ?? Compass;
                                        return (
                                          <Link
                                            key={sub.id}
                                            href={sub.href}
                                            onClick={() => setMobileOpen(false)}
                                            className="text-text-primary hover:bg-brand-tint/50 hover:text-brand-primary flex items-center gap-2.5 rounded-[8px] px-2 py-2 text-sm font-medium transition-colors"
                                          >
                                            <span className="bg-brand-tint text-brand-primary flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px]">
                                              <SubIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                            </span>
                                            <span className="min-w-0 flex-1 truncate">
                                              {t(sub.labelKey)}
                                            </span>
                                            {sub.isFree45 ? (
                                              <span className="bg-brand-tint text-brand-primary shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold">
                                                {t('megaMenu.free45Badge')}
                                              </span>
                                            ) : null}
                                          </Link>
                                        );
                                      })}
                                    </div>
                                  ))}
                                </div>
                              ) : null}
                            </li>
                          );
                        }

                        const active = pathname === item.href;
                        return (
                          <li key={item.id}>
                            <Link
                              href={item.href}
                              onClick={() => setMobileOpen(false)}
                              aria-current={active ? 'page' : undefined}
                              className={cn(
                                'flex min-h-[48px] items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-base font-semibold transition-colors',
                                active
                                  ? 'bg-brand-tint text-brand-primary'
                                  : 'text-text-primary hover:bg-surface-subtle',
                              )}
                            >
                              <ItemIcon className="text-brand-primary h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>{t(item.labelKey)}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>

                  {/* Drawer Footer: Helpline + Accessibility + Account CTA */}
                  <div className="border-border-subtle bg-surface-subtle/60 space-y-2.5 border-t p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <a
                        href="tel:333"
                        className="text-brand-primary inline-flex min-h-[36px] items-center gap-1.5 font-bold hover:underline"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {t('header.helplineLabel')}: {t('header.helplineNumber')}
                        </span>
                      </a>
                      <span className="border-border-subtle bg-surface text-text-secondary rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                        {t('officialStrip.prototypeTag')}
                      </span>
                    </div>
                    <Link
                      href={session ? '/dashboard' : '/login'}
                      onClick={() => setMobileOpen(false)}
                      className="bg-brand-primary text-on-brand hover:bg-brand-dark flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] px-4 text-sm font-bold transition-colors"
                    >
                      {session ? (
                        <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <LogIn className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {session ? t('utilityBar.myApplications') : t('utilityBar.login')}
                      </span>
                    </Link>
                  </div>
                  </DialogPrimitive.Content>
                </DialogPrimitive.Portal>
              ) : null}
            </DialogPrimitive.Root>
          </div>
        </div>
        {/* Mobile scroll-progress hairline */}
        <div className="lg:hidden">
          <ScrollProgressHairline visible={isMobileScrolled} />
        </div>
      </header>

      {/* ========================================================================
          DESKTOP SOVEREIGN STICKY NAVIGATION BAR + INTERACTIVE SERVICES MEGA MENU
         ======================================================================== */}
      <nav
        ref={navRef}
        aria-label={t('header.primaryNavAria')}
        onMouseLeave={handleMegaAreaMouseLeave}
        className={cn(
          'no-print sticky top-0 z-40 hidden border-b transition-[background-color,box-shadow,border-color] duration-300 lg:block',
          isScrolled
            ? 'border-brand-primary/25 bg-surface/94 shadow-[0_14px_34px_-14px_rgba(0,48,36,0.22)] backdrop-blur-md [html[data-contrast=high]_&]:bg-[#080D0B] [html[data-contrast=high]_&]:border-white'
            : megaOpen
              ? 'border-border-subtle bg-surface shadow-[var(--shadow-sm)]'
              : 'border-border-subtle bg-surface shadow-[var(--shadow-xs)]',
        )}
      >
        {/* Top 2.5px Sovereign National Civic Hairline that gracefully unfolds once upper Official Strip scrolls past */}
        <div
          aria-hidden="true"
          className={cn(
            'civic-accent-stripe absolute inset-x-0 top-0 h-[2.5px] origin-left transition-transform duration-300 ease-out',
            isScrolled ? 'scale-x-100' : 'scale-x-0',
          )}
        />

        <div
          className={cn(
            'bdris-container relative flex items-center justify-between gap-2 transition-[min-height] duration-300 [html[data-large-text=true]_&]:flex-wrap [html[data-large-text=true]_&]:py-1.5',
            isScrolled ? 'min-h-[50px]' : 'min-h-[54px]',
          )}
        >
          {/* Left: Smooth GSAP Sliding Scrolled Brand Crest + Modern Sovereign Capsule Primary Nav */}
          <div className="flex min-w-0 items-center gap-1">
            {crestPresence.mounted ? (
              <div
                ref={stickyCrestRef}
                data-sticky-crest="true"
                className={cn(
                  'flex shrink-0 items-center overflow-hidden',
                  crestPresence.isExiting && 'pointer-events-none',
                )}
              >
                <Link
                  href="/"
                  aria-label={t('common.home')}
                  className="border-border-subtle hover:border-brand-primary mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-white p-0.5 shadow-[var(--shadow-xs)] transition-transform duration-150 hover:scale-105"
                >
                  <Image
                    src="/brand/bdris-logo.png"
                    alt=""
                    aria-hidden="true"
                    width={28}
                    height={28}
                    className="h-full w-full object-contain"
                  />
                </Link>
              </div>
            ) : null}

            <div
              ref={navTrackRef}
              data-pill-ready="false"
              onMouseLeave={clearHoverPill}
              className="group/nav relative flex min-w-0 items-center gap-1 py-1.5 [html[data-large-text=true]_&]:flex-wrap"
            >
              {/* Soft Mint Floating Hover-Tracking Capsule */}
              <span
                ref={hoverPillRef}
                data-nav-hover-pill="true"
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute top-0 left-0 z-0 rounded-full border border-[#005844]/15 bg-[#EAF5F0] will-change-transform [html[data-contrast=high]_&]:border-white/50 [html[data-contrast=high]_&]:bg-white/15"
              />

              {/* Sovereign Deep Emerald Liquid-Gliding Active Capsule */}
              <span
                ref={activePillRef}
                data-nav-active-pill="true"
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute top-0 left-0 z-[1] rounded-full bg-[#005844] ring-1 ring-[#E5C77B]/45 shadow-[0_6px_16px_-6px_rgba(0,69,53,0.52)] will-change-transform [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:ring-white"
              />

              {PRIMARY_NAV_ITEMS.map((item) => {
                const Icon = NAV_ICONS[item.iconKey] ?? Compass;
                const isServices = item.id === 'services';
                const isSelected = activeNavId === item.id;

                if (isServices) {
                  return (
                    <button
                      key={item.id}
                      ref={(node) => {
                        servicesBtnRef.current = node;
                        navItemRefs.current[item.id] = node;
                      }}
                      type="button"
                      aria-expanded={megaOpen}
                      aria-controls="services-mega-menu"
                      onMouseEnter={() => {
                        moveHoverPillTo(item.id);
                        handleServicesMouseEnter();
                      }}
                      onClick={() => {
                        clearHoverTimers();
                        setMegaOpen((prev) => !prev);
                      }}
                      className={cn(
                        'group relative z-10 inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13.5px] font-bold whitespace-nowrap transition-colors duration-200 xl:gap-2 xl:px-4 xl:text-[14.5px]',
                        isSelected
                          ? 'border-transparent text-white group-data-[pill-ready=false]/nav:bg-[#005844] [html[data-contrast=high]_&]:text-[#080D0B] [html[data-contrast=high]_&]:group-data-[pill-ready=false]/nav:bg-brand-primary'
                          : 'border-brand-primary/20 bg-brand-tint/55 text-brand-primary hover:border-brand-primary/40 hover:bg-transparent',
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-colors duration-200',
                          isSelected
                            ? 'text-[#E5C77B] [html[data-contrast=high]_&]:text-[#080D0B]'
                            : 'text-brand-primary',
                        )}
                        aria-hidden="true"
                      />
                      <span>{t(item.labelKey)}</span>
                      {hasAnyDraft ? (
                        <span
                          aria-hidden="true"
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            isSelected ? 'bg-[#E5C77B]' : 'bg-brand-secondary',
                          )}
                        />
                      ) : null}
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 shrink-0 transition-transform duration-200',
                          megaOpen && 'rotate-180',
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  );
                }

                const isRouteActive =
                  pathname === item.href ||
                  (item.href !== '/' && pathname.startsWith(`${item.href}/`));

                return (
                  <Link
                    key={item.id}
                    ref={(node) => {
                      navItemRefs.current[item.id] = node;
                    }}
                    href={item.href}
                    onMouseEnter={() => {
                      closeMega();
                      moveHoverPillTo(item.id);
                    }}
                    aria-current={isRouteActive ? 'page' : undefined}
                    className={cn(
                      'group relative z-10 inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13.5px] whitespace-nowrap transition-colors duration-200 xl:px-3.5 xl:text-[14.5px]',
                      isSelected
                        ? 'font-bold text-white group-data-[pill-ready=false]/nav:bg-[#005844] [html[data-contrast=high]_&]:text-[#080D0B] [html[data-contrast=high]_&]:group-data-[pill-ready=false]/nav:bg-brand-primary'
                        : 'text-text-primary hover:text-brand-primary font-semibold',
                    )}
                  >
                    <Icon
                      className={cn(
                        'hidden h-3.5 w-3.5 shrink-0 transition-colors duration-200 xl:inline-block',
                        isSelected
                          ? 'text-[#E5C77B] [html[data-contrast=high]_&]:text-[#080D0B]'
                          : 'text-text-muted group-hover:text-brand-primary',
                      )}
                      aria-hidden="true"
                    />
                    <span>{t(item.labelKey)}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right: Sleek Command Search Pill (Ctrl+K) */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={onOpenSearch}
              className="border-border-strong/70 bg-canvas text-text-secondary hover:border-brand-primary hover:bg-surface hover:text-brand-primary inline-flex min-h-[38px] min-w-[156px] shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-full border px-3.5 text-xs font-semibold shadow-[var(--shadow-xs)] transition-all duration-150 xl:min-w-[196px]"
            >
              <span className="flex items-center gap-2">
                <Search className="text-brand-primary h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('common.search')}</span>
              </span>
              <kbd className="border-border-subtle bg-surface text-text-muted rounded-full border px-2 py-0.5 font-mono text-[10.5px] font-bold">
                {t('header.searchShortcut')}
              </kbd>
            </button>
          </div>
        </div>

        {/* Real-time Scroll Reading Progress Hairline along the docked bottom border */}
        <ScrollProgressHairline visible={isScrolled && !megaOpen} />

        {/* ====================================================================
            INTERACTIVE SOVEREIGN "সেবাসমূহ" COMMAND MEGA MENU (GSAP Open & Close)
           ==================================================================== */}
        {megaPresence.mounted ? (
          <>
            {/* Soft GSAP Backdrop Dimmer beneath Mega Menu */}
            <div
              ref={megaBackdropRef}
              aria-hidden="true"
              onClick={closeMega}
              className={cn(
                'absolute inset-x-0 top-full z-40 h-screen bg-[#061A14]/30 backdrop-blur-[1.5px]',
                megaPresence.isExiting && 'pointer-events-none',
              )}
            />

            <div
              ref={megaPanelRef}
              id="services-mega-menu"
              role="region"
              aria-label={t('megaMenu.panelLabel')}
              onMouseEnter={clearHoverTimers}
              className={cn(
                'border-brand-primary/30 bg-surface absolute inset-x-0 top-full z-50 border-t border-b-2 shadow-[var(--shadow-dock)] [html[data-contrast=high]_&]:border-white',
                megaPresence.isExiting && 'pointer-events-none',
              )}
            >
              {/* Top Functional Bar: Interactive Category Tabs + Live Service Filter */}
              <div data-mega-bar="true" className="border-border-subtle bg-surface-subtle/75 border-b">
              <div className="bdris-container flex flex-wrap items-center justify-between gap-3 py-2.5">
                {/* Category Filter Tabs */}
                <div
                  role="tablist"
                  aria-label={t('megaMenu.panelLabel')}
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {megaTabs.map((tab) => {
                    const active = megaTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setMegaTab(tab.id)}
                        className={cn(
                          'inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-all duration-150',
                          active
                            ? 'border-brand-primary bg-brand-primary text-on-brand shadow-[var(--shadow-xs)]'
                            : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary hover:text-brand-primary',
                        )}
                      >
                        <span>{t(`megaMenu.tabs.${tab.id}`)}</span>
                        <span
                          className={cn(
                            'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-surface-subtle text-text-secondary',
                          )}
                        >
                          {formatNumber(tab.count, locale)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Live Instant Service Filter Input */}
                <div className="relative w-full max-w-xs">
                  <label htmlFor="mega-service-filter" className="sr-only">
                    {t('megaMenu.filterLabel')}
                  </label>
                  <Search
                    className="text-brand-primary pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="mega-service-filter"
                    name="mega-service-filter"
                    type="text"
                    value={megaQuery}
                    onChange={(e) => setMegaQuery(e.target.value)}
                    onKeyDown={handleFilterKeyDown}
                    placeholder={t('megaMenu.filterPlaceholder')}
                    className="border-border-strong/70 bg-surface text-text-primary placeholder:text-text-muted focus:border-brand-primary min-h-[36px] w-full rounded-full border py-1 pr-8 pl-8.5 text-xs font-medium transition-colors outline-none"
                  />
                  {megaQuery ? (
                    <button
                      type="button"
                      onClick={() => setMegaQuery('')}
                      aria-label={t('megaMenu.clearFilter')}
                      className="text-text-muted hover:text-text-primary absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Main Full-Width 12-Column Categorized Services Grid */}
            <div className="bdris-container py-5">
              {normalizedQuery ? (
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className="text-brand-primary font-bold">
                    {t('megaMenu.matchCount', {
                      count: formatNumber(matchedServiceCount, locale),
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMegaQuery('');
                      setMegaTab('all');
                    }}
                    className="text-text-secondary hover:text-brand-primary inline-flex cursor-pointer items-center gap-1 font-semibold underline-offset-2 hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>{t('megaMenu.emptyReset')}</span>
                  </button>
                </div>
              ) : null}

              {visibleColumns.length === 0 ? (
                <div className="border-border-subtle bg-canvas flex flex-col items-center justify-center gap-3 rounded-[var(--radius-lg)] border border-dashed py-10 text-center">
                  <p className="text-text-secondary text-sm font-medium">
                    {t('megaMenu.emptyTitle')}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMegaQuery('');
                      setMegaTab('all');
                    }}
                    className="bg-brand-primary text-on-brand hover:bg-brand-dark inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] px-4 text-xs font-bold transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('megaMenu.emptyReset')}</span>
                  </button>
                </div>
              ) : megaTab === 'all' && !normalizedQuery ? (
                /* All Services: Spacious Full-Width 3-Column Bento Grid */
                <FormalMount variant="fade-up" triggerKey={`mega-grid-${megaTab}`} className="grid gap-6 lg:grid-cols-3">
                  {visibleColumns.map((col) => {
                    const ColIcon = MEGA_COLUMN_ICONS[col.id] ?? Compass;
                    return (
                      <div key={col.id} data-mega-col="true" className="space-y-2">
                        <div className="border-border-subtle flex items-center justify-between border-b pb-2">
                          <p className="text-brand-primary flex items-center gap-2 text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                            <ColIcon
                              className="text-brand-secondary h-4 w-4"
                              aria-hidden="true"
                            />
                            <span>{t(col.titleKey)}</span>
                          </p>
                          <span className="bg-surface-subtle text-text-secondary rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums">
                            {formatNumber(col.items.length, locale)}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {col.items.map((sub) => renderServiceCard(sub, true))}
                        </div>
                      </div>
                    );
                  })}
                </FormalMount>
              ) : (
                /* Focused Category / Search View: Spacious Full-Width 3-Column Rich Cards */
                <FormalMount variant="fade-up" triggerKey={`mega-focus-${megaTab}-${normalizedQuery}`} className="space-y-4">
                  {visibleColumns.map((col) => {
                    const ColIcon = MEGA_COLUMN_ICONS[col.id] ?? Compass;
                    return (
                      <div key={col.id} className="space-y-2.5">
                        <p className="text-brand-primary flex items-center gap-2 text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                          <ColIcon className="text-brand-secondary h-4 w-4" aria-hidden="true" />
                          <span>{t(col.titleKey)}</span>
                        </p>
                        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                          {col.items.map((sub) => renderServiceCard(sub, false))}
                        </div>
                      </div>
                    );
                  })}
                </FormalMount>
              )}
            </div>

            {/* Bottom Sovereign Status & Saved-Draft Resume Footer Strip */}
            <div className="border-border-subtle bg-surface-subtle/60 border-t">
              <div className="bdris-container flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="text-text-secondary font-medium">{t('megaMenu.footerNote')}</p>
                  {hasBirthDraft ? (
                    <Link
                      href="/services/birth/apply"
                      onClick={closeMega}
                      className="inline-flex items-center gap-1 rounded-full border border-[#D97706]/35 bg-[#FEF3C7] px-2.5 py-0.5 font-bold text-[#78350F] hover:bg-[#FDE68A]"
                    >
                      <span>{t('megaMenu.resumeBirthDraft')}</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  ) : null}
                  {hasDeathDraft ? (
                    <Link
                      href="/services/death/apply"
                      onClick={closeMega}
                      className="inline-flex items-center gap-1 rounded-full border border-[#D97706]/35 bg-[#FEF3C7] px-2.5 py-0.5 font-bold text-[#78350F] hover:bg-[#FDE68A]"
                    >
                      <span>{t('megaMenu.resumeDeathDraft')}</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>

                <Link
                  href="/services"
                  onClick={closeMega}
                  className="text-brand-primary hover:text-brand-secondary inline-flex shrink-0 items-center gap-1.5 text-sm font-bold hover:underline"
                >
                  <span>{t('megaMenu.viewAllServices')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            </div>
          </>
        ) : null}
      </nav>
    </>
  );
}
