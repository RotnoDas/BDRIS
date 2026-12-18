import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { DeathWizard } from '@/features/death-wizard/death-wizard';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('deathApplyTitle'),
    description: t('description'),
  };
}

export default function DeathApplyPage() {
  return <DeathWizard />;
}
