'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { FormalStagger, FormalStaggerItem } from '@/components/ui/sovereign-motion';
import { StatusChip } from '@/components/ui/status-chip';
import { SERVICES_MEGA_MENU } from '@/lib/navigation';

export function ServicesDirectory() {
  const t = useTranslations();

  return (
    <div className="pb-16">
      <PageHeader
        breadcrumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('servicesDir.pageTitle') },
        ]}
        title={t('servicesDir.pageTitle')}
        lead={t('servicesDir.pageLead')}
      />

      <div className="bdris-container mt-10 space-y-10">
        {SERVICES_MEGA_MENU.map((group) => (
          <section key={group.id} aria-labelledby={`svc-group-${group.id}`} className="space-y-4">
            <h2
              id={`svc-group-${group.id}`}
              className="heading-section border-border-subtle text-text-primary border-b pb-2"
            >
              {t(group.titleKey)}
            </h2>
            <FormalStagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" stagger={0.045}>
              {group.items.map((item) => (
                <FormalStaggerItem key={item.id} className="h-full">
                  <Link href={item.href} className="group block h-full">
                  <Card interactive accentTop className="flex h-full flex-col justify-between">
                    <CardHeader className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {item.badgeType ? (
                          <StatusChip variant={item.badgeType} className="px-2.5 py-0.5 text-xs" />
                        ) : (
                          <span />
                        )}
                      </div>
                      <CardTitle className="group-hover:text-brand-primary transition-colors">
                        {t(item.labelKey)}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col justify-between gap-4">
                      {item.descriptionKey ? (
                        <p className="text-text-secondary text-sm leading-relaxed">
                          {t(item.descriptionKey)}
                        </p>
                      ) : null}
                      <span className="text-brand-primary inline-flex items-center gap-1.5 text-sm font-semibold">
                        <span>{t('servicesDir.openService')}</span>
                        <ArrowRight
                          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </CardContent>
                  </Card>
                  </Link>
                </FormalStaggerItem>
              ))}
            </FormalStagger>
          </section>
        ))}
      </div>
    </div>
  );
}
