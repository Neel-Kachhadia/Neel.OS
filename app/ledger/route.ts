// /ledger: built once as static HTML with no framework JS (lib/ledgerPage.ts).
import { ledgerHtml } from '@/lib/ledgerPage';

export const dynamic = 'force-static';
export function GET() {
  return new Response(ledgerHtml(), { headers: { 'content-type': 'text/html; charset=utf-8' } });
}
