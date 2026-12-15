// The hands close-up sheet and the people's lineup (two-stories, for Neel's review): not linked, not indexed; removed before merge.
import type { Metadata } from 'next';
import { PeopleSheet } from '@/components/PeopleSheet';

export const metadata: Metadata = { title: 'People and hands · review sheet', robots: { index: false, follow: false } };

export default function Sheet() {
  return (
    <main className="sheet">
      <h1>People and hands: review sheet</h1>
      <p>For review only (branch two-stories). Hands at close-up size, then at room size; every kind of person in both stories; and two walkers, to show the cloth swinging and the weight shifting.</p>
      <PeopleSheet />
    </main>
  );
}
