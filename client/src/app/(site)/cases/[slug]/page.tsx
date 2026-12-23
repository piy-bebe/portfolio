import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getCase } from '@/lib/api';
import BlockRenderer from '@/app/(site)/cases/BlockRenderer';
import styles from './page.module.scss';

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
    <>
      <main className={styles.page}>
        <Link href="/" className={styles.back}>
          на главную
        </Link>

        <h1 className={styles.title}>{item.title}</h1>

        <BlockRenderer blocks={item.blocks} />
      </main>
      {item.nextCase && (
        <Link href={`/cases/${item.nextCase.slug}`} className={styles.next}>
          <div className={styles.nextBlock}>
            [ следующий проект <Image className={styles.nextImg} src="/arrow.svg" width={13} height={14} alt="" />]
          </div>
        </Link>
      )}
    </>
  );
}
