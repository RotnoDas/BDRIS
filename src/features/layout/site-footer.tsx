'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { StatusChip } from '@/components/ui/status-chip';

export function SiteFooter() {
  const t = useTranslations();

  return (
    <footer className="no-print border-brand-primary bg-brand-dark mt-16 border-t-4 text-white [html[data-contrast=high]_&]:border-white">
      <div className="bdris-container py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Concept Identity */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 rounded-[var(--radius-sm)] bg-white px-3 py-2">
              <Image
                src="/brand/bdris-logo.svg"
                alt={t('header.logoAlt')}
                width={150}
                height={40}
                loading="eager"
                className="h-9 w-auto"
              />
            </div>
            <p className="text-sm font-semibold text-white">{t('footer.aboutTitle')}</p>
            <p className="text-sm leading-relaxed text-white/85">{t('footer.aboutBody')}</p>
            <StatusChip
              variant="demo"
              label={t('common.conceptNote')}
              className="border-white/30 bg-white/15 text-white"
            />
          </div>

          {/* Column 2: Core Services */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold tracking-wider text-white uppercase">
              {t('footer.servicesTitle')}
            </h2>
            <ul className="space-y-2 text-sm text-white/90">
              <li>
                <Link
                  href="/services/birth/apply"
                  prefetch={false}
                  className="hover:text-white hover:underline"
                >
                  {t('megaMenu.birth.apply.title')}
                </Link>
              </li>
              <li>
                <Link
                  href="/services/birth/correction"
                  prefetch={false}
                  className="hover:text-white hover:underline"
                >
                  {t('megaMenu.birth.correction.title')}
                </Link>
              </li>
              <li>
                <Link
                  href="/services/death/apply"
                  prefetch={false}
                  className="hover:text-white hover:underline"
                >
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
            <h2 className="text-sm font-bold tracking-wider text-white uppercase">
              {t('footer.relatedTitle')}
            </h2>
            <ul className="space-y-2 text-sm text-white/90">
              <li>
                <Link href="/laws" prefetch={false} className="hover:text-white hover:underline">
                  {t('footer.relatedLinks.portal')}
                </Link>
              </li>
              <li>
                <Link href="/laws" prefetch={false} className="hover:text-white hover:underline">
                  {t('footer.relatedLinks.lgd')}
                </Link>
              </li>
              <li>
                <Link href="/guides" prefetch={false} className="hover:text-white hover:underline">
                  {t('footer.relatedLinks.orgbdr')}
                </Link>
              </li>
              <li>
                <Link href="/laws" prefetch={false} className="hover:text-white hover:underline">
                  {t('footer.relatedLinks.bdlaws')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Helpline Placeholders */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold tracking-wider text-white uppercase">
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
                <div>
                  <span className="block text-xs text-white/75">{t('footer.emailLabel')}</span>
                  <span className="font-medium text-white">{t('footer.emailValue')}</span>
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
              <Link
                href="/sitemap"
                prefetch={false}
                className="text-white/90 hover:text-white hover:underline"
              >
                {t('footer.legalLinks.sitemap')}
              </Link>
              <Link
                href="/privacy"
                prefetch={false}
                className="text-white/90 hover:text-white hover:underline"
              >
                {t('footer.legalLinks.privacy')}
              </Link>
              <Link
                href="/accessibility"
                prefetch={false}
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
            <p className="text-xs text-white/80">{t('footer.copyright')}</p>
          </div>
          <p className="mt-4 rounded-[var(--radius-sm)] border border-white/20 bg-white/10 px-4 py-2.5 text-xs leading-relaxed text-white/90">
            {t('footer.conceptDisclaimer')}
          </p>
        </div>
      </div>
    </footer>
  );
}
