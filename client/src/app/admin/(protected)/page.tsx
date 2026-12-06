import { getAdminCases } from '@/lib/adminCases';
import CasesList from './CasesList';

export default async function AdminPage() {
  const cases = await getAdminCases();

  return (
    <>
      <h1>Кейсы</h1>
      <CasesList cases={cases} />
    </>
  );
}
