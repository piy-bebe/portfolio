import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/auth';
import LoginForm from './LoginForm';

export const metadata: Metadata = {
  title: 'Вход',
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  if (await getAdmin()) redirect('/admin');
  return (
    <main>
      <LoginForm />
    </main>
  );
}
