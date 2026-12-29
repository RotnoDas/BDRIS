'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FileCheck2,
  LayoutGrid,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import type { Locale } from '@/i18n/config';
import { formatNumber } from '@/lib/format';

function LegalHero({
  breadcrumbs,
  title,
  lead,
  secondaryTag,
}: {
  breadcrumbs: { label: string; href?: string }[];
  title: string;
  lead: string;
  secondaryTag?: string;
}) {
  const tCommon = useTranslations('common');
  return (
    <>
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb items={breadcrumbs} />
        </div>
      </div>

      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/65 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container pt-7 pb-14 md:pt-9 md:pb-16">
          <div className="max-w-3xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
                <span aria-hidden="true" className="bg-accent-red h-2 w-2 shrink-0 rounded-full" />
                <span>{tCommon('conceptNote')}</span>
              </span>
              {secondaryTag ? (
                <span className="inline-flex items-center rounded-full border border-[#E5C77B]/45 bg-[#E5C77B]/15 px-3 py-1 text-xs font-bold text-[#F3DFA2]">
                  {secondaryTag}
                </span>
              ) : null}
            </div>
            <h1 className="heading-display text-white">{title}</h1>
            <p className="max-w-[64ch] text-sm leading-relaxed text-white/88 sm:text-base">
              {lead}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

function GovernanceSidebar({ currentHref }: { currentHref: string }) {
  const tFooter = useTranslations('footer.legalLinks');
  const tLegal = useTranslations('legalPages');
  const tNav = useTranslations('nav');

  const items = [
    { href: '/privacy', label: tFooter('privacy'), icon: ShieldCheck },
    { href: '/terms', label: tFooter('terms'), icon: FileCheck2 },
    { href: '/accessibility', label: tFooter('accessibility'), icon: CheckCircle2 },
    { href: '/sitemap', label: tFooter('sitemap'), icon: LayoutGrid },
    { href: '/laws', label: tLegal('termsLawsLink'), icon: Scale },
    { href: '/help', label: tNav('help'), icon: BookOpen },
  ];

  return (
    <aside className="lg:sticky lg:top-20 lg:col-span-4">
      <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_34px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white">
        <div className="nakshi-pattern-dark bg-brand-dark px-5 py-4 text-white">
          <p className="font-serif text-base font-bold text-white">{tNav('laws')}</p>
        </div>
        <nav className="space-y-1.5 p-3">
          {items.map(({ href, label, icon: Icon }) => {
            const active = currentHref === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={
                  active
                    ? 'bg-brand-primary text-on-brand flex min-h-[44px] items-center justify-between gap-2 rounded-[10px] px-3.5 py-2 text-sm font-bold shadow-xs'
                    : 'text-text-primary hover:bg-brand-tint/60 hover:text-brand-primary flex min-h-[44px] items-center justify-between gap-2 rounded-[10px] px-3.5 py-2 text-sm font-semibold transition-colors'
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={active ? 'h-4 w-4 text-[#F3DFA2]' : 'h-4 w-4 text-brand-primary'}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

export function SitemapView() {
  const t = useTranslations();

  const sections = [
    {
      title: t('nav.services'),
      icon: LayoutGrid,
      links: [
        { href: '/', label: t('common.home') },
        { href: '/services', label: t('servicesDir.pageTitle') },
        { href: '/services/birth', label: t('megaMenu.birth.overview.title') },
        { href: '/services/birth/apply', label: t('megaMenu.birth.apply.title') },
        { href: '/services/birth/correction', label: t('megaMenu.birth.correction.title') },
        { href: '/services/birth/reprint', label: t('megaMenu.birth.reprint.title') },
        { href: '/services/birth/search', label: t('megaMenu.birth.search.title') },
        { href: '/services/birth/cancel', label: t('megaMenu.birth.cancel.title') },
        { href: '/services/death', label: t('megaMenu.death.overview.title') },
        { href: '/services/death/apply', label: t('megaMenu.death.apply.title') },
        { href: '/services/death/correction', label: t('megaMenu.death.correction.title') },
        { href: '/services/death/reprint', label: t('megaMenu.death.reprint.title') },
        { href: '/services/death/search', label: t('megaMenu.death.search.title') },
        { href: '/services/death/cancel', label: t('megaMenu.death.cancel.title') },
      ],
    },
    {
      title: t('megaMenu.tools.title'),
      icon: Compass,
      links: [
        { href: '/verify', label: t('nav.verify') },
        { href: '/track', label: t('nav.track') },
        { href: '/print', label: t('megaMenu.tools.print.title') },
        { href: '/pay', label: t('payPage.pageTitle') },
        { href: '/login', label: t('auth.login.pageTitle') },
        { href: '/user/create', label: t('auth.register.pageTitle') },
        { href: '/forgot-password', label: t('auth.forgot.pageTitle') },
        { href: '/dashboard', label: t('dashboard.pageTitle') },
      ],
    },
    {
      title: `${t('nav.guides')} & ${t('nav.laws')}`,
      icon: BookOpen,
      links: [
        { href: '/guides', label: t('guidesHub.pageTitle') },
        { href: '/guides/process', label: t('guidesHub.howToApply.pageTitle') },
        { href: '/guides/fees-documents', label: t('guidesHub.feesPage.pageTitle') },
        { href: '/guides/faq', label: t('guidesHub.faqPage.pageTitle') },
        { href: '/laws', label: t('lawsPage.pageTitle') },
        { href: '/laws#act-2004', label: t('lawsPage.act2004.title') },
        { href: '/laws#rules-2018', label: t('lawsPage.rules2018.title') },
        { href: '/laws#guidelines-2021', label: t('lawsPage.guidelines2021.title') },
        { href: '/laws/statistics', label: t('statsPage.pageTitle') },
        { href: '/help', label: t('helpPage.pageTitle') },
        { href: '/privacy', label: t('footer.legalLinks.privacy') },
        { href: '/terms', label: t('footer.legalLinks.terms') },
        { href: '/accessibility', label: t('footer.legalLinks.accessibility') },
        { href: '/design-system', label: t('nav.designSystem') },
      ],
    },
  ];

  return (
    <div className="pb-16">
      <LegalHero
        breadcrumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('legalPages.sitemapTitle') },
        ]}
        title={t('legalPages.sitemapTitle')}
        lead={t('legalPages.sitemapLead')}
      />

      <div className="bdris-container relative z-10 -mt-9 grid gap-6 lg:grid-cols-3">
        {sections.map(({ title, icon: Icon, links }) => (
          <section
            key={title}
            className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_34px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white"
          >
            <div className="nakshi-pattern border-border-subtle bg-[#EFF7F3] flex items-center gap-3 border-b px-5 py-4 [html[data-contrast=high]_&]:bg-[#101916]">
              <span className="bg-brand-primary text-on-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]">
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <h2 className="text-text-primary font-serif text-lg font-bold">{title}</h2>
            </div>

            <ul className="divide-border-subtle/60 divide-y p-2.5 text-sm">
              {links.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group text-text-primary hover:bg-brand-tint/50 hover:text-brand-primary flex min-h-[42px] items-center justify-between gap-2 rounded-[9px] px-3 py-2 font-medium transition-colors"
                  >
                    <span>{item.label}</span>
                    <ArrowRight
                      className="text-brand-primary h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

export function PrivacyPolicyView() {
  const locale = useLocale() as Locale;
  const t = useTranslations('legalPages');
  const tCommon = useTranslations('common');

  return (
    <div className="pb-16">
      <LegalHero
        breadcrumbs={[{ label: tCommon('home'), href: '/' }, { label: t('privacyTitle') }]}
        title={t('privacyTitle')}
        lead={t('privacyLead')}
      />

      <div className="bdris-container relative z-10 -mt-9 grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {(['P1', 'P2', 'P3'] as const).map((k, idx) => (
            <article
              key={k}
              className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_34px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white"
            >
              <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
              />
              <div className="space-y-3 p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="bg-brand-tint text-brand-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] font-mono text-xs font-bold tabular-nums">
                    {formatNumber(idx + 1, locale)}
                  </span>
                  <h2 className="text-text-primary font-serif text-lg font-bold sm:text-xl">
                    {t(`privacy${k}Title`)}
                  </h2>
                </div>
                <p className="text-text-secondary text-sm leading-relaxed sm:text-base">
                  {t(`privacy${k}Body`)}
                </p>
              </div>
            </article>
          ))}
        </div>

        <GovernanceSidebar currentHref="/privacy" />
      </div>
    </div>
  );
}

export function TermsOfUseView() {
  const locale = useLocale() as Locale;
  const t = useTranslations('legalPages');
  const tCommon = useTranslations('common');

  return (
    <div className="pb-16">
      <LegalHero
        breadcrumbs={[{ label: tCommon('home'), href: '/' }, { label: t('termsTitle') }]}
        title={t('termsTitle')}
        lead={t('termsLead')}
      />

      <div className="bdris-container relative z-10 -mt-9 grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {(['T1', 'T2', 'T3'] as const).map((k, idx) => (
            <article
              key={k}
              className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_34px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white"
            >
              <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
              />
              <div className="space-y-3 p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="bg-brand-tint text-brand-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] font-mono text-xs font-bold tabular-nums">
                    {formatNumber(idx + 1, locale)}
                  </span>
                  <h2 className="text-text-primary font-serif text-lg font-bold sm:text-xl">
                    {t(`terms${k}Title`)}
                  </h2>
                </div>
                <p className="text-text-secondary text-sm leading-relaxed sm:text-base">
                  {t(`terms${k}Body`)}
                </p>
              </div>
            </article>
          ))}
        </div>

        <GovernanceSidebar currentHref="/terms" />
      </div>
    </div>
  );
}

export function AccessibilityStatementView() {
  const locale = useLocale() as Locale;
  const t = useTranslations('legalPages');
  const tCommon = useTranslations('common');

  return (
    <div className="pb-16">
      <LegalHero
        breadcrumbs={[{ label: tCommon('home'), href: '/' }, { label: t('a11yTitle') }]}
        title={t('a11yTitle')}
        lead={t('a11yLead')}
        secondaryTag="WCAG 2.2 AA"
      />

      <div className="bdris-container relative z-10 -mt-9 grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {(['S1', 'S2', 'S3'] as const).map((k, idx) => (
            <article
              key={k}
              className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_34px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white"
            >
              <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
              />
              <div className="space-y-3 p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="bg-success-bg text-success flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] font-mono text-xs font-bold tabular-nums">
                    {formatNumber(idx + 1, locale)}
                  </span>
                  <h2 className="text-text-primary font-serif text-lg font-bold sm:text-xl">
                    {t(`a11y${k}Title`)}
                  </h2>
                </div>
                <p className="text-text-secondary text-sm leading-relaxed sm:text-base">
                  {t(`a11y${k}Body`)}
                </p>
              </div>
            </article>
          ))}
        </div>

        <GovernanceSidebar currentHref="/accessibility" />
      </div>
    </div>
  );
}
