'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { CLIENT_SEARCH_INDEX } from '@/features/search/search-index';
import { cn } from '@/lib/cn';

const POPULAR_CHIPS = [
  { key: 'free45Days', href: '/guides/fees-documents' },
  { key: 'correction', href: '/services/birth/correction' },
  { key: 'trackStatus', href: '/track' },
  { key: 'deathReg', href: '/services/death' },
] as const;

export function HeroServiceSearch() {
  const router = useRouter();
  const t = useTranslations();
  const [query, setQuery] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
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

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return resolvedItems.slice(0, 6);
    return resolvedItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [resolvedItems, query]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
      setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0,
      );
    }
  };

  return (
    <div ref={containerRef} className="w-full max-w-2xl">
      <div className="relative">
        <form onSubmit={handleSubmit} role="search" aria-label={t('home.hero.searchAria')}>
          <label htmlFor="hero-service-search" className="sr-only">
            {t('home.hero.searchLabel')}
          </label>
          <div className="border-border-subtle bg-surface flex items-center gap-1.5 rounded-[var(--radius-md)] border p-1.5 shadow-[var(--shadow-md)] focus-within:ring-2 focus-within:ring-[var(--color-focus-halo)] [html[data-contrast=high]_&]:border-2 [html[data-contrast=high]_&]:border-white">
            <div className="relative flex min-w-0 flex-1 items-center">
              <Search
                className="text-brand-primary pointer-events-none absolute left-3 h-5 w-5 shrink-0"
                aria-hidden="true"
              />
              <input
                id="hero-service-search"
                name="q"
                type="text"
                role="combobox"
                aria-expanded={open}
                aria-controls={listId}
                aria-autocomplete="list"
                autoComplete="off"
                value={query}
                onFocus={() => setOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                  setOpen(true);
                }}
                onKeyDown={handleKeyDown}
                placeholder={t('home.hero.searchPlaceholder')}
                className="text-text-primary placeholder:text-text-secondary min-h-[44px] w-full bg-transparent py-2 pr-9 pl-10 text-sm outline-none focus-visible:shadow-none focus-visible:outline-none sm:text-base"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveIndex(0);
                  }}
                  aria-label={t('common.clear')}
                  className="text-text-secondary hover:bg-surface-subtle hover:text-text-primary absolute right-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <button
              type="submit"
              className="bg-brand-primary text-on-brand hover:bg-brand-dark inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] px-4 text-sm font-bold transition-colors sm:px-5"
            >
              <span>{t('common.search')}</span>
            </button>
          </div>
        </form>

        {/* Instant Autocomplete Results Dropdown — anchored flush below the search input */}
        {open ? (
          <div
            id={listId}
            role="listbox"
            aria-label={t('home.hero.searchResultsAria')}
            className="border-border-subtle bg-surface text-text-primary absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-[var(--radius-md)] border shadow-[var(--shadow-md)]"
          >
            {results.length === 0 ? (
              <div className="px-4 py-5 text-center text-sm">
                <p className="text-text-primary font-semibold">{t('searchPalette.emptyTitle')}</p>
                <p className="text-text-secondary mt-0.5 text-xs">{t('searchPalette.emptyBody')}</p>
              </div>
            ) : (
              <ul className="divide-border-subtle max-h-72 divide-y overflow-y-auto p-1.5">
                {results.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => navigate(item.href)}
                        className={cn(
                          'flex w-full cursor-pointer items-center justify-between gap-3 rounded-[6px] px-3 py-2.5 text-left transition-colors',
                          isActive ? 'bg-brand-tint text-brand-primary' : 'hover:bg-surface-subtle',
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-text-primary text-sm font-semibold">{item.title}</p>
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
          </div>
        ) : null}
      </div>

      {/* Quick Popular Searches */}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white/90">
        <span className="font-semibold text-white/80">{t('home.hero.popularLabel')}:</span>
        {POPULAR_CHIPS.map((chip) => (
          <Link
            key={chip.key}
            href={chip.href}
            className="inline-flex min-h-[38px] items-center rounded border border-white/30 bg-white/10 px-3 py-1 font-medium text-white transition-colors hover:border-white hover:bg-white/20 [html[data-contrast=high]_&]:border-white/80"
          >
            {t(`home.hero.popular.${chip.key}`)}
          </Link>
        ))}
      </div>
    </div>
  );
}
