import type { Metadata } from 'next';
import { Playfair_Display } from 'next/font/google';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCase } from '@/lib/api';
import BlockRenderer from '@/app/(site)/cases/BlockRenderer';
import styles from './page.module.scss';

const titleFont = Playfair_Display({ subsets: ['latin', 'cyrillic'] });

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

  const [first, ...rest] = item.title.trim().split(/\s+/);
  const type = rest.length ? first : null;
  const name = rest.length ? rest.join(' ') : first;

  return (
    <main className={styles.page}>
      <Link href="/" className={styles.back}>
        на главную
      </Link>

      <h1 className={styles.title}>
        {type && <span className={styles.titleType}>{type} </span>}
        <span className={`${styles.titleName} ${titleFont.className}`}>{name}</span>
      </h1>

      <BlockRenderer blocks={item.blocks} />

      {item.nextCase && (
        <Link href={`/cases/${item.nextCase.slug}`} className={styles.next}>
          следующий проект
        </Link>
      )}
    </main>
  );
}
