import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { DeathServicePage } from '@/features/death-service/death-service-page';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('deathServiceTitle'),
    description: t('description'),
  };
}

export default function DeathServiceLandingPage() {
  return <DeathServicePage />;
}
