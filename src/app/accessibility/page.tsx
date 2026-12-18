import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AccessibilityStatementView } from '@/features/legal/legal-views';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('accessibilityTitle') };
}

export default function AccessibilityPage() {
  return <AccessibilityStatementView />;
}
