import * as React from 'react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Skeleton } from '@/components/ui/skeleton';
import { MockPaymentView } from '@/features/pay/mock-payment';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('payTitle'),
    description: t('description'),
  };
}

export default function PayPage() {
  return (
    <React.Suspense
      fallback={
        <div className="bdris-container space-y-4 py-12">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-72 w-full" />
        </div>
      }
    >
      <MockPaymentView />
    </React.Suspense>
  );
}
