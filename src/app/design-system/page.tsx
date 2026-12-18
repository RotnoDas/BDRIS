import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { DesignSystemShowcase } from '@/features/design-system/design-system-showcase';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('designSystemTitle'),
    description: t('description'),
  };
}

export default function DesignSystemPage() {
  return <DesignSystemShowcase />;
}
