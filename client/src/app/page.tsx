import { getCases } from '@/lib/api';

export default async function Home() {
  const cases = await getCases();

  return <pre>{JSON.stringify(cases, null, 2)}</pre>;
}
