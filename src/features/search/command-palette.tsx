'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, BookOpen, FileText, HelpCircle, Search, UserCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { CLIENT_SEARCH_INDEX, type SearchEntry } from './search-index';

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const GROUP_ORDER: readonly SearchEntry['group'][] = ['services', 'guides', 'faq', 'account'];

const GROUP_ICONS: Record<SearchEntry['group'], React.ComponentType<{ className?: string }>> = {
  services: FileText,
  guides: BookOpen,
  faq: HelpCircle,
  account: UserCheck,
};

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const locale = useLocale() as Locale;
  const t = useTranslations();
  const [query, setQuery] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleDialogOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        setQuery('');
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

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return resolvedItems;
    return resolvedItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );
  }, [resolvedItems, query]);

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
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      navigateTo(filtered[activeIndex].href);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="max-w-2xl p-0">
        <DialogHeader className="border-border-subtle border-b px-5 pt-5 pb-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <DialogTitle>{t('searchPalette.title')}</DialogTitle>
            <span className="border-border-subtle bg-surface-subtle text-text-secondary rounded-full border px-2 py-0.5 text-xs font-semibold tabular-nums">
              {formatNumber(filtered.length, locale)}
            </span>
          </div>
          <DialogDescription>{t('searchPalette.description')}</DialogDescription>
        </DialogHeader>

        <div className="border-border-subtle border-b px-5 py-3">
          <div className="relative flex items-center">
            <Search
              className="text-brand-primary pointer-events-none absolute left-3.5 h-5 w-5"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="bdris-command-search"
              name="q"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder={t('searchPalette.inputPlaceholder')}
              aria-label={t('searchPalette.title')}
              className="border-border-strong bg-canvas text-text-primary placeholder:text-text-muted min-h-[48px] w-full rounded-[var(--radius-sm)] border-[1.5px] py-2.5 pr-4 pl-11 text-base"
            />
          </div>
        </div>

        <div className="max-h-[55vh] overflow-y-auto px-3 py-3" role="listbox">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-text-primary font-semibold">{t('searchPalette.emptyTitle')}</p>
              <p className="text-text-muted mt-1 text-sm">{t('searchPalette.emptyBody')}</p>
            </div>
          ) : (
            GROUP_ORDER.map((group) => {
              const groupItems = filtered.filter((i) => i.group === group);
              if (groupItems.length === 0) return null;
              const GroupIcon = GROUP_ICONS[group];
              return (
                <div key={group} className="mb-3 last:mb-0">
                  <div className="text-text-secondary flex items-center gap-2 px-3 py-1.5 text-xs font-bold tracking-wider uppercase">
                    <GroupIcon className="text-brand-secondary h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t(`searchPalette.groups.${group}`)}</span>
                  </div>
                  <div className="space-y-1">
                    {groupItems.map((item) => {
                      const flatIndex = filtered.findIndex((f) => f.id === item.id);
                      const isActive = flatIndex === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(flatIndex)}
                          onClick={() => navigateTo(item.href)}
                          className={cn(
                            'flex w-full cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-left transition-colors',
                            isActive
                              ? 'bg-brand-tint text-brand-primary'
                              : 'hover:bg-surface-subtle',
                          )}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-text-primary text-sm font-semibold sm:text-base">
                              {item.title}
                            </p>
                            <p className="text-text-secondary truncate text-xs sm:text-sm">
                              {item.desc}
                            </p>
                          </div>
                          <ArrowRight
                            className="text-brand-primary h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="border-border-subtle bg-surface-subtle/70 text-text-secondary flex flex-wrap items-center justify-between gap-2 border-t px-5 py-2.5 text-xs">
          <div className="flex items-center gap-4">
            <span>↑↓ {t('searchPalette.hintNavigate')}</span>
            <span>↵ {t('searchPalette.hintSelect')}</span>
            <span>Esc {t('searchPalette.hintClose')}</span>
          </div>
          <span className="font-medium">{t('common.conceptNote')}</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
