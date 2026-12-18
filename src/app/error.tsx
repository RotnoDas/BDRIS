'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { StatusChip } from '@/components/ui/status-chip';

export default function GlobalErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('systemStates.serverError');

  return (
    <section className="bdris-container py-14 md:py-20">
      <Card className="border-error/40 mx-auto max-w-2xl border-t-4">
        <CardContent className="space-y-6 p-8 text-center sm:p-10">
          <div className="bg-error-bg text-error mx-auto flex h-16 w-16 items-center justify-center rounded-full">
            <AlertTriangle className="h-8 w-8" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <StatusChip variant="rejected" label={t('codeBadge')} />
            <h1 className="heading-display text-text-primary">{t('title')}</h1>
            <p className="text-text-secondary mx-auto max-w-[52ch] text-base">{t('description')}</p>
            <p className="text-text-muted text-sm">{t('draftReassurance')}</p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button variant="primary" onClick={() => reset()}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t('retryBtn')}</span>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>{t('homeBtn')}</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
