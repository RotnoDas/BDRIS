import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { SitemapView } from '@/features/legal/legal-views';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('sitemapTitle') };
}

export default function SitemapPage() {
  return <SitemapView />;
}
