import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ReprintFlow } from '@/features/reprint/reprint-flow';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('birthReprintTitle') };
}

export default function BirthReprintPage() {
  return <ReprintFlow recordType="birth" />;
}
