import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { RegistrationInfoView } from '@/features/laws/registration-info-page';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('statisticsTitle') };
}

export default function LawsStatisticsPage() {
  return <RegistrationInfoView />;
}
