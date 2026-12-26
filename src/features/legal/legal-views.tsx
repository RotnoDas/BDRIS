'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, FileCheck2, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';

export function SitemapView() {
  const t = useTranslations();

  const sections = [
    {
      title: t('nav.services'),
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
      <PageHeader
        breadcrumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('legalPages.sitemapTitle') },
        ]}
        title={t('legalPages.sitemapTitle')}
        lead={t('legalPages.sitemapLead')}
      />

      <div className="bdris-container mt-10 grid gap-6 lg:grid-cols-3">
        {sections.map((sec) => (
          <Card key={sec.title} accentTop>
            <CardHeader>
              <CardTitle as="h2">{sec.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm">
                {sec.links.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-text-primary hover:text-brand-primary inline-flex items-center gap-1.5 font-medium hover:underline"
                    >
                      <ArrowRight
                        className="text-brand-primary h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function PrivacyPolicyView() {
  const t = useTranslations('legalPages');
  const tCommon = useTranslations('common');

  return (
    <div className="pb-16">
      <PageHeader
        breadcrumbs={[{ label: tCommon('home'), href: '/' }, { label: t('privacyTitle') }]}
        title={t('privacyTitle')}
        lead={t('privacyLead')}
      />

      <div className="bdris-container mt-10 max-w-3xl space-y-5">
        {(['P1', 'P2', 'P3'] as const).map((k) => (
          <Card key={k} accentTop>
            <CardHeader>
              <CardTitle as="h2" className="flex items-center gap-2">
                <ShieldCheck className="text-brand-primary h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{t(`privacy${k}Title`)}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-text-secondary text-base leading-relaxed">
                {t(`privacy${k}Body`)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function TermsOfUseView() {
  const t = useTranslations('legalPages');
  const tCommon = useTranslations('common');
  const tFooter = useTranslations('footer.legalLinks');

  return (
    <div className="pb-16">
      <PageHeader
        breadcrumbs={[{ label: tCommon('home'), href: '/' }, { label: t('termsTitle') }]}
        title={t('termsTitle')}
        lead={t('termsLead')}
      />

      <div className="bdris-container mt-10 max-w-3xl space-y-5">
        {(['T1', 'T2', 'T3'] as const).map((k) => (
          <Card key={k} accentTop>
            <CardHeader>
              <CardTitle as="h2" className="flex items-center gap-2">
                <FileCheck2 className="text-brand-primary h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{t(`terms${k}Title`)}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-text-secondary text-base leading-relaxed">{t(`terms${k}Body`)}</p>
            </CardContent>
          </Card>
        ))}

        <div className="border-border-subtle bg-surface flex flex-wrap gap-4 rounded-[var(--radius-md)] border px-5 py-4 text-sm font-semibold">
          <Link href="/privacy" className="text-brand-primary hover:underline">
            {tFooter('privacy')}
          </Link>
          <Link href="/accessibility" className="text-brand-primary hover:underline">
            {tFooter('accessibility')}
          </Link>
          <Link href="/laws" className="text-brand-primary hover:underline">
            {t('termsLawsLink')}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AccessibilityStatementView() {
  const t = useTranslations('legalPages');
  const tCommon = useTranslations('common');

  return (
    <div className="pb-16">
      <PageHeader
        breadcrumbs={[{ label: tCommon('home'), href: '/' }, { label: t('a11yTitle') }]}
        title={t('a11yTitle')}
        lead={t('a11yLead')}
        secondaryTag="WCAG 2.2 AA"
      />

      <div className="bdris-container mt-10 max-w-3xl space-y-5">
        {(['S1', 'S2', 'S3'] as const).map((k) => (
          <Card key={k} accentTop>
            <CardHeader>
              <CardTitle as="h2" className="flex items-center gap-2">
                <CheckCircle2 className="text-success h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{t(`a11y${k}Title`)}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-text-secondary text-base leading-relaxed">{t(`a11y${k}Body`)}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
