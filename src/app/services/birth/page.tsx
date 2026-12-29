import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { BirthServicePage } from '@/features/birth-service/birth-service-page';
import { parseBirthAssistantParams } from '@/lib/registration-assistant';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('birthServiceTitle'),
    description: t('description'),
  };
}

export default async function BirthRegistrationServiceRoute({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = searchParams ? await searchParams : {};
  const incomingSelections = parseBirthAssistantParams(params);

  return <BirthServicePage incomingSelections={incomingSelections} />;
}
