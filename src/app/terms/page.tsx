import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { TermsOfUseView } from '@/features/legal/legal-views';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('termsTitle') };
}

export default function TermsPage() {
  return <TermsOfUseView />;
}
