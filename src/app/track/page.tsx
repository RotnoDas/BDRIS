import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { TrackApplication } from '@/features/track/track-application';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('trackTitle'),
    description: t('description'),
  };
}

export default function TrackPage() {
  return <TrackApplication />;
}
