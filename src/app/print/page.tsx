import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PrintCenter } from '@/features/print/print-center';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('printTitle') };
}

export default function PrintPage() {
  return <PrintCenter />;
}
