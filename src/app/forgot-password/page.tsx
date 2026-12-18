import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ForgotPasswordView } from '@/features/auth/forgot-password-page';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('forgotPasswordTitle') };
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordView />;
}
