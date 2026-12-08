import Link from 'next/link';
import CaseForm from '../CaseForm';

export default function NewCasePage() {
  return (
    <>
      <p>
        <Link href="/admin">← К списку</Link>
      </p>
      <h1>Новый кейс</h1>
      <CaseForm />
    </>
  );
}
