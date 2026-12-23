import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { RecordSearchView } from '@/features/record-search/record-search-view';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('deathSearchTitle'),
    description: t('description'),
  };
}

export default function DeathRecordSearchPage() {
  return <RecordSearchView initialRecordType="death" />;
}
