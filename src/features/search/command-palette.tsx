'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  ArrowRight,
  Baby,
  BookOpen,
  CornerDownLeft,
  FileHeart,
  FilePenLine,
  FileSearch,
  FileText,
  HelpCircle,
  Phone,
  Printer,
  Receipt,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { FormalMount, useAnimatedPresence } from '@/components/ui/sovereign-motion';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDigits, formatNumber, normalizeAsciiDigits } from '@/lib/format';
import { GSAP_EASE, gsap, isFormalMotionReduced, useGSAP } from '@/lib/gsap';
import { CLIENT_SEARCH_INDEX, type SearchEntry } from './search-index';
import { runSmartSearch } from './smart-search';

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type FilterGroup = 'all' | SearchEntry['group'];

const GROUP_ORDER: readonly SearchEntry['group'][] = ['services', 'guides', 'faq', 'account'];

const GROUP_ICONS: Record<SearchEntry['group'], React.ComponentType<{ className?: string }>> = {
  services: FileText,
  guides: BookOpen,
  faq: HelpCircle,
  account: UserCheck,
};

function getEntryIcon(entry: SearchEntry): React.ComponentType<{ className?: string }> {
  if (entry.id.includes('birth-apply') || entry.id === 'birth-service') return Baby;
  if (entry.id.includes('death')) return FileHeart;
  if (entry.id.includes('verify')) return ShieldCheck;
  if (entry.id.includes('track') || entry.id.includes('search')) return FileSearch;
  if (entry.id.includes('correction')) return FilePenLine;
  if (entry.id.includes('print') || entry.id.includes('reprint')) return Printer;
  if (entry.id.includes('fees') || entry.id.includes('pay')) return Receipt;
  if (entry.id.includes('law') || entry.id.includes('stat')) return Scale;
  if (entry.id.includes('contact')) return Phone;
  return GROUP_ICONS[entry.group];
}

const QUICK_LAUNCH_CARDS = [
  {
    key: 'birthApply',
    href: '/services/birth/apply',
    icon: Baby,
  },
  {
    key: 'verify',
    href: '/verify',
    icon: ShieldCheck,
  },
  {
    key: 'track',
    href: '/track',
    icon: FileSearch,
  },
  {
    key: 'fees',
    href: '/guides/fees-documents',
    icon: Receipt,
  },
] as const;

interface CommandPalettePortalBodyProps {
  open: boolean;
  isExiting: boolean;
  finishExit: () => void;
  children: React.ReactNode;
}

/**
 * Rendered INSIDE Radix DialogPrimitive.Portal so its useGSAP effect ALWAYS executes
 * after Radix Portal mounts overlayRef & panelRef into document.body (fixing the
 * skipped opening animation caused by Radix Portal's deferred mount).
 */
function CommandPalettePortalBody({
  open,
  isExiting,
  finishExit,
  children,
}: CommandPalettePortalBodyProps) {
  const overlayRef = React.useRef<HTMLDivElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const accentRef = React.useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const panel = panelRef.current;
      const overlay = overlayRef.current;
      const accent = accentRef.current;
      if (!panel) return;

      gsap.killTweensOf([panel, overlay, accent].filter(Boolean));
      const quickCards = panel.querySelectorAll('[data-cmd-quick="true"]');
      gsap.killTweensOf(quickCards);

      if (open) {
        if (isFormalMotionReduced()) {
          gsap.set(panel, { opacity: 1, y: 0, scale: 1 });
          if (overlay) gsap.set(overlay, { opacity: 1 });
          if (accent) gsap.set(accent, { scaleX: 1 });
          if (quickCards.length > 0) gsap.set(quickCards, { opacity: 1, y: 0 });
          return;
        }
        const tl = gsap.timeline();
        if (overlay) {
          tl.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.26, ease: 'power2.out' }, 0);
        }
        tl.fromTo(
          panel,
          { opacity: 0, y: -26, scale: 0.955 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.34,
            ease: GSAP_EASE,
            clearProps: 'transform',
          },
          0.02,
        );
        if (accent) {
          tl.fromTo(
            accent,
            { scaleX: 0 },
            { scaleX: 1, duration: 0.38, ease: GSAP_EASE, clearProps: 'transform' },
            0.06,
          );
        }
        if (quickCards.length > 0) {
          tl.fromTo(
            quickCards,
            { opacity: 0, y: 10 },
            {
              opacity: 1,
              y: 0,
              duration: 0.28,
              stagger: 0.04,
              ease: GSAP_EASE,
              clearProps: 'transform,opacity',
            },
            0.09,
          );
        }
      } else if (isExiting) {
        const tl = gsap.timeline({ onComplete: finishExit });
        tl.to(
          panel,
          {
            opacity: 0,
            y: -18,
            scale: 0.96,
            duration: 0.24,
            ease: 'power2.in',
          },
          0,
        );
        if (overlay) {
          tl.to(overlay, { opacity: 0, duration: 0.22, ease: 'power2.in' }, 0.02);
        }
      }
    },
    { dependencies: [open, isExiting] },
  );

  return (
    <>
      <DialogPrimitive.Overlay
        ref={overlayRef}
        forceMount
        style={{ opacity: 0 }}
        className={cn(
          'no-print fixed inset-0 z-50 bg-[#071A14]/60 backdrop-blur-[3px]',
          isExiting && 'pointer-events-none',
        )}
      />

      <DialogPrimitive.Content
        forceMount
        className={cn(
          'no-print fixed top-[8vh] left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2 outline-none',
          isExiting && 'pointer-events-none',
        )}
      >
        <div
          ref={panelRef}
          style={{ opacity: 0 }}
          className="border-border-subtle bg-surface text-text-primary flex max-h-[82vh] flex-col overflow-hidden rounded-[var(--radius-xl)] border shadow-[var(--shadow-dock)] will-change-transform [html[data-contrast=high]_&]:border-2 [html[data-contrast=high]_&]:border-white"
        >
          {/* Sovereign National Top Accent Bar */}
          <div
            ref={accentRef}
            aria-hidden="true"
            className="civic-accent-stripe h-1 w-full shrink-0 origin-left"
          />
          {children}
        </div>
      </DialogPrimitive.Content>
    </>
  );
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const locale = useLocale() as Locale;
  const t = useTranslations();
  const [query, setQuery] = React.useState('');
  const [groupFilter, setGroupFilter] = React.useState<FilterGroup>('all');
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const palettePresence = useAnimatedPresence(open);

  const handleDialogOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        setQuery('');
        setGroupFilter('all');
        setActiveIndex(0);
      }
      onOpenChange(nextOpen);
    },
    [onOpenChange],
  );

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handleDialogOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, handleDialogOpenChange]);

  React.useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [open]);

  const resolvedItems = React.useMemo(
    () =>
      CLIENT_SEARCH_INDEX.map((entry) => ({
        ...entry,
        title: t(entry.titleKey),
        desc: t(entry.descKey),
        keywords: t(entry.keywordsKey),
      })),
    [t],
  );

  // Smart detection: 10-17 digits -> instant verify action (never place verification numbers in URLs!)
  const normalizedDigits = normalizeAsciiDigits(query).replace(/\D/g, '');
  const smartAction = React.useMemo(() => {
    const trimmed = query.trim();
    if (normalizedDigits.length >= 10 && normalizedDigits.length <= 17 && /^[\d০-৯\s-]+$/.test(trimmed)) {
      const displayNum = locale === 'bn' ? formatDigits(normalizedDigits, 'bn') : normalizedDigits;
      return {
        type: 'verify' as const,
        href: '/verify',
        title: t('searchPalette.smartVerifyTitle'),
        desc: t('searchPalette.smartVerifyDesc', { number: displayNum }),
        icon: ShieldCheck,
      };
    }
    if (/^(bdr|app|br|dr)[-\s]?\d{2,}/i.test(normalizeAsciiDigits(trimmed))) {
      return {
        type: 'track' as const,
        href: '/track',
        title: t('searchPalette.smartTrackTitle'),
        desc: t('searchPalette.smartTrackDesc'),
        icon: FileSearch,
      };
    }
    return null;
  }, [query, normalizedDigits, locale, t]);

  const filtered = React.useMemo(() => {
    const scoped =
      groupFilter === 'all'
        ? resolvedItems
        : resolvedItems.filter((item) => item.group === groupFilter);
    const q = query.trim();
    if (!q) return scoped;
    return runSmartSearch(q, scoped, 5).results;
  }, [resolvedItems, query, groupFilter]);

  const navigateTo = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (smartAction && filtered.length === 0) {
        navigateTo(smartAction.href);
      } else if (filtered[activeIndex]) {
        navigateTo(filtered[activeIndex].href);
      } else if (smartAction) {
        navigateTo(smartAction.href);
      }
    }
  };

  const filterTabs: { id: FilterGroup; label: string }[] = [
    { id: 'all', label: t('searchPalette.allTab') },
    { id: 'services', label: t('searchPalette.groups.services') },
    { id: 'guides', label: t('searchPalette.groups.guides') },
    { id: 'faq', label: t('searchPalette.groups.faq') },
    { id: 'account', label: t('searchPalette.groups.account') },
  ];

  const isZeroState = !query.trim() && groupFilter === 'all';

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleDialogOpenChange}>
      {palettePresence.mounted ? (
        <DialogPrimitive.Portal forceMount>
          <CommandPalettePortalBody
            open={open}
            isExiting={palettePresence.isExiting}
            finishExit={palettePresence.finishExit}
          >
          {/* Screen-reader Dialog Title & Description */}
          <DialogPrimitive.Title className="sr-only">{t('searchPalette.title')}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            {t('searchPalette.description')}
          </DialogPrimitive.Description>

          {/* Elevated Borderless Spotlight Search Header */}
          <div className="border-border-subtle bg-surface flex items-center gap-3 border-b px-4 py-3.5 sm:px-5">
            <span className="bg-brand-tint text-brand-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)]">
              <Search className="h-5 w-5" aria-hidden="true" />
            </span>

            <input
              ref={inputRef}
              id="bdris-command-search"
              name="q"
              type="text"
              autoComplete="off"
              data-focus-ring="parent"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder={t('searchPalette.inputPlaceholder')}
              aria-label={t('searchPalette.title')}
              className="text-text-primary placeholder:text-text-muted min-w-0 flex-1 bg-transparent text-base font-medium outline-none sm:text-lg"
            />

            <div className="flex shrink-0 items-center gap-2">
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  className="border-border-subtle bg-surface-subtle text-text-secondary hover:text-text-primary inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-full border px-2.5 text-xs font-semibold transition-colors"
                >
                  <span>{t('searchPalette.clearSearch')}</span>
                </button>
              ) : (
                <span className="border-brand-tint-border bg-brand-tint text-brand-primary hidden rounded-full border px-2.5 py-0.5 text-xs font-bold tabular-nums sm:inline-flex">
                  {t('searchPalette.resultsLabel', {
                    count: formatNumber(filtered.length, locale),
                  })}
                </span>
              )}

              <DialogPrimitive.Close
                aria-label={t('searchPalette.hintClose')}
                className="border-border-subtle bg-canvas text-text-secondary hover:border-brand-primary hover:text-brand-primary flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </DialogPrimitive.Close>
            </div>
          </div>

          {/* Interactive Category Filter Chips */}
          <div className="border-border-subtle bg-surface-subtle/60 flex flex-wrap items-center gap-1.5 border-b px-4 py-2.5 sm:px-5">
            {filterTabs.map((tab) => {
              const active = groupFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setGroupFilter(tab.id);
                    setActiveIndex(0);
                  }}
                  className={cn(
                    'inline-flex min-h-[32px] shrink-0 cursor-pointer items-center rounded-full border px-3 text-xs font-bold transition-colors',
                    active
                      ? 'border-brand-primary bg-brand-primary text-on-brand'
                      : 'border-border-subtle bg-surface text-text-secondary hover:border-brand-primary hover:text-brand-primary',
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Scrollable Search Results Body */}
          <div className="flex-1 overflow-y-auto px-4 py-3.5 sm:px-5">
            {/* Smart 17-Digit Certificate / Application ID Detection Banner */}
            {smartAction ? (
              <FormalMount variant="fade-down" triggerKey={smartAction.href}>
                <button
                  type="button"
                  onClick={() => navigateTo(smartAction.href)}
                  className="nakshi-pattern-dark bg-brand-dark mb-4 flex w-full cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[#B8892B]/60 px-4 py-3 text-left text-white shadow-[var(--shadow-sm)] transition-opacity hover:opacity-95"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[#E5C77B] text-[#003E30]">
                      <smartAction.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white">{smartAction.title}</p>
                      <p className="truncate text-xs text-white/85">{smartAction.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#E5C77B]" aria-hidden="true" />
                </button>
              </FormalMount>
            ) : null}

            {/* Zero-State Quick Launch Grid (4 Most Frequent Citizen Actions) */}
            {isZeroState ? (
              <div className="mb-5 space-y-2">
                <p className="text-brand-primary flex items-center gap-1.5 px-1 text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('searchPalette.quickSection')}</span>
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {QUICK_LAUNCH_CARDS.map(({ key, href, icon: Icon }) => (
                    <button
                      key={key}
                      type="button"
                      data-cmd-quick="true"
                      onClick={() => navigateTo(href)}
                      className="group border-border-subtle bg-canvas hover:border-brand-primary hover:bg-brand-tint/55 flex cursor-pointer flex-col items-start gap-2 rounded-[var(--radius-md)] border p-3 text-left transition-all duration-150"
                    >
                      <div className="flex w-full items-center justify-between gap-1.5">
                        <span className="bg-brand-tint text-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-8 w-8 items-center justify-center rounded-[8px] transition-colors">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="border-brand-tint-border bg-surface text-brand-primary rounded-full border px-1.5 py-0.5 text-[10px] font-bold">
                          {t(`searchPalette.quickActions.${key}.badge`)}
                        </span>
                      </div>
                      <span className="text-text-primary group-hover:text-brand-primary text-xs leading-snug font-bold">
                        {t(`searchPalette.quickActions.${key}.title`)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Categorized Rich Result Rows */}
            {filtered.length === 0 && !smartAction ? (
              <div className="border-border-subtle bg-canvas space-y-4 rounded-[var(--radius-lg)] border border-dashed px-4 py-8 text-center">
                <div>
                  <p className="text-text-primary text-base font-bold">
                    {t('searchPalette.emptyTitle')}
                  </p>
                  <p className="text-text-secondary mt-1 text-sm">{t('searchPalette.emptyBody')}</p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {[
                    { href: '/services', label: t('nav.services') },
                    { href: '/services/birth', label: t('nav.birthService') },
                    { href: '/services/death', label: t('nav.deathService') },
                    { href: '/guides/fees-documents', label: t('nav.guides') },
                    { href: '/help', label: t('nav.help') },
                  ].map((fallback) => (
                    <button
                      key={fallback.href}
                      type="button"
                      onClick={() => navigateTo(fallback.href)}
                      className="border-brand-tint-border bg-brand-tint text-brand-primary hover:bg-brand-primary hover:text-on-brand inline-flex min-h-[36px] cursor-pointer items-center rounded-full border px-3.5 text-xs font-semibold transition-colors"
                    >
                      {fallback.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div role="listbox" aria-label={t('searchPalette.title')}>
                {GROUP_ORDER.map((group) => {
                  const groupItems = filtered.filter((i) => i.group === group);
                  if (groupItems.length === 0) return null;
                  const GroupIcon = GROUP_ICONS[group];
                  return (
                    <div
                      key={group}
                      role="group"
                      aria-labelledby={`cmd-group-${group}`}
                      className="mb-4 last:mb-0"
                    >
                      <div
                        id={`cmd-group-${group}`}
                        className="text-text-secondary mb-1.5 flex items-center justify-between px-1 text-xs font-bold tracking-wider uppercase"
                      >
                        <span className="flex items-center gap-1.5">
                          <GroupIcon
                            className="text-brand-secondary h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>{t(`searchPalette.groups.${group}`)}</span>
                        </span>
                        <span className="tabular-nums">
                          {formatNumber(groupItems.length, locale)}
                        </span>
                      </div>
                      <div className="space-y-1">
                        {groupItems.map((item) => {
                          const flatIndex = filtered.findIndex((f) => f.id === item.id);
                          const isActive = flatIndex === activeIndex;
                          const ItemIcon = getEntryIcon(item);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              onMouseEnter={() => setActiveIndex(flatIndex)}
                              onClick={() => navigateTo(item.href)}
                              className={cn(
                                'flex w-full cursor-pointer items-center gap-3 rounded-[var(--radius-md)] border px-3 py-2.5 text-left transition-all duration-150',
                                isActive
                                  ? 'border-brand-primary/40 bg-brand-tint/80 shadow-[var(--shadow-xs)]'
                                  : 'hover:bg-surface-subtle border-transparent',
                              )}
                            >
                              <span
                                className={cn(
                                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border transition-colors',
                                  isActive
                                    ? 'border-brand-primary bg-brand-primary text-on-brand'
                                    : 'border-border-subtle bg-canvas text-brand-primary',
                                )}
                              >
                                <ItemIcon className="h-4 w-4" aria-hidden="true" />
                              </span>

                              <div className="min-w-0 flex-1">
                                <p
                                  className={cn(
                                    'truncate text-sm font-bold',
                                    isActive ? 'text-brand-primary' : 'text-text-primary',
                                  )}
                                >
                                  {item.title}
                                </p>
                                <p className="text-text-secondary truncate text-xs">{item.desc}</p>
                              </div>

                              {isActive ? (
                                <span className="border-brand-primary/25 bg-surface text-brand-primary hidden shrink-0 items-center gap-1 rounded-[5px] border px-2 py-0.5 text-[11px] font-bold sm:inline-flex">
                                  <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
                                  <span>{t('searchPalette.hintSelect')}</span>
                                </span>
                              ) : (
                                <ArrowRight
                                  className="text-text-muted h-4 w-4 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sleek Keyboard Legend & Helpline Footer */}
          <div className="border-border-subtle bg-surface-subtle/80 text-text-secondary flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs sm:px-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <kbd className="border-border-strong bg-surface text-text-primary rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold">
                  ↑↓
                </kbd>
                <span>{t('searchPalette.hintNavigate')}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="border-border-strong bg-surface text-text-primary rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold">
                  Enter
                </kbd>
                <span>{t('searchPalette.hintSelect')}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="border-border-strong bg-surface text-text-primary rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold">
                  Esc
                </kbd>
                <span>{t('searchPalette.hintClose')}</span>
              </span>
            </div>

            <span className="text-brand-primary inline-flex items-center gap-1.5 font-bold">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('searchPalette.helplineFooter')}</span>
            </span>
          </div>
          </CommandPalettePortalBody>
        </DialogPrimitive.Portal>
      ) : null}
    </DialogPrimitive.Root>
  );
}
