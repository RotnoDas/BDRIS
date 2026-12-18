import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ServicesDirectory } from '@/features/services/services-directory';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('servicesTitle') };
}

export default function ServicesPage() {
  return <ServicesDirectory />;
}
