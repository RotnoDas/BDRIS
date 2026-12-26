'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Building2, Headphones, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function SiteFooter() {
  const t = useTranslations();

  return (
    <footer className="no-print nakshi-pattern-dark bg-brand-dark border-t-[3px] border-[#B8892B]/70 text-white [html[data-contrast=high]_&]:border-white">
      <div className="bdris-container py-8 md:py-10">
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Government Identity & Short Portal Description */}
          <div className="min-w-0 space-y-3.5 lg:col-span-4">
            <Link
              href="/"
              className="inline-flex max-w-full flex-wrap items-center gap-3 rounded-[10px] bg-white px-3.5 py-2 text-[#005844] shadow-[var(--shadow-xs)] transition-opacity hover:opacity-95 [html[data-contrast=high]_&]:border-2 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#101916] [html[data-contrast=high]_&]:text-white"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white p-0.5">
                <Image
                  src="/brand/bdris-logo.png"
                  alt={t('header.logoAlt')}
                  width={40}
                  height={40}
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
            <p className="text-sm leading-relaxed text-white/85">{t('footer.aboutBody')}</p>

            <p className="inline-flex items-center gap-2 rounded-full border border-[#E5C77B]/45 bg-white/10 px-3 py-1 text-xs font-semibold text-[#F3DFA2] [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white">
              <span aria-hidden="true" className="bg-accent-red h-2 w-2 rounded-full" />
              <span>{t('footer.prototypeBadge')}</span>
            </p>
          </div>

          {/* Column 2: নাগরিক সেবা (Citizen Services) */}
          <div className="space-y-3 lg:col-span-3">
            <h2 className="border-b border-[#E5C77B]/30 pb-2 text-xs font-bold tracking-wider text-[#F3DFA2] uppercase [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white">
              {t('footer.citizenServicesTitle')}
            </h2>
            <ul className="space-y-2 text-sm text-white/90">
              <li>
                <Link href="/services/birth/apply" className="hover:text-white hover:underline">
                  {t('megaMenu.birth.apply.title')}
                </Link>
              </li>
              <li>
                <Link href="/services/death/apply" className="hover:text-white hover:underline">
                  {t('megaMenu.death.apply.title')}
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

          {/* Column 3: তথ্য ও নির্দেশিকা (Information & Guides) */}
          <div className="space-y-3 lg:col-span-2">
            <h2 className="border-b border-[#E5C77B]/30 pb-2 text-xs font-bold tracking-wider text-[#F3DFA2] uppercase [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white">
              {t('footer.infoGuidesTitle')}
            </h2>
            <ul className="space-y-2 text-sm text-white/90">
              <li>
                <Link href="/guides/process" className="hover:text-white hover:underline">
                  {t('footer.infoLinks.process')}
                </Link>
              </li>
              <li>
                <Link href="/guides/fees-documents" className="hover:text-white hover:underline">
                  {t('footer.infoLinks.fees')}
                </Link>
              </li>
              <li>
                <Link href="/laws" className="hover:text-white hover:underline">
                  {t('footer.infoLinks.laws')}
                </Link>
              </li>
              <li>
                <Link href="/guides/faq" className="hover:text-white hover:underline">
                  {t('footer.infoLinks.faq')}
                </Link>
              </li>
              <li>
                <Link href="/laws/statistics" className="hover:text-white hover:underline">
                  {t('footer.infoLinks.statistics')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: যোগাযোগ ও সহায়তা (Contact & Support — Verified Options Only) */}
          <div className="space-y-3 lg:col-span-3">
            <h2 className="border-b border-[#E5C77B]/30 pb-2 text-xs font-bold tracking-wider text-[#F3DFA2] uppercase [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white">
              {t('footer.contactSupportTitle')}
            </h2>
            <ul className="space-y-3 text-sm text-white/90">
              <li className="flex items-start gap-2.5">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#E5C77B] [html[data-contrast=high]_&]:text-white"
                  aria-hidden="true"
                />
                <div>
                  <span className="block text-xs text-white/75">{t('footer.helplineLabel')}</span>
                  <a href="tel:333" className="font-semibold text-white hover:underline">
                    {t('footer.helplineShort')}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Headphones
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#E5C77B] [html[data-contrast=high]_&]:text-white"
                  aria-hidden="true"
                />
                <div>
                  <Link href="/help" className="font-semibold text-white hover:underline">
                    {t('footer.supportLinks.contact')}
                  </Link>
                  <span className="block text-xs text-white/75">
                    {t('footer.supportLinks.contactDesc')}
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Building2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#E5C77B] [html[data-contrast=high]_&]:text-white"
                  aria-hidden="true"
                />
                <div>
                  <Link
                    href="/help#office-finder"
                    className="font-semibold text-white hover:underline"
                  >
                    {t('footer.supportLinks.offices')}
                  </Link>
                  <span className="block text-xs text-white/75">
                    {t('footer.supportLinks.officesDesc')}
                  </span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Prototype Identification Bar */}
        <div className="mt-7 border-t border-white/20 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
            <nav
              aria-label={t('footer.legalNavAria')}
              className="flex flex-wrap gap-x-5 gap-y-2"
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

          <p className="mt-4 rounded-[8px] border border-white/20 bg-white/10 px-4 py-2.5 text-xs leading-relaxed text-white/90">
            {t('footer.conceptDisclaimer')}
          </p>
        </div>
      </div>
    </footer>
  );
}
