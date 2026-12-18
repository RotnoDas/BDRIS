import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { GuidesHubView } from '@/features/guides/guides-hub';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('guidesTitle') };
}

export default function GuidesPage() {
  return <GuidesHubView />;
}
