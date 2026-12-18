import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LawsPageView } from '@/features/laws/laws-page';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('lawsTitle') };
}

export default function LawsPage() {
  return <LawsPageView />;
}
