'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  ArrowRight,
  Baby,
  BookOpen,
  FileHeart,
  FilePenLine,
  FileSearch,
  FileText,
  Globe2,
  HeartHandshake,
  HelpCircle,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  ServiceTypePickerDialog,
  type GenericServiceAction,
} from '@/components/ui/service-type-picker';
import { FormalMount } from '@/components/ui/sovereign-motion';
import { CLIENT_SEARCH_INDEX, type SearchEntry } from '@/features/search/search-index';
import { runSmartSearch } from '@/features/search/smart-search';
import { cn } from '@/lib/cn';

const POPULAR_CHIPS: readonly {
  key: 'free45Days' | 'correction' | 'trackStatus';
  href?: string;
  pickerAction?: GenericServiceAction;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'free45Days', href: '/guides/fees-documents', icon: Sparkles },
  { key: 'correction', pickerAction: 'correction', icon: FilePenLine },
  { key: 'trackStatus', href: '/track', icon: Activity },
] as const;

const CITIZEN_SITUATIONS: readonly {
  key: 'newborn' | 'bereavement' | 'mistake' | 'lost' | 'abroad';
  href?: string;
  pickerAction?: GenericServiceAction;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'newborn', href: '/services/birth?age=0to45#eligibility-guide', icon: Baby },
  { key: 'bereavement', href: '/services/death', icon: HeartHandshake },
  { key: 'mistake', pickerAction: 'correction', icon: FilePenLine },
  { key: 'lost', pickerAction: 'reprint', icon: Printer },
  { key: 'abroad', href: '/services/birth?loc=mission#eligibility-guide', icon: Globe2 },
] as const;

function getResultIcon(entry: SearchEntry): React.ComponentType<{ className?: string }> {
  if (entry.id.includes('birth')) return Baby;
  if (entry.id.includes('death')) return FileHeart;
  if (entry.id.includes('verify')) return ShieldCheck;
  if (entry.id.includes('track') || entry.id.includes('search')) return FileSearch;
  if (entry.group === 'guides') return BookOpen;
  if (entry.group === 'faq') return HelpCircle;
  return FileText;
}

export function HeroServiceSearch() {
  const router = useRouter();
  const t = useTranslations();
  const [query, setQuery] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [pickerAction, setPickerAction] = React.useState<GenericServiceAction | null>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();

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

  const { results, detectedIntent } = React.useMemo(
    () => runSmartSearch(query, resolvedItems, 5),
    [query, resolvedItems],
  );

  React.useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointer);
    return () => document.removeEventListener('mousedown', onPointer);
  }, [open]);

  const navigate = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const isShowingSituations = open && query.trim().length === 0;
  const activeOptionCount = isShowingSituations ? CITIZEN_SITUATIONS.length : results.length;

  const activateSituation = (sit: (typeof CITIZEN_SITUATIONS)[number]) => {
    setOpen(false);
    if (sit.pickerAction) {
      setPickerAction(sit.pickerAction);
    } else if (sit.href) {
      router.push(sit.href);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isShowingSituations) {
      const targetSit = CITIZEN_SITUATIONS[activeIndex] ?? CITIZEN_SITUATIONS[0];
      if (targetSit) activateSituation(targetSit);
      return;
    }
    if (detectedIntent === 'verify') {
      navigate('/verify');
      return;
    }
    if (detectedIntent === 'track') {
      navigate('/track');
      return;
    }
    const target = results[activeIndex] ?? results[0];
    if (target) {
      navigate(target.href);
    } else {
      navigate('/services');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (activeOptionCount > 0 ? (prev + 1) % activeOptionCount : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        activeOptionCount > 0 ? (prev - 1 + activeOptionCount) % activeOptionCount : 0,
      );
    }
  };

  return (
    <div
      ref={containerRef}
      onBlur={(e) => {
        if (!containerRef.current?.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
      className="w-full max-w-[630px]"
    >
      <div className="relative">
        <form onSubmit={handleSubmit} role="search" aria-label={t('home.hero.searchAria')}>
          <label htmlFor="hero-service-search" className="sr-only">
            {t('home.hero.searchLabel')}
          </label>

          {/* Elevated Sovereign Search Container — stacks input & button cleanly at 320px and 150%–200% font scale */}
          <div className="bg-surface flex flex-col gap-1.5 rounded-[14px] border border-white/30 p-1.5 shadow-[0_14px_34px_-10px_rgba(0,22,16,0.58),0_2px_6px_rgba(0,0,0,0.16)] ring-1 ring-[#E5C77B]/20 transition-all duration-200 focus-within:border-[#E5C77B] focus-within:ring-2 focus-within:ring-[#E5C77B]/45 min-[380px]:flex-row min-[380px]:items-center sm:gap-1.5 [html[data-contrast=high]_&]:border-2 [html[data-contrast=high]_&]:border-white [html[data-large-text=true]_&]:flex-col [html[data-large-text=true]_&]:items-stretch">
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              {/* Refined Left Search Icon Tile */}
              <span
                aria-hidden="true"
                className="bg-brand-tint text-brand-primary ml-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] sm:h-10 sm:w-10 sm:rounded-[10px]"
              >
                <Search className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
              </span>

              <div className="relative flex min-w-0 flex-1 items-center">
                <input
                  id="hero-service-search"
                  name="q"
                  type="text"
                  role="combobox"
                  data-focus-ring="parent"
                  aria-expanded={open}
                  aria-controls={listId}
                  aria-activedescendant={
                    open && !detectedIntent && results[activeIndex]
                      ? `${listId}-opt-${activeIndex}`
                      : undefined
                  }
                  aria-autocomplete="list"
                  autoComplete="off"
                  value={query}
                  onFocus={() => setOpen(true)}
                  onClick={() => setOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                    setOpen(true);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder={t('home.hero.searchPlaceholder')}
                  className={cn(
                    'text-text-primary placeholder:text-text-secondary min-h-[44px] w-full min-w-0 bg-transparent py-2 pl-1.5 text-[13.5px] font-medium outline-none sm:min-h-[46px] sm:pl-2 sm:text-[15.5px]',
                    query ? 'pr-9' : 'pr-1.5 sm:pr-2',
                  )}
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveIndex(0);
                    }}
                    aria-label={t('common.clear')}
                    className="text-text-secondary hover:bg-surface-subtle hover:text-text-primary absolute right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>

            {/* Impressive Elevated Sovereign Search Submit Button */}
            <button
              type="submit"
              className="group inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-gradient-to-b from-[#08745B] to-[#004A38] px-3.5 text-[13.5px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_12px_-2px_rgba(0,46,35,0.45)] transition-all duration-150 hover:from-[#098266] hover:to-[#003E30] active:translate-y-px min-[380px]:w-auto sm:min-h-[46px] sm:gap-2 sm:px-5 sm:text-[15px] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:bg-none [html[data-contrast=high]_&]:text-[#080D0B] [html[data-large-text=true]_&]:w-full"
            >
              <span>{t('common.search')}</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </form>

        {/* GSAP Animated Instant Autocomplete + Situation-Based Discovery Dropdown */}
        {open ? (
          <div
            id={listId}
            data-lenis-prevent
            className="border-border-subtle bg-surface text-text-primary absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-[12px] border shadow-[var(--shadow-dock)]"
          >
            <FormalMount variant="fade-down" triggerKey={isShowingSituations ? 'hero-situations' : 'hero-dropdown'}>
              {isShowingSituations ? (
                <div className="p-1.5">
                  <p className="text-brand-secondary px-3 pt-1.5 pb-1 text-[11px] font-bold tracking-wider uppercase">
                    {t('home.hero.situationsHeading')}
                  </p>
                  <ul
                    role="listbox"
                    aria-label={t('home.hero.situationsHeading')}
                    className="divide-border-subtle max-h-72 divide-y overflow-y-auto"
                  >
                    {CITIZEN_SITUATIONS.map((sit, idx) => {
                      const isActive = idx === activeIndex;
                      const SitIcon = sit.icon;
                      return (
                        <li key={sit.key} role="presentation">
                          <button
                            id={`${listId}-opt-${idx}`}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onMouseEnter={() => setActiveIndex(idx)}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => activateSituation(sit)}
                            className={cn(
                              'flex w-full cursor-pointer items-center gap-3 rounded-[8px] px-3 py-2 text-left transition-colors',
                              isActive ? 'bg-brand-tint text-brand-primary' : 'hover:bg-surface-subtle',
                            )}
                          >
                            <span
                              className={cn(
                                'flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] transition-colors',
                                isActive
                                  ? 'bg-brand-primary text-on-brand'
                                  : 'bg-canvas text-brand-primary border-border-subtle border',
                              )}
                            >
                              <SitIcon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-text-primary truncate text-sm font-semibold">
                                {t(`home.hero.situations.${sit.key}.prompt`)}
                              </p>
                              <p className="text-text-secondary truncate text-xs">
                                {t(`home.hero.situations.${sit.key}.action`)}
                              </p>
                            </div>
                            <ArrowRight
                              className="text-brand-primary h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : detectedIntent === 'verify' || detectedIntent === 'track' ? (
                <div className="p-2">
                  <button
                    type="button"
                    onClick={() => navigate(detectedIntent === 'verify' ? '/verify' : '/track')}
                    className="bg-brand-tint/80 hover:bg-brand-tint flex w-full cursor-pointer items-center justify-between gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="bg-brand-primary text-on-brand flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px]">
                        {detectedIntent === 'verify' ? (
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <FileSearch className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-brand-primary text-sm font-bold">
                          {detectedIntent === 'verify'
                            ? t('searchPalette.smartVerifyTitle')
                            : t('searchPalette.smartTrackTitle')}
                        </p>
                        <p className="text-text-secondary truncate text-xs">
                          {detectedIntent === 'verify'
                            ? t('searchPalette.items.verify.desc')
                            : t('searchPalette.smartTrackDesc')}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="text-brand-primary h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              ) : results.length === 0 ? (
                <div className="space-y-3 px-4 py-5 text-center text-sm">
                  <div>
                    <p className="text-text-primary font-semibold">{t('searchPalette.emptyTitle')}</p>
                    <p className="text-text-secondary mt-0.5 text-xs">{t('searchPalette.emptyBody')}</p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-1.5">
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
                        onClick={() => navigate(fallback.href)}
                        className="border-brand-tint-border bg-brand-tint text-brand-primary hover:bg-brand-primary hover:text-on-brand inline-flex min-h-[34px] cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-colors"
                      >
                        {fallback.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <ul
                  role="listbox"
                  aria-label={t('home.hero.searchResultsAria')}
                  className="divide-border-subtle max-h-72 divide-y overflow-y-auto p-1.5"
                >
                  {results.map((item, idx) => {
                    const isActive = idx === activeIndex;
                    const ItemIcon = getResultIcon(item);
                    return (
                      <li key={item.id} role="presentation">
                        <button
                          id={`${listId}-opt-${idx}`}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => navigate(item.href)}
                          className={cn(
                            'flex w-full cursor-pointer items-center gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors',
                            isActive ? 'bg-brand-tint text-brand-primary' : 'hover:bg-surface-subtle',
                          )}
                        >
                          <span
                            className={cn(
                              'flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] transition-colors',
                              isActive
                                ? 'bg-brand-primary text-on-brand'
                                : 'bg-canvas text-brand-primary border-border-subtle border',
                            )}
                          >
                            <ItemIcon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-text-primary truncate text-sm font-semibold">
                              {item.title}
                            </p>
                            <p className="text-text-secondary truncate text-xs">{item.desc}</p>
                          </div>
                          <ArrowRight
                            className="text-brand-primary h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </FormalMount>
          </div>
        ) : null}
      </div>

      {/* Compact Icon-Backed Popular Search Pills (Max 3 Suggestions) */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
        <span className="mr-0.5 text-[11.5px] font-bold tracking-wide text-[#E5C77B] uppercase [html[data-contrast=high]_&]:text-white">
          {t('home.hero.popularLabel')}:
        </span>
        {POPULAR_CHIPS.map(({ key, href, pickerAction: action, icon: ChipIcon }) => {
          const chipClass =
            'group inline-flex min-h-[34px] max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-[#004A38]/85 px-2.5 py-1 text-left text-[12px] font-semibold text-white shadow-[0_2px_8px_rgba(0,18,13,0.28),inset_0_1px_0_rgba(255,255,255,0.1)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#E5C77B]/85 hover:bg-[#086750] hover:text-[#F3DFA2] [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#080D0B]';
          const chipInner = (
            <>
              <ChipIcon
                className="h-3.5 w-3.5 shrink-0 text-[#E5C77B] transition-transform duration-150 group-hover:scale-110"
                aria-hidden="true"
              />
              <span>{t(`home.hero.popular.${key}`)}</span>
            </>
          );
          if (action) {
            return (
              <button
                key={key}
                type="button"
                aria-haspopup="dialog"
                data-popular-chip="true"
                onClick={() => setPickerAction(action)}
                className={chipClass}
              >
                {chipInner}
              </button>
            );
          }
          return (
            <Link key={key} href={href ?? '/services'} data-popular-chip="true" className={chipClass}>
              {chipInner}
            </Link>
          );
        })}
      </div>

      <ServiceTypePickerDialog
        action={pickerAction}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPickerAction(null);
        }}
      />
    </div>
  );
}
