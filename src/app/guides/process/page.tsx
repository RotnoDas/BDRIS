import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { HowToApplyView } from '@/features/guides/how-to-apply';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('howToApplyTitle') };
}

export default function GuidesProcessPage() {
  return <HowToApplyView />;
}
