'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  ArrowRight,
  Baby,
  ChevronDown,
  Compass,
  FileHeart,
  LayoutDashboard,
  LogIn,
  Menu,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePreferences } from '@/features/accessibility/preferences-provider';
import { UniversalAccessIcon } from '@/features/accessibility/universal-access-icon';
import { cn } from '@/lib/cn';
import { useDemoSession } from '@/lib/demo-auth';
import { formatNumber } from '@/lib/format';
import { PRIMARY_NAV_ITEMS, SERVICES_MEGA_MENU } from '@/lib/navigation';

export interface SiteHeaderProps {
  onOpenSearch: () => void;
}

const MEGA_COLUMN_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  birth: Baby,
  death: FileHeart,
  tools: Compass,
};

export function SiteHeader({ onOpenSearch }: SiteHeaderProps) {
  const pathname = usePathname();
  const t = useTranslations();
  const session = useDemoSession();
  const { locale, activeA11yCount, a11yPanelOpen, setA11yPanelOpen } = usePreferences();

  const [megaOpen, setMegaOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = React.useState(true);
  const navRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    if (!megaOpen) return undefined;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMegaOpen(false);
    };
    const handlePointer = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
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
    <>
      <header className="no-print border-border-subtle bg-surface sticky top-0 z-40 border-b shadow-[var(--shadow-xs)] lg:static lg:shadow-none">
        {/* Top brand bar */}
        <div className="bdris-container flex items-center justify-between gap-2.5 py-2 sm:gap-4 sm:py-2.5">
          <Link
            href="/"
            className="group flex min-w-0 items-center gap-2.5 rounded-[var(--radius-sm)] sm:gap-3.5"
          >
            <span className="border-border-subtle flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-white p-0.5 shadow-[var(--shadow-xs)] sm:h-12 sm:w-12">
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
            <div className="min-w-0">
              <span className="text-brand-primary group-hover:text-brand-secondary block font-serif text-[14px] leading-snug font-bold min-[380px]:text-[15px] sm:text-xl [html[data-contrast=high]_&]:text-white">
                {t('header.brandTitle')}
              </span>
              <span className="text-text-secondary hidden truncate text-xs font-medium sm:block sm:text-sm">
                {t('header.brandSubtitle')}
              </span>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Desktop Helpline Reference (keeps brand bar authoritative without competing against Hero Search) */}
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

          {/* Mobile & Tablet Search icon (< lg) */}
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t('header.searchButtonAria')}
            className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border transition-colors lg:hidden"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Single clearly labeled Mobile Menu button */}
          <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <DialogPrimitive.Trigger asChild>
              <button
                type="button"
                aria-label={t('common.openMenu')}
                className="border-brand-primary bg-brand-tint text-brand-primary hover:bg-brand-tint-border/50 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border-[1.5px] px-3 text-sm font-bold transition-colors lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
                <span>{t('header.menuLabel')}</span>
              </button>
            </DialogPrimitive.Trigger>

            <DialogPrimitive.Portal>
              <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#081A14]/65 data-[state=open]:animate-[bdris-overlay-in_180ms_ease-out]" />
              <DialogPrimitive.Content className="border-border-subtle bg-surface text-text-primary fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l shadow-[var(--shadow-md)] data-[state=open]:animate-[bdris-drawer-in_220ms_cubic-bezier(0.2,0,0,1)]">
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
                      if (item.id === 'services') {
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              aria-expanded={mobileServicesOpen}
                              onClick={() => setMobileServicesOpen((p) => !p)}
                              className="text-brand-primary hover:bg-brand-tint flex min-h-[48px] w-full cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 text-base font-bold"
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
                                    <p className="text-text-secondary px-2 pt-2 text-xs font-bold tracking-wider uppercase">
                                      {t(col.titleKey)}
                                    </p>
                                    {col.items.map((sub) => (
                                      <Link
                                        key={sub.id}
                                        href={sub.href}
                                        onClick={() => setMobileOpen(false)}
                                        className="text-text-primary hover:bg-surface-subtle hover:text-brand-primary block rounded-[6px] px-2 py-2 text-sm font-medium transition-colors"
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
                            onClick={() => setMobileOpen(false)}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              'flex min-h-[48px] items-center rounded-[var(--radius-sm)] px-3 py-2 text-base font-semibold transition-colors',
                              active
                                ? 'bg-brand-tint text-brand-primary'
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

                {/* Drawer Footer Account CTA */}
                <div className="border-border-subtle bg-surface-subtle/60 border-t p-4">
                  <Link
                    href={session ? '/dashboard' : '/login'}
                    onClick={() => setMobileOpen(false)}
                    className="bg-brand-primary text-on-brand hover:bg-brand-dark flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] px-4 text-sm font-bold transition-colors"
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
          </DialogPrimitive.Root>
        </div>
      </div>
      </header>

      {/* Desktop Sticky Primary Navigation Bar (compact 48px single-row sticky chrome on scroll) */}
      <nav
        ref={navRef}
        aria-label={t('header.primaryNavAria')}
        className="no-print border-border-subtle bg-surface sticky top-0 z-40 hidden border-b shadow-[var(--shadow-xs)] lg:block"
      >
        <div className="bdris-container relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {pathname !== '/' ? (
              <Link
                href="/"
                aria-label={t('common.home')}
                className="border-border-subtle hover:border-brand-primary mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-white p-0.5 transition-colors"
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
            ) : null}
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isServices = item.id === 'services';
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(`${item.href}/`));

              if (isServices) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-expanded={megaOpen}
                    aria-controls="services-mega-menu"
                    onClick={() => setMegaOpen((prev) => !prev)}
                    className={cn(
                      'relative inline-flex min-h-[46px] cursor-pointer items-center gap-1.5 border-b-[3px] px-3.5 py-2 text-sm font-semibold transition-colors xl:px-4 xl:text-base',
                      megaOpen || isActive
                        ? 'border-brand-primary bg-brand-tint/65 text-brand-primary'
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
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'inline-flex min-h-[46px] items-center border-b-[3px] px-3.5 py-2 text-sm font-semibold transition-colors xl:px-4 xl:text-base',
                    isActive
                      ? 'border-brand-primary text-brand-primary'
                      : 'text-text-primary hover:bg-surface-subtle hover:text-brand-primary border-transparent',
                  )}
                >
                  {t(item.labelKey)}
                </Link>
              );
            })}
          </div>

          {/* Sleek always-accessible Search (Ctrl+K) + Universal Access button in sticky nav bar */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              className="border-border-subtle bg-canvas text-text-secondary hover:border-brand-primary hover:text-brand-primary inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-2 rounded-[6px] border px-2.5 text-xs font-semibold transition-colors"
            >
              <Search className="text-brand-primary h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('common.search')}</span>
              <kbd className="border-border-subtle bg-surface text-text-muted rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold">
                {t('header.searchShortcut')}
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setA11yPanelOpen(!a11yPanelOpen)}
              aria-expanded={a11yPanelOpen}
              aria-controls="bdris-a11y-ribbon"
              aria-label={t('utilityBar.accessibilityAria')}
              title={t('utilityBar.accessibilityShort')}
              className={cn(
                'relative inline-flex h-[34px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border p-1 transition-all duration-150',
                a11yPanelOpen
                  ? 'border-brand-primary bg-brand-primary text-on-brand'
                  : activeA11yCount > 0
                    ? 'border-brand-primary bg-brand-tint text-brand-primary pr-2.5'
                    : 'border-brand-primary/30 bg-surface hover:border-brand-primary hover:bg-brand-tint',
                a11yPanelOpen && activeA11yCount > 0 && 'pr-2.5',
              )}
            >
              <UniversalAccessIcon
                variant={a11yPanelOpen ? 'inverted' : 'filled'}
                className="h-6 w-6"
              />
              {activeA11yCount > 0 ? (
                <span aria-hidden="true" className="text-[11px] font-bold tabular-nums">
                  {formatNumber(activeA11yCount, locale)}
                </span>
              ) : null}
            </button>
          </div>
        </div>

        {/* Services Mega Menu Dropdown */}
        {megaOpen ? (
          <div
            id="services-mega-menu"
            role="region"
            aria-label={t('megaMenu.panelLabel')}
            className="border-border-subtle bg-surface absolute inset-x-0 top-full z-50 border-y shadow-[var(--shadow-md)] animate-[bdris-fade-slide-down_180ms_cubic-bezier(0.2,0,0,1)]"
          >
              <div className="bdris-container py-6">
                <div className="grid gap-6 md:grid-cols-3">
                  {SERVICES_MEGA_MENU.map((col) => {
                    const ColIcon = MEGA_COLUMN_ICONS[col.id] ?? Compass;
                    return (
                      <div key={col.id} className="space-y-3">
                        <h2 className="border-border-subtle text-brand-primary flex items-center gap-2 border-b pb-2.5 text-xs font-bold tracking-wider uppercase">
                          <ColIcon className="text-brand-secondary h-4 w-4" aria-hidden="true" />
                          <span>{t(col.titleKey)}</span>
                        </h2>
                        <ul className="space-y-1">
                          {col.items.map((sub) => (
                            <li key={sub.id}>
                              <Link
                                href={sub.href}
                                onClick={() => setMegaOpen(false)}
                                className="group hover:bg-brand-tint/65 block rounded-[var(--radius-sm)] p-2.5 transition-colors"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-text-primary group-hover:text-brand-primary text-sm font-semibold">
                                    {t(sub.labelKey)}
                                  </span>
                                  {sub.badgeType === 'officeAssisted' ? (
                                    <span className="border-border-subtle bg-surface-subtle text-text-secondary shrink-0 rounded border px-1.5 py-0.5 text-[11px] font-medium">
                                      {t('status.officeAssisted')}
                                    </span>
                                  ) : null}
                                </div>
                                {sub.descriptionKey ? (
                                  <p className="text-text-secondary mt-0.5 text-xs leading-relaxed">
                                    {t(sub.descriptionKey)}
                                  </p>
                                ) : null}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>

                <div className="border-border-subtle mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm">
                  <p className="text-text-secondary">{t('megaMenu.footerNote')}</p>
                  <Link
                    href="/services"
                    onClick={() => setMegaOpen(false)}
                    className="text-brand-primary hover:text-brand-secondary inline-flex items-center gap-1.5 font-semibold hover:underline"
                  >
                    <span>{t('megaMenu.viewAllServices')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
        ) : null}
      </nav>
    </>
  );
}
