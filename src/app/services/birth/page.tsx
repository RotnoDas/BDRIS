import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { BirthServicePage } from '@/features/birth-service/birth-service-page';
import type { AgeGroup, RegistrationLocation } from '@/features/birth-service/eligibility-data';

const VALID_AGES: readonly AgeGroup[] = ['0to45', '46dTo5y', '5yTo18y', '18plus'];
const VALID_LOCATIONS: readonly RegistrationLocation[] = ['birthplace', 'permanent', 'mission'];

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
  const rawAge = typeof params.age === 'string' ? params.age : undefined;
  const rawLoc = typeof params.loc === 'string' ? params.loc : undefined;
  const initialAge = VALID_AGES.includes(rawAge as AgeGroup) ? (rawAge as AgeGroup) : undefined;
  const initialLocation = VALID_LOCATIONS.includes(rawLoc as RegistrationLocation)
    ? (rawLoc as RegistrationLocation)
    : undefined;

  return <BirthServicePage initialAge={initialAge} initialLocation={initialLocation} />;
}
