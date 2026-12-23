import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CancelRequestFlow } from '@/features/cancel/cancel-request';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('deathCancelTitle'),
    description: t('description'),
  };
}

export default function DeathCancelPage() {
  return <CancelRequestFlow initialRecordType="death" />;
}
