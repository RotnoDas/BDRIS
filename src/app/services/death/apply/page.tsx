import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { DeathWizard } from '@/features/death-wizard/death-wizard';
import { parseDeathApplyHandoffParams } from '@/lib/registration-assistant';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('deathApplyTitle'),
    description: t('description'),
  };
}

export default async function DeathApplyPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = searchParams ? await searchParams : {};
  const incomingContext = parseDeathApplyHandoffParams(params);
  return <DeathWizard incomingContext={incomingContext} />;
}
