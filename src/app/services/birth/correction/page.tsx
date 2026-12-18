import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CorrectionWizard } from '@/features/correction/correction-wizard';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('birthCorrectionTitle') };
}

export default function BirthCorrectionPage() {
  return <CorrectionWizard recordType="birth" />;
}
