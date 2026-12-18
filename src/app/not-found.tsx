'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Compass, Home, Search, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { StatusChip } from '@/components/ui/status-chip';

export default function NotFoundPage() {
  const t = useTranslations('systemStates.notFound');

  return (
    <section className="bdris-container py-14 md:py-20">
      <Card accentTop className="mx-auto max-w-2xl">
        <CardContent className="space-y-6 p-8 text-center sm:p-10">
          <div className="bg-brand-tint text-brand-primary mx-auto flex h-16 w-16 items-center justify-center rounded-full">
            <Compass className="h-8 w-8" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <StatusChip variant="officeAssisted" label={t('codeBadge')} />
            <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
              {t('title')}
            </h1>
            <p className="text-text-secondary mx-auto max-w-[52ch] text-base">{t('description')}</p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild variant="primary">
              <Link href="/">
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>{t('homeBtn')}</span>
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/services">
                <span>{t('servicesBtn')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/verify">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{t('verifyBtn')}</span>
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/track">
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{t('trackBtn')}</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
