import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FaqPageView } from '@/features/guides/faq-page';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('faqTitle') };
}

export default function GuidesFaqPage() {
  return <FaqPageView />;
}
