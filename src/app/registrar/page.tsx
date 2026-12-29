import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { RegistrarDashboard } from '@/features/registrar/registrar-dashboard';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('registrar');
  return { title: t('metaTitle') };
}

export default function RegistrarPage() {
  return <RegistrarDashboard />;
}
