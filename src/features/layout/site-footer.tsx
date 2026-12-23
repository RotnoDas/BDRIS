'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function SiteFooter() {
  const t = useTranslations();

  return (
    <footer className="no-print nakshi-pattern-dark border-brand-secondary bg-brand-dark mt-16 border-t-4 text-white [html[data-contrast=high]_&]:border-white">
      <div className="bdris-container py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Institutional Identity */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-3 rounded-[var(--radius-sm)] bg-white px-3.5 py-2.5 text-[#005844] shadow-[var(--shadow-xs)] transition-opacity hover:opacity-95 [html[data-contrast=high]_&]:border-2 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#101916] [html[data-contrast=high]_&]:text-white"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white p-0.5">
                <Image
                  src="/brand/bdris-logo.png"
                  alt={t('header.logoAlt')}
                  width={44}
                  height={44}
                  className="h-full w-full object-contain"
                />
              </span>
              <div className="leading-tight">
                <span className="block font-serif text-base font-bold tracking-wide text-[#005844] [html[data-contrast=high]_&]:text-white">
                  BDRIS
                </span>
                <span className="block text-[11px] font-semibold text-[#52645C] [html[data-contrast=high]_&]:text-[#EEF5F2]">
                  {t('header.brandTitle')}
                </span>
              </div>
            </Link>
            <p className="text-sm font-semibold text-white">{t('footer.aboutTitle')}</p>
            <p className="text-sm leading-relaxed text-white/85">{t('footer.aboutBody')}</p>
            <p className="inline-flex items-center gap-2 rounded border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white">
              <span aria-hidden="true" className="bg-accent-red h-2 w-2 rounded-full" />
              <span>{t('common.conceptNote')}</span>
            </p>
          </div>

          {/* Column 2: Core Services */}
          <div className="space-y-3">
            <h2 className="border-b border-white/15 pb-2 text-sm font-bold tracking-wider text-white uppercase">
              {t('footer.servicesTitle')}
            </h2>
            <ul className="space-y-2 text-sm text-white/90">
              <li>
                <Link href="/services/birth/apply" className="hover:text-white hover:underline">
                  {t('megaMenu.birth.apply.title')}
                </Link>
              </li>
              <li>
                <Link
                  href="/services/birth/correction"
                  className="hover:text-white hover:underline"
                >
                  {t('megaMenu.birth.correction.title')}
                </Link>
              </li>
              <li>
                <Link href="/services/death/apply" className="hover:text-white hover:underline">
                  {t('megaMenu.death.apply.title')}
                </Link>
              </li>
              <li>
                <Link href="/verify" className="hover:text-white hover:underline">
                  {t('nav.verify')}
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-white hover:underline">
                  {t('nav.track')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Related Government Links (Placeholders — no live .gov.bd calls) */}
          <div className="space-y-3">
            <h2 className="border-b border-white/15 pb-2 text-sm font-bold tracking-wider text-white uppercase">
              {t('footer.relatedTitle')}
            </h2>
            <ul className="space-y-2 text-sm text-white/90">
              <li>
                <Link href="/laws" className="hover:text-white hover:underline">
                  {t('footer.relatedLinks.portal')}
                </Link>
              </li>
              <li>
                <Link href="/laws" className="hover:text-white hover:underline">
                  {t('footer.relatedLinks.lgd')}
                </Link>
              </li>
              <li>
                <Link href="/guides" className="hover:text-white hover:underline">
                  {t('footer.relatedLinks.orgbdr')}
                </Link>
              </li>
              <li>
                <Link href="/laws" className="hover:text-white hover:underline">
                  {t('footer.relatedLinks.bdlaws')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Helpline Placeholders */}
          <div className="space-y-3">
            <h2 className="border-b border-white/15 pb-2 text-sm font-bold tracking-wider text-white uppercase">
              {t('footer.contactTitle')}
            </h2>
            <ul className="space-y-3 text-sm text-white/90">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-white" aria-hidden="true" />
                <div>
                  <span className="block text-xs text-white/75">{t('footer.helplineLabel')}</span>
                  <span className="font-semibold text-white">{t('footer.helplineValue')}</span>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-white" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-xs text-white/75">{t('footer.emailLabel')}</span>
                  <span className="block text-[13px] font-medium text-white [overflow-wrap:anywhere] xl:whitespace-nowrap">
                    {t('footer.emailValue')}
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white" aria-hidden="true" />
                <div>
                  <span className="block text-xs text-white/75">{t('footer.addressLabel')}</span>
                  <span className="text-white/90">{t('footer.addressValue')}</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Concept Disclaimer Bar */}
        <div className="mt-10 border-t border-white/20 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
            <nav
              aria-label={t('footer.legalLinks.sitemap')}
              className="flex flex-wrap gap-x-5 gap-y-2"
            >
              <Link href="/sitemap" className="text-white/90 hover:text-white hover:underline">
                {t('footer.legalLinks.sitemap')}
              </Link>
              <Link href="/privacy" className="text-white/90 hover:text-white hover:underline">
                {t('footer.legalLinks.privacy')}
              </Link>
              <Link
                href="/accessibility"
                className="text-white/90 hover:text-white hover:underline"
              >
                {t('footer.legalLinks.accessibility')}
              </Link>
              <Link
                href="/design-system"
                className="text-white/90 hover:text-white hover:underline"
              >
                {t('footer.legalLinks.designSystem')}
              </Link>
            </nav>
            <p className="text-xs text-white/85">{t('footer.copyright')}</p>
          </div>
          <p className="mt-4 rounded-[var(--radius-sm)] border border-white/20 bg-white/10 px-4 py-2.5 text-xs leading-relaxed text-white/90">
            {t('footer.conceptDisclaimer')}
          </p>
        </div>
      </div>
    </footer>
  );
}
