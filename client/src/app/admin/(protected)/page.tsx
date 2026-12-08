import Link from 'next/link';
import { getAdminCases } from '@/lib/adminCases';
import CasesList from './CasesList';

export default async function AdminPage() {
  const cases = await getAdminCases();

  return (
    <>
      <h1>Кейсы</h1>
      <Link href="/admin/cases/new">+ Новый кейс</Link>
      <CasesList cases={cases} />
    </>
  );
}
