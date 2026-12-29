import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { BirthWizard } from '@/features/birth-wizard/birth-wizard';
import { parseBirthApplyHandoffParams } from '@/lib/registration-assistant';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('birthApplyTitle'),
    description: t('description'),
  };
}

export default async function BirthApplyPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = searchParams ? await searchParams : {};
  const incomingContext = parseBirthApplyHandoffParams(params);
  return <BirthWizard incomingContext={incomingContext} />;
}
