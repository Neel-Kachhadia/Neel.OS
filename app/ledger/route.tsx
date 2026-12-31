// /ledger: the open ledger as its own light page (lib/plainPage.tsx): static HTML, no framework.
import { OpenLedger } from '@/components/OpenLedger';
import { plainPage } from '@/lib/plainPage';

export const dynamic = 'force-static';
export const GET = () => plainPage({ at: 'ledger', title: 'Neel Kachhadia, the open ledger: experience, education, proof, projects', body: <OpenLedger page /> });
