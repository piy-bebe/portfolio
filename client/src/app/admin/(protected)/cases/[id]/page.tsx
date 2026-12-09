import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAdminCase } from '@/lib/adminCases';
import CaseForm from '../CaseForm';
import BlocksEditor from '../BlocksEditor';

type Props = { params: Promise<{ id: string }> };

export default async function EditCasePage({ params }: Props) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  const item = await getAdminCase(numericId);
  if (!item) notFound();

  return (
    <>
      <p>
        <Link href="/admin">← К списку</Link>
      </p>
      <h1>Редактирование:{item.title}</h1>
      <CaseForm initial={item} />
      <h2>Блоки</h2>
      <BlocksEditor caseId={item.id} blocks={item.blocks} />
    </>
  );
}
