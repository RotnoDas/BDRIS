import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { BirthWizard } from '@/features/birth-wizard/birth-wizard';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('birthApplyTitle'),
    description: t('description'),
  };
}

export default function BirthApplyPage() {
  return <BirthWizard />;
}
