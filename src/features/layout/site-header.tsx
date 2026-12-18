'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ArrowRight, ChevronDown, Menu, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { StatusChip } from '@/components/ui/status-chip';
import { cn } from '@/lib/cn';
import { PRIMARY_NAV_ITEMS, SERVICES_MEGA_MENU } from '@/lib/navigation';

export interface SiteHeaderProps {
  onOpenSearch: () => void;
}

const BUILT_ROUTES = new Set([
  '/',
  '/track',
  '/verify',
  '/design-system',
  '/services/birth/apply',
  '/services/death/apply',
  '/pay',
]);

export function SiteHeader({ onOpenSearch }: SiteHeaderProps) {
  const pathname = usePathname();
  const t = useTranslations();

  const [megaOpen, setMegaOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = React.useState(true);
  const headerRef = React.useRef<HTMLElement>(null);

  // Close mega menu on Escape or click outside
  React.useEffect(() => {
    if (!megaOpen) return undefined;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMegaOpen(false);
    };
    const handlePointer = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handlePointer);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handlePointer);
    };
  }, [megaOpen]);

  return (
    <header
      ref={headerRef}
      className="no-print border-border-subtle bg-surface sticky top-0 z-40 border-b shadow-[var(--shadow-xs)]"
    >
      {/* Top brand + search row */}
      <div className="bdris-container flex items-center justify-between gap-4 py-3.5">
        <Link href="/" className="group flex min-w-0 items-center gap-3 rounded-[var(--radius-sm)]">
          <Image
            src="/brand/emblem.svg"
            alt={t('header.emblemAlt')}
            width={44}
            height={44}
            loading="eager"
            className="h-11 w-11 shrink-0"
          />
          <div className="min-w-0">
            <span className="text-brand-dark group-hover:text-brand-primary block truncate font-serif text-lg leading-tight font-bold sm:text-xl [html[data-contrast=high]_&]:text-white">
              {t('header.brandTitle')}
            </span>
            <span className="text-text-secondary block truncate text-xs font-medium sm:text-sm">
              {t('header.brandSubtitle')}
            </span>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          {/* Desktop Ctrl+K Search trigger */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="border-border-strong bg-canvas text-text-secondary hover:border-brand-primary hover:text-text-primary hidden min-h-[44px] cursor-pointer items-center gap-3 rounded-[var(--radius-sm)] border-[1.5px] px-3.5 py-2 text-sm transition-colors md:inline-flex"
          >
            <Search className="text-brand-primary h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{t('header.searchPlaceholder')}</span>
            <kbd className="border-border-subtle bg-surface text-text-muted rounded border px-1.5 py-0.5 font-mono text-xs font-semibold">
              {t('header.searchShortcut')}
            </kbd>
          </button>

          {/* Mobile Search icon */}
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t('header.searchButtonAria')}
            className="border-border-strong bg-surface text-text-primary hover:border-brand-primary inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border md:hidden"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Single clearly labeled Mobile Menu button (eliminates live site's double hamburger) */}
          <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <DialogPrimitive.Trigger asChild>
              <button
                type="button"
                aria-label={t('common.openMenu')}
                className="border-brand-primary bg-brand-tint text-brand-dark hover:bg-brand-tint-border/60 [html[data-contrast=high]_&]:text-brand-primary inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border-[1.5px] px-3.5 text-sm font-bold lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
                <span>{t('header.menuLabel')}</span>
              </button>
            </DialogPrimitive.Trigger>

            <DialogPrimitive.Portal>
              <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#102A43]/60" />
              <DialogPrimitive.Content className="border-border-subtle bg-surface text-text-primary fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l shadow-[var(--shadow-md)]">
                <div className="border-border-subtle flex items-center justify-between border-b px-5 py-4">
                  <DialogPrimitive.Title className="text-text-primary font-serif text-lg font-bold">
                    {t('header.brandTitle')}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="sr-only">
                    {t('header.primaryNavAria')}
                  </DialogPrimitive.Description>
                  <DialogPrimitive.Close
                    aria-label={t('common.closeMenu')}
                    className="border-border-subtle text-text-primary hover:bg-surface-subtle flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </DialogPrimitive.Close>
                </div>

                <nav
                  aria-label={t('header.primaryNavAria')}
                  className="flex-1 overflow-y-auto px-4 py-4"
                >
                  <ul className="space-y-1">
                    {PRIMARY_NAV_ITEMS.map((item) => {
                      if (item.id === 'services') {
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              aria-expanded={mobileServicesOpen}
                              onClick={() => setMobileServicesOpen((p) => !p)}
                              className="text-brand-dark hover:bg-brand-tint [html[data-contrast=high]_&]:text-brand-primary flex min-h-[48px] w-full cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 text-base font-bold"
                            >
                              <span>{t(item.labelKey)}</span>
                              <ChevronDown
                                className={cn(
                                  'h-5 w-5 transition-transform duration-150',
                                  mobileServicesOpen && 'rotate-180',
                                )}
                                aria-hidden="true"
                              />
                            </button>
                            {mobileServicesOpen ? (
                              <div className="border-brand-tint-border mt-1 space-y-4 border-l-2 pl-3">
                                {SERVICES_MEGA_MENU.map((col) => (
                                  <div key={col.id} className="space-y-1">
                                    <p className="text-text-muted px-2 pt-2 text-xs font-bold tracking-wider uppercase">
                                      {t(col.titleKey)}
                                    </p>
                                    {col.items.map((sub) => (
                                      <Link
                                        key={sub.id}
                                        href={sub.href}
                                        prefetch={BUILT_ROUTES.has(sub.href) ? undefined : false}
                                        onClick={() => setMobileOpen(false)}
                                        className="text-text-primary hover:bg-surface-subtle block rounded-[6px] px-2 py-2 text-sm font-medium"
                                      >
                                        {t(sub.labelKey)}
                                      </Link>
                                    ))}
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
                            prefetch={BUILT_ROUTES.has(item.href) ? undefined : false}
                            onClick={() => setMobileOpen(false)}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              'flex min-h-[48px] items-center rounded-[var(--radius-sm)] px-3 py-2 text-base font-semibold transition-colors',
                              active
                                ? 'bg-brand-tint text-brand-dark [html[data-contrast=high]_&]:text-brand-primary'
                                : 'text-text-primary hover:bg-surface-subtle',
                            )}
                          >
                            {t(item.labelKey)}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>
        </div>
      </div>

      {/* Desktop Primary Navigation Bar (6 items max) */}
      <nav
        aria-label={t('header.primaryNavAria')}
        className="border-border-subtle bg-surface hidden border-t lg:block"
      >
        <div className="bdris-container relative flex items-center gap-1">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const isServices = item.id === 'services';
            const isActive =
              pathname === item.href || (item.href !== '/' && pathname.startsWith(`${item.href}/`));

            if (isServices) {
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-expanded={megaOpen}
                  aria-controls="services-mega-menu"
                  onClick={() => setMegaOpen((prev) => !prev)}
                  className={cn(
                    'relative inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 border-b-[3px] px-4 py-2.5 text-sm font-semibold transition-colors xl:text-base',
                    megaOpen || isActive
                      ? 'border-brand-primary bg-brand-tint/60 text-brand-dark [html[data-contrast=high]_&]:text-brand-primary'
                      : 'text-text-primary hover:bg-surface-subtle hover:text-brand-primary border-transparent',
                  )}
                >
                  <span>{t(item.labelKey)}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 transition-transform duration-150',
                      megaOpen && 'rotate-180',
                    )}
                    aria-hidden="true"
                  />
                </button>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                prefetch={BUILT_ROUTES.has(item.href) ? undefined : false}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-[48px] items-center border-b-[3px] px-4 py-2.5 text-sm font-semibold transition-colors xl:text-base',
                  isActive
                    ? 'border-brand-primary text-brand-dark [html[data-contrast=high]_&]:text-brand-primary'
                    : 'text-text-primary hover:bg-surface-subtle hover:text-brand-primary border-transparent',
                )}
              >
                {t(item.labelKey)}
              </Link>
            );
          })}
        </div>

        {/* Services Mega Menu Dropdown */}
        <AnimatePresence>
          {megaOpen ? (
            <motion.div
              id="services-mega-menu"
              role="region"
              aria-label={t('megaMenu.panelLabel')}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
              className="border-border-subtle bg-surface absolute inset-x-0 top-full z-50 border-y shadow-[var(--shadow-md)]"
            >
              <div className="bdris-container py-6">
                <div className="grid gap-6 md:grid-cols-3">
                  {SERVICES_MEGA_MENU.map((col) => (
                    <div key={col.id} className="space-y-3">
                      <h2 className="border-border-subtle text-brand-dark [html[data-contrast=high]_&]:text-brand-primary border-b pb-2 text-xs font-bold tracking-wider uppercase">
                        {t(col.titleKey)}
                      </h2>
                      <ul className="space-y-1.5">
                        {col.items.map((sub) => (
                          <li key={sub.id}>
                            <Link
                              href={sub.href}
                              prefetch={BUILT_ROUTES.has(sub.href) ? undefined : false}
                              onClick={() => setMegaOpen(false)}
                              className="group hover:bg-brand-tint/60 block rounded-[var(--radius-sm)] p-2.5 transition-colors"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-text-primary group-hover:text-brand-primary text-sm font-semibold">
                                  {t(sub.labelKey)}
                                </span>
                                {sub.badgeType ? (
                                  <StatusChip
                                    variant={sub.badgeType}
                                    className="px-2 py-0.5 text-xs"
                                  />
                                ) : null}
                              </div>
                              {sub.descriptionKey ? (
                                <p className="text-text-secondary mt-1 text-xs leading-relaxed">
                                  {t(sub.descriptionKey)}
                                </p>
                              ) : null}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="border-border-subtle mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm">
                  <p className="text-text-secondary">{t('megaMenu.footerNote')}</p>
                  <Link
                    href="/services"
                    prefetch={false}
                    onClick={() => setMegaOpen(false)}
                    className="text-brand-primary inline-flex items-center gap-1.5 font-semibold hover:underline"
                  >
                    <span>{t('megaMenu.viewAllServices')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </nav>
    </header>
  );
}
