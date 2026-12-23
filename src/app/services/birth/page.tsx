import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { BirthServicePage } from '@/features/birth-service/birth-service-page';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('birthServiceTitle'),
    description: t('description'),
  };
}

export default function BirthRegistrationServiceRoute() {
  return <BirthServicePage />;
}
