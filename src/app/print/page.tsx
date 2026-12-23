import * as React from 'react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageLoadingSkeleton } from '@/components/ui/system-states';
import { PrintCenter } from '@/features/print/print-center';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('printTitle') };
}

export default function PrintPage() {
  return (
    <React.Suspense fallback={<PageLoadingSkeleton />}>
      <PrintCenter />
    </React.Suspense>
  );
}
