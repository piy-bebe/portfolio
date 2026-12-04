import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/auth';
import LogoutButton from './LogoutButton';

export const metadata: Metadata = {
  title: { default: 'Админка', template: '%s | Админка' },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');

  return (
    <div>
      <header>
        <span>{admin.email}</span>
        <LogoutButton />
      </header>
      {children}
    </div>
  );
}
