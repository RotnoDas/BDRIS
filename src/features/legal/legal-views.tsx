'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusChip } from '@/components/ui/status-chip';

export function SitemapView() {
  const t = useTranslations();

  const sections = [
    {
      title: t('nav.services'),
      links: [
        { href: '/', label: t('common.home') },
        { href: '/services', label: t('servicesDir.pageTitle') },
        { href: '/services/birth/apply', label: t('megaMenu.birth.apply.title') },
        { href: '/services/birth/correction', label: t('megaMenu.birth.correction.title') },
        { href: '/services/birth/reprint', label: t('megaMenu.birth.reprint.title') },
        { href: '/services/birth/cancel', label: t('megaMenu.birth.cancel.title') },
        { href: '/services/death/apply', label: t('megaMenu.death.apply.title') },
        { href: '/services/death/correction', label: t('megaMenu.death.correction.title') },
        { href: '/services/death/reprint', label: t('megaMenu.death.reprint.title') },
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
        { href: '/laws/statistics', label: t('statsPage.pageTitle') },
        { href: '/help', label: t('helpPage.pageTitle') },
        { href: '/privacy', label: t('footer.legalLinks.privacy') },
        { href: '/accessibility', label: t('footer.legalLinks.accessibility') },
        { href: '/design-system', label: t('nav.designSystem') },
      ],
    },
  ];

  return (
    <div className="pb-16">
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container pt-4 pb-8">
          <Breadcrumb
            items={[
              { label: t('common.home'), href: '/' },
              { label: t('legalPages.sitemapTitle') },
            ]}
          />
          <div className="mt-2 max-w-3xl space-y-2">
            <StatusChip variant="demo" />
            <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
              {t('legalPages.sitemapTitle')}
            </h1>
            <p className="text-text-secondary text-base">{t('legalPages.sitemapLead')}</p>
          </div>
        </div>
      </section>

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
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container pt-4 pb-8">
          <Breadcrumb
            items={[{ label: tCommon('home'), href: '/' }, { label: t('privacyTitle') }]}
          />
          <div className="mt-2 max-w-3xl space-y-2">
            <StatusChip variant="demo" />
            <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
              {t('privacyTitle')}
            </h1>
            <p className="text-text-secondary text-base">{t('privacyLead')}</p>
          </div>
        </div>
      </section>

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

export function AccessibilityStatementView() {
  const t = useTranslations('legalPages');
  const tCommon = useTranslations('common');

  return (
    <div className="pb-16">
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container pt-4 pb-8">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: t('a11yTitle') }]} />
          <div className="mt-2 max-w-3xl space-y-2">
            <StatusChip variant="verified" label="WCAG 2.2 AA" />
            <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
              {t('a11yTitle')}
            </h1>
            <p className="text-text-secondary text-base">{t('a11yLead')}</p>
          </div>
        </div>
      </section>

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
