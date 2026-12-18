import * as React from 'react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Skeleton } from '@/components/ui/skeleton';
import { VerifyCertificate } from '@/features/verify/verify-certificate';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('verifyTitle'),
    description: t('description'),
  };
}

export default function VerifyPage() {
  return (
    <React.Suspense
      fallback={
        <div className="bdris-container space-y-4 py-12">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-96 w-full" />
        </div>
      }
    >
      <VerifyCertificate />
    </React.Suspense>
  );
}
