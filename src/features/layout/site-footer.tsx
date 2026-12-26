'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Building2, ChevronDown, Headphones, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

function FooterLinkColumn({
  id,
  title,
  links,
  colClassName,
}: {
  id: string;
  title: string;
  links: readonly { href: string; label: string }[];
  colClassName: string;
}) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className={cn('min-w-0', colClassName)}>
      {/* Mobile (< md): Accessible collapsible disclosure group */}
      <div className="border-b border-white/15 md:hidden">
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls={`footer-col-${id}`}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 py-2.5 text-left text-xs font-bold tracking-wider text-[#F3DFA2] uppercase [html[data-contrast=high]_&]:text-white"
        >
          <span>{title}</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0 transition-transform duration-150',
              mobileOpen && 'rotate-180',
            )}
            aria-hidden="true"
          />
        </button>
        {mobileOpen ? (
          <ul id={`footer-col-${id}`} className="space-y-2 pb-3.5 text-sm text-white/90">
            {links.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-block py-0.5 hover:text-white hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {/* Desktop (>= md): Always-expanded balanced column */}
      <div className="hidden space-y-2.5 md:block">
        <h2 className="border-b border-[#E5C77B]/30 pb-2 text-xs font-bold tracking-wider text-[#F3DFA2] uppercase [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white">
          {title}
        </h2>
        <ul className="space-y-1.5 text-sm text-white/90">
          {links.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="hover:text-white hover:underline">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function SiteFooter() {
  const t = useTranslations();

  const citizenLinks = [
    { href: '/services/birth/apply', label: t('megaMenu.birth.apply.title') },
    { href: '/services/death/apply', label: t('megaMenu.death.apply.title') },
    { href: '/services/birth/correction', label: t('megaMenu.birth.correction.title') },
    { href: '/verify', label: t('nav.verify') },
    { href: '/track', label: t('nav.track') },
  ];

  const guideLinks = [
    { href: '/guides/process', label: t('footer.infoLinks.process') },
    { href: '/guides/fees-documents', label: t('footer.infoLinks.fees') },
    { href: '/laws', label: t('footer.infoLinks.laws') },
    { href: '/guides/faq', label: t('footer.infoLinks.faq') },
    { href: '/laws/statistics', label: t('footer.infoLinks.statistics') },
  ];

  return (
    <footer className="no-print nakshi-pattern-dark bg-brand-dark border-t-[3px] border-[#B8892B]/70 text-white [html[data-contrast=high]_&]:border-white">
      <div className="bdris-container py-5 md:py-6">
        <div className="grid gap-3.5 md:grid-cols-2 md:gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Column 1: Government Identity & Restrained Prototype Badge (Always visible) */}
          <div className="min-w-0 space-y-2 lg:col-span-4">
            <Link
              href="/"
              className="inline-flex max-w-full flex-wrap items-center gap-2.5 rounded-[10px] bg-white px-3 py-1.5 text-[#005844] shadow-[var(--shadow-xs)] transition-opacity hover:opacity-95 [html[data-contrast=high]_&]:border-2 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#101916] [html[data-contrast=high]_&]:text-white"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white p-0.5">
                <Image
                  src="/brand/bdris-logo.png"
                  alt={t('header.logoAlt')}
                  width={36}
                  height={36}
                  className="h-full w-full object-contain"
                />
              </span>
              <div className="min-w-0 leading-tight">
                <span className="block font-serif text-base font-bold tracking-wide text-[#005844] [html[data-contrast=high]_&]:text-white">
                  BDRIS
                </span>
                <span className="block text-[11px] font-semibold break-words text-[#52645C] [html[data-contrast=high]_&]:text-[#EEF5F2]">
                  {t('header.brandTitle')}
                </span>
              </div>
            </Link>

            <p className="text-sm leading-snug font-bold text-white">
              {t('footer.institutionName')}
            </p>

            <p className="inline-flex items-center gap-2 rounded-full border border-[#E5C77B]/45 bg-white/10 px-2.5 py-1 text-xs font-semibold text-[#F3DFA2] [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white">
              <span aria-hidden="true" className="bg-accent-red h-2 w-2 rounded-full" />
              <span>{t('footer.prototypeBadge')}</span>
            </p>
          </div>

          {/* Column 2: নাগরিক সেবা (Collapsible on Mobile, Expanded on Desktop) */}
          <FooterLinkColumn
            id="citizen"
            title={t('footer.citizenServicesTitle')}
            links={citizenLinks}
            colClassName="lg:col-span-3"
          />

          {/* Column 3: তথ্য ও নির্দেশিকা (Collapsible on Mobile, Expanded on Desktop) */}
          <FooterLinkColumn
            id="guides"
            title={t('footer.infoGuidesTitle')}
            links={guideLinks}
            colClassName="lg:col-span-2"
          />

          {/* Column 4: যোগাযোগ ও সহায়তা (Always Immediately Visible on Mobile & Desktop) */}
          <div className="min-w-0 space-y-2.5 lg:col-span-3">
            <h2 className="border-b border-[#E5C77B]/30 pb-2 text-xs font-bold tracking-wider text-[#F3DFA2] uppercase [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white">
              {t('footer.contactSupportTitle')}
            </h2>
            <ul className="space-y-2 text-sm text-white/90">
              <li className="flex items-start gap-2.5">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#E5C77B] [html[data-contrast=high]_&]:text-white"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="block text-xs text-white/75">{t('footer.helplineLabel')}</span>
                  <a href="tel:333" className="font-semibold text-white hover:underline">
                    {t('footer.helplineShort')}
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Headphones
                  className="h-4 w-4 shrink-0 text-[#E5C77B] [html[data-contrast=high]_&]:text-white"
                  aria-hidden="true"
                />
                <Link href="/help" className="font-semibold text-white hover:underline">
                  {t('footer.supportLinks.contact')}
                </Link>
              </li>
              <li className="flex items-center gap-2.5">
                <Building2
                  className="h-4 w-4 shrink-0 text-[#E5C77B] [html[data-contrast=high]_&]:text-white"
                  aria-hidden="true"
                />
                <Link
                  href="/help#office-finder"
                  className="font-semibold text-white hover:underline"
                >
                  {t('footer.supportLinks.offices')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Prototype Identification Bar */}
        <div className="mt-4 border-t border-white/20 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs sm:text-sm">
            <nav
              aria-label={t('footer.legalNavAria')}
              className="flex flex-wrap gap-x-4 gap-y-1"
            >
              <Link href="/privacy" className="text-white/90 hover:text-white hover:underline">
                {t('footer.legalLinks.privacy')}
              </Link>
              <Link
                href="/accessibility"
                className="text-white/90 hover:text-white hover:underline"
              >
                {t('footer.legalLinks.accessibility')}
              </Link>
              <Link href="/sitemap" className="text-white/90 hover:text-white hover:underline">
                {t('footer.legalLinks.sitemap')}
              </Link>
              <Link href="/terms" className="text-white/90 hover:text-white hover:underline">
                {t('footer.legalLinks.terms')}
              </Link>
            </nav>
            <p className="text-xs text-white/85">{t('footer.copyright')}</p>
          </div>

          <p className="mt-2 rounded-[8px] border border-white/20 bg-white/10 px-3 py-1.5 text-xs leading-relaxed text-white/90">
            {t('footer.conceptDisclaimer')}
          </p>
        </div>
      </div>
    </footer>
  );
}
