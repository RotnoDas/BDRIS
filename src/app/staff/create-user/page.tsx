import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { RegisterPageView } from '@/features/auth/register-page';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('registerTitle') };
}

export default function StaffCreateUserPage() {
  return <RegisterPageView />;
}
