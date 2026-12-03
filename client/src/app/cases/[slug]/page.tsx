import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCase } from '@/lib/api';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getCase(slug);

  if (!item) return { title: 'Кейс не найден' };

  return {
    title: item.title,
    description: item.shortDescription,
  };
}

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const item = await getCase(slug);

  if (!item) notFound();

  return (
    <main>
      <h1>{item.title}</h1>
      <p>{item.shortDescription}</p>
      <pre>{JSON.stringify(item.blocks, null, 2)}</pre>
    </main>
  );
}
