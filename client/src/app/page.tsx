export default async function Home() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/health`, {
    cache: 'no-store',
  });

  const data = await res.json();

  return <pre>{JSON.stringify(data)}</pre>;
}
